import { useState } from "react";
import { Check, Copy, ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GeneratorResult({ generation, onSendToValidator }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(generation.script || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-5">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Generated script
          </div>
          <p className="mt-1.5 max-w-lg text-[12.5px] leading-relaxed text-foreground/80">
            {generation.bend}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={copy} className="h-9 rounded-lg px-3 text-[12.5px]">
            {copied ? (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copy
              </>
            )}
          </Button>
          <Button size="sm" onClick={onSendToValidator} className="h-9 rounded-lg px-3 text-[12.5px]">
            <ScrollText className="mr-1.5 h-3.5 w-3.5" />
            Send to Script Validator
          </Button>
        </div>
      </div>

      {generation.carried_beats && (
        <div className="border-b border-border bg-secondary/60 px-5 py-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            Beats carried over
          </span>
          <p className="mt-1 text-[12.5px] leading-relaxed text-foreground/85">
            {generation.carried_beats}
          </p>
        </div>
      )}

      <div className="max-h-[560px] overflow-y-auto px-5 py-5">
        <p className="whitespace-pre-wrap font-body text-[14px] leading-[1.75] text-foreground/90">
          {generation.script}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
          {(generation.word_count || 0).toLocaleString("en-US")} words
          {generation.length_minutes ? ` · ~${generation.length_minutes} min` : ""}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
          saved to history
        </span>
      </div>
    </section>
  );
}