const trimZero = (s) => s.replace(/\.0$/, "");

export function formatViews(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  const v = Number(n);
  if (v >= 1_000_000_000) return `${trimZero((v / 1_000_000_000).toFixed(1))}B`;
  if (v >= 1_000_000) return `${trimZero((v / 1_000_000).toFixed(1))}M`;
  if (v >= 1_000) return `${trimZero((v / 1_000).toFixed(1))}K`;
  return new Intl.NumberFormat("en-US").format(v);
}

export function formatFull(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  return new Intl.NumberFormat("en-US").format(Math.round(Number(n)));
}

export function formatPercent(ratio) {
  if (ratio === null || ratio === undefined || Number.isNaN(Number(ratio))) return "0%";
  return `${Math.round(Number(ratio) * 100)}%`;
}

export function formatDate(input) {
  if (!input) return "—";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatAge(days) {
  if (days === null || days === undefined || Number.isNaN(Number(days))) return "—";
  const d = Number(days);
  if (d < 1) return "under a day";
  if (d === 1) return "1 day";
  if (d < 14) return `${Math.round(d)} days`;
  if (d < 60) return `${Math.round(d / 7)} weeks`;
  if (d < 365) return `${Math.round(d / 30)} months`;
  return `${(d / 365).toFixed(1).replace(/\.0$/, "")} years`;
}

export function timeAgo(input) {
  if (!input) return "—";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return "—";
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(input);
}