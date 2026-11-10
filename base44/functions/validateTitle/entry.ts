import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Each of the four framework elements is worth 2.5 points out of 10.
const POINTS_PER_ELEMENT = 2.5;

const FRAMEWORK = `TITLE FRAMEWORK — judge each element strictly.

1. PROVEN SHAPE (shape_pass): does the title follow a recognizable formula that works on YouTube, rather than a flat descriptive sentence? The canonical shape is NUMBER + ADJECTIVE + TOPIC + ENFORCEMENT (e.g. "9 Most Shocking Fish You Must See"). Related proven shapes: a listicle with a stake, "how/why" with a concrete promise, a before/after or challenge framing. A plain label ("My Trip To Japan") fails. Pass only if the structure itself is doing work.

2. ENFORCEMENT TAG (enforcement_pass): is there a trailing phrase that cannot stand alone but adds pull — "you won't believe", "you must see", "that will shock you", "gone wrong", "and it worked". Put the exact phrase in enforcement_phrase (empty string when there is none). A second-person phrase that IS the title's main clause ("You Must Visit Japan") is not an enforcement tag.

3. SECOND PERSON (second_person_pass): does the title speak to the viewer as "you" or "your" at least once?

4. CLARITY AND SPECIFICITY (specificity_pass): is the topic concrete and immediately clear — a specific noun a stranger could picture ("fish", "an abandoned mall", "a 1997 Toyota") — so it is obvious what the video is about? Vague filler ("things", "stuff", "this", "everything", "something", "my life") fails, as does a topic the viewer has to decode. Judge only clarity and concreteness here. Do NOT fail it for lacking originality, a unique angle or a stronger hook — that belongs to the other three elements. The reference title "9 Most Shocking Fish You Must See" PASSES this element.`;

const SCHEMA = {
  type: 'object',
  properties: {
    shape_pass: { type: 'boolean' },
    shape_reason: { type: 'string', description: 'One short sentence, quoting the title as evidence.' },
    enforcement_pass: { type: 'boolean' },
    enforcement_phrase: { type: 'string', description: 'The exact enforcement phrase found, or an empty string.' },
    enforcement_reason: { type: 'string' },
    second_person_pass: { type: 'boolean' },
    second_person_reason: { type: 'string' },
    specificity_pass: { type: 'boolean' },
    specificity_reason: { type: 'string' },
    critique: {
      type: 'string',
      description: 'ONE sentence, under 25 words, naming the single weakest element and why.',
    },
    rewrites: {
      type: 'array',
      items: { type: 'string' },
      description: 'Exactly 3 rewritten titles.',
    },
  },
  required: [
    'shape_pass',
    'shape_reason',
    'enforcement_pass',
    'enforcement_phrase',
    'enforcement_reason',
    'second_person_pass',
    'second_person_reason',
    'specificity_pass',
    'specificity_reason',
    'critique',
    'rewrites',
  ],
};

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    const title = String(body?.title || '').trim();

    if (!title) {
      return Response.json({ error: 'Type a title to check first.' }, { status: 400 });
    }
    if (title.length > 200) {
      return Response.json({ error: 'That title is too long to be a YouTube title.' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are auditing one YouTube video title for a faceless channel. Be strict and concrete — no generic advice.

THE TITLE UNDER REVIEW: "${title}"

${FRAMEWORK}

Then write critique: ONE sentence, under 25 words, naming the single weakest element. Not a summary of all four.

Then write exactly 3 rewrites in the rewrites array. Each must:
- keep the SAME topic and subject matter as the original — do not invent a different video
- fix whichever elements failed, and follow the proven shape
- stay between 35 and 70 characters
- stay honest — no claim the video could not deliver
- be clearly different from each other (a different number or angle), not tiny variations

If the original already passes everything, the rewrites should be sharper variants of it, not a different topic.`,
      response_json_schema: SCHEMA,
    });

    const passes = [
      Boolean(result?.shape_pass),
      Boolean(result?.enforcement_pass),
      Boolean(result?.second_person_pass),
      Boolean(result?.specificity_pass),
    ];
    const passCount = passes.filter(Boolean).length;
    const score = Number((passCount * POINTS_PER_ELEMENT).toFixed(1));
    const verdict = score >= 7.5 ? 'Strong' : score >= 5 ? 'Solid' : 'Weak';

    const rewrites = Array.isArray(result?.rewrites)
      ? result.rewrites
          .map((line) => String(line || '').trim())
          .filter(Boolean)
          .slice(0, 3)
      : [];

    const check = await base44.asServiceRole.entities.TitleChecks.create({
      title,
      score,
      verdict,
      shape_pass: Boolean(result?.shape_pass),
      shape_reason: String(result?.shape_reason || ''),
      enforcement_pass: Boolean(result?.enforcement_pass),
      enforcement_phrase: String(result?.enforcement_phrase || '').trim(),
      enforcement_reason: String(result?.enforcement_reason || ''),
      second_person_pass: Boolean(result?.second_person_pass),
      second_person_reason: String(result?.second_person_reason || ''),
      specificity_pass: Boolean(result?.specificity_pass),
      specificity_reason: String(result?.specificity_reason || ''),
      critique: String(result?.critique || ''),
      rewrites,
      ai_model: 'automatic',
    });

    return Response.json({ check });
  } catch (error) {
    return Response.json(
      { error: error?.message || 'Could not check that title.' },
      { status: 500 }
    );
  }
}