import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

// YouTube's own player endpoint, asked as the iOS app client. Caption tracks
// served this way stay readable from a server, which the plain timedtext URLs
// no longer do. The matching client headers are required on the track download.
const IOS_UA = 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X)';
const IOS_CLIENT = {
  client: {
    clientName: 'IOS',
    clientVersion: '20.10.4',
    deviceMake: 'Apple',
    deviceModel: 'iPhone16,2',
    osName: 'iPhone',
    osVersion: '18.3.2.22D82',
    hl: 'en',
    gl: 'US',
  },
};
const IOS_HEADERS = {
  'Content-Type': 'application/json',
  'User-Agent': IOS_UA,
  'Accept-Language': 'en-US,en;q=0.9',
  'X-Youtube-Client-Name': '5',
  'X-Youtube-Client-Version': '20.10.4',
};

// Last-resort mirrors: only instances that still proxy a readable caption file.
const PIPED_INSTANCES = ['https://api.piped.private.coffee', 'https://pipedapi.ducks.party'];

// Entity text fields reject anything past 20,000 characters, so the saved record
// keeps the opening of very long tracks. The full text still goes back to the page.
const MAX_SAVED_CHARS = 18000;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, code) => {
    if (code[0] === '#') {
      const hex = code[1] === 'x' || code[1] === 'X';
      const value = parseInt(hex ? code.slice(2) : code.slice(1), hex ? 16 : 10);
      return Number.isFinite(value) ? String.fromCodePoint(value) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

function extractVideoId(input) {
  const value = String(input || '').trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;

  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/(?:shorts|embed|live|v)\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function trackLabel(track) {
  const name = track?.name?.simpleText || track?.name?.runs?.[0]?.text;
  return String(name || track?.languageCode || 'en').trim();
}

// Manual English first, then any manual track, then English auto-captions,
// then any auto-captions, then whatever is left.
function pickTrack(tracks) {
  const score = (track) => {
    const lang = String(track?.languageCode || '');
    const manual = track?.kind !== 'asr';
    const english = /^en/i.test(lang);
    if (manual && english) return 4;
    if (manual) return 3;
    if (english) return 2;
    return 1;
  };
  return [...tracks].sort((a, b) => score(b) - score(a))[0];
}

function captionLines(raw) {
  const body = raw.trim();
  if (!body) return [];

  if (body.startsWith('{')) {
    try {
      const json = JSON.parse(body);
      return (json?.events || [])
        .map((event) => (event.segs || []).map((seg) => seg.utf8 || '').join(''))
        .map((line) => line.replace(/\s+/g, ' ').trim())
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  const blocks = [...body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((match) => match[1]);
  const source = blocks.length
    ? blocks
    : [...body.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/gi)].map((match) => match[1]);

  return source
    .map((block) =>
      decodeEntities(block.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ''))
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter(Boolean);
}

function toParagraphs(lines) {
  if (!lines.length) return '';
  const text = lines.join(' ').replace(/\s+/g, ' ').trim();

  // Punctuated tracks read best regrouped into sentences; raw ASR tracks have no
  // punctuation, so they are chunked by cue instead.
  if (!/[.!?]/.test(text)) {
    const chunks = [];
    for (let index = 0; index < lines.length; index += 10) {
      chunks.push(lines.slice(index, index + 10).join(' '));
    }
    return chunks.join('\n\n');
  }

  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const paragraphs = [];
  for (let index = 0; index < sentences.length; index += 3) {
    paragraphs.push(sentences.slice(index, index + 3).join(' '));
  }
  return paragraphs.join('\n\n');
}

async function readTrack(url, headers) {
  for (const target of [`${url}&fmt=json3`, url]) {
    const response = await fetch(target, { headers, signal: AbortSignal.timeout(20000) });
    if (!response.ok) continue;
    const text = toParagraphs(captionLines(await response.text()));
    if (text && text.length >= 40) return text;
  }
  return null;
}

async function fromYoutube(videoId) {
  const response = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
    method: 'POST',
    headers: IOS_HEADERS,
    body: JSON.stringify({ context: IOS_CLIENT, videoId, contentCheckOk: true, racyCheckOk: true }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) return { captions: null, reason: null };

  const data = await response.json();
  const details = data?.videoDetails || {};
  const playability = data?.playabilityStatus || {};
  const tracks = (data?.captions?.playerCaptionsTracklistRenderer?.captionTracks || []).filter(
    (track) => track && track.baseUrl
  );

  const meta = {
    title: String(details.title || '').trim(),
    channel: String(details.author || '').trim(),
  };

  if (!tracks.length) {
    return { captions: null, meta, reason: String(playability.reason || '').trim() };
  }

  const track = pickTrack(tracks);
  const text = await readTrack(track.baseUrl, IOS_HEADERS);
  if (!text) return { captions: null, meta, reason: String(playability.reason || '').trim() };

  return {
    captions: { text, language: trackLabel(track), title: meta.title, channel: meta.channel },
    meta,
    reason: null,
  };
}

async function fromPiped(videoId) {
  for (const base of PIPED_INSTANCES) {
    try {
      const response = await fetch(`${base}/streams/${videoId}`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) continue;

      const data = await response.json();
      const subtitles = Array.isArray(data?.subtitles)
        ? data.subtitles.filter((item) => item && item.url)
        : [];
      if (!subtitles.length) continue;

      const track = pickTrack(subtitles);
      const text = await readTrack(track.url, { 'User-Agent': 'Mozilla/5.0' });
      if (!text) continue;

      return {
        text,
        language: track.name || track.code || 'en',
        title: String(data?.title || '').trim(),
        channel: String(data?.uploader || '').trim(),
      };
    } catch {
      // try the next mirror
    }
  }
  return null;
}

async function videoMeta(videoId, apiKey) {
  if (!apiKey) return null;
  try {
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${apiKey}`,
      { signal: AbortSignal.timeout(10000) }
    );
    if (!response.ok) return null;
    const data = await response.json();
    const item = data?.items?.[0];
    if (!item) return null;
    return {
      title: String(item?.snippet?.title || '').trim(),
      channel: String(item?.snippet?.channelTitle || '').trim(),
    };
  } catch {
    return null;
  }
}

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    const videoUrl = String(body?.videoUrl || '').trim();
    const videoId = extractVideoId(videoUrl);

    if (!videoId) {
      return Response.json(
        { error: 'Paste a YouTube video link — youtube.com/watch?v=… , youtu.be/… or a Shorts link.' },
        { status: 400 }
      );
    }

    const apiKey = secrets.get('YOUTUBE_API_KEY');
    const youtube = await fromYoutube(videoId);
    const captions = youtube.captions || (await fromPiped(videoId));
    const meta = youtube.meta || (await videoMeta(videoId, apiKey));

    if (!captions) {
      const reason = youtube.reason;
      const blocked = /private|sign in|age/i.test(reason || '');
      return Response.json(
        {
          error: blocked
            ? `YouTube would not serve this video's captions (${reason}). Private and age-restricted videos can't be transcribed.`
            : 'YouTube served no readable caption track for this video. It has captions turned off, or they are only available to signed-in viewers.',
        },
        { status: 422 }
      );
    }

    const transcript = captions.text;
    const words = transcript.split(/\s+/).filter(Boolean).length;
    const base44 = createClientFromRequest(req);

    const record = await base44.asServiceRole.entities.Transcripts.create({
      video_url: `https://www.youtube.com/watch?v=${videoId}`,
      video_id: videoId,
      video_title: meta?.title || captions.title || `YouTube video ${videoId}`,
      channel_name: meta?.channel || captions.channel || '',
      language: captions.language,
      transcript: transcript.slice(0, MAX_SAVED_CHARS),
      word_count: words,
      char_count: transcript.length,
      truncated: transcript.length > MAX_SAVED_CHARS,
    });

    return Response.json({ transcript: { ...record, transcript } });
  } catch (error) {
    return Response.json(
      { error: error?.message || 'Could not read that transcript.' },
      { status: 500 }
    );
  }
}