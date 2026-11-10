import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";

export default function ChannelInput({ url, onUrl, rpm, onRpm, cost, onCost, onSubmit, running }) {
  return (
    <form onSubmit={onSubmit} className="space-y-2.5">
      <label
        htmlFor="competitor-url"
        className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
      >
        Channel URL
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="competitor-url"
          value={url}
          onChange={(e) => onUrl(e.target.value)}
          placeholder="https://www.youtube.com/@competitor"
          autoComplete="off"
          spellCheck={false}
          className="h-12 rounded-xl border-border bg-card px-4 text-[15px] shadow-sm placeholder:text-muted-foreground/60 focus-visible:ring-1 focus-visible:ring-foreground/20"
        />
        <Button
          type="submit"
          disabled={running || !url.trim()}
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
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <label
            htmlFor="rpm-override"
            className="mb-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70"
          >
            RPM override ($ per 1,000 views)
          </label>
          <Input
            id="rpm-override"
            type="number"
            min="0"
            step="0.01"
            value={rpm}
            onChange={(e) => onRpm(e.target.value)}
            placeholder="blank = auto-estimate"
            className="h-10 rounded-lg border-border bg-card px-3 text-[13px] shadow-sm"
          />
        </div>
        <div>
          <label
            htmlFor="cost-per-video"
            className="mb-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70"
          >
            Cost per video ($)
          </label>
          <Input
            id="cost-per-video"
            type="number"
            min="0"
            step="1"
            value={cost}
            onChange={(e) => onCost(e.target.value)}
            className="h-10 rounded-lg border-border bg-card px-3 text-[13px] shadow-sm"
          />
        </div>
      </div>

      <p className="text-[12px] leading-relaxed text-muted-foreground">
        Stats come live from the YouTube Data API. Leave RPM blank to let the niche pick the band — you
        can override both numbers again on the report.
      </p>
    </form>
  );
}