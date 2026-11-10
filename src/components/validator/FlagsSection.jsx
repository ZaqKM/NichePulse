import { AlertTriangle, CheckCircle2 } from "lucide-react";
import SectionLabel from "@/components/SectionLabel";

export default function FlagsSection({ validation }) {
  const flags = validation.warning_flags || [];

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <SectionLabel>Warning signs</SectionLabel>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
          {flags.length} {flags.length === 1 ? "flag" : "flags"}
        </span>
      </div>

      {flags.length === 0 ? (
        <div className="mt-3 flex items-start gap-2.5">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            No warning signs — the channel is not verified and the recent uploads do not look
            collab-heavy.
          </p>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {flags.map((flag) => (
            <li key={flag} className="flex items-start gap-2.5 py-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p className="text-[13px] leading-relaxed text-foreground/80">{flag}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}