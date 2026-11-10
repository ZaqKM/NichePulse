import moment from "moment";

export default function GeneratorHistory({ items, activeId, onOpen, loading }) {
  if (loading) {
    return (
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Recent generations
        </div>
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-10 animate-pulse rounded-lg bg-secondary" />
          ))}
        </div>
      </section>
    );
  }

  if (!items.length) {
    return (
      <section className="rounded-2xl border border-dashed border-border bg-card/50 p-5">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Recent generations
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          Nothing generated yet. Every script you write lands here.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-border bg-card">
      <div className="flex items-baseline justify-between gap-2 border-b border-border px-5 py-3">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Recent generations
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/60">
          {items.length} saved
        </span>
      </div>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onOpen(item)}
              className={
                "flex w-full items-baseline justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-secondary " +
                (item.id === activeId ? "bg-secondary/60" : "")
              }
            >
              <span className="min-w-0">
                <span className="block truncate text-[13px] text-foreground/90">{item.bend}</span>
                <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
                  {(item.word_count || 0).toLocaleString("en-US")} words
                  {item.length_minutes ? ` · ~${item.length_minutes} min` : ""}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/60">
                {item.created_date ? moment(item.created_date).fromNow() : ""}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}