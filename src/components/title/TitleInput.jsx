import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";

export default function TitleInput({ value, onChange, onSubmit, running }) {
  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      <label
        htmlFor="video-title"
        className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
      >
        Video title
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="video-title"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="9 Most Shocking Fish You Must See"
          maxLength={200}
          autoComplete="off"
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
              Checking
            </>
          ) : (
            <>
              Check
              <Sparkles className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
      <p className="text-[12px] leading-relaxed text-muted-foreground">
        Four elements, 2.5 points each. Paste the title you are about to publish — the topic is kept
        when it is rewritten.
      </p>
    </form>
  );
}