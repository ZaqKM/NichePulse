import { FileText } from "lucide-react";

export default function EmptyState() {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2">
        <FileText className="h-4 w-4 text-muted-foreground" />
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          How it reads
        </span>
      </div>

      <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
        Paste any YouTube link and the video's own caption track comes back as clean, paragraph-spaced
        text — scrollable, copyable, and saved with the video's title and URL. From there, send it
        straight to the Script Validator to get the retention read.
      </p>

      <p className="mt-3 border-t border-border pt-3 text-[12px] leading-relaxed text-muted-foreground">
        A video with captions turned off has nothing to pull — pick one that shows subtitles on YouTube.
      </p>
    </section>
  );
}