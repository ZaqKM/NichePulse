import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, RotateCw } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ReportView from "@/components/validator/ReportView";

export default function ValidationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [validation, setValidation] = useState(null);
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const record = await base44.entities.ChannelValidation.get(id);
        const children = await base44.entities.ValidatedVideo.filter({ validation_id: id });
        setValidation(record);
        setVideos(
          [...children].sort(
            (a, b) => new Date(a.published_at).getTime() - new Date(b.published_at).getTime()
          )
        );
      } catch {
        setValidation(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  useEffect(() => {
    if (loading || validation) return;
    const meta = document.createElement("meta");
    meta.name = "prerender-status-code";
    meta.content = "404";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, [loading, validation]);

  const rerun = () => {
    navigate(`/?url=${encodeURIComponent(validation.channel_url || "")}`);
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-10 text-[13px] text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading validation
      </div>
    );
  }

  if (!validation) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-secondary/40 p-10 text-center">
        <p className="font-heading text-[15px] font-semibold tracking-tight">
          This validation no longer exists
        </p>
        <Link
          to="/history"
          className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to history
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" />
          history
        </Link>
        <button
          type="button"
          onClick={rerun}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-[12px] transition-colors hover:border-foreground/25"
        >
          <RotateCw className="h-3 w-3" />
          Re-run this channel
        </button>
      </div>

      <ReportView validation={validation} videos={videos} />
    </div>
  );
}