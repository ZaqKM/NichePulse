import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, FileDown } from "lucide-react";

export default function TranscriptInput({ value, onChange, onSubmit, running }) {
  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      <label
        htmlFor="video-url"
        className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
      >
        YouTube video URL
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
              Fetching
            </>
          ) : (
            <>
              Get Transcript
              <FileDown className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
      <p className="text-[12px] leading-relaxed text-muted-foreground">
        Pulls the video's own caption track — English preferred, one track per video. Each transcript is
        saved with its title and URL.
      </p>
    </form>
  );
}