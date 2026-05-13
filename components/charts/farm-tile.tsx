import { useId } from "react";
import { cn } from "@/lib/utils";
import type { FarmBoundary } from "@/lib/types";

interface FarmTileProps {
  boundary: FarmBoundary;
  seed: string;
  ndvi?: number;
  className?: string;
}

const NDVI_STOPS: Array<[number, string]> = [
  [0.0, "#3a1505"],
  [0.18, "#7a3f15"],
  [0.32, "#a8721d"],
  [0.46, "#c79a26"],
  [0.6, "#a8c437"],
  [0.74, "#5cb83a"],
  [0.88, "#288333"],
  [1.0, "#0d4a19"],
];

function lerpHex(a: string, b: string, t: number) {
  const ah = a.replace("#", "");
  const bh = b.replace("#", "");
  const ar = parseInt(ah.slice(0, 2), 16);
  const ag = parseInt(ah.slice(2, 4), 16);
  const ab = parseInt(ah.slice(4, 6), 16);
  const br = parseInt(bh.slice(0, 2), 16);
  const bg = parseInt(bh.slice(2, 4), 16);
  const bb = parseInt(bh.slice(4, 6), 16);
  return `rgb(${Math.round(ar + (br - ar) * t)},${Math.round(ag + (bg - ag) * t)},${Math.round(ab + (bb - ab) * t)})`;
}

function colorAt(v: number) {
  if (v <= NDVI_STOPS[0][0]) return NDVI_STOPS[0][1];
  const last = NDVI_STOPS[NDVI_STOPS.length - 1];
  if (v >= last[0]) return last[1];
  for (let i = 0; i < NDVI_STOPS.length - 1; i++) {
    const a = NDVI_STOPS[i];
    const b = NDVI_STOPS[i + 1];
    if (v >= a[0] && v <= b[0]) return lerpHex(a[1], b[1], (v - a[0]) / (b[0] - a[0]));
  }
  return last[1];
}

function fbm(x: number, y: number, s: number) {
  const a = Math.sin(x * 0.21 + s * 0.37) * Math.cos(y * 0.23 + s * 0.21);
  const b = Math.sin((x + y * 1.2) * 0.39 + s * 0.13) * 0.55;
  const c = Math.cos(x * 0.07 + y * 0.05 + s * 0.9) * 0.7;
  const d = Math.sin((x * 1.3 - y) * 0.13 + s * 1.5) * 0.35;
  return Math.max(-1, Math.min(1, (a + b + c + d) / 2.6));
}

function inPolygon(x: number, y: number, poly: Array<[number, number]>) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0] * 100;
    const yi = poly[i][1] * 100;
    const xj = poly[j][0] * 100;
    const yj = poly[j][1] * 100;
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function FarmTile({ boundary, seed, ndvi = 0.66, className }: FarmTileProps) {
  const uid = useId().replace(/[:]/g, "");
  const polygonPoints = boundary.polygon.map(([x, y]) => `${x * 100},${y * 100}`).join(" ");
  const seedNum = [...seed].reduce((acc, c) => acc + c.charCodeAt(0), 0);

  const cells: Array<{ x: number; y: number; color: string }> = [];
  const cellSize = 2.6;
  for (let y = 0; y < 100; y += cellSize) {
    for (let x = 0; x < 100; x += cellSize) {
      const px = x + cellSize / 2;
      const py = y + cellSize / 2;
      if (!inPolygon(px, py, boundary.polygon)) continue;
      const n = fbm(px, py, seedNum * 0.13 + 3.1);
      let v = ndvi + n * 0.22 + Math.sin(py * 0.35) * 0.04;
      v = Math.max(0.05, Math.min(0.95, v));
      cells.push({ x, y, color: colorAt(v) });
    }
  }

  return (
    <div className={cn("relative overflow-hidden bg-[#070c09]", className)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id={`grid-${uid}`} width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="4" fill="#0c1410" />
            <circle cx="2" cy="2" r="0.18" fill="#1a2520" />
          </pattern>
          <clipPath id={`clip-${uid}`}>
            <polygon points={polygonPoints} />
          </clipPath>
          <radialGradient id={`vig-${uid}`}>
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.5" />
          </radialGradient>
        </defs>

        <rect width="100" height="100" fill={`url(#grid-${uid})`} />
        <g opacity="0.6">
          <path d="M-2,-2 L42,-2 L40,28 L-2,32 Z" fill="#152219" />
          <path d="M42,-2 L102,-2 L102,30 L40,28 Z" fill="#0e1a14" />
          <path d="M-2,32 L40,28 L36,72 L-2,76 Z" fill="#0f1d17" />
          <path d="M40,28 L102,30 L102,76 L36,72 Z" fill="#152219" />
          <path d="M-2,76 L36,72 L34,102 L-2,102 Z" fill="#142119" />
          <path d="M36,72 L102,76 L102,102 L34,102 Z" fill="#0e1a14" />
        </g>

        <polygon points={polygonPoints} fill="#13211a" />

        <g clipPath={`url(#clip-${uid})`}>
          {cells.map((c, i) => (
            <rect key={i} x={c.x - 0.15} y={c.y - 0.15} width={2.85} height={2.85} fill={c.color} opacity={0.95} />
          ))}
        </g>

        <polygon points={polygonPoints} fill="none" stroke="#22c55e" strokeWidth="0.45" strokeOpacity="0.85" />
        <polygon points={polygonPoints} fill="none" stroke="#22c55e" strokeWidth="1.2" strokeOpacity="0.18" />

        <rect width="100" height="100" fill={`url(#vig-${uid})`} pointerEvents="none" />
      </svg>
    </div>
  );
}
