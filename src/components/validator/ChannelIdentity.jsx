import { Image } from "@/components/ui/image";
import { BadgeCheck, ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/format";

export default function ChannelIdentity({ validation }) {
  const initials = (validation.channel_name || "?").slice(0, 2).toUpperCase();

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-border bg-secondary">
        {validation.thumbnail_url ? (
          <Image
            src={validation.thumbnail_url}
            alt={validation.channel_name}
            className="h-11 w-11 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-11 w-11 items-center justify-center font-mono text-[11px] font-medium tracking-wider text-muted-foreground">
            {initials}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="truncate font-heading text-[15px] font-semibold tracking-tight">
            {validation.channel_name}
          </h2>
          {validation.is_verified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              <BadgeCheck className="h-3 w-3" />
              verified
            </span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          <span>{validation.channel_handle || validation.youtube_channel_id}</span>
          <span className="text-muted-foreground/40">/</span>
          <span>validated {formatDate(validation.created_date)}</span>
        </div>
      </div>

      {validation.channel_url && (
        <a
          href={validation.channel_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[11.5px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
        >
          Open channel
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </section>
  );
}