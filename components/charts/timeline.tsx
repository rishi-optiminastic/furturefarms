import { cn } from "@/lib/utils";
import { formatRelative } from "@/lib/format";
import type { ReactNode } from "react";

interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  occurredAt: string;
  icon?: ReactNode;
  tone?: "neutral" | "good" | "warn" | "bad";
  badge?: ReactNode;
  meta?: ReactNode;
}

const dotTone: Record<NonNullable<TimelineItem["tone"]>, string> = {
  neutral: "bg-muted-foreground",
  good: "bg-emerald-500",
  warn: "bg-amber-500",
  bad: "bg-red-500",
};

export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  return (
    <ol className={cn("relative ml-3 border-l border-dashed", className)}>
      {items.map((item) => (
        <li key={item.id} className="relative pb-5 pl-6 last:pb-0">
          <span
            className={cn(
              "absolute -left-[6px] top-1.5 inline-flex size-3 items-center justify-center rounded-full ring-2 ring-background",
              dotTone[item.tone ?? "neutral"],
            )}
          />
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h4 className="text-sm font-medium">{item.title}</h4>
            {item.badge}
            <span className="ml-auto text-[11px] uppercase tracking-wider text-muted-foreground">{formatRelative(item.occurredAt)}</span>
          </div>
          {item.description && <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>}
          {item.meta && <div className="mt-2 text-[11px] uppercase tracking-wider text-muted-foreground">{item.meta}</div>}
        </li>
      ))}
    </ol>
  );
}
