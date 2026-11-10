const VERDICT_CLASS = {
  Strong:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  Workable: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  Weak: "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

export default function HookPanel({ check }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          First 30 seconds
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">
          {check.hook_score}/10
        </span>
      </div>

      <span
        className={`mt-3 inline-flex rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] ${
          VERDICT_CLASS[check.hook_verdict] || VERDICT_CLASS.Workable
        }`}
      >
        {check.hook_verdict}
      </span>

      <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
        {check.hook_reason || "No verdict returned."}
      </p>

      <p className="mt-3 border-t border-border pt-2.5 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground/70">
        everyone leaves in the open — earn the stay
      </p>
    </section>
  );
}