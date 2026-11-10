import { Wrench } from "lucide-react";

export default function TopFix({ text }) {
  if (!text) return null;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
        <Wrench className="h-3.5 w-3.5" />
      </span>
      <div>
        <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
          Fix this first
        </div>
        <p className="mt-1 text-[13px] leading-relaxed">{text}</p>
      </div>
    </div>
  );
}