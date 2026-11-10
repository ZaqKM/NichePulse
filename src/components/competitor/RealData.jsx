import { Image } from "@/components/ui/image";
import { formatViews, formatFull, formatAge, formatDate, formatPercent } from "@/lib/format";

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-border bg-secondary/40 p-3">
      <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
        {label}
      </div>
      <div className="mt-1 font-heading text-[18px] font-semibold leading-none tracking-tight">
        {value}
      </div>
      {hint && (
        <div className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground/60">
          {hint}
        </div>
      )}
    </div>
  );
}

export default function RealData({ report }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-[15px] font-semibold tracking-tight">Real data</h2>
          <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/70">
            pulled live from the YouTube Data API
          </p>
        </div>
        <span className="rounded-full border border-border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          {report.sample_size} videos sampled
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        {report.thumbnail_url && (
          <Image
            src={report.thumbnail_url}
            alt={report.channel_name}
            className="h-10 w-10 shrink-0 rounded-full border border-border"
          />
        )}
        <div className="min-w-0">
          <p className="truncate font-heading text-[14px] font-medium">{report.channel_name}</p>
          <p className="truncate font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted-foreground">
            {report.channel_handle || report.youtube_channel_id}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat
          label="Subscribers"
          value={report.subscribers_hidden ? "hidden" : formatViews(report.subscribers)}
          hint={report.subscribers_hidden ? undefined : formatFull(report.subscribers)}
        />
        <Stat label="Total views" value={formatViews(report.total_views)} hint={formatFull(report.total_views)} />
        <Stat label="Videos" value={formatFull(report.video_count)} />
        <Stat
          label="Channel age"
          value={formatAge(report.channel_age_days)}
          hint={report.age_capped ? "from oldest scanned upload" : "from first upload"}
        />
        <Stat
          label="Median views / video"
          value={formatViews(report.median_views)}
          hint="typical recent video"
        />
        <Stat
          label="Uploads / month"
          value={Number(report.uploads_per_month).toFixed(1)}
          hint="recent cadence"
        />
        <Stat
          label="Avg length"
          value={`${Number(report.avg_duration_minutes).toFixed(1)} min`}
          hint="sampled videos"
        />
        <Stat
          label="8 min or longer"
          value={formatPercent(report.long_form_share)}
          hint="mid-roll eligible"
        />
      </div>

      <p className="mt-3 border-t border-border pt-3 text-[12px] leading-relaxed text-muted-foreground">
        First upload {formatDate(report.first_upload_date)}. Everything above is measured, not modelled —
        the numbers below are the estimates built on top of it.
      </p>
    </section>
  );
}