const RULES = [
  {
    label: "Kept",
    text: "Hook style, pacing, order of beats, and the retention devices — open loops, struggle arc, stakes, payoff placement.",
  },
  {
    label: "Bent",
    text: "The whole subject. New sentences, new facts, same skeleton. Nothing from the original is reused.",
  },
  {
    label: "Paced",
    text: "Written for retention, not like an essay: strong first 30 seconds, motion, no dry school-paper tone.",
  },
  {
    label: "Traced",
    text: "Every new script names the structural beats it carried over, so you can see the transplant.",
  },
];

export default function GeneratorEmpty() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        What happens on Generate
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {RULES.map((rule) => (
          <div key={rule.label} className="flex gap-3">
            <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
              {rule.label}
            </span>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">{rule.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}