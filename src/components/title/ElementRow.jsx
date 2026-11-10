import { cn } from "@/lib/utils";
import { TONE_CHIP, TONE_TEXT } from "@/lib/grading";
import { POINTS_PER_ELEMENT, TITLE_ELEMENTS } from "@/lib/title";

export default function ElementRow({ element, check }) {
  const passes = Boolean(check?.[element.passField]);
  const reason = check?.[element.reasonField];
  const detail =
    element.key === "enforcement" && check?.enforcement_phrase
      ? `Found: “${check.enforcement_phrase}”`
      : element.detail;

  return (
    <li className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] leading-none",
          passes ? TONE_CHIP.pass : TONE_CHIP.fail
        )}
        aria-label={passes ? "pass" : "fail"}
      >
        {passes ? "✓" : "✕"}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="text-[13px] font-medium">{element.label}</span>
          <span
            className={cn(
              "font-mono text-[9px] uppercase tracking-[0.14em]",
              passes ? TONE_TEXT.pass : TONE_TEXT.fail
            )}
          >
            {passes ? `${element.points} / ${POINTS_PER_ELEMENT} pts` : `0 / ${POINTS_PER_ELEMENT} pts`}
          </span>
        </div>
        <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{detail}</p>
        {reason && <p className="mt-1 text-[12.5px] leading-relaxed">{reason}</p>}
      </div>
    </li>
  );
}

export function ElementList({ check }) {
  return (
    <ul className="divide-y divide-border">
      {TITLE_ELEMENTS.map((element) => (
        <ElementRow key={element.key} element={element} check={check} />
      ))}
    </ul>
  );
}