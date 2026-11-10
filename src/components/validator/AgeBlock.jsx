import { cn } from "@/lib/utils";
import { GRADE_STEPS, TONE_BAR, TONE_TEXT, gradeTone } from "@/lib/grading";
import { formatAge, formatDate } from "@/lib/format";
import GradeChip from "@/components/GradeChip";
import SectionLabel from "@/components/SectionLabel";

export default function AgeBlock({ validation }) {
  return (
    <section className="flex flex-col rounded-2xl border border-border bg-card p-5 sm:p-6">
      <SectionLabel>Channel age</SectionLabel>

      <div className="mt-3 flex flex-wrap items-end gap-2.5">
        <span className="font-heading text-[30px] font-semibold leading-none tracking-tight tabular-nums">
          {formatAge(validation.channel_age_days)}
        </span>
        <GradeChip grade={validation.age_grade} size="lg" className="mb-0.5" />
      </div>

      <p className="mt-2 text-[12px] text-muted-foreground">
        First upload {formatDate(validation.first_upload_date)}
        {validation.age_capped ? " or earlier" : ""}
      </p>

      <div className="mt-auto grid grid-cols-5 gap-1.5 pt-6">
        {GRADE_STEPS.map((step) => {
          const active = step === validation.age_grade;
          return (
            <div key={step} className="space-y-1.5">
              <div
                className={cn(
                  "h-[3px] rounded-full",
                  active ? TONE_BAR[gradeTone(step)] : "bg-border"
                )}
              />
              <span
                className={cn(
                  "block truncate font-mono text-[8.5px] uppercase tracking-[0.1em]",
                  active ? TONE_TEXT[gradeTone(step)] : "text-muted-foreground/60"
                )}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}