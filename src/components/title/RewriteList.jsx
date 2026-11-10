import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RewriteList({ rewrites }) {
  const [copied, setCopied] = useState("");

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setCopied("");
    }
  };

  if (!rewrites?.length) return null;

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        Stronger rewrites · same topic
      </div>
      <ul className="mt-4 space-y-2">
        {rewrites.map((title, index) => {
          const isCopied = copied === title;
          return (
            <li
              key={`${index}-${title}`}
              className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-secondary/40 p-3.5"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground/70">
                  0{index + 1}
                </span>
                <p className="text-[13.5px] leading-relaxed">{title}</p>
              </div>
              <button
                type="button"
                onClick={() => copy(title)}
                aria-label="Copy this title"
                className={cn(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors",
                  "hover:border-foreground/30 hover:text-foreground"
                )}
              >
                {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}