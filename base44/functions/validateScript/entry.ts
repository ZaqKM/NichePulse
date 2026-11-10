import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// AVD targets by runtime: good / great, as percentages of the video watched.
const AVD_TARGETS = [
  { minutes: 8, good: 45, great: 50 },
  { minutes: 15, good: 40, great: 45 },
  { minutes: 30, good: 35, great: 40 },
  { minutes: 60, good: 30, great: 35 },
  { minutes: 120, good: 25, great: 30 },
];

const DRIVER_LABELS = [
  ['open_loops', 'Open loops'],
  ['struggle_journey', 'Struggle / journey arc'],
  ['curiosity_gap', 'Curiosity gap'],
  ['stakes', 'Stakes & negativity'],
  ['visual_payoff', 'Visual / chart payoffs'],
];

const MAX_SCRIPT_CHARS = 45000;

const round1 = (value) => Math.round(value * 10) / 10;

function targetsFor(minutes) {
  const first = AVD_TARGETS[0];
  const last = AVD_TARGETS[AVD_TARGETS.length - 1];
  if (minutes <= first.minutes) return { good: first.good, great: first.great };
  if (minutes >= last.minutes) return { good: last.good, great: last.great };

  for (let index = 1; index < AVD_TARGETS.length; index += 1) {
    const low = AVD_TARGETS[index - 1];
    const high = AVD_TARGETS[index];
    if (minutes <= high.minutes) {
      const ratio = (minutes - low.minutes) / (high.minutes - low.minutes);
      return {
        good: round1(low.good + (high.good - low.good) * ratio),
        great: round1(low.great + (high.great - low.great) * ratio),
      };
    }
  }
  return { good: last.good, great: last.great };
}

const strengthSchema = {
  type: 'object',
  properties: {
    strength: { type: 'string', enum: ['strong', 'partial', 'missing'] },
    note: { type: 'string', description: 'One sentence, quoting the script where it shows.' },
  },
  required: ['strength', 'note'],
};

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    tone_essay: {
      type: 'boolean',
      description:
        'true when the script reads like a school paper: grammatically correct, evenly paced, explanatory rather than entertaining.',
    },
    tone_reason: { type: 'string', description: 'One or two sentences of evidence from the script.' },
    hook_score: { type: 'number', description: 'How strong the first 30 seconds are, 1-10.' },
    hook_verdict: { type: 'string', enum: ['Strong', 'Workable', 'Weak'] },
    hook_reason: {
      type: 'string',
      description: 'Two sentences: what the open actually does in its first 30 seconds and what it costs.',
    },
    drop_offs: {
      type: 'array',
      description: 'Exactly 3 lines most likely to make viewers leave, in script order.',
      items: {
        type: 'object',
        properties: {
          line: { type: 'string', description: 'Quoted VERBATIM from the script, one or two sentences at most.' },
          issue: { type: 'string', description: 'Short cause label, e.g. "Tension resolved early".' },
          why: { type: 'string', description: 'One sentence on why a viewer leaves here.' },
        },
        required: ['line', 'issue', 'why'],
      },
    },
    drivers: {
      type: 'object',
      properties: {
        open_loops: strengthSchema,
        struggle_journey: strengthSchema,
        curiosity_gap: strengthSchema,
        stakes: strengthSchema,
        visual_payoff: strengthSchema,
      },
      required: ['open_loops', 'struggle_journey', 'curiosity_gap', 'stakes', 'visual_payoff'],
    },
    avd_low: { type: 'number', description: 'Conservative low end of the predicted average view duration, as a percent.' },
    avd_high: { type: 'number', description: 'Realistic high end of that predicted band, as a percent.' },
    avd_reason: {
      type: 'string',
      description: 'Two sentences: why this band, and whether it clears the good target for this runtime.',
    },
    edits: {
      type: 'array',
      description: 'Exactly 3 concrete edits to lift retention.',
      items: {
        type: 'object',
        properties: {
          edit: { type: 'string', description: 'A surgical change naming the exact line, section or moment.' },
          why: { type: 'string', description: 'One sentence on the retention effect.' },
        },
        required: ['edit', 'why'],
      },
    },
  },
  required: [
    'tone_essay',
    'tone_reason',
    'hook_score',
    'hook_verdict',
    'hook_reason',
    'drop_offs',
    'drivers',
    'avd_low',
    'avd_high',
    'avd_reason',
    'edits',
  ],
};

const clampPercent = (value) => Math.max(0, Math.min(100, round1(Number(value) || 0)));

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    const script = String(body?.script || '').trim();
    const minutes = Number(body?.lengthMinutes);

    if (script.length < 300) {
      return Response.json({ error: 'Paste at least a few paragraphs of the script.' }, { status: 400 });
    }
    if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 240) {
      return Response.json({ error: 'Add the video length in minutes (1–240).' }, { status: 400 });
    }

    const truncated = script.length > MAX_SCRIPT_CHARS;
    const text = truncated ? script.slice(0, MAX_SCRIPT_CHARS) : script;
    const words = script.split(/\s+/).filter(Boolean).length;
    const targets = targetsFor(minutes);

    const base44 = createClientFromRequest(req);
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are a retention editor for faceless YouTube channels. You are given a video script and its intended runtime. Predict viewer behaviour from the writing alone. This is an ESTIMATE — never imply measured analytics.

