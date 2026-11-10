import { cn } from "@/lib/utils";
import { gradeTone } from "@/lib/grading";
import { formatAge, formatDate, formatPercent, formatViews } from "@/lib/format";

const MARK_TONE = {
  pass: "bg-emerald-400/15 text-emerald-300",
  warn: "bg-amber-400/15 text-amber-300",
  fail: "bg-rose-400/15 text-rose-300",
};

function CheckRow({ status, title, detail }) {
  return (
    <li className="flex items-start gap-3">
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
          MARK_TONE[status]
        )}
      >
        {status === "pass" ? "✓" : "✕"}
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
      return "Older than three months. This is a staple channel, not a gap in the niche — the numbers reflect an established audience. Automatic skip.";
    return "Too many uploads miss the one-third line. The median is carried by a few hits while most videos underperform.";
  }
  if (validation.age_grade === "S+")
    return "Under a week old and already pulling views. The strongest signal this tool can give.";
  if (validation.age_grade === "Amazing")
    return "Roughly two weeks old with a stable view floor. The niche is wide open.";
  if (validation.age_grade === "Great")
    return "Young channel, consistent views. Still early enough to enter the niche.";
  return "Two to three months old. Only a maybe — the window is closing.";
}

export default function VerdictBanner({ validation }) {
  const pass = validation.overall_grade !== "Fail";
  const agePass = validation.age_grade !== "Fail";
  const tone = gradeTone(validation.overall_grade);

  const ageStatus = agePass ? "pass" : "fail";
  const consistencyStatus = validation.consistency_pass ? "pass" : "fail";
  const verifiedStatus = validation.is_verified ? "warn" : "pass";
  const collabFlagged = (validation.collab_ratio || 0) >= 0.3;
  const collabStatus = collabFlagged ? "warn" : "pass";

  return (
    <section className="overflow-hidden rounded-2xl bg-[#111111] text-white ring-1 ring-white/10">
      <div className="grid gap-7 p-6 sm:grid-cols-[1fr_1.05fr] sm:p-8">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
            Verdict
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <span className="font-heading text-[46px] font-semibold leading-none tracking-tight">
              {pass ? "Pass" : "Skip"}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em]",
                pass ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"
              )}
            >
              {pass ? "niche open" : "no entry"}
            </span>
          </div>

          <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
              Tier
            </span>
            <span className="font-heading text-[24px] font-semibold leading-none tracking-tight">
              {validation.overall_grade}
            </span>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
              age · {validation.age_grade}
            </span>
          </div>

          <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-white/55">
            {verdictCopy(validation, pass)}
          </p>
        </div>

        <ul className="flex flex-col justify-center gap-4 border-white/10 sm:border-l sm:pl-7">
          <CheckRow
            status={ageStatus}
            title="Channel age"
            detail={`${formatAge(validation.channel_age_days)} old, first upload ${formatDate(validation.first_upload_date)}${validation.age_capped ? " or earlier" : ""} · tier ${validation.age_grade}`}
          />
          <CheckRow
            status={consistencyStatus}
            title="The 1/3 rule"
            detail={`${validation.underperformer_count} of ${validation.sample_size} uploads under ${formatViews((validation.median_views || 0) / 3)} views — a third of the ${formatViews(validation.median_views)} median (${formatPercent(validation.underperformer_ratio)})`}
          />
          <CheckRow
            status={verifiedStatus}
            title="Verified check-mark"
            detail={
              validation.is_verified
                ? "Verified channel — an established creator, not a clean new niche"
                : "No verified badge on the channel"
            }
          />
          <CheckRow
            status={collabStatus}
            title="Collab posting"
            detail={
              collabFlagged
                ? `${validation.collab_video_count} of ${validation.sample_size} recent uploads look like collabs (${formatPercent(validation.collab_ratio)}) — views may come from the guest's audience`
                : `${validation.collab_video_count || 0} of ${validation.sample_size} recent uploads look like collabs — clean solo run`
            }
          />
        </ul>
      </div>
      <div
        className="h-[3px] w-full"
        style={{
          backgroundColor: tone === "pass" ? "#34d399" : tone === "warn" ? "#fbbf24" : "#fb7185",
        }}
      />
    </section>
  );
}