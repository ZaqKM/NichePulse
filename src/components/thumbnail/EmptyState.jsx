import { THUMB_RULES } from "@/lib/thumbnail";

export default function EmptyState() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        What gets scored
      </div>
      <ul className="mt-4 divide-y divide-border">
        {THUMB_RULES.map((rule) => (
          <li key={rule.key} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <div className="text-[13px] font-medium">{rule.label}</div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{rule.detail}</p>
            </div>
            <span className="shrink-0 rounded-full border border-border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              {rule.weight}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-border pt-3 text-[12px] leading-relaxed text-muted-foreground">
        Paste a video above. The AI looks at the image first and guesses the topic before it is shown
        the title — so a miss is a real miss.
      </p>
    </section>
  );
}