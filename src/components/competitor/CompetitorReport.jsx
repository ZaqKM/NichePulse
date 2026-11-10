import RealData from "@/components/competitor/RealData";
import Estimated from "@/components/competitor/Estimated";

export default function CompetitorReport({ report, onRecalculate, recalculating }) {
  return (
    <div className="space-y-4">
      <RealData report={report} />
      <Estimated report={report} onRecalculate={onRecalculate} recalculating={recalculating} />
    </div>
  );
}