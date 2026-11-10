import VerdictBanner from "@/components/validator/VerdictBanner";
import ChannelIdentity from "@/components/validator/ChannelIdentity";
import AgeBlock from "@/components/validator/AgeBlock";
import ViewsStats from "@/components/validator/ViewsStats";
import ViewBarStrip from "@/components/validator/ViewBarStrip";
import FlagsSection from "@/components/validator/FlagsSection";

export default function ReportView({ validation, videos = [] }) {
  return (
    <div className="space-y-3.5">
      <VerdictBanner validation={validation} />
      <ChannelIdentity validation={validation} />
      <div className="grid gap-3.5 md:grid-cols-2">
        <AgeBlock validation={validation} />
        <ViewsStats validation={validation} />
      </div>
      <ViewBarStrip videos={videos} median={validation.median_views} />
      <FlagsSection validation={validation} />
    </div>
  );
}