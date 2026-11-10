import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const MAX_SOURCE_CHARS = 45000;
const WORDS_PER_MINUTE = 150;

const countWords = (text) => text.split(/\s+/).filter(Boolean).length;

const SCRIPT_SCHEMA = {
  type: 'object',
  properties: {
    script: {
      type: 'string',
      description:
        'The complete new script as continuous spoken narration, ready to read aloud. Blank lines between beats only — no headings, stage directions, camera notes or markdown.',
    },
    carried_beats: {
      type: 'string',
      description:
        'ONE short sentence naming the structural beats carried over from the source, in order (e.g. "cold-open contradiction → three escalating attempts → mid-video reversal → payoff on the opening promise").',
    },
  },
  required: ['script', 'carried_beats'],
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Sign in to generate a script.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const rawSource = String(body?.sourceScript || '').trim();
    const bend = String(body?.bend || '').trim();

    if (rawSource.length < 300) {
      return Response.json(
        { error: 'Paste the full competitor script — at least a few paragraphs.' },
        { status: 400 }
      );
    }
    if (!bend) {
      return Response.json({ error: 'Say what to bend the script to.' }, { status: 400 });
    }
    if (bend.length > 600) {
      return Response.json({ error: 'Keep the instruction under 600 characters.' }, { status: 400 });
    }

    const truncated = rawSource.length > MAX_SOURCE_CHARS;
    const source = truncated ? rawSource.slice(0, MAX_SOURCE_CHARS) : rawSource;
    const sourceWords = countWords(rawSource);

    const requestedMinutes = Number(body?.lengthMinutes);
    const minutes =
      Number.isFinite(requestedMinutes) && requestedMinutes > 0 && requestedMinutes <= 240
        ? Math.round(requestedMinutes)
        : Math.max(1, Math.round(sourceWords / WORDS_PER_MINUTE));
    const targetWords = Math.round(minutes * WORDS_PER_MINUTE);

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are a script format-transplant engine for faceless YouTube channels. You are given a proven competitor script and an instruction for what the new video should be about. You write a NEW script that keeps the proven script's skeleton and replaces its subject entirely.

TARGET SUBJECT (bend it to this): "${bend}"

TARGET RUNTIME: about ${minutes} minutes, roughly ${targetWords} words.

PROVEN SOURCE SCRIPT${truncated ? ' (truncated for length)' : ''}:
"""
${source}
"""

RULES — all of them are hard requirements:

1. KEEP THE STRUCTURE. Mirror the source's architecture exactly: the same hook style (same kind of opening move, same amount of preamble — if it opens mid-action, you open mid-action), the same pacing (same rhythm of long build-ups and fast cuts, same density of turns), the same ORDER of beats, and the same retention devices — open loops opened and closed at the same points, struggle arc, stakes, and payoff placement (the promise made in the hook is paid off where the source pays it off). Beat-for-beat, section-for-section.

2. BEND THE TOPIC. Rewrite entirely in the new subject. Do NOT reuse the original's sentences, phrases, jokes, metaphors, anecdotes, numbers, names or facts. A sentence that survives with only the nouns or adjectives swapped is a failure — rebuild it from scratch. Do not mirror it sentence-by-sentence either: carry the BEAT, not its phrasing. Vary sentence openings, lengths and constructions so that nobody could line your line up against the source's and see the same shape with substituted words. This is a format transplant, not a copy: nothing of the original's wording or substance may remain.

3. WRITE FOR RETENTION, NOT LIKE AN ESSAY. Entertainment pacing, motion, stakes, second person where the source uses it. A strong first 30 seconds — no throat-clearing, no "in this video we will", no channel introduction, no definitions before the hook. Around one sentence per breath. No dry school-paper tone.

4. OUTPUT ONLY THE SCRIPT plus the beat note:
   - script: the full narration as continuous spoken text. Separate beats with blank lines if useful; no headings, no "[cut to]" directions, no camera or editing notes, no markdown, no word counts inside it.
   - carried_beats: ONE short sentence naming the structural beats you carried over, in order.

5. SELF-CHECK BEFORE RETURNING. Read your script once more with the source beside it. For every sentence, ask: is this the source's sentence wearing new vocabulary? Rewrite any that are, keeping the same beat in its place. Then write carried_beats.

Write the new script now.`,
      response_json_schema: SCRIPT_SCHEMA,
    });

    const script = String(result?.script || '').trim();
    if (!script) {
      return Response.json({ error: 'The script came back empty. Try again.' }, { status: 502 });
    }

    const saved = await base44.entities.GeneratedScripts.create({
      source_excerpt: rawSource.slice(0, 1200),
      source_word_count: sourceWords,
      bend,
      length_minutes: minutes,
      script,
      word_count: countWords(script),
      carried_beats: String(result?.carried_beats || '').trim(),
      ai_model: 'automatic',
    });

    return Response.json({ generation: saved });
  } catch (error) {
    return Response.json(
      { error: error?.message || 'Could not generate that script.' },
      { status: 500 }
    );
  }
}