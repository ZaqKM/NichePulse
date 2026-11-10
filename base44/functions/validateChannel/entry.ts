import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

const API = 'https://www.googleapis.com/youtube/v3';
const DAY = 86400000;
const SAMPLE_SIZE = 20;
const MAX_AGE_PAGES = 8;
const CUTOFF_DAYS = 92;

const CHANNEL_PARTS = 'snippet,contentDetails,statistics';
const COLLAB_TITLE = /(\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bcollab\b|\bcollaboration\b|@[A-Za-z0-9._-]{3,}|\bw\/\s)/i;

function parseChannelInput(raw) {
  const input = String(raw || '').trim();
  if (!input) return null;
  if (/^UC[\w-]{20,}$/.test(input)) return { type: 'id', value: input };

  let path = input;
  if (/youtube\.com|youtu\.be/i.test(input) || /^https?:\/\//i.test(input)) {
    try {
      const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
      path = url.pathname;
    } catch {
      return null;
    }
  }

  const parts = path.split('/').filter(Boolean);
  if (!parts.length) return null;
  const [head, second] = parts;
  if (head === 'channel' && second) return { type: 'id', value: second };
  if (head === 'c' && second) return { type: 'handle', value: `@${second}` };
  if (head === 'user' && second) return { type: 'username', value: second };
  if (head.startsWith('@')) return { type: 'handle', value: head };
  if (parts.length === 1) return { type: 'handle', value: `@${head}` };
  return null;
}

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

async function resolveChannel(parsed, key) {
  let items = [];

  if (parsed.type === 'id') {
    items = (await yt('channels', { part: CHANNEL_PARTS, id: parsed.value }, key)).items || [];
  } else if (parsed.type === 'handle') {
    items = (await yt('channels', { part: CHANNEL_PARTS, forHandle: parsed.value }, key)).items || [];
    if (!items.length) {
      const legacy = parsed.value.replace(/^@/, '');
      items = (await yt('channels', { part: CHANNEL_PARTS, forUsername: legacy }, key)).items || [];
    }
  } else if (parsed.type === 'username') {
    items = (await yt('channels', { part: CHANNEL_PARTS, forUsername: parsed.value }, key)).items || [];
  }

  if (!items.length) {
    const query = parsed.value.replace(/^@/, '');
    const found = await yt('search', { part: 'snippet', type: 'channel', q: query, maxResults: 1 }, key);
    const id = found?.items?.[0]?.id?.channelId;
    if (id) items = (await yt('channels', { part: CHANNEL_PARTS, id }, key)).items || [];
  }

  return items[0] || null;
}

async function scanUploads(playlistId, key) {
  let pageToken = '';
  let earliest = null;
  let scanned = 0;
  let capped = false;
  let firstPage = [];

  for (let page = 0; page < MAX_AGE_PAGES; page += 1) {
    const data = await yt(
      'playlistItems',
      { part: 'contentDetails', playlistId, maxResults: 50, pageToken },
      key
    );
    const items = data.items || [];
    if (page === 0) firstPage = items;

    items.forEach((item) => {
      const published = item?.contentDetails?.videoPublishedAt;
      if (published && (!earliest || published < earliest)) earliest = published;
    });

    scanned += items.length;

    if (!data.nextPageToken) break;
    if (earliest && Date.now() - new Date(earliest).getTime() > CUTOFF_DAYS * DAY) {
      capped = true;
      break;
    }
    pageToken = data.nextPageToken;
  }

  return { earliest, scanned, capped, firstPage };
}

async function fetchVideos(videoIds, key) {
  if (!videoIds.length) return [];
  const data = await yt(
    'videos',
    { part: 'snippet,statistics', id: videoIds.join(','), maxResults: 50 },
    key
  );
  const byId = new Map((data.items || []).map((video) => [video.id, video]));

  return videoIds
    .map((id) => {
      const video = byId.get(id);
      if (!video) return null;
      const title = video?.snippet?.title || 'Untitled';
      return {
        video_id: id,
        title,
        view_count: Number(video?.statistics?.viewCount || 0),
        published_at: video?.snippet?.publishedAt || null,
        is_collab: COLLAB_TITLE.test(title),
      };
    })
    .filter(Boolean);
}

