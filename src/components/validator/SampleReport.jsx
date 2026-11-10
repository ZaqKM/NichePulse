import ReportView from "@/components/validator/ReportView";
import { sampleValidation, sampleVideos } from "@/lib/sampleReport";

export default function SampleReport() {
  return (
    <div className="relative pt-7">
      <div className="absolute left-0 top-0 flex items-center gap-2">
        <span className="rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
          Example report
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/60">
          sample data
        </span>
      </div>
      <div className="opacity-95">
        <ReportView validation={sampleValidation} videos={sampleVideos} />
      </div>
    </div>
  );
}