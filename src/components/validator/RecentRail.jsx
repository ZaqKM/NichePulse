import { Link } from "react-router-dom";
import GradeChip from "@/components/GradeChip";
import { formatAge, timeAgo } from "@/lib/format";

export default function RecentRail({ items = [] }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          History
        </span>
        <Link
          to="/history"
          className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
        >
          view all
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-[12px] leading-relaxed text-muted-foreground">
          Nothing saved yet.
          <br />
          Every validation lands here.
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to={`/validation/${item.id}`}
                className="group flex items-start gap-2 py-2.5"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-medium leading-tight text-foreground group-hover:underline">
                    {item.channel_name}
                  </span>
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                    {formatAge(item.channel_age_days)} · {timeAgo(item.created_date)}
                  </span>
                </span>
                <GradeChip grade={item.overall_grade} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}