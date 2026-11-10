import { Link, NavLink } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const LOGO = "https://media.base44.com/images/public/6af392594ad04d7d01a09fed/8a24df791_logo.png";

const NAV = [
  { label: "Validator", to: "/" },
  { label: "History", to: "/history" },
  { label: "Settings", to: "/settings" },
];

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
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

          <nav className="flex items-center gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-3.5 py-1.5 text-[13px] transition-colors",
                    isActive
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:pt-10">{children}</main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-6 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
          <span>NichePulse · faceless niche validation</span>
          <span>median, never the mean</span>
        </div>
      </footer>
    </div>
  );
}