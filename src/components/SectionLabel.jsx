import { cn } from "@/lib/utils";

export default function SectionLabel({ children, className }) {
  return (
    <span
      className={cn(
        "block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground",
        className
      )}
    >
      {children}
    </span>
  );
}