import { NotebookPen } from "lucide-react";

const CHECKS = [
  ["Entertainment vs essay", "Flagged when it reads like a school paper — correct, calm and boring."],
  ["The first 30 seconds", "Whether the open earns the stay before anyone scrolls."],
  ["Drop-off spots", "Three quoted lines and why a viewer would leave there."],
  ["Retention drivers", "Open loops, struggle arc, curiosity, stakes, visual payoffs."],
  ["Predicted AVD band", "Against the good / great target for its runtime."],
];

export default function EmptyState() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2">
        <NotebookPen className="h-4 w-4 text-muted-foreground" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          What the analyst reads
        </span>
      </div>

      <ul className="mt-4 divide-y divide-border">
        {CHECKS.map(([label, detail]) => (
          <li key={label} className="flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-4">
            <span className="w-full shrink-0 text-[13px] font-medium sm:w-52">{label}</span>
            <span className="text-[12.5px] leading-relaxed text-muted-foreground">{detail}</span>
          </li>
        ))}
      </ul>

      <p className="mt-4 border-t border-border pt-3 text-[12px] leading-relaxed text-muted-foreground">
        Every result is an estimate from the writing alone — it is never real audience retention data.
      </p>
    </section>
  );
}