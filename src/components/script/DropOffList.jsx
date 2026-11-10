export default function DropOffList({ items = [] }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        Predicted drop-off spots
      </div>
      <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
        The three lines most likely to make someone leave.
      </p>

      {items.length === 0 ? (
        <p className="mt-4 text-[12.5px] leading-relaxed text-muted-foreground">
          No specific drop-off lines were identified.
        </p>
      ) : (
        <ol className="mt-4 space-y-4">
          {items.map((item, index) => (
            <li key={`${index}-${item.line.slice(0, 24)}`} className="border-l-2 border-rose-500/40 pl-3.5">
              <p className="text-[13px] leading-relaxed text-foreground">“{item.line}”</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
                  {index + 1}
                </span>
                {item.issue && (
                  <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-rose-600 dark:text-rose-400">
                    {item.issue}
                  </span>
                )}
              </div>
              {item.why && (
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{item.why}</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}