import { bandFor } from "@/lib/scoring";
import { cn } from "@/lib/utils";

interface ScoreRadialProps {
  value: number;
  size?: number;
  thickness?: number;
  label?: string;
  className?: string;
}

export function ScoreRadial({ value, size = 140, thickness = 12, label, className }: ScoreRadialProps) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value)) / 100;
  const dash = c * pct;
  const band = bandFor(value);
  const valuePx = Math.max(12, Math.min(Math.round(size * 0.32), 36));
  const labelPx = Math.max(8, Math.min(Math.round(size * 0.09), 11));
  const showLabel = !!label && size >= 80;
  return (
    <div className={cn("relative inline-flex shrink-0 items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" style={{ width: size, height: size }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="currentColor" strokeWidth={thickness} className="opacity-10" fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="currentColor"
          strokeWidth={thickness}
          fill="none"
          strokeDasharray={`${dash} ${c - dash}`}
          strokeLinecap="round"
          className={band.tone}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className={cn("font-semibold tabular-nums", band.tone)} style={{ fontSize: `${valuePx}px` }}>
          {Math.round(value)}
        </span>
        {showLabel && (
          <span className="mt-1 uppercase tracking-wider text-muted-foreground" style={{ fontSize: `${labelPx}px` }}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
