import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ChannelInput from "@/components/competitor/ChannelInput";
import CompetitorReport from "@/components/competitor/CompetitorReport";
import EmptyState from "@/components/competitor/EmptyState";
import RunningState from "@/components/competitor/RunningState";

export default function CompetitorAnalysis() {
  const [url, setUrl] = useState("");
  const [rpm, setRpm] = useState("");
  const [cost, setCost] = useState("25");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [recalculating, setRecalculating] = useState(false);

  const handleAnalyse = async (event) => {
    event.preventDefault();
    const value = url.trim();
    if (!value) return;

    setStatus("running");
    setError("");
    setReport(null);

    try {
      const response = await base44.functions.invoke("analyzeCompetitor", {
        channelUrl: value,
        rpmOverride: rpm.trim() === "" ? null : Number(rpm),
        costPerVideo: cost.trim() === "" ? 25 : Number(cost),
      });
      const data = response?.data ?? response;
      if (!data || data.error) {
        setError(data?.error || "That channel could not be analysed.");
        setStatus("error");
        return;
      }
      setReport(data.report);
      setStatus("done");
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.message ||
          "Something went wrong while analysing that channel."
      );
      setStatus("error");
    }
  };

  const handleRecalculate = async ({ rpmOverride, costPerVideo }) => {
    if (!report?.id) return;
    setRecalculating(true);
    try {
      const response = await base44.functions.invoke("analyzeCompetitor", {
        reportId: report.id,
        rpmOverride,
        costPerVideo,
      });
      const data = response?.data ?? response;
      if (data?.report) setReport(data.report);
      else setError(data?.error || "Recalculation failed.");
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Recalculation failed.");
    } finally {
      setRecalculating(false);
    }
  };

  return (
    <div className="space-y-7">
      <section>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Competitor analysis
        </div>
        <h1 className="mt-2 max-w-xl font-heading text-[26px] font-semibold leading-[1.15] tracking-tight sm:text-[32px]">
          What is this channel actually worth?
        </h1>
        <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
          Paste a competitor, get their real stats, then the money math behind a bent version of it —
          every step visible, every assumption yours to override.
        </p>
        <div className="mt-5">
          <ChannelInput
            url={url}
            onUrl={setUrl}
            rpm={rpm}
            onRpm={setRpm}
            cost={cost}
            onCost={setCost}
            onSubmit={handleAnalyse}
            running={status === "running"}
          />
        </div>
      </section>

      {status === "error" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <p className="text-[13px] font-medium text-rose-900 dark:text-rose-200">Analysis failed</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-rose-800/80 dark:text-rose-200/80">
              {error}
            </p>
          </div>
        </div>
      )}

      {status === "running" && <RunningState />}

      {status === "done" && report && (
        <CompetitorReport
          report={report}
          onRecalculate={handleRecalculate}
          recalculating={recalculating}
        />
      )}

      {status === "idle" && <EmptyState />}
    </div>
  );
}