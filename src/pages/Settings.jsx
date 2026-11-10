import { Moon, Sun } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import SectionLabel from "@/components/SectionLabel";
import { useTheme } from "@/lib/theme";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="space-y-6">
      <section>
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          Settings
        </div>
        <h1 className="mt-2 font-heading text-[26px] font-semibold tracking-tight sm:text-[30px]">
          Preferences
        </h1>
        <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
          How NichePulse looks on this device.
        </p>
      </section>

      <section className="max-w-2xl overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
          <SectionLabel>Appearance</SectionLabel>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
            {isDark ? "dark" : "light"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-6 p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
              {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </span>
            <div>
              <p className="text-[13.5px] font-medium">Dark mode</p>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">
                Run the app on the dark palette. Switch it off for the light theme.
              </p>
            </div>
          </div>
          <Switch checked={isDark} onCheckedChange={toggleTheme} aria-label="Toggle dark mode" />
        </div>

        <p className="border-t border-border px-5 py-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          saved on this device
        </p>
      </section>
    </div>
  );
}