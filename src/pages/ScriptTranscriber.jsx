import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import TranscriptInput from "@/components/transcript/TranscriptInput";
import TranscriptView from "@/components/transcript/TranscriptView";
import EmptyState from "@/components/transcript/EmptyState";
import RunningState from "@/components/transcript/RunningState";

export default function ScriptTranscriber() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [transcript, setTranscript] = useState(null);

  const handleFetch = async (event) => {
    event.preventDefault();
    const value = url.trim();
    if (!value) return;

    setStatus("running");
    setError("");
    setTranscript(null);

    try {
      const response = await base44.functions.invoke("fetchTranscript", { videoUrl: value });
      const data = response?.data ?? response;
      if (!data || data.error) {
        setError(data?.error || "That video's transcript could not be read.");
        setStatus("error");
        return;
      }
      setTranscript(data.transcript);
      setStatus("done");
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.message ||
          "Something went wrong while fetching that transcript."
      );
      setStatus("error");
    }
  };

  return (
    <div className="space-y-7">
      <section>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Script transcriber
        </div>
        <h1 className="mt-2 max-w-xl font-heading text-[26px] font-semibold leading-[1.15] tracking-tight sm:text-[32px]">
          Turn the video back into a script.
        </h1>
        <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
          Pull the caption track off any YouTube video, read it as one clean block, then hand it to the
          Script Validator in a click.
        </p>
        <div className="mt-5">
          <TranscriptInput
            value={url}
            onChange={setUrl}
            onSubmit={handleFetch}
            running={status === "running"}
          />
        </div>
      </section>

      {status === "error" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <p className="text-[13px] font-medium text-rose-900 dark:text-rose-200">Transcript failed</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-rose-800/80 dark:text-rose-200/80">
              {error}
            </p>
          </div>
        </div>
      )}

      {status === "running" && <RunningState />}
      {status === "done" && transcript && <TranscriptView transcript={transcript} />}
      {status === "idle" && <EmptyState />}
    </div>
  );
}