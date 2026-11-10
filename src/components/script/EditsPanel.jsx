export default function EditsPanel({ edits = [] }) {
  if (!edits.length) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        Three edits to lift retention
      </div>

      <ol className="mt-3 space-y-3.5">
        {edits.map((item, index) => (
          <li key={`${index}-${item.edit.slice(0, 24)}`} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border font-mono text-[10px] leading-none text-muted-foreground">
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] leading-relaxed">{item.edit}</p>
              {item.why && (
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{item.why}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}