import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ChannelInput from "@/components/validator/ChannelInput";
import EmptyState from "@/components/validator/EmptyState";
import RunningState from "@/components/validator/RunningState";
import ReportView from "@/components/validator/ReportView";
import SampleReport from "@/components/validator/SampleReport";
import RecentRail from "@/components/validator/RecentRail";

export default function Validator() {
  const [searchParams] = useSearchParams();
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);
  const [recent, setRecent] = useState([]);

  const loadRecent = async () => {
    const page = await base44.entities.ChannelValidation.list({
      sort: "-created_date",
      limit: 6,
    });
    setRecent(page.items ?? []);
  };

  useEffect(() => {
    loadRecent();
  }, []);

  useEffect(() => {
    const prefill = searchParams.get("url");
    if (prefill) setUrl(prefill);
  }, [searchParams]);

  const handleValidate = async (event) => {
    event.preventDefault();
    const value = url.trim();
    if (!value) return;

    setStatus("running");
    setError("");
    setReport(null);

    try {
      const response = await base44.functions.invoke("validateChannel", { channelUrl: value });
      const data = response?.data ?? response;
      if (!data || data.error) {
        setError(data?.error || "That channel could not be read.");
        setStatus("error");
        return;
      }
      setReport(data);
      setStatus("done");
      loadRecent();
    } catch (err) {
      const message =
        err?.response?.data?.error ||
        err?.message ||
        "Something went wrong while reading that channel.";
      setError(message);
      setStatus("error");
    }
  };

  return (
    <div className="space-y-7">
      <section>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Niche validator
        </div>
        <h1 className="mt-2 max-w-xl font-heading text-[26px] font-semibold leading-[1.15] tracking-tight sm:text-[32px]">
          Is this niche still open?
        </h1>
        <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
          Paste a faceless channel and see whether it is young enough and consistent enough to be
          worth entering.
        </p>
        <div className="mt-5">
          <ChannelInput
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
            <p className="mt-0.5 text-[12.5px] leading-relaxed text-rose-800/80 dark:text-rose-200/80">{error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_268px]">
        <div className="min-w-0 space-y-6">
          {status === "running" && <RunningState />}

          {status === "done" && report && (
            <ReportView validation={report.validation} videos={report.videos ?? []} />
          )}

          {status === "idle" && (
            <>
              <EmptyState />
              <SampleReport />
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <RecentRail items={recent} />
        </aside>
      </div>
    </div>
  );
}