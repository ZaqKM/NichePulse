import VerdictHeader from "@/components/thumbnail/VerdictHeader";
import ThumbnailPreview from "@/components/thumbnail/ThumbnailPreview";
import RuleRow from "@/components/thumbnail/RuleRow";
import TopFix from "@/components/thumbnail/TopFix";

export default function ThumbnailReport({ check }) {
  return (
    <div className="space-y-3.5">
      <VerdictHeader check={check} />

      <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            The thumbnail
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
            {check.channel_name}
          </span>
        </div>
        <ThumbnailPreview check={check} />
      </section>

      <div className="grid gap-3.5">
        <RuleRow
          label="Golden rule"
          weight="40%"
          detail="Without the title, could a stranger guess it from the image?"
          score={check.golden_score}
          reason={check.golden_reason}
        />
        <div className="grid gap-3.5 md:grid-cols-2">
          <RuleRow
            label="Text"
            weight="15%"
            detail="0–3 words, and only context the title can't give."
            score={check.text_score}
            reason={check.text_reason}
          />
          <RuleRow
            label="Subjects"
            weight="15%"
            detail={`${check.subject_count} distinct subject${check.subject_count === 1 ? "" : "s"} — a uniform crowd counts as one.`}
            score={check.subjects_score}
            reason={check.subjects_reason}
          />
          <RuleRow
            label="Takes up space"
            weight="15%"
            detail="Big subjects, nothing cut off, readable on a dim phone."
            score={check.scale_score}
            reason={check.scale_reason}
          />
          <RuleRow
            label="Colour strategy"
            weight="15%"
            detail={
              check.colors_detected?.length
                ? `Detected: ${check.colors_detected.join(" · ")}`
                : "2 colours for one subject, 3 in a wheel triangle for two."
            }
            score={check.color_score}
            reason={check.color_reason}
          />
        </div>
      </div>

      <TopFix text={check.top_fix} />
    </div>
  );
}