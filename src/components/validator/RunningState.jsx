import { Loader2 } from "lucide-react";

const STEPS = ["resolving channel", "paging to the first upload", "computing median views"];

export default function RunningState() {
  return (
    <div className="rounded-2xl border border-border bg-card p-10 text-center">
      <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />
      <p className="mt-4 font-heading text-[15px] font-semibold tracking-tight">Reading the channel</p>
      <ul className="mx-auto mt-3 w-fit space-y-1 text-left font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {STEPS.map((step) => (
          <li key={step} className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-foreground/40" />
            {step}
          </li>
        ))}
      </ul>
    </div>
  );
}