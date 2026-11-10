import { Link, NavLink } from "react-router-dom";
import { Captions, Compass, Crosshair, Frame, History as HistoryIcon, PenLine, ScrollText, Settings as SettingsIcon, Type as TypeIcon } from "lucide-react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const LOGO = "https://media.base44.com/images/public/6af392594ad04d7d01a09fed/8a24df791_logo.png";

const GROUPS = [
  {
    title: "Create",
    items: [{ label: "Script Generator", to: "/generate", icon: PenLine }],
  },
  {
    title: "Workspace",
    items: [
      { label: "Validator", to: "/", icon: Compass },
      { label: "Thumbnails", to: "/thumbnails", icon: Frame },
      { label: "Titles", to: "/titles", icon: TypeIcon },
      { label: "Scripts", to: "/scripts", icon: ScrollText },
      { label: "Transcripts", to: "/transcripts", icon: Captions },
      { label: "Competitors", to: "/competitors", icon: Crosshair },
      { label: "History", to: "/history", icon: HistoryIcon },
      { label: "Settings", to: "/settings", icon: SettingsIcon },
    ],
  },
];

const NAV = GROUPS.flatMap((group) => group.items);

function Brand() {
  return (
    <Link to="/" className="group flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-[10px] border border-border bg-card transition-colors group-hover:border-foreground/30">
        <Image src={LOGO} alt="NichePulse" className="h-6 w-6" fittingType="fit" />
      </span>
      <span className="leading-none">
        <span className="block font-heading text-[15px] font-semibold tracking-tight">
          NichePulse
        </span>
        <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
          Second Brain
        </span>
      </span>
    </Link>
  );
}

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-card/50 px-4 py-6 lg:flex">
        <Brand />

        <nav className="mt-8 flex flex-col gap-5">
          {GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <span className="mb-1 px-3 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70">
                {group.title}
              </span>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors",
                      isActive
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )
                  }
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="mt-auto space-y-2 border-t border-border pt-4">
          <p className="px-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.16em] text-muted-foreground/70">
            median, never the mean
          </p>
          <p className="px-3 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground/50">
            faceless niche validation
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center gap-3 px-4">
          <Brand />
          <nav className="flex min-w-0 flex-1 items-center justify-end gap-1 overflow-x-auto">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                aria-label={item.label}
                className={({ isActive }) =>
                  cn(
                    "flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                    isActive
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )
                }
              >
                <item.icon className="h-4 w-4" />
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <div className="lg:pl-60">
        <main className="mx-auto max-w-5xl px-5 pb-20 pt-8 sm:px-7 sm:pt-10">{children}</main>
      </div>
    </div>
  );
}