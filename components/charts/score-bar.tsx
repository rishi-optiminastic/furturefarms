import { bandFor } from "@/lib/scoring";
import { cn } from "@/lib/utils";

interface ScoreBarProps {
  label: string;
  value: number;
  weight?: number;
  className?: string;
}

export function ScoreBar({ label, value, weight, className }: ScoreBarProps) {
  const band = bandFor(value);
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium">{label}</span>
        <span className="flex items-baseline gap-2">
          {weight !== undefined && (
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">×{(weight * 100).toFixed(0)}%</span>
          )}
          <span className={cn("tabular-nums text-sm font-semibold", band.tone)}>{Math.round(value)}</span>
        </span>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
        <div className={cn("h-full rounded-full transition-all", band.tone)} style={{ width: `${Math.max(2, Math.min(100, value))}%`, backgroundColor: "currentColor" }} />
      </div>
    </div>
  );
}
