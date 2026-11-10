import { cn } from "@/lib/utils";
import { gradeTone, TONE_CHIP } from "@/lib/grading";

export default function GradeChip({ grade, size = "sm", className }) {
  const tone = gradeTone(grade);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border font-mono uppercase tracking-[0.14em]",
        TONE_CHIP[tone],
        size === "lg" ? "px-3 py-1 text-[11px]" : "px-2 py-0.5 text-[10px]",
        className
      )}
    >
      {grade}
    </span>
  );
}