import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const API = 'https://www.googleapis.com/youtube/v3';
const VISION_MODEL = 'gemini_3_8_flash';

const RULES = `THUMBNAIL RULES (score each 0-100):

1. SUBJECTS: 1-2 distinct subjects maximum. A uniform crowd (same colours, same outfit, same role) counts as ONE subject. 3+ distinct subjects = too cluttered, score low.

2. TAKE UP SPACE: subjects should be as large as possible in frame. Nothing important cut off by the edges. No dead/empty space. Apply the "90-year-old grandma on a tiny dim phone" test: is every important element big enough to read at roughly 168 pixels wide? If something needed to understand the image is tiny, score low.

3. COLOUR STRATEGY: one subject should use about 2 colours (the subject plus an opposite/contrasting background). Two subjects should use about 3 colours forming a triangle on the colour wheel. Flag low contrast: the subject's colour sitting next to its neighbour on the wheel (e.g. red on orange) is a fail; a strong opposite (e.g. yellow on deep blue) is a pass.

4. TEXT: read the on-image text EXACTLY as written. Only report text baked into the image, never the video title, channel name or UI.`;

const VISION_SCHEMA = {
  type: 'object',
  properties: {
    guessed_topic: {
      type: 'string',
      description: 'What topic this video is about, guessed from the image ALONE, in one short sentence.',
    },
    text_read: { type: 'string', description: 'The on-image text exactly as written. Empty string if there is none.' },
    subject_count: { type: 'number', description: 'Distinct subjects, treating a uniform crowd as one.' },
    subject_summary: { type: 'string', description: 'Who or what the subjects are, briefly.' },
    subjects_score: { type: 'number' },
    subjects_reason: { type: 'string' },
    scale_score: { type: 'number' },
    scale_reason: { type: 'string' },
    color_score: { type: 'number' },
    color_reason: { type: 'string' },
    colors_detected: { type: 'array', items: { type: 'string' } },
    top_fix: { type: 'string', description: 'The single highest-impact fix for this thumbnail.' },
  },
  required: [
    'guessed_topic',
    'text_read',
    'subject_count',
    'subject_summary',
    'subjects_score',
    'subjects_reason',
    'scale_score',
    'scale_reason',
    'color_score',
    'color_reason',
    'colors_detected',
    'top_fix',
  ],
};

const COMPARE_SCHEMA = {
  type: 'object',
  properties: {
    guess_match: { type: 'string', enum: ['yes', 'close', 'no'] },
    golden_score: { type: 'number' },
    golden_reason: { type: 'string' },
    text_restates_title: { type: 'boolean' },
  },
  required: ['guess_match', 'golden_score', 'golden_reason', 'text_restates_title'],
};

function parseVideoId(raw) {
  const input = String(raw || '').trim();
  if (!input) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) return input;

  let url;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0];
    return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : null;
  }
  if (!/youtube\.com$|youtube-nocookie\.com$/.test(host)) return null;

  const fromQuery = url.searchParams.get('v');
  if (fromQuery && /^[A-Za-z0-9_-]{11}$/.test(fromQuery)) return fromQuery;

  const parts = url.pathname.split('/').filter(Boolean);
  const kind = parts[0];
  if ((kind === 'shorts' || kind === 'embed' || kind === 'live' || kind === 'v') && parts[1]) {
    return /^[A-Za-z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
  }
  return null;
}

