import ScoreHeader from "@/components/title/ScoreHeader";
import PatternPanel from "@/components/title/PatternPanel";
import { ElementList } from "@/components/title/ElementRow";
import RewriteList from "@/components/title/RewriteList";

export default function TitleReport({ check }) {
  return (
    <div className="space-y-3.5">
      <ScoreHeader check={check} />

      <PatternPanel check={check} />

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          The framework, element by element
        </div>
        <div className="mt-3">
          <ElementList check={check} />
        </div>
      </section>

      <RewriteList rewrites={check.rewrites} />
    </div>
  );
}