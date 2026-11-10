const RULES = [
  {
    n: "01",
    title: "Channel age under 3 months",
    body: "Measured from the oldest upload, not the account creation date. Over 3 months means it is a staple channel — automatic fail.",
  },
  {
    n: "02",
    title: "The 1/3 rule",
    body: "More than 30% of recent uploads under a third of the channel's median views means the niche is propped up by a few outliers.",
  },
];

export default function EmptyState() {
  return (
    <section className="rounded-2xl border border-dashed border-border bg-secondary/40 p-5 sm:p-6">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        Two must-pass criteria
      </div>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 sm:gap-8">
        {RULES.map((rule) => (
          <div key={rule.n} className="flex gap-3">
            <span className="mt-0.5 font-mono text-[10px] tracking-[0.1em] text-muted-foreground/70">
              {rule.n}
            </span>
            <div>
              <h3 className="font-heading text-[14px] font-semibold tracking-tight">{rule.title}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{rule.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}