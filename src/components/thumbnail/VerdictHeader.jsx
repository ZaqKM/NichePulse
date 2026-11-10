import { SCORE_HEX, verdictTone } from "@/lib/thumbnail";

const MATCH_COPY = {
  yes: "A stranger would land on the same video from the image alone. The golden rule holds.",
  close: "A stranger would end up in the right subject but miss the specific angle — the thumbnail is doing half the job.",
  no: "A stranger could not guess this title from the image. That is the number one thumbnail failure.",
};

export default function VerdictHeader({ check }) {
  const tone = verdictTone(check.verdict);

  return (
    <section className="overflow-hidden rounded-2xl bg-[#111111] text-white ring-1 ring-white/10">
      <div className="grid gap-6 p-6 sm:grid-cols-[1fr_1.1fr] sm:p-8">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
            Thumbnail verdict
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <span className="font-heading text-[46px] font-semibold leading-none tracking-tight">
              {Math.round(check.overall_score)}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
              / 100
            </span>
            <span
              className="rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em]"
              style={{
                backgroundColor: `${SCORE_HEX[tone]}26`,
                color: SCORE_HEX[tone],
              }}
            >
              {check.verdict}
            </span>
          </div>
          <p className="mt-4 border-t border-white/10 pt-4 text-[12.5px] leading-relaxed text-white/55">
            {MATCH_COPY[check.guess_match] || MATCH_COPY.close}
          </p>
        </div>

        <div className="flex flex-col justify-center gap-3 border-white/10 sm:border-l sm:pl-7">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
              The AI's blind guess
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-white">"{check.guessed_topic}"</p>
          </div>
          <div className="border-t border-white/10 pt-3">
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
              The real title
            </div>
            <p className="mt-1 text-[13px] leading-relaxed text-white/85">{check.video_title}</p>
          </div>
          <div
            className="mt-1 inline-flex w-fit items-center gap-2 rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em]"
            style={{
              backgroundColor:
                check.guess_match === "yes"
                  ? "#34d39926"
                  : check.guess_match === "close"
                    ? "#fbbf2426"
                    : "#fb718526",
              color:
                check.guess_match === "yes"
                  ? "#34d399"
                  : check.guess_match === "close"
                    ? "#fbbf24"
                    : "#fb7185",
            }}
          >
            {check.guess_match === "yes"
              ? "guess matches the title"
              : check.guess_match === "close"
                ? "guess is close"
                : "a stranger would miss it"}
          </div>
        </div>
      </div>
      <div className="h-[3px] w-full" style={{ backgroundColor: SCORE_HEX[tone] }} />
    </section>
  );
}