import { cn } from "@/lib/utils";
import { formatPercent, formatViews } from "@/lib/format";
import SectionLabel from "@/components/SectionLabel";

export default function ViewsStats({ validation }) {
  const median = validation.median_views || 0;
  const mean = validation.mean_views || 0;
  const ratio = median > 0 ? mean / median : 0;

  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6">
      <SectionLabel>Typical views</SectionLabel>

      <div className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            Median
          </div>
          <div className="mt-1 font-heading text-[30px] font-semibold leading-none tracking-tight tabular-nums">
            {formatViews(median)}
          </div>
        </div>
        <div className="border-l border-border pl-4">
          <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            Average
          </div>
          <div className="mt-1 font-heading text-[30px] font-semibold leading-none tracking-tight tabular-nums text-muted-foreground">
            {formatViews(mean)}
          </div>
        </div>
      </div>

      <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
        The average runs {ratio.toFixed(1)}× the median — a few hits inflate it. Every grade here is
        computed on the median.
      </p>

      <div className="mt-auto flex items-center gap-2 pt-5 text-[12px]">
        <span
          className={cn(
            "h-1.5 w-1.5 shrink-0 rounded-full",
            validation.consistency_pass ? "bg-emerald-500" : "bg-rose-500"
          )}
        />
        <span className="text-muted-foreground">
          {validation.underperformer_count} of {validation.sample_size} under{" "}
          {formatViews(median / 3)} ({formatPercent(validation.underperformer_ratio)})
        </span>
      </div>
    </section>
  );
}