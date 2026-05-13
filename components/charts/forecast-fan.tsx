import { cn } from "@/lib/utils";

interface ForecastFanProps {
  best: number[];
  expected: number[];
  worst: number[];
  stress?: number[];
  labels: string[];
  height?: number;
  className?: string;
}

/**
 * Fan-style multi-scenario forecast chart. Renders a shaded band between
 * worst..best with the expected line in the middle, plus an optional dashed
 * stress trajectory.
 */
export function ForecastFan({ best, expected, worst, stress, labels, height = 260, className }: ForecastFanProps) {
  const width = 760;
  const padX = 36;
  const padY = 18;
  const xLabelH = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2 - xLabelH;

  const all = [...best, ...expected, ...worst, ...(stress ?? [])];
  const min = Math.min(...all, 0);
  const max = Math.max(...all);
  const range = Math.max(1, max - min);

  const len = expected.length;
  const stepX = len > 1 ? innerW / (len - 1) : 0;
  const xFor = (i: number) => padX + i * stepX;
  const yFor = (v: number) => padY + (1 - (v - min) / range) * innerH;

  const linePath = (data: number[]) =>
    data.map((v, i) => `${i === 0 ? "M" : "L"}${xFor(i).toFixed(1)},${yFor(v).toFixed(1)}`).join(" ");

  const bandPath = `${linePath(best)} ${worst
    .map((v, i) => `L${xFor(len - 1 - i).toFixed(1)},${yFor(worst[len - 1 - i]).toFixed(1)}`)
    .join(" ")} Z`;

  const grid = [0, 0.25, 0.5, 0.75, 1].map((t) => min + range * t);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cn("w-full", className)} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="fan-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity={0.34} />
          <stop offset="100%" stopColor="#10b981" stopOpacity={0.04} />
        </linearGradient>
      </defs>

      {grid.map((g, i) => (
        <g key={i}>
          <line
            x1={padX}
            x2={width - padX}
            y1={yFor(g)}
            y2={yFor(g)}
            stroke="currentColor"
            strokeOpacity={i === 0 || i === grid.length - 1 ? 0.2 : 0.08}
            strokeDasharray={i === 0 || i === grid.length - 1 ? "0" : "3,3"}
          />
          <text x={padX - 8} y={yFor(g) + 3} fontSize={10} textAnchor="end" className="fill-current opacity-60" fontFamily="ui-monospace, monospace">
            {abbrev(g)}
          </text>
        </g>
      ))}

      <path d={bandPath} fill="url(#fan-grad)" />
      <path d={linePath(worst)} fill="none" stroke="#0ea5e9" strokeWidth={1.4} strokeOpacity={0.9} strokeDasharray="2,3" />
      <path d={linePath(best)} fill="none" stroke="#10b981" strokeWidth={1.4} strokeOpacity={0.9} strokeDasharray="2,3" />
      <path d={linePath(expected)} fill="none" stroke="#0ea5e9" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      {stress && (
        <path d={linePath(stress)} fill="none" stroke="#ef4444" strokeWidth={1.6} strokeDasharray="5,3" strokeOpacity={0.85} />
      )}

      <g>
        {labels.map((label, i) => {
          const step = Math.max(1, Math.floor(labels.length / 8));
          if (i % step !== 0 && i !== labels.length - 1) return null;
          return (
            <text
              key={label + i}
              x={xFor(i)}
              y={height - 4}
              fontSize={10}
              textAnchor="middle"
              className="fill-current opacity-60"
              fontFamily="ui-monospace, monospace"
            >
              {label}
            </text>
          );
        })}
      </g>
    </svg>
  );
}

function abbrev(n: number) {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return Math.round(n).toString();
}
