import { Image } from "@/components/ui/image";

export default function ThumbnailPreview({ check }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="overflow-hidden rounded-xl border border-border bg-secondary">
        <Image
          src={check.image_url}
          alt={check.video_title}
          className="aspect-video w-full"
          fittingType="fill"
        />
      </div>

      <div className="flex flex-col items-center gap-2 sm:w-[188px]">
        <div className="w-[168px] overflow-hidden rounded-lg border border-border bg-secondary">
          <Image
            src={check.image_url}
            alt="Thumbnail at phone size"
            className="aspect-video w-full"
            fittingType="fill"
          />
        </div>
        <p className="px-1 text-center font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground/70">
          phone feed · 168px
        </p>
      </div>
    </div>
  );
}