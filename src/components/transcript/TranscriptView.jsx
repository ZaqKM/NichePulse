import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, Copy, ArrowRight } from "lucide-react";

export default function TranscriptView({ transcript }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const text = transcript.transcript || "";
  const words = transcript.word_count || 0;
  const estimatedMinutes = Math.max(1, Math.round(words / 150));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSend = () => {
    navigate("/scripts", {
      state: { transcript: text, minutes: estimatedMinutes },
    });
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70">
              Transcript
            </div>
            <h2 className="mt-1 font-heading text-[17px] font-semibold leading-snug tracking-tight">
              {transcript.video_title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {transcript.channel_name && <span>{transcript.channel_name}</span>}
              {transcript.channel_name && <span className="text-muted-foreground/40">·</span>}
              <span>{words.toLocaleString("en-US")} words</span>
              <span className="text-muted-foreground/40">·</span>
              <span>{transcript.language || "en"}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCopy}
              className="h-9 rounded-lg px-3 text-[12.5px]"
            >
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
            <Button type="button" onClick={handleSend} className="h-9 rounded-lg px-3 text-[12.5px]">
              Send to Script Validator
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/60">
          sends as a ~{estimatedMinutes} min script · edit the length there
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="max-h-[440px] overflow-y-auto rounded-xl border border-border bg-secondary/40 p-4">
          <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-foreground/90 select-text">
            {text}
          </p>
        </div>
        <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/60">
          {text.length.toLocaleString("en-US")} characters · scroll to read the full track
        </p>
      </section>
    </div>
  );
}