function medianOf(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function gradeForAge(days) {
  if (days < 7) return 'S+';
  if (days < 14) return 'Amazing';
  if (days <= 60) return 'Great';
  if (days <= 90) return 'Maybe';
  return 'Fail';
}

async function detectVerified(channelId) {
  if (!channelId) return false;
  try {
    const response = await fetch(`https://www.youtube.com/channel/${channelId}`, {
      headers: {
        'user-agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'accept-language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return false;
    const html = await response.text();
    return html.includes('BADGE_STYLE_TYPE_VERIFIED');
  } catch {
    return false;
  }
}

export default async function (req) {
  try {
    const key = secrets.get('YOUTUBE_API_KEY');
    if (!key) {
      return Response.json(
        { error: 'The YouTube API key is not set for this app yet.' },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawUrl = String(body?.channelUrl || '').trim();
    if (!rawUrl) return Response.json({ error: 'Paste a YouTube channel URL first.' }, { status: 400 });

    const parsed = parseChannelInput(rawUrl);
    if (!parsed) {
      return Response.json(
        { error: 'That does not look like a channel URL. Try youtube.com/@handle or a /channel/ link.' },
        { status: 400 }
      );
    }

    const channel = await resolveChannel(parsed, key);
    if (!channel) {
      return Response.json({ error: 'No channel found for that URL.' }, { status: 404 });
    }

    const uploadsPlaylistId = channel?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsPlaylistId) {
      return Response.json(
        { error: 'This channel has no public uploads to measure.' },
        { status: 400 }
      );
    }

    const { earliest, scanned, capped, firstPage } = await scanUploads(uploadsPlaylistId, key);
    if (!earliest) {
      return Response.json(
        { error: 'This channel has no public uploads to measure.' },
        { status: 400 }
      );
    }

    const recentIds = firstPage
      .map((item) => item?.contentDetails?.videoId)
      .filter(Boolean)
      .slice(0, SAMPLE_SIZE);

    const videos = await fetchVideos(recentIds, key);
    if (!videos.length) {
      return Response.json(
        { error: 'Could not read any of this channel’s recent uploads.' },
        { status: 400 }
      );
    }

    const views = videos.map((video) => video.view_count);
    const median = medianOf(views);
    const mean = views.reduce((sum, value) => sum + value, 0) / views.length;
    const third = median / 3;

    const marked = videos.map((video) => ({
      ...video,
      is_underperformer: video.view_count < third,
    }));

    const underperformers = marked.filter((video) => video.is_underperformer).length;
    const collabs = marked.filter((video) => video.is_collab).length;
    const underperformerRatio = underperformers / marked.length;
    const collabRatio = collabs / marked.length;
    const consistencyPass = underperformerRatio <= 0.3;

    const ageDays = Math.round((Date.now() - new Date(earliest).getTime()) / DAY);
    const ageGrade = gradeForAge(ageDays);
    const isVerified = await detectVerified(channel.id);

    const flags = [];
    if (isVerified) {
      flags.push(
        'The channel carries a verified check-mark. Established creators rarely publish genuinely faceless content.'
      );
    }
    if (collabRatio >= 0.3) {
      flags.push(
        `${collabs} of ${marked.length} recent uploads look like collabs. Those views may come from the guest’s audience, not the niche.`
      );
    }

    const overallGrade = ageGrade === 'Fail' || !consistencyPass ? 'Fail' : ageGrade;

    const base44 = createClientFromRequest(req);

    const validation = await base44.asServiceRole.entities.ChannelValidation.create({
      channel_url: rawUrl,
      youtube_channel_id: channel.id,
      channel_name: channel?.snippet?.title || 'Unknown channel',
      channel_handle: channel?.snippet?.customUrl || '',
      thumbnail_url: channel?.snippet?.thumbnails?.default?.url || '',
      first_upload_date: earliest,
      channel_age_days: ageDays,
      age_grade: ageGrade,
      age_capped: capped,
      uploads_scanned: scanned,
      sample_size: marked.length,
      median_views: median,
      mean_views: Math.round(mean),
      underperformer_count: underperformers,
      underperformer_ratio: Number(underperformerRatio.toFixed(4)),
      consistency_pass: consistencyPass,
      is_verified: isVerified,
      collab_video_count: collabs,
      collab_ratio: Number(collabRatio.toFixed(4)),
      warning_flags: flags,
      overall_grade: overallGrade,
    });

    const savedVideos = marked.map((video) => ({ ...video, validation_id: validation.id }));
    const created = await base44.asServiceRole.entities.ValidatedVideo.bulkCreate(savedVideos);

    return Response.json({ validation, videos: created });
  } catch (error) {
    const status = error?.status === 403 || error?.status === 429 ? 502 : 500;
    return Response.json(
      { error: error?.message || 'Could not validate that channel.' },
      { status }
    );
  }
}