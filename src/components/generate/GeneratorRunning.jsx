import { Loader2 } from "lucide-react";

export default function GeneratorRunning() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2.5">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Reading the structure, writing yours
        </span>
      </div>
      <div className="mt-5 space-y-2.5">
        {[100, 92, 96, 84, 90, 68].map((width, index) => (
          <div
            key={index}
            className="h-2.5 animate-pulse rounded-full bg-secondary"
            style={{ width: `${width}%`, animationDelay: `${index * 120}ms` }}
          />
        ))}
      </div>
      <p className="mt-5 text-[12px] leading-relaxed text-muted-foreground">
        Long scripts take a little longer — usually 15 to 40 seconds.
      </p>
    </section>
  );
}