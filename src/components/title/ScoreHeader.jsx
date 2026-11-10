import { formatScore } from "@/lib/title";

const VERDICT_TINT = {
  Strong: { bg: "#34d39926", fg: "#34d399" },
  Solid: { bg: "#fbbf2426", fg: "#fbbf24" },
  Weak: { bg: "#fb718526", fg: "#fb7185" },
};

export default function ScoreHeader({ check }) {
  const tint = VERDICT_TINT[check.verdict] || VERDICT_TINT.Solid;

  return (
    <section className="overflow-hidden rounded-2xl bg-[#111111] text-white ring-1 ring-white/10">
      <div className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
        <div className="sm:border-r sm:border-white/10 sm:pr-8">
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
            Title score
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-heading text-[52px] font-semibold leading-none tracking-tight">
              {formatScore(check.score)}
            </span>
            <span className="font-mono text-[12px] uppercase tracking-[0.18em] text-white/35">
              / 10
            </span>
          </div>
          <span
            className="mt-3 inline-flex rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em]"
            style={{ backgroundColor: tint.bg, color: tint.fg }}
          >
            {check.verdict}
          </span>
        </div>

        <div className="flex flex-col justify-center gap-4">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
              The title
            </div>
            <p className="mt-1 text-[14px] leading-relaxed text-white">“{check.title}”</p>
            {check.search_query && (
              <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                judged against the top 10 results for “{check.search_query}”
              </p>
            )}
          </div>
          {check.critique && (
            <div className="border-t border-white/10 pt-3">
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
                The one thing to fix
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-white/70">{check.critique}</p>
            </div>
          )}
        </div>
      </div>
      <div className="h-[3px] w-full" style={{ backgroundColor: tint.fg }} />
    </section>
  );
}