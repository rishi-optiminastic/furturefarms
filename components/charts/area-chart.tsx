import { cn } from "@/lib/utils";

interface AreaChartProps {
  series: { name: string; data: number[]; color: string }[];
  labels?: string[];
  height?: number;
  yMin?: number;
  yMax?: number;
  className?: string;
}

export function AreaChart({ series, labels, height = 180, yMin, yMax, className }: AreaChartProps) {
  const allValues = series.flatMap((s) => s.data);
  const min = yMin ?? Math.min(...allValues);
  const max = yMax ?? Math.max(...allValues);
  const range = Math.max(1, max - min);
  const width = 600;
  const padX = 24;
  const padY = 16;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const len = series[0]?.data.length ?? 0;
  const stepX = len > 1 ? innerW / (len - 1) : 0;

  const pathFor = (data: number[]) =>
    data
      .map((v, i) => {
        const x = padX + i * stepX;
        const y = padY + (1 - (v - min) / range) * innerH;
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  const areaFor = (data: number[]) =>
    `${pathFor(data)} L${(padX + (len - 1) * stepX).toFixed(1)},${(padY + innerH).toFixed(1)} L${padX},${(padY + innerH).toFixed(1)} Z`;

  return (
    <div className={cn("w-full", className)}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="none">
        {/* Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
          <line
            key={i}
            x1={padX}
            x2={width - padX}
            y1={padY + t * innerH}
            y2={padY + t * innerH}
            stroke="currentColor"
            className="opacity-10"
            strokeWidth={1}
          />
        ))}
        {/* Y axis labels */}
        {[0, 0.5, 1].map((t, i) => (
          <text
            key={i}
            x={4}
            y={padY + (1 - t) * innerH + 3}
            fontSize={9}
            className="fill-current opacity-50"
          >
            {Math.round(min + range * t)}
          </text>
        ))}
        {series.map((s) => (
          <g key={s.name} style={{ color: s.color }}>
            <path d={areaFor(s.data)} fill="currentColor" fillOpacity={0.16} />
            <path d={pathFor(s.data)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          </g>
        ))}
        {labels && labels.length > 0 && (
          <g>
            {labels.map((label, i) => {
              if (i % Math.max(1, Math.floor(labels.length / 6)) !== 0 && i !== labels.length - 1) return null;
              const x = padX + i * stepX;
              return (
                <text key={i} x={x} y={height - 2} fontSize={9} textAnchor="middle" className="fill-current opacity-50">
                  {label}
                </text>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
}
