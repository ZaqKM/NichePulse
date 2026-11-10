import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import VideoInput from "@/components/thumbnail/VideoInput";
import EmptyState from "@/components/thumbnail/EmptyState";
import RunningState from "@/components/thumbnail/RunningState";
import ThumbnailReport from "@/components/thumbnail/ThumbnailReport";

export default function ThumbnailValidator() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [check, setCheck] = useState(null);

  const handleValidate = async (event) => {
    event.preventDefault();
    const value = url.trim();
    if (!value) return;

    setStatus("running");
    setError("");
    setCheck(null);

    try {
      const response = await base44.functions.invoke("validateThumbnail", { videoUrl: value });
      const data = response?.data ?? response;
      if (!data || data.error) {
        setError(data?.error || "That thumbnail could not be read.");
        setStatus("error");
        return;
      }
      setCheck(data.check);
      setStatus("done");
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.message ||
          "Something went wrong while scoring that thumbnail."
      );
      setStatus("error");
    }
  };

  return (
    <div className="space-y-7">
      <section>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Thumbnail validator
        </div>
        <h1 className="mt-2 max-w-xl font-heading text-[26px] font-semibold leading-[1.15] tracking-tight sm:text-[32px]">
          Would this get the click?
        </h1>
        <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
          Scored against the golden rule first: if a stranger couldn't guess the title from the image
          alone, nothing else saves it.
        </p>
        <div className="mt-5">
          <VideoInput
            value={url}
            onChange={setUrl}
            onSubmit={handleValidate}
            running={status === "running"}
          />
        </div>
      </section>

      {status === "error" && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <p className="text-[13px] font-medium text-rose-900 dark:text-rose-200">Validation failed</p>
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-rose-800/80 dark:text-rose-200/80">
              {error}
            </p>
          </div>
        </div>
      )}

      {status === "running" && <RunningState />}
      {status === "done" && check && <ThumbnailReport check={check} />}
      {status === "idle" && <EmptyState />}
    </div>
  );
}