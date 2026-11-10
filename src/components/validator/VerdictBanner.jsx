import { cn } from "@/lib/utils";
import { gradeTone } from "@/lib/grading";
import { formatAge, formatPercent } from "@/lib/format";

function CheckRow({ ok, title, detail }) {
  return (
    <li className="flex items-start gap-3">
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
          ok ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"
        )}
      >
        {ok ? "✓" : "✕"}
      </span>
      <div className="min-w-0">
        <div className="text-[13px] font-medium text-white">{title}</div>
        <div className="mt-0.5 text-[11.5px] leading-relaxed text-white/50">{detail}</div>
      </div>
    </li>
  );
}

function verdictCopy(validation, pass) {
  if (!pass) {
    if (validation.age_grade === "Fail")
      return "Older than three months. This is a staple channel, not a gap in the niche — the numbers reflect an established audience.";
    return "Too many uploads miss the one-third line. The median is carried by a few hits while most videos underperform.";
  }
  if (validation.age_grade === "S+") return "Under a week old and already pulling views. The strongest signal this tool can give.";
  if (validation.age_grade === "Amazing") return "Roughly two weeks old with a stable view floor. The niche is wide open.";
  if (validation.age_grade === "Great") return "Young channel, consistent views. Still early enough to enter the niche.";
  return "Two to three months old. Only a maybe — the window is closing.";
}

export default function VerdictBanner({ validation }) {
  const pass = validation.overall_grade !== "Fail";
  const agePass = validation.age_grade !== "Fail";
  const tone = gradeTone(validation.overall_grade);

  return (
    <section className="overflow-hidden rounded-2xl bg-[#111111] text-white">
      <div className="grid gap-7 p-6 sm:grid-cols-[1.05fr_1fr] sm:p-8">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
            Overall verdict
          </div>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <span className="font-heading text-[52px] font-semibold leading-none tracking-tight">
              {validation.overall_grade}
            </span>
            <span
              className={cn(
                "mb-2 rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em]",
                pass ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"
              )}
            >
              {pass ? "pass" : "fail"}
            </span>
          </div>
          <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-white/55">
            {verdictCopy(validation, pass)}
          </p>
        </div>

        <ul className="flex flex-col justify-center gap-4 border-white/10 sm:border-l sm:pl-7">
          <CheckRow
            ok={agePass}
            title="Channel age"
            detail={`${formatAge(validation.channel_age_days)} old · grade ${validation.age_grade}${validation.age_capped ? " (older than 3 months)" : ""}`}
          />
          <CheckRow
            ok={validation.consistency_pass}
            title="1/3 rule"
            detail={`${validation.underperformer_count} of ${validation.sample_size} uploads under a third of the median (${formatPercent(validation.underperformer_ratio)})`}
          />
        </ul>
      </div>
      <div className="h-[3px] w-full" style={{ backgroundColor: tone === "pass" ? "#34d399" : tone === "warn" ? "#fbbf24" : "#fb7185" }} />
    </section>
  );
}