async function fetchVideo(videoId, key) {
  const url = new URL(`${API}/videos`);
  url.searchParams.set('key', key);
  url.searchParams.set('part', 'snippet');
  url.searchParams.set('id', videoId);
  const response = await fetch(url.toString(), { signal: AbortSignal.timeout(12000) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || `YouTube API error (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return (data.items || [])[0] || null;
}

function thumbCandidates(thumbs) {
  const order = ['maxres', 'standard', 'high', 'medium', 'default'];
  return order.map((name) => thumbs?.[name]?.url).filter(Boolean);
}

export default async function (req) {
  try {
    const key = secrets.get('YOUTUBE_API_KEY');
    if (!key) {
      return Response.json({ error: 'The YouTube API key is not set for this app yet.' }, { status: 500 });
    }

    const body = await req.json().catch(() => ({}));
    const rawUrl = String(body?.videoUrl || '').trim();
    if (!rawUrl) return Response.json({ error: 'Paste a YouTube video URL first.' }, { status: 400 });

    const videoId = parseVideoId(rawUrl);
    if (!videoId) {
      return Response.json(
        { error: 'That does not look like a video URL. Try youtube.com/watch?v=… or youtu.be/…' },
        { status: 400 }
      );
    }

    const video = await fetchVideo(videoId, key);
    if (!video) return Response.json({ error: 'No video found for that URL.' }, { status: 404 });

    const title = video?.snippet?.title || 'Untitled';
    const channelName = video?.snippet?.channelTitle || '';
    const candidates = thumbCandidates(video?.snippet?.thumbnails);
    if (!candidates.length) {
      return Response.json({ error: 'That video has no readable thumbnail.' }, { status: 404 });
    }

    const base44 = createClientFromRequest(req);

    // The AI needs a file URL it can actually open, so the image is rehosted first.
    let uploaded = null;
    for (const candidate of candidates) {
      try {
        const imageRes = await fetch(candidate, { signal: AbortSignal.timeout(15000) });
        if (!imageRes.ok) continue;
        const contentType = imageRes.headers.get('content-type') || 'image/jpeg';
        if (!contentType.startsWith('image/')) continue;
        const bytes = await imageRes.arrayBuffer();
        const file = new File([bytes], 'thumbnail.jpg', { type: contentType });
        const result = await base44.asServiceRole.integrations.Core.UploadPublicFile({ file });
        if (result?.file_url) {
          uploaded = { file_url: result.file_url, source_url: candidate };
          break;
        }
      } catch {
        continue;
      }
    }

    if (!uploaded) {
      return Response.json({ error: 'Could not download that video’s thumbnail.' }, { status: 502 });
    }

    const vision = await base44.asServiceRole.integrations.Core.InvokeLLM({
      model: VISION_MODEL,
      file_urls: [uploaded.file_url],
      prompt: `You are judging a YouTube thumbnail. Look at the attached image carefully.

IMPORTANT: You are deliberately NOT being told the video's title or channel. Do not ask for it. Judge only what is visible.

${RULES}

First, silently answer: what is this video about, based on the image alone? Put that in guessed_topic.

Then score the image against the three visible rules (subjects, take-up-space, colour strategy), quoting what you actually see as evidence. Be strict and specific — name colours, count subjects, say what is cut off or tiny.

Finally give the single highest-impact fix in top_fix.

Report the on-image text exactly as written in text_read (empty string if none). Never invent text.`,
      response_json_schema: VISION_SCHEMA,
    });

    const compare = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `A stranger saw only a YouTube thumbnail and guessed the video's topic.

Their blind guess: "${vision?.guessed_topic || ''}"
What the thumbnail image showed, subject-wise: "${vision?.subject_summary || ''}"
Text baked into the thumbnail: "${vision?.text_read || ''}"

The real video title: "${title}"

Judge the GOLDEN RULE: could someone who only saw that thumbnail understand what this video is about, matching the real title?
- "yes": the guess lands on the same subject and angle. golden_score 85-100.
- "close": same general subject, different angle or missing the specific hook. golden_score 45-80.
- "no": a stranger would not know what this video is about, or would predict something else. golden_score 0-40. This is the #1 thumbnail failure.
Explain briefly in golden_reason, referencing the guess and the title.

Also decide text_restates_title: does the on-image text simply restate or reword the real title? Supporting context the title cannot give (e.g. "Day 29", "Before/After", "I quit") is NOT restating. Empty text is not restating.`,
      response_json_schema: COMPARE_SCHEMA,
    });

    const textRead = String(vision?.text_read || '').trim();
    const words = textRead ? textRead.split(/\s+/).filter(Boolean) : [];
    const tooMany = words.length > 3;
    const restates = Boolean(compare?.text_restates_title);

    let textScore;
    let textReason;
    if (tooMany) {
      textScore = 10;
      textReason = `${words.length} words on the image. More than 3 is a fail — the thumbnail is being read instead of glanced at.`;
    } else if (restates) {
      textScore = 20;
      textReason = `"${textRead}" just restates the title. Text should add context the title can't give, or be dropped.`;
    } else if (!words.length) {
      textScore = 95;
      textReason = 'No on-image text. The image carries it alone, which is the cleanest case.';
    } else {
      textScore = 90;
      textReason = `"${textRead}" — ${words.length} word${words.length === 1 ? '' : 's'}, supporting context rather than a repeat of the title.`;
    }

    const clamp = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
    const goldenScore = clamp(compare?.golden_score);
    const subjectsScore = clamp(vision?.subjects_score);
    const scaleScore = clamp(vision?.scale_score);
    const colorScore = clamp(vision?.color_score);

    const overallScore = Math.round(
      goldenScore * 0.4 + textScore * 0.15 + subjectsScore * 0.15 + scaleScore * 0.15 + colorScore * 0.15
    );
    const verdict = overallScore >= 80 ? 'Strong' : overallScore >= 55 ? 'Solid' : 'Weak';

    const check = await base44.asServiceRole.entities.ThumbnailChecks.create({
      video_url: rawUrl,
      video_id: videoId,
      video_title: title,
      channel_name: channelName,
      thumbnail_url: uploaded.source_url,
      image_url: uploaded.file_url,
      golden_score: goldenScore,
      golden_reason: compare?.golden_reason || '',
      guessed_topic: vision?.guessed_topic || '',
      guess_match: ['yes', 'close', 'no'].includes(compare?.guess_match) ? compare.guess_match : 'no',
      text_read: textRead,
      text_word_count: words.length,
      text_restates_title: restates,
      text_score: textScore,
      text_reason: textReason,
      subject_count: Number(vision?.subject_count || 0),
      subjects_score: subjectsScore,
      subjects_reason: vision?.subjects_reason || '',
      scale_score: scaleScore,
      scale_reason: vision?.scale_reason || '',
      color_score: colorScore,
      color_reason: vision?.color_reason || '',
      colors_detected: Array.isArray(vision?.colors_detected) ? vision.colors_detected.slice(0, 6) : [],
      overall_score: overallScore,
      verdict,
      top_fix: vision?.top_fix || '',
      ai_model: VISION_MODEL,
    });

    return Response.json({ check, subject_summary: vision?.subject_summary || '' });
  } catch (error) {
    const status = error?.status === 403 || error?.status === 429 ? 502 : 500;
    return Response.json({ error: error?.message || 'Could not validate that thumbnail.' }, { status });
  }
}