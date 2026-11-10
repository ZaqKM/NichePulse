import { Loader2 } from "lucide-react";

const STEPS = [
  "Reading the video and pulling the highest-res thumbnail",
  "Looking at the image without the title",
  "Guessing the topic, then comparing to the real title",
];

export default function RunningState() {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Scoring the thumbnail
        </span>
      </div>
      <ul className="mt-4 space-y-2">
        {STEPS.map((step) => (
          <li key={step} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/50" />
            {step}
          </li>
        ))}
      </ul>
      <div className="mt-5 space-y-2">
        <div className="h-3 w-2/3 animate-pulse rounded bg-secondary" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-secondary" />
      </div>
    </div>
  );
}