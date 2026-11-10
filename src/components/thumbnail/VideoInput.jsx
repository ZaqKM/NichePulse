import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";

export default function VideoInput({ value, onChange, onSubmit, running }) {
  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      <label
        htmlFor="video-url"
        className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
      >
        Video URL
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="video-url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=…"
          autoComplete="off"
          spellCheck={false}
          className="h-12 rounded-xl border-border bg-card px-4 text-[15px] shadow-sm placeholder:text-muted-foreground/60 focus-visible:ring-1 focus-visible:ring-foreground/20"
        />
        <Button
          type="submit"
          disabled={running || !value.trim()}
          className="h-12 shrink-0 rounded-xl px-5 text-[14px] font-medium"
        >
          {running ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Validating
            </>
          ) : (
            <>
              Validate
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
      <p className="text-[12px] leading-relaxed text-muted-foreground">
        Any video URL, share link or short. The thumbnail is scored by vision — the AI never sees the
        title until it has guessed the topic.
      </p>
    </form>
  );
}