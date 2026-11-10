import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";

export default function ScriptInput({ script, onScript, minutes, onMinutes, onSubmit, running }) {
  const words = script.trim() ? script.trim().split(/\s+/).length : 0;

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label
          htmlFor="video-script"
          className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
        >
          Video script
        </label>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
          {words.toLocaleString("en-US")} words
        </span>
      </div>

      <Textarea
        id="video-script"
        value={script}
        onChange={(e) => onScript(e.target.value)}
        placeholder="Paste the full script — hook, body, payoff. The read is only as sharp as the text."
        spellCheck={false}
        className="min-h-[240px] resize-y rounded-xl border-border bg-card p-4 text-[14px] leading-relaxed shadow-sm placeholder:text-muted-foreground/60 focus-visible:ring-1 focus-visible:ring-foreground/20"
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="w-full sm:w-36">
          <label
            htmlFor="video-length"
            className="mb-2 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
          >
            Length (min)
          </label>
          <Input
            id="video-length"
            type="number"
            min={1}
            max={240}
            step={1}
            value={minutes}
            onChange={(e) => onMinutes(e.target.value)}
            placeholder="8"
            className="h-12 rounded-xl border-border bg-card px-4 text-[15px] shadow-sm focus-visible:ring-1 focus-visible:ring-foreground/20"
          />
        </div>

        <Button
          type="submit"
          disabled={running || !script.trim() || !minutes}
          className="h-12 shrink-0 rounded-xl px-5 text-[14px] font-medium"
        >
          {running ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analysing
            </>
          ) : (
            <>
              Analyse
              <Sparkles className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      <p className="text-[12px] leading-relaxed text-muted-foreground">
        Targets by length (good / great): 8 min 45% / 50% · 15 min 40% / 45% · 30 min 35% / 40% · 60
        min 30% / 35% · 120 min 25% / 30%. Retention is predicted from the writing — no real AVD
        data is read.
      </p>
    </form>
  );
}