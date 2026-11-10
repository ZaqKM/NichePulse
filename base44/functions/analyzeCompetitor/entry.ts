import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { medianOf, parseChannelInput, resolveChannel, yt } from '../../shared/youtube.ts';

const DAY = 86400000;
const MAX_AGE_PAGES = 8;
const SAMPLE_LIMIT = 50;
const BENT_SHARE = 0.7;
const DEFAULT_COST = 25;

const round2 = (value) => Math.round(value * 100) / 100;

function minutesFromDuration(iso) {
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(String(iso || ''));
  if (!match) return 0;
  const [, days, hours, minutes, seconds] = match;
  return (
    Number(days || 0) * 1440 +
    Number(hours || 0) * 60 +
    Number(minutes || 0) +
    Number(seconds || 0) / 60
  );
}

function money(medianViews, uploadsPerMonth, rpm, costPerVideo) {
  const monthlyViews = Math.round(medianViews * uploadsPerMonth);
  const monthlyRevenue = (monthlyViews / 1000) * rpm;
  const bentRevenue = monthlyRevenue * BENT_SHARE;
  const monthlyCost = costPerVideo * uploadsPerMonth;
  return {
    monthly_views: monthlyViews,
    monthly_revenue: round2(monthlyRevenue),
    bent_revenue: round2(bentRevenue),
    monthly_cost: round2(monthlyCost),
    monthly_profit: round2(bentRevenue - monthlyCost),
  };
}

async function scanUploads(playlistId, key) {
  let pageToken = '';
  let earliest = null;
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

    if (!data.nextPageToken) {
      capped = false;
      break;
    }
    pageToken = data.nextPageToken;
    capped = true;
  }

  return { earliest, capped, firstPage };
}

async function sampleVideos(videoIds, key) {
  if (!videoIds.length) return [];
  const data = await yt(
    'videos',
    { part: 'snippet,statistics,contentDetails', id: videoIds.join(','), maxResults: 50 },
    key
  );
  const byId = new Map((data.items || []).map((video) => [video.id, video]));

  return videoIds
    .map((id) => {
      const video = byId.get(id);
      if (!video) return null;
      return {
        id,
        title: video?.snippet?.title || 'Untitled',
        views: Number(video?.statistics?.viewCount || 0),
        published: video?.snippet?.publishedAt || null,
        minutes: minutesFromDuration(video?.contentDetails?.duration),
      };
    })
    .filter(Boolean);
}

