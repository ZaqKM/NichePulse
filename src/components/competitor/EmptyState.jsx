import { Calculator } from "lucide-react";

export default function EmptyState() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2">
        <Calculator className="h-4 w-4 text-muted-foreground" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          The method
        </span>
      </div>

      <ol className="mt-3 space-y-2.5">
        {[
          "Real stats from the YouTube Data API: subscribers, total views, video count, channel age, typical views per recent video, uploads per month, video length.",
          "An RPM band is picked for the niche's audience — English long-form sits at $2–5 per 1,000 views, wealthier audiences run higher, kids and non-English run lower.",
          "Monthly views ≈ typical views × uploads per month. Revenue = (monthly views ÷ 1,000) × RPM.",
          "The 70% rule: your bent version earns 70% of theirs. Then subtract production cost per video.",
          "Profit = 70% revenue − video costs. Every step is shown, and you can override the RPM and cost.",
        ].map((line, index) => (
          <li key={line} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border font-mono text-[9px]">
              {index + 1}
            </span>
            {line}
          </li>
        ))}
      </ol>
    </section>
  );
}