import { cn } from "@/lib/utils";

interface TrajectoryChartProps {
  data: number[];
  cohort?: number[];
  labels?: string[];
  height?: number;
  yMin?: number;
  yMax?: number;
  className?: string;
  color?: string;
  cohortColor?: string;
  showLatestLabel?: boolean;
}

export function TrajectoryChart({
  data,
  cohort,
  labels,
  height = 220,
  yMin = 50,
  yMax = 100,
  className,
  color = "#10b981",
  cohortColor = "#94a3b8",
  showLatestLabel = true,
}: TrajectoryChartProps) {
  const width = 760;
  const padX = 34;
  const padY = 14;
  const xLabelH = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2 - xLabelH;
  const range = Math.max(1, yMax - yMin);
  const len = data.length;
  const stepX = len > 1 ? innerW / (len - 1) : 0;

  const xFor = (i: number) => padX + i * stepX;
  const yFor = (v: number) => padY + (1 - (Math.max(yMin, Math.min(yMax, v)) - yMin) / range) * innerH;

  const linePath = (series: number[]) =>
    series.map((v, i) => `${i === 0 ? "M" : "L"}${xFor(i).toFixed(1)},${yFor(v).toFixed(1)}`).join(" ");
  const areaPath = (series: number[]) =>
    `${linePath(series)} L${xFor(len - 1).toFixed(1)},${(padY + innerH).toFixed(1)} L${padX.toFixed(1)},${(padY + innerH).toFixed(1)} Z`;

  const latestI = len - 1;
  const latestV = data[latestI];
  const minI = data.indexOf(Math.min(...data));
  const maxI = data.indexOf(Math.max(...data));

  const gridLevels = [yMin, yMin + range * 0.25, yMin + range * 0.5, yMin + range * 0.75, yMax];
  const gradId = `traj-grad-${color.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cn("w-full", className)} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>

      {gridLevels.map((g, i) => {
        const edge = i === 0 || i === gridLevels.length - 1;
        return (
          <g key={g}>
            <line
              x1={padX}
              x2={width - padX}
              y1={yFor(g)}
              y2={yFor(g)}
              stroke="currentColor"
              strokeOpacity={edge ? 0.22 : 0.09}
              strokeWidth={1}
              strokeDasharray={edge ? "0" : "3,3"}
            />
            <text x={padX - 8} y={yFor(g) + 3} fontSize={10} textAnchor="end" className="fill-current opacity-55" fontFamily="ui-monospace, monospace">
              {Math.round(g)}
            </text>
          </g>
        );
      })}

      {cohort && (
        <path d={linePath(cohort)} fill="none" stroke={cohortColor} strokeWidth={1.5} strokeDasharray="4,3" opacity={0.75} />
      )}

      <path d={areaPath(data)} fill={`url(#${gradId})`} />
      <path d={linePath(data)} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />

      {minI !== latestI && minI !== maxI && (
        <g>
          <circle cx={xFor(minI)} cy={yFor(data[minI])} r={3} fill="white" stroke={color} strokeWidth={1.5} />
        </g>
      )}
      {maxI !== latestI && (
        <g>
          <circle cx={xFor(maxI)} cy={yFor(data[maxI])} r={3} fill="white" stroke={color} strokeWidth={1.5} />
        </g>
      )}

      <g>
        <circle cx={xFor(latestI)} cy={yFor(latestV)} r={9} fill={color} fillOpacity={0.18} />
        <circle cx={xFor(latestI)} cy={yFor(latestV)} r={5.5} fill={color} stroke="white" strokeWidth={2} />
      </g>

      {showLatestLabel && (
        <g transform={`translate(${Math.min(xFor(latestI), width - padX - 60) - 30}, ${Math.max(yFor(latestV) - 24, padY + 6)})`}>
          <rect x="0" y="0" width="56" height="18" rx="9" fill={color} />
          <text x="28" y="13" fontSize={11} textAnchor="middle" fill="white" fontWeight="600" fontFamily="ui-monospace, monospace">
            now {latestV}
          </text>
        </g>
      )}

      {labels && (
        <g>
          {labels.map((label, i) => {
            const step = Math.max(1, Math.floor(labels.length / 6));
            if (i % step !== 0 && i !== labels.length - 1) return null;
            return (
              <text
                key={`${label}-${i}`}
                x={xFor(i)}
                y={height - 4}
                fontSize={10}
                textAnchor="middle"
                className="fill-current opacity-55"
                fontFamily="ui-monospace, monospace"
              >
                {label}
              </text>
            );
          })}
        </g>
      )}
    </svg>
  );
}
