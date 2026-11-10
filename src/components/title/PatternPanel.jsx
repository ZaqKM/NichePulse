function compactViews(value) {
  const views = Number(value) || 0;
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(views >= 10_000_000 ? 0 : 1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(views >= 100_000 ? 0 : 1)}K`;
  return String(views);
}

export default function PatternPanel({ check }) {
  const patterns = check.patterns || [];
  const competitors = (check.competitors || []).slice(0, 5);

  if (!patterns.length && !competitors.length) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          What the top 10 do
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
          for “{check.search_query}”
        </span>
      </div>

      {check.pattern_total > 0 && (
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          Your title already uses{" "}
          <span className="font-medium text-foreground">
            {check.pattern_matches} of {check.pattern_total}
          </span>{" "}
          patterns the winners share.
        </p>
      )}

      {patterns.length > 0 && (
        <ul className="mt-4 divide-y divide-border">
          {patterns.map((pattern) => {
            const width = Math.max(6, Math.round((pattern.count / (pattern.of || 10)) * 100));
            return (
              <li key={pattern.label} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] font-medium">{pattern.label}</span>
                  <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                    {pattern.count}/{pattern.of} titles
                  </span>
                </div>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-foreground/70" style={{ width: `${width}%` }} />
                </div>
                {pattern.example && (
                  <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                    “{pattern.example}”
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {competitors.length > 0 && (
        <div className="mt-4 border-t border-border pt-3">
          <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
            The results it was judged against
          </div>
          <ul className="mt-2 space-y-1.5">
            {competitors.map((video, index) => (
              <li key={`${index}-${video.title}`} className="flex items-baseline gap-2.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground/60">
                  {compactViews(video.views)}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">
                  {video.title}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}