import { TITLE_ELEMENTS } from "@/lib/title";

export default function EmptyState() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        The framework · 10 points
      </div>
      <ul className="mt-4 divide-y divide-border">
        {TITLE_ELEMENTS.map((element) => (
          <li key={element.key} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <div className="text-[13px] font-medium">{element.label}</div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                {element.detail}
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              {element.points} pts
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-xl bg-secondary/60 p-3.5">
        <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
          The shape to aim for
        </div>
        <p className="mt-1 font-mono text-[11.5px] leading-relaxed text-foreground/80">
          number + adjective + topic + enforcement
        </p>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
          “9 Most Shocking Fish You Must See”
        </p>
      </div>
      <p className="mt-4 border-t border-border pt-3 text-[12px] leading-relaxed text-muted-foreground">
        Every check also pulls the top 10 results for your title's own topic and scores it against the
        patterns those winners share — the score reflects what your niche rewards, not a generic rule.
      </p>
    </section>
  );
}