async function analyseNiche(base44, channel, stats, titles) {
  const prompt = `You are a YouTube channel analyst writing a competitor revenue brief.

Real channel data pulled from the YouTube Data API:
- Channel: ${stats.name}${stats.handle ? ` (${stats.handle})` : ''}
- Subscribers: ${stats.subscribers ?? 'hidden'}
- Total views: ${stats.totalViews}
- Videos: ${stats.videoCount}
- Channel age: ${stats.ageDays} days
- Recent uploads sampled: ${stats.sampleSize}
- Median views per recent video: ${stats.medianViews}
- Uploads per month: ${stats.uploadsPerMonth}
- Average video length: ${stats.avgMinutes} minutes
- Share of sampled videos 8 minutes or longer (mid-roll ads available): ${stats.longFormPercent}%

Recent video titles:
${titles.map((title) => `- ${title}`).join('\n')}

Return the JSON fields:
- niche: the broad niche, 2-5 words.
- sub_niche: the specific sub-niche, 2-8 words.
- audience: who watches this — age range and spending power, one sentence.
- rpm_recommended: a defensible RPM in US dollars per 1,000 monetised long-form views for this audience. English long-form baseline is $2 to $5. Finance, business, software, legal, medical and other wealthy audiences run higher ($6 to $15). Kids, gaming, music, reaction and non-English audiences run lower ($0.5 to $2.5).
- rpm_low and rpm_high: the plausible band around that recommendation.
- rpm_reason: one sentence on why that band fits this audience.
- analysis: one plain-English paragraph of 110 to 160 words naming the niche and sub-niche, describing the audience, and explaining why the channel earns at that rate — audience wealth and age, videos of 8 minutes or more so mid-roll ads run, English-language ad demand, and upload consistency. Use the real numbers where they help. No bullet points, no markdown, no headings.`;

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: {
      type: 'object',
      properties: {
        niche: { type: 'string' },
        sub_niche: { type: 'string' },
        audience: { type: 'string' },
        rpm_recommended: { type: 'number' },
        rpm_low: { type: 'number' },
        rpm_high: { type: 'number' },
        rpm_reason: { type: 'string' },
        analysis: { type: 'string' },
      },
      required: [
        'niche',
        'sub_niche',
        'audience',
        'rpm_recommended',
        'rpm_low',
        'rpm_high',
        'rpm_reason',
        'analysis',
      ],
    },
  });

  return result || {};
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
    const base44 = createClientFromRequest(req);

    const rpmOverrideValue = Number(body?.rpmOverride);
    const hasRpmOverride = Number.isFinite(rpmOverrideValue) && rpmOverrideValue > 0;
    const costValue = Number(body?.costPerVideo);
    const costPerVideo = Number.isFinite(costValue) && costValue >= 0 ? costValue : DEFAULT_COST;

    // Recalculate an existing report with new assumptions — no re-fetch, no new LLM call.
    const reportId = String(body?.reportId || '').trim();
    if (reportId) {
      const existing = await base44.asServiceRole.entities.CompetitorReports.get(reportId).catch(
        (error) => (error?.status === 404 ? null : Promise.reject(error))
      );
      if (!existing) return Response.json({ error: 'That report no longer exists.' }, { status: 404 });

      const rpmUsed = hasRpmOverride ? rpmOverrideValue : Number(existing.rpm_base || existing.rpm_used || 3);
      const updated = await base44.asServiceRole.entities.CompetitorReports.update(reportId, {
        rpm_used: rpmUsed,
        rpm_auto: !hasRpmOverride,
        cost_per_video: costPerVideo,
        ...money(Number(existing.median_views || 0), Number(existing.uploads_per_month || 0), rpmUsed, costPerVideo),
      });
      return Response.json({ report: updated });
    }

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
    if (!channel) return Response.json({ error: 'No channel found for that URL.' }, { status: 404 });

    const uploadsPlaylistId = channel?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsPlaylistId) {
      return Response.json({ error: 'This channel has no public uploads to measure.' }, { status: 400 });
    }

    const { earliest, capped, firstPage } = await scanUploads(uploadsPlaylistId, key);
    if (!earliest) {
      return Response.json({ error: 'This channel has no public uploads to measure.' }, { status: 400 });
    }

    const recentIds = firstPage
      .map((item) => item?.contentDetails?.videoId)
      .filter(Boolean)
      .slice(0, SAMPLE_LIMIT);

    const videos = await sampleVideos(recentIds, key);
    if (!videos.length) {
      return Response.json({ error: 'Could not read any of this channel’s recent uploads.' }, { status: 400 });
    }

    const medianViews = medianOf(videos.map((video) => video.views));
    const published = videos.map((video) => new Date(video.published).getTime()).filter(Number.isFinite);
    const newest = Math.max(...published);
    const oldestInSample = Math.min(...published);
    const spanDays = videos.length > 1 ? (newest - oldestInSample) / DAY : 0;
    const windowDays = Math.max(spanDays, 30);
    const uploadsPerMonth = Math.max(
      0.1,
      Number(((videos.length / windowDays) * 30.44).toFixed(1))
    );

    const durations = videos.map((video) => video.minutes).filter((value) => value > 0);
    const avgMinutes = durations.length
      ? Number((durations.reduce((sum, value) => sum + value, 0) / durations.length).toFixed(1))
      : 0;
    const longForm = videos.filter((video) => video.minutes >= 8).length;
    const longFormShare = videos.length ? Number((longForm / videos.length).toFixed(4)) : 0;

    const subscribersRaw = channel?.statistics?.hiddenSubscriberCount
      ? null
      : Number(channel?.statistics?.subscriberCount || 0);
    const ageDays = Math.round((Date.now() - new Date(earliest).getTime()) / DAY);

    const stats = {
      name: channel?.snippet?.title || 'Unknown channel',
      handle: channel?.snippet?.customUrl || '',
      subscribers: subscribersRaw,
      totalViews: Number(channel?.statistics?.viewCount || 0),
      videoCount: Number(channel?.statistics?.videoCount || 0),
      ageDays,
      sampleSize: videos.length,
      medianViews: Math.round(medianViews),
      uploadsPerMonth,
      avgMinutes,
      longFormPercent: Math.round(longFormShare * 100),
    };

    const titles = videos.slice(0, 25).map((video) => video.title);
    const insight = await analyseNiche(base44, channel, stats, titles);

    const rpmBase = Number(insight?.rpm_recommended) > 0 ? Number(insight.rpm_recommended) : 3;
    const rpmUsed = hasRpmOverride ? rpmOverrideValue : rpmBase;

    const report = await base44.asServiceRole.entities.CompetitorReports.create({
      channel_url: rawUrl,
      youtube_channel_id: channel.id,
      channel_name: stats.name,
      channel_handle: stats.handle,
      thumbnail_url: channel?.snippet?.thumbnails?.medium?.url || channel?.snippet?.thumbnails?.default?.url || '',
      subscribers: subscribersRaw ?? 0,
      subscribers_hidden: subscribersRaw === null,
      total_views: stats.totalViews,
      video_count: stats.videoCount,
      first_upload_date: earliest,
      channel_age_days: ageDays,
      age_capped: capped,
      sample_size: videos.length,
      median_views: stats.medianViews,
      uploads_per_month: uploadsPerMonth,
      avg_duration_minutes: avgMinutes,
      long_form_share: longFormShare,
      niche: String(insight?.niche || '').trim(),
      sub_niche: String(insight?.sub_niche || '').trim(),
      audience: String(insight?.audience || '').trim(),
      rpm_base: round2(rpmBase),
      rpm_used: round2(rpmUsed),
      rpm_low: round2(Number(insight?.rpm_low) || rpmBase * 0.7),
      rpm_high: round2(Number(insight?.rpm_high) || rpmBase * 1.4),
      rpm_auto: !hasRpmOverride,
      rpm_reason: String(insight?.rpm_reason || '').trim(),
      cost_per_video: costPerVideo,
      ...money(stats.medianViews, uploadsPerMonth, rpmUsed, costPerVideo),
      analysis: String(insight?.analysis || '').trim(),
      ai_model: 'automatic',
    });

    return Response.json({ report });
  } catch (error) {
    const status = error?.status === 403 || error?.status === 429 ? 502 : 500;
    return Response.json({ error: error?.message || 'Could not analyse that channel.' }, { status });
  }
}