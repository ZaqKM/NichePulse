// Shared YouTube Data API helpers — imported by every channel-reading function.
export const API = 'https://www.googleapis.com/youtube/v3';
export const CHANNEL_PARTS = 'snippet,contentDetails,statistics';

export function parseChannelInput(raw) {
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

export async function yt(path, params, key) {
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

export async function resolveChannel(parsed, key) {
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

export function medianOf(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}