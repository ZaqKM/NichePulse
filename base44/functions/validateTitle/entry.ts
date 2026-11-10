import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const API = 'https://www.googleapis.com/youtube/v3';
const TOP_N = 10;
// Each of the four framework elements is worth 2.5 points out of 10.
const POINTS_PER_ELEMENT = 2.5;

const FRAMEWORK = `TITLE FRAMEWORK — judge each element strictly.

1. PROVEN SHAPE (shape_pass): does the title follow a recognizable formula that works on YouTube, rather than a flat descriptive sentence? The canonical shape is NUMBER + ADJECTIVE + TOPIC + ENFORCEMENT (e.g. "9 Most Shocking Fish You Must See"). Related proven shapes: a listicle with a stake, "how/why" with a concrete promise, a before/after or challenge framing. A plain label ("My Trip To Japan") fails. Pass only if the structure itself is doing work — and prefer the shapes the competitor titles above actually use.

2. ENFORCEMENT TAG (enforcement_pass): is there a trailing phrase that cannot stand alone but adds pull — "you won't believe", "you must see", "that will shock you", "gone wrong", "and it worked". Put the exact phrase in enforcement_phrase (empty string when there is none). A second-person phrase that IS the title's main clause ("You Must Visit Japan") is not an enforcement tag.

3. SECOND PERSON (second_person_pass): does the title speak to the viewer as "you" or "your" at least once?

4. CLARITY AND SPECIFICITY (specificity_pass): is the topic concrete and immediately clear — a specific noun a stranger could picture ("fish", "an abandoned mall", "a 1997 Toyota") — so it is obvious what the video is about? Vague filler ("things", "stuff", "this", "everything", "something", "my life") fails, as does a topic the viewer has to decode. Judge only clarity and concreteness here. Do NOT fail it for lacking originality, a unique angle or a stronger hook — that belongs to the other three elements. The reference title "9 Most Shocking Fish You Must See" PASSES this element.`;

const QUERY_SCHEMA = {
  type: 'object',
  properties: {
    query: {
      type: 'string',
      description: 'The shortest YouTube search query, 2-6 words, that represents this title\'s topic.',
    },
  },
  required: ['query'],
};

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    patterns: {
      type: 'array',
      description: '3-6 recurring patterns in the competitor titles, ranked by how many use them.',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string', description: 'Short name, e.g. "Opens with a number".' },
          count: { type: 'number', description: 'How many of the competitor titles use it.' },
          example: { type: 'string', description: 'One short example fragment taken from a competitor title.' },
        },
        required: ['label', 'count', 'example'],
      },
    },
    pattern_matches: {
      type: 'number',
      description: 'How many of those patterns the title under review already satisfies.',
    },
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
    'patterns',
    'pattern_matches',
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

async function yt(path, params, key) {
  const url = new URL(`${API}/${path}`);
  url.searchParams.set('key', key);
  Object.entries(params).forEach(([name, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(name, String(value));
  });

  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(12000) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || `YouTube API error (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function topResults(query, key) {
  const search = await yt(
    'search',
    { part: 'snippet', type: 'video', q: query, maxResults: TOP_N, relevanceLanguage: 'en' },
    key
  );
  const ids = (search.items || []).map((item) => item?.id?.videoId).filter(Boolean);
  if (!ids.length) return [];

  // videos.list keeps the same order as the ids, so ranking survives.
  const stats = await yt('videos', { part: 'snippet,statistics', id: ids.join(',') }, key);
  return (stats.items || [])
    .map((video) => ({
      title: String(video?.snippet?.title || ''),
      channel: String(video?.snippet?.channelTitle || ''),
      views: Number(video?.statistics?.viewCount || 0),
    }))
    .filter((video) => video.title)
    .slice(0, TOP_N);
}

const clampNumber = (value, min, max) => Math.max(min, Math.min(max, Math.round(Number(value) || 0)));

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
    const model = base44.asServiceRole.integrations.Core;

    // 1. Turn the title into the search a viewer would actually type.
    const key = secrets.get('YOUTUBE_API_KEY');
    let query = title;
    let competitors = [];

    if (key) {
      try {
        const found = await model.InvokeLLM({
          prompt: `A YouTube title is being checked against what already wins on its topic.

THE TITLE: "${title}"

Return the shortest YouTube search query (2-6 words) that represents this title's actual topic — what a viewer would type to find videos like this. Strip numbers, hype adjectives, enforcement tags ("you must see"), and channel names. Keep the concrete subject words.`,
          response_json_schema: QUERY_SCHEMA,
        });
        if (found?.query) query = String(found.query).trim();
        competitors = await topResults(query, key);
      } catch {
        competitors = [];
      }
    }

    // 2. Derive the patterns the top results share, then score the title against them.
    const evidence = competitors.length
      ? competitors
          .map(
            (video, index) =>
              `${index + 1}. "${video.title}" — ${video.views.toLocaleString('en-US')} views (${video.channel})`
          )
          .join('\n')
      : 'No search results were returned for this topic.';

    const result = await model.InvokeLLM({
      prompt: `You are auditing one YouTube video title for a faceless channel. Be strict and concrete — no generic advice.

THE TITLE UNDER REVIEW: "${title}"

TOP ${competitors.length || TOP_N} YOUTUBE SEARCH RESULTS for "${query}" — the titles already winning this exact topic:
${evidence}

STEP 1 — PATTERNS. Read those competitor titles and find the 3-6 patterns that recur across them: number openers, stacked adjectives, enforcement tags, second person, bracketed context, question hooks, named specifics, and so on. For each pattern report a short label, the exact count of competitor titles that use it, and one example fragment copied from a competitor title. Rank them by count. If no search results were returned, return an empty patterns array.

STEP 2 — SCORE. Judge the title under review against this framework, using the competitors as evidence of what this niche rewards. In each reason, say briefly how common that element is among the top results.

${FRAMEWORK}

Also report pattern_matches: how many of the patterns you listed the title under review already satisfies.

Then write critique: ONE sentence, under 25 words, naming the single weakest element. Not a summary of all four.

Then write exactly 3 rewrites in the rewrites array. Each must:
- keep the SAME topic and subject matter as the original — do not invent a different video
- be built from the patterns that most of the competitors use
- stay between 35 and 70 characters
- stay honest — no claim the video could not deliver
- be clearly different from each other (a different number or angle), not tiny variations

If the original already passes everything, the rewrites should be sharper variants of it, not a different topic.`,
      response_json_schema: ANALYSIS_SCHEMA,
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

    const patterns = Array.isArray(result?.patterns)
      ? result.patterns
          .filter((pattern) => pattern && pattern.label)
          .slice(0, 6)
          .map((pattern) => ({
            label: String(pattern.label || '').trim(),
            count: clampNumber(pattern.count, 0, competitors.length || TOP_N),
            of: competitors.length || TOP_N,
            example: String(pattern.example || '').trim(),
          }))
      : [];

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
      search_query: query,
      patterns,
      competitors: competitors.slice(0, TOP_N),
      pattern_matches: clampNumber(result?.pattern_matches, 0, patterns.length),
      pattern_total: patterns.length,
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