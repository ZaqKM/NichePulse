const STRENGTH_CLASS = {
  strong: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  partial: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  missing: "border-border bg-secondary text-muted-foreground",
};

export default function DriversPanel({ drivers = [] }) {
  if (!drivers.length) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        What's driving retention
      </div>

      <ul className="mt-3 divide-y divide-border">
        {drivers.map((driver) => (
          <li key={driver.label} className="py-3 first:pt-0 last:pb-0">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] font-medium">{driver.label}</span>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                  STRENGTH_CLASS[driver.strength] || STRENGTH_CLASS.missing
                }`}
              >
                {driver.strength}
              </span>
            </div>
            {driver.note && (
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{driver.note}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}