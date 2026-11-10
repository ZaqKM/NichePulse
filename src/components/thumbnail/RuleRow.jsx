import { cn } from "@/lib/utils";

export default function RuleRow({ label, weight, detail, score, reason }) {
  const tone = score >= 75 ? "pass" : score >= 50 ? "warn" : "fail";
  const bar =
    tone === "pass" ? "bg-emerald-400" : tone === "warn" ? "bg-amber-400" : "bg-rose-400";
  const text = tone === "pass" ? "text-emerald-300" : tone === "warn" ? "text-amber-300" : "text-rose-300";

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[13.5px] font-medium">{label}</span>
          {weight && (
            <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              weight {weight}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-baseline gap-1">
          <span className={cn("font-heading text-[20px] font-semibold leading-none", text)}>
            {Math.round(score)}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            /100
          </span>
        </div>
      </div>

      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-secondary">
        <div className={cn("h-full rounded-full", bar)} style={{ width: `${Math.max(4, Math.min(100, Math.round(score)))}%` }} />
      </div>

      {detail && (
        <p className="mt-2 font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground/70">
          {detail}
        </p>
      )}
      {reason && <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{reason}</p>}
    </div>
  );
}