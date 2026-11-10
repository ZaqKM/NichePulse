const clearsTint = "#34d399";
const underTint = "#fb7185";

export default function ScriptHeader({ check }) {
  const tint = check.clears_good ? clearsTint : underTint;

  return (
    <section className="overflow-hidden rounded-2xl bg-[#111111] text-white ring-1 ring-white/10">
      <div className="grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
        <div className="sm:border-r sm:border-white/10 sm:pr-8">
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
            Predicted AVD
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-heading text-[52px] font-semibold leading-none tracking-tight">
              {check.predicted_avd}
            </span>
            <span className="font-mono text-[14px] uppercase tracking-[0.14em] text-white/40">%</span>
          </div>
          <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
            band {check.avd_low}–{check.avd_high}%
          </div>
          <span
            className="mt-3 inline-flex rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em]"
            style={{ backgroundColor: `${tint}26`, color: tint }}
          >
            {check.clears_good
              ? `likely clears ${check.target_good}%`
              : `likely under ${check.target_good}%`}
          </span>
        </div>

        <div className="flex flex-col justify-center gap-4">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
              Predicted — not measured
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-white/70">
              Estimated from the script's pacing, hook and payoffs for a {check.length_minutes}-minute
              video. No real audience retention data is read.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
                Good bar
              </div>
              <div className="mt-0.5 font-heading text-[18px] font-semibold">{check.target_good}%</div>
            </div>
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
                Great bar
              </div>
              <div className="mt-0.5 font-heading text-[18px] font-semibold">{check.target_great}%</div>
            </div>
          </div>
        </div>
      </div>
      <div className="h-[3px] w-full" style={{ backgroundColor: tint }} />
    </section>
  );
}