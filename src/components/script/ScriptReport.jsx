import ScriptHeader from "@/components/script/ScriptHeader";
import TonePanel from "@/components/script/TonePanel";
import HookPanel from "@/components/script/HookPanel";
import DropOffList from "@/components/script/DropOffList";
import DriversPanel from "@/components/script/DriversPanel";
import EditsPanel from "@/components/script/EditsPanel";

export default function ScriptReport({ check }) {
  return (
    <div className="space-y-6">
      <ScriptHeader check={check} />

      <div className="grid gap-4 sm:grid-cols-2">
        <TonePanel check={check} />
        <HookPanel check={check} />
      </div>

      {check.avd_reason && (
        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Why this band — estimate only
          </div>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{check.avd_reason}</p>
        </section>
      )}

      <DropOffList items={check.drop_offs || []} />
      <DriversPanel drivers={check.drivers || []} />
      <EditsPanel edits={check.edits || []} />

      {check.truncated && (
        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">
          long script — reviewed in part
        </p>
      )}
    </div>
  );
}