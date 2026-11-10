import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ScriptInput from "@/components/script/ScriptInput";
import EmptyState from "@/components/script/EmptyState";
import RunningState from "@/components/script/RunningState";
import ScriptReport from "@/components/script/ScriptReport";

export default function ScriptValidator() {
  const [script, setScript] = useState("");
  const [minutes, setMinutes] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [check, setCheck] = useState(null);
  const location = useLocation();

  // A transcript sent from the Script Transcriber drops straight in here.
  useEffect(() => {
    const incoming = location.state?.transcript;
    if (!incoming) return;
    setScript(incoming);
    if (location.state?.minutes) setMinutes(String(location.state.minutes));
    setStatus("idle");
    setCheck(null);
  }, [location.state]);

  const handleAnalyse = async (event) => {
    event.preventDefault();
    const value = script.trim();
    if (!value || !minutes) return;

    setStatus("running");
    setError("");
    setCheck(null);

    try {
      const response = await base44.functions.invoke("validateScript", {
        script: value,
        lengthMinutes: Number(minutes),
      });
      const data = response?.data ?? response;
      if (!data || data.error) {
        setError(data?.error || "That script could not be analysed.");
        setStatus("error");
        return;
      }
      setCheck(data.check);
      setStatus("done");
    } catch (err) {
      setError(
        err?.response?.data?.error || err?.message || "Something went wrong while analysing that script."
      );
      setStatus("error");
    }
  };

  return (
    <div className="space-y-7">
      <section>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Script validator
        </div>
        <h1 className="mt-2 max-w-xl font-heading text-[26px] font-semibold leading-[1.15] tracking-tight sm:text-[32px]">
          Will anyone stay to the end?
        </h1>
        <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
          Paste the script and its runtime: the hook, the essay problem, the likely drop-off lines and
          a predicted retention band — all estimated from the writing.
        </p>
        <div className="mt-5">
          <ScriptInput
            script={script}
            onScript={setScript}
            minutes={minutes}
            onMinutes={setMinutes}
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
      {status === "done" && check && <ScriptReport check={check} />}
      {status === "idle" && <EmptyState />}
    </div>
  );
}