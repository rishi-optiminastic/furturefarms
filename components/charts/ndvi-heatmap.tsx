import { cn } from "@/lib/utils";

interface NdviHeatmapProps {
  rows?: number;
  cols?: number;
  seed?: string;
  className?: string;
}

/**
 * Deterministic synthetic NDVI grid keyed by `seed`. Used as a low-fi field
 * heatmap that doesn't require a tile server.
 */
export function NdviHeatmap({ rows = 8, cols = 12, seed = "farm", className }: NdviHeatmapProps) {
  const seedNum = [...seed].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const cells = Array.from({ length: rows * cols }, (_, i) => {
    const v = ((Math.sin(i * 0.6 + seedNum) + 1) / 2) * 0.6 + ((i * 17 + seedNum) % 23) / 80;
    return Math.max(0, Math.min(1, v));
  });
  return (
    <div className={cn("grid gap-px overflow-hidden rounded-lg border bg-border", className)} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {cells.map((v, i) => {
        const hue = 90 - (1 - v) * 60;
        const sat = 70;
        const light = 28 + v * 36;
        return <div key={i} className="aspect-square" style={{ backgroundColor: `hsl(${hue} ${sat}% ${light}%)` }} />;
      })}
    </div>
  );
}
