import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";

export default function GeneratorInput({
  source,
  onSource,
  bend,
  onBend,
  minutes,
  onMinutes,
  onSubmit,
  running,
}) {
  const words = source.trim() ? source.trim().split(/\s+/).length : 0;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label
            htmlFor="competitor-script"
            className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
          >
            Competitor script (the proven one)
          </label>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
            {words.toLocaleString("en-US")} words
          </span>
        </div>
        <Textarea
          id="competitor-script"
          value={source}
          onChange={(e) => onSource(e.target.value)}
          placeholder="Paste the full script from the video that worked — hook, body, payoff."
          spellCheck={false}
          className="mt-2 min-h-[300px] resize-y rounded-xl border-border bg-card p-4 text-[14px] leading-relaxed shadow-sm placeholder:text-muted-foreground/60 focus-visible:ring-1 focus-visible:ring-foreground/20"
        />
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <label
          htmlFor="bend-to"
          className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
        >
          Bend it to →
        </label>
        <Input
          id="bend-to"
          value={bend}
          onChange={(e) => onBend(e.target.value)}
          placeholder="same format but about deep-sea creatures instead of space"
          className="mt-2 h-12 rounded-xl border-border bg-secondary px-4 text-[14px] shadow-none focus-visible:ring-1 focus-visible:ring-foreground/20"
        />
        <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
          Your subject, in one line. Mention the angle if it matters.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="w-full sm:w-40">
          <label
            htmlFor="target-length"
            className="mb-2 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
          >
            Length (min) — optional
          </label>
          <Input
            id="target-length"
            type="number"
            min={1}
            max={240}
            step={1}
            value={minutes}
            onChange={(e) => onMinutes(e.target.value)}
            placeholder="as the original"
            className="h-12 rounded-xl border-border bg-card px-4 text-[15px] shadow-sm placeholder:text-muted-foreground/60 focus-visible:ring-1 focus-visible:ring-foreground/20"
          />
        </div>

        <Button
          type="submit"
          disabled={running || !source.trim() || !bend.trim()}
          className="h-12 shrink-0 rounded-xl px-5 text-[14px] font-medium"
        >
          {running ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Writing
            </>
          ) : (
            <>
              Generate
              <Sparkles className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      <p className="text-[12px] leading-relaxed text-muted-foreground">
        A format transplant, never a copy: the beats, hook style and pacing come across, the wording
        and facts do not.
      </p>
    </form>
  );
}