VIDEO LENGTH: ${minutes} minutes (about ${words} words)
AVD TARGETS FOR THIS LENGTH: good = ${targets.good}%, great = ${targets.great}%

SCRIPT${truncated ? ' (truncated for length)' : ''}:
"""
${text}
"""

Judge the script on these six points and return them in the schema.

1. ENTERTAINMENT VS ESSAY — tone_essay / tone_reason. Flag it when the script reads like a school paper: grammatically correct, evenly paced, explaining at the viewer instead of performing for them. Good YouTube scripts are paced for entertainment and retention, not correctness. Raw AI output usually fails here — around one sentence per breath, motion, stakes and personality. Be blunt.

2. FIRST 30 SECONDS — hook_score (1-10), hook_verdict, hook_reason. Every video loses people in the first 30 seconds; the open has to earn the stay. Judge only the opening 30 seconds' worth of words (about 70-90 words). A concrete promise, a stake, motion, or an open loop = strong. Throat-clearing, self-introduction, "in this video we will", context first = weak.

3. PREDICTED DROP-OFF SPOTS — drop_offs, exactly 3. The three lines most likely to make a viewer leave. Quote each line VERBATIM from the script (shorten a long paragraph to the key sentence). In issue give a short cause label; in why say what the viewer does in that moment. Watch specifically for: tension resolved too early, an unsatisfying or unrealistic payoff, and shifting focus away from what the viewer came for — for example a POV "your life as X" script that switches to a different person near the end.

4. WHAT'S DRIVING RETENTION — drivers, all five rated strong / partial / missing with a one-line note. Open loops; struggle / journey arc; curiosity gap; stakes and negativity (people lean into risk and stakes); visual / chart payoffs. Say when a driver is absent rather than inventing one.

5. PREDICTED AVD BAND — avd_low, avd_high, avd_reason. A realistic band as percentages of the video watched for a ${minutes}-minute video with this script, then say whether it clears the good target of ${targets.good}%. Be conservative: most scripts land under the bar. Base it on the hook, the drop-off spots and which drivers are missing.

6. EDITS — edits, exactly 3. Concrete and surgical: name the exact line, beat or section to cut, move, rewrite or re-order, and the retention effect. No generic advice.

Judge only the writing. Do not comment on production quality, thumbnails, editing software or how many views it will get.`,
      response_json_schema: ANALYSIS_SCHEMA,
    });

    const avdLow = clampPercent(result?.avd_low);
    const avdHigh = Math.max(avdLow, clampPercent(result?.avd_high));
    const predicted = round1((avdLow + avdHigh) / 2);

    const drivers = DRIVER_LABELS.map(([key, label]) => {
      const entry = result?.drivers?.[key] || {};
      const strength = ['strong', 'partial', 'missing'].includes(entry.strength) ? entry.strength : 'missing';
      return { label, strength, note: String(entry.note || '').trim() };
    });

    const dropOffs = Array.isArray(result?.drop_offs)
      ? result.drop_offs
          .filter((item) => item && item.line)
          .slice(0, 3)
          .map((item) => ({
            line: String(item.line || '').trim(),
            issue: String(item.issue || '').trim(),
            why: String(item.why || '').trim(),
          }))
      : [];

    const edits = Array.isArray(result?.edits)
      ? result.edits
          .filter((item) => item && item.edit)
          .slice(0, 3)
          .map((item) => ({
            edit: String(item.edit || '').trim(),
            why: String(item.why || '').trim(),
          }))
      : [];

    const check = await base44.asServiceRole.entities.ScriptChecks.create({
      script_excerpt: script.slice(0, 1200),
      word_count: words,
      length_minutes: minutes,
      truncated,
      tone_essay: Boolean(result?.tone_essay),
      tone_reason: String(result?.tone_reason || ''),
      hook_score: Math.max(1, Math.min(10, Math.round(Number(result?.hook_score) || 0))),
      hook_verdict: ['Strong', 'Workable', 'Weak'].includes(result?.hook_verdict)
        ? result.hook_verdict
        : 'Workable',
      hook_reason: String(result?.hook_reason || ''),
      drop_offs: dropOffs,
      drivers,
      predicted_avd: predicted,
      avd_low: avdLow,
      avd_high: avdHigh,
      target_good: targets.good,
      target_great: targets.great,
      clears_good: predicted >= targets.good,
      avd_reason: String(result?.avd_reason || ''),
      edits,
      ai_model: 'automatic',
    });

    return Response.json({ check });
  } catch (error) {
    return Response.json(
      { error: error?.message || 'Could not analyse that script.' },
      { status: 500 }
    );
  }
}