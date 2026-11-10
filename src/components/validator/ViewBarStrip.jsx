import { cn } from "@/lib/utils";
import { formatFull, formatViews } from "@/lib/format";
import SectionLabel from "@/components/SectionLabel";

export default function ViewBarStrip({ videos = [], median = 0 }) {
  const sorted = [...videos].sort(
    (a, b) => new Date(a.published_at).getTime() - new Date(b.published_at).getTime()
  );
  if (!sorted.length) return null;

  const max = Math.max(median || 0, ...sorted.map((v) => v.view_count || 0), 1);
  const third = median / 3;
  const medianPct = Math.min(100, (median / max) * 100);
  const thirdPct = Math.min(100, (third / max) * 100);

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-heading text-[14px] font-semibold tracking-tight">Recent uploads</h3>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
          oldest → newest · {sorted.length} videos
        </span>
      </div>

      <div className="mt-9">
        <div className="relative h-40">
          <div className="absolute inset-0 z-0 flex items-end gap-[3px]">
            {sorted.map((v) => {
              const height = Math.max(2, ((v.view_count || 0) / max) * 100);
              return (
                <div
                  key={v.video_id}
                  className="group relative flex-1"
                  style={{ height: `${height}%` }}
                  title={`${v.title} — ${formatFull(v.view_count)} views${v.is_collab ? " (collab)" : ""}`}
                >
                  <div
                    className={cn(
                      "h-full w-full rounded-t-[3px] transition-opacity group-hover:opacity-80",
                      v.is_underperformer || v.is_underperformer === undefined
                        ? v.is_underperformer
                          ? "bg-rose-500"
                          : v.is_collab
                            ? "bg-foreground/35"
                            : "bg-foreground/75"
                        : "bg-foreground/75"
                    )}
                  />
                </div>
              );
            })}
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-foreground/40"
            style={{ bottom: `${medianPct}%` }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-rose-400/80"
            style={{ bottom: `${thirdPct}%` }}
          />

          <div
            className="pointer-events-none absolute right-0 z-20 -translate-y-1/2 rounded bg-card/90 px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-foreground/70"
            style={{ bottom: `${medianPct}%` }}
          >
            median {formatViews(median)}
          </div>
          <div
            className="pointer-events-none absolute right-0 z-20 -translate-y-1/2 rounded bg-card/90 px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-rose-600 dark:text-rose-400"
            style={{ bottom: `${thirdPct}%` }}
          >
            1/3 line {formatViews(third)}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-foreground/75" />
            in range
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-rose-500" />
            under 1/3 of median
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-foreground/35" />
            collab post
          </span>
        </div>
      </div>
    </section>
  );
}