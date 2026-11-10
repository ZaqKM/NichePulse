import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw } from "lucide-react";
import { formatViews, formatFull } from "@/lib/format";

const dollars = (value) =>
  `${Number(value) < 0 ? "-" : ""}$${Math.abs(Math.round(Number(value) || 0)).toLocaleString("en-US")}`;

const rpmText = (value) => `$${Number(value).toFixed(2)}`;

function Step({ index, title, math, value, tone }) {
  return (
    <div className="flex items-start gap-3 border-t border-border py-2.5 first:border-t-0 first:pt-0">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border font-mono text-[9px] text-muted-foreground">
        {index}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[12.5px] font-medium leading-snug">{title}</div>
        {math && (
          <div className="mt-0.5 break-words font-mono text-[10.5px] leading-relaxed text-muted-foreground">
            {math}
          </div>
        )}
      </div>
      <div
        className={`shrink-0 font-heading text-[13px] font-semibold tabular-nums ${
          tone === "loss" ? "text-rose-600 dark:text-rose-400" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export default function Estimated({ report, onRecalculate, recalculating }) {
  const [rpm, setRpm] = useState(String(report.rpm_used));
  const [cost, setCost] = useState(String(report.cost_per_video));

  useEffect(() => {
    setRpm(String(report.rpm_used));
    setCost(String(report.cost_per_video));
  }, [report.id, report.rpm_used, report.cost_per_video]);

  const dirty =
    Number(rpm) !== Number(report.rpm_used) || Number(cost) !== Number(report.cost_per_video);

  const positive = Number(report.monthly_profit) >= 0;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-[15px] font-semibold tracking-tight">
            Estimated — inferred, not from YouTube
          </h2>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
            money math, one step at a time
          </p>
        </div>
        <div className="text-right">
          <div
            className={`font-heading text-[24px] font-semibold leading-none tracking-tight tabular-nums ${
              positive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {dollars(report.monthly_profit)}
          </div>
          <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
            est. monthly profit
          </div>
        </div>
      </div>

      <div className="mt-4">
        <Step
          index="1"
          title={`RPM estimate — ${rpmText(report.rpm_used)} per 1,000 views`}
          math={`band ${rpmText(report.rpm_low)} – ${rpmText(report.rpm_high)} · ${
            report.rpm_auto ? "auto from the niche" : "your override"
          }`}
          value={report.rpm_auto ? "auto" : "you"}
        />
        <Step
          index="2"
          title="Monthly views ≈ typical views × uploads per month"
          math={`${formatFull(report.median_views)} × ${Number(report.uploads_per_month).toFixed(1)} = ${formatFull(
            report.monthly_views
          )} views`}
          value={formatViews(report.monthly_views)}
        />
        <Step
          index="3"
          title="Their revenue = (monthly views ÷ 1,000) × RPM"
          math={`(${formatFull(report.monthly_views)} ÷ 1,000) × ${rpmText(report.rpm_used)}`}
          value={dollars(report.monthly_revenue)}
        />
        <Step
          index="4"
          title="70% rule — your bent version earns 70% of that"
          math={`${dollars(report.monthly_revenue)} × 0.70`}
          value={dollars(report.bent_revenue)}
        />
        <Step
          index="5"
          title="Video cost"
          math={`${dollars(report.cost_per_video)} × ${Number(report.uploads_per_month).toFixed(1)} uploads`}
          value={`−${dollars(report.monthly_cost)}`}
        />
        <Step
          index="6"
          title="Estimated monthly profit = 70% revenue − video costs"
          math={`${dollars(report.bent_revenue)} − ${dollars(report.monthly_cost)}`}
          value={dollars(report.monthly_profit)}
          tone={positive ? "gain" : "loss"}
        />
      </div>

      <div className="mt-4 rounded-xl border border-border bg-secondary/40 p-3">
        <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
          Your assumptions
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label
              htmlFor="rpm-recalc"
              className="mb-1 block font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70"
            >
              RPM ($)
            </label>
            <Input
              id="rpm-recalc"
              type="number"
              min="0"
              step="0.01"
              value={rpm}
              onChange={(e) => setRpm(e.target.value)}
              className="h-9 rounded-lg border-border bg-card px-3 text-[13px]"
            />
          </div>
          <div>
            <label
              htmlFor="cost-recalc"
              className="mb-1 block font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70"
            >
              Cost per video ($)
            </label>
            <Input
              id="cost-recalc"
              type="number"
              min="0"
              step="1"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="h-9 rounded-lg border-border bg-card px-3 text-[13px]"
            />
          </div>
          <Button
            type="button"
            variant={dirty ? "default" : "outline"}
            disabled={recalculating}
            onClick={() =>
              onRecalculate({
                rpmOverride: rpm.trim() === "" ? null : Number(rpm),
                costPerVideo: cost.trim() === "" ? 25 : Number(cost),
              })
            }
            className="h-9 rounded-lg px-3 text-[12.5px]"
          >
            {recalculating ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            )}
            Recalculate
          </Button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Blank RPM falls back to the niche estimate ({rpmText(report.rpm_base)}). Overrides are saved
          with this report.
        </p>
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
          What this niche is, and why it earns
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[report.niche, report.sub_niche].filter(Boolean).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border bg-secondary/60 px-2 py-0.5 text-[11px]"
            >
              {tag}
            </span>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-foreground/90">{report.analysis}</p>
        {report.rpm_reason && (
          <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{report.rpm_reason}</p>
        )}
      </div>
    </section>
  );
}