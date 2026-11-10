import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import GradeChip from "@/components/GradeChip";
import { formatAge, formatViews, timeAgo } from "@/lib/format";

export default function History() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const page = await base44.entities.ChannelValidation.list({
        sort: "-created_date",
        limit: 100,
      });
      setItems(page.items ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="space-y-6">
      <section>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          History
        </div>
        <h1 className="mt-2 font-heading text-[26px] font-semibold tracking-tight sm:text-[30px]">
          Every niche you have checked
        </h1>
        <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
          Open a past validation to see the full report, then re-run it to watch the niche age.
        </p>
      </section>

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-card p-10 text-[13px] text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading saved validations
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-secondary/40 p-10 text-center">
          <p className="font-heading text-[15px] font-semibold tracking-tight">
            No validations saved yet
          </p>
          <p className="mx-auto mt-1 max-w-xs text-[12.5px] leading-relaxed text-muted-foreground">
            Run your first channel through the validator and it will be saved here automatically.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[12.5px] font-medium text-background"
          >
            Open the validator
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="hidden grid-cols-[minmax(0,1fr)_88px_88px_88px_88px_44px] gap-3 border-b border-border px-5 py-2.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground sm:grid">
            <span>Channel</span>
            <span className="text-right">Age</span>
            <span className="text-right">Median</span>
            <span className="text-right">1/3 rule</span>
            <span className="text-right">Grade</span>
            <span />
          </div>
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/validation/${item.id}`}
                  className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5 transition-colors hover:bg-secondary/50 sm:grid-cols-[minmax(0,1fr)_88px_88px_88px_88px_44px]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-medium">{item.channel_name}</div>
                    <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                      {item.channel_handle || item.youtube_channel_id} · {timeAgo(item.created_date)}
                    </div>
                  </div>
                  <div className="hidden text-right text-[12.5px] tabular-nums sm:block">
                    {formatAge(item.channel_age_days)}
                  </div>
                  <div className="hidden text-right text-[12.5px] tabular-nums sm:block">
                    {formatViews(item.median_views)}
                  </div>
                  <div className="hidden text-right text-[12px] sm:block">
                    <span
                      className={
                        item.consistency_pass
                          ? "text-emerald-700"
                          : "text-rose-700"
                      }
                    >
                      {item.consistency_pass ? "pass" : "fail"}
                    </span>
                  </div>
                  <div className="hidden justify-end sm:flex">
                    <GradeChip grade={item.overall_grade} />
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 justify-self-end text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}