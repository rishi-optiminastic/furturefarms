"use client";

import { useId, useMemo, useState } from "react";
import { Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FarmBoundary, GeoPoint } from "@/lib/types";

type Overlay = "ndvi" | "moisture" | "thermal";

interface FarmMapProps {
  boundary: FarmBoundary;
  location: GeoPoint;
  overlay?: Overlay;
  className?: string;
  pins?: Array<{ x: number; y: number; label?: string; tone?: "ok" | "warn" | "crit" }>;
  passes?: Array<{ capturedAt: string; ndvi: number }>;
}

interface Ramp {
  label: string;
  unit: string;
  range: string;
  lo: string;
  hi: string;
  stops: Array<[number, string]>;
  rowTint: string;
}

const RAMPS: Record<Overlay, Ramp> = {
  ndvi: {
    label: "NDVI",
    unit: "",
    range: "0.10 – 0.95",
    lo: "Bare",
    hi: "Dense canopy",
    stops: [
      [0.0,  "#3a1505"],
      [0.12, "#6e2c11"],
      [0.25, "#9a521b"],
      [0.4,  "#c79629"],
      [0.55, "#c5c12f"],
      [0.68, "#86c641"],
      [0.8,  "#3aa238"],
      [0.92, "#1c6622"],
      [1.0,  "#0a3d12"],
    ],
    rowTint: "rgba(255,255,255,0.06)",
  },
  moisture: {
    label: "VWC",
    unit: "%",
    range: "8 – 42 %",
    lo: "Dry",
    hi: "Saturated",
    stops: [
      [0.0,  "#3c1c08"],
      [0.16, "#7a4318"],
      [0.32, "#b5803f"],
      [0.46, "#d8c89a"],
      [0.56, "#bedad8"],
      [0.7,  "#5fa9c4"],
      [0.85, "#1f6ea5"],
      [1.0,  "#0a3a72"],
    ],
    rowTint: "rgba(255,255,255,0.05)",
  },
  thermal: {
    label: "LST",
    unit: "°C",
    range: "18 – 42 °C",
    lo: "Cool",
    hi: "Hot",
    stops: [
      [0.0,  "#0d1f5c"],
      [0.16, "#1d4a90"],
      [0.32, "#1f8eb0"],
      [0.46, "#34a87f"],
      [0.58, "#c4b438"],
      [0.7,  "#d27a23"],
      [0.84, "#b13420"],
      [1.0,  "#6a0a14"],
    ],
    rowTint: "rgba(255,255,255,0.045)",
  },
};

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

function colorAt(stops: Array<[number, string]>, v: number) {
  if (v <= stops[0][0]) return stops[0][1];
  const last = stops[stops.length - 1];
  if (v >= last[0]) return last[1];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i];
    const b = stops[i + 1];
    if (v >= a[0] && v <= b[0]) return lerpHex(a[1], b[1], (v - a[0]) / (b[0] - a[0]));
  }
  return last[1];
}

/** Smooth multi-octave pseudo-noise. Deterministic on (x, y, seed). */
function fbm(x: number, y: number, seed: number) {
  const o1 = Math.sin(x * 0.21 + seed * 0.37) * Math.cos(y * 0.23 + seed * 0.21);
  const o2 = Math.sin((x + y * 1.2) * 0.39 + seed * 0.13) * 0.55;
  const o3 = Math.cos(x * 0.07 + y * 0.05 + seed * 0.9) * 0.7;
  const o4 = Math.sin((x * 1.3 - y) * 0.13 + seed * 1.5) * 0.35;
  return Math.max(-1, Math.min(1, (o1 + o2 + o3 + o4) / 2.6));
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

export function FarmMap({ boundary, location, overlay = "ndvi", className, pins = [], passes }: FarmMapProps) {
  const [activePass, setActivePass] = useState(passes ? passes.length - 1 : 0);
  const uid = useId().replace(/[:]/g, "");
  const polygonPoints = boundary.polygon.map(([x, y]) => `${x * 100},${y * 100}`).join(" ");
  const ramp = RAMPS[overlay];

  const data = useMemo(() => {
    const xs = boundary.polygon.map(([x]) => x * 100);
    const ys = boundary.polygon.map(([, y]) => y * 100);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const w = maxX - minX;
    const h = maxY - minY;
    const cellSize = 1.35;
    const baseSeed = overlay === "ndvi" ? 3.1 : overlay === "moisture" ? 1.7 : 4.3;
    const passT = passes ? (activePass / Math.max(1, passes.length - 1) - 0.5) * 1.6 : 0;
    const passNdvi = passes ? passes[activePass].ndvi : 0.65;
    const cells: Array<{ x: number; y: number; color: string }> = [];
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    for (let y = minY - cellSize; y <= maxY + cellSize; y += cellSize) {
      for (let x = minX - cellSize; x <= maxX + cellSize; x += cellSize) {
        const px = x + cellSize / 2;
        const py = y + cellSize / 2;
        if (!inPolygon(px, py, boundary.polygon)) continue;
        const n = fbm(px, py, baseSeed + passT * 0.7);
        const dx = (px - cx) / w;
        const dy = (py - cy) / h;
        let v: number;
        if (overlay === "ndvi") {
          v = passNdvi + n * 0.24 + Math.sin(py * 0.35) * 0.04 + passT * 0.08;
        } else if (overlay === "moisture") {
          v = 0.6 + n * 0.32 - Math.abs(dx) * 0.18 + Math.cos(py * 0.18 + baseSeed) * 0.05;
        } else {
          v = 0.55 + n * 0.3 + (Math.abs(dx) + Math.abs(dy)) * 0.16;
        }
        v = Math.max(0.04, Math.min(0.96, v));
        cells.push({ x, y, color: colorAt(ramp.stops, v) });
      }
    }
    const blocks = [
      { x1: minX, y1: minY + h * 0.34, x2: maxX, y2: minY + h * 0.34 },
      { x1: minX, y1: minY + h * 0.68, x2: maxX, y2: minY + h * 0.68 },
      { x1: minX + w * 0.5, y1: minY, x2: minX + w * 0.5, y2: maxY },
    ];
    return { cells, bbox: { minX, maxX, minY, maxY, w, h, cx, cy }, blocks };
  }, [boundary, overlay, activePass, passes, ramp.stops]);

  const passLabel = passes ? new Date(passes[activePass].capturedAt) : null;
  const passNdvi = passes ? passes[activePass].ndvi : null;

  return (
    <div className={cn("relative overflow-hidden rounded-xl border bg-[#060a09] text-white", className)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id={`terrain-${uid}`} width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="#0c1410" />
            <circle cx="2.5" cy="2.5" r="0.25" fill="#1d2920" />
          </pattern>
          <pattern id={`fallow-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="6" height="6" fill="#152018" />
            <line x1="0" y1="3" x2="6" y2="3" stroke="#1f2c25" strokeWidth="0.35" />
          </pattern>
          <pattern id={`rows-${uid}`} width="0.7" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
            <rect width="0.7" height="1.4" fill="transparent" />
            <line x1="0" y1="0" x2="0" y2="1.4" stroke={ramp.rowTint} strokeWidth="0.15" />
          </pattern>
          <clipPath id={`clip-${uid}`}>
            <polygon points={polygonPoints} />
          </clipPath>
          <radialGradient id={`vignette-${uid}`}>
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.6" />
          </radialGradient>
          <filter id={`blur-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.45" />
          </filter>
          <linearGradient id={`pin-glow-${uid}`}>
            <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Background terrain texture */}
        <rect width="100" height="100" fill={`url(#terrain-${uid})`} />

        {/* Surrounding land parcels (neighbouring fields) */}
        <g opacity="0.78">
          <path d="M-2,-2 L42,-2 L40,20 L-2,24 Z" fill="#152219" />
          <path d="M42,-2 L74,-2 L72,12 L40,20 Z" fill="#0e1a14" />
          <path d="M74,-2 L102,-2 L102,10 L72,12 Z" fill={`url(#fallow-${uid})`} />
          <path d="M-2,24 L40,20 L36,46 L-2,50 Z" fill="#0e1a14" />
          <path d="M72,12 L102,10 L102,42 L74,42 Z" fill="#152219" />
          <path d="M40,20 L72,12 L74,42 L36,46 Z" fill={`url(#fallow-${uid})`} opacity="0.7" />
          <path d="M-2,50 L36,46 L34,74 L-2,78 Z" fill="#16221a" />
          <path d="M74,42 L102,42 L102,76 L74,76 Z" fill="#0e1a14" />
          <path d="M36,46 L74,42 L74,76 L34,74 Z" fill="#152219" opacity="0.7" />
          <path d="M-2,78 L34,74 L36,102 L-2,102 Z" fill="#0e1a14" />
          <path d="M74,76 L102,76 L102,102 L36,102 L34,74 Z" fill="#16221a" />
        </g>

        {/* Tree clusters in surroundings */}
        <g opacity="0.85" filter={`url(#blur-${uid})`}>
          <circle cx="12" cy="10" r="2.4" fill="#0a2415" />
          <circle cx="14.5" cy="12.5" r="1.7" fill="#0a2415" />
          <circle cx="92" cy="86" r="2" fill="#0a2415" />
          <circle cx="88" cy="89" r="1.4" fill="#0a2415" />
          <circle cx="6" cy="62" r="1.7" fill="#0a2415" />
          <circle cx="84" cy="22" r="1.3" fill="#0a2415" />
          <circle cx="22" cy="92" r="1.5" fill="#0a2415" />
        </g>

        {/* Service road */}
        <g fill="none">
          <path d="M-3,57 Q22,54 50,60 Q72,64 105,55" stroke="#2e2820" strokeWidth="0.55" opacity="0.85" />
          <path d="M-3,57 Q22,54 50,60 Q72,64 105,55" stroke="#5a4a36" strokeWidth="0.18" strokeDasharray="0.7,1.1" opacity="0.55" />
          <path d="M32,-3 Q34,38 28,72 Q30,90 34,105" stroke="#2e2820" strokeWidth="0.35" opacity="0.7" />
        </g>

        {/* River */}
        <g opacity="0.7">
          <path d="M-3,15 Q14,18 26,12 Q40,8 56,14 Q72,18 90,12 L105,14 L105,18 Q88,22 70,18 Q50,12 30,18 Q14,24 -3,20 Z" fill="#1a3a52" />
          <path d="M-3,17 Q14,19 26,13 Q40,9 56,15 Q72,19 90,13 L105,15" stroke="#306d96" strokeWidth="0.2" fill="none" opacity="0.6" />
        </g>

        {/* Farm base fill (in case any cell missed) */}
        <polygon points={polygonPoints} fill="#13211a" />

        {/* Overlay cells clipped to farm */}
        <g clipPath={`url(#clip-${uid})`}>
          {data.cells.map((c, i) => (
            <rect key={i} x={c.x - 0.1} y={c.y - 0.1} width={1.55} height={1.55} fill={c.color} opacity={0.95} />
          ))}
          {/* Crop row striping */}
          <rect
            x={data.bbox.minX - 2}
            y={data.bbox.minY - 2}
            width={data.bbox.w + 4}
            height={data.bbox.h + 4}
            fill={`url(#rows-${uid})`}
          />
          {/* Field block dividers */}
          {data.blocks.map((b, i) => (
            <line
              key={i}
              x1={b.x1}
              y1={b.y1}
              x2={b.x2}
              y2={b.y2}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="0.22"
              strokeDasharray="0.8,0.5"
            />
          ))}
          {/* Cloud shadow */}
          <ellipse
            cx={data.bbox.minX + data.bbox.w * 0.72}
            cy={data.bbox.minY + data.bbox.h * 0.26}
            rx={data.bbox.w * 0.14}
            ry={data.bbox.h * 0.09}
            fill="rgba(0,0,0,0.3)"
            filter={`url(#blur-${uid})`}
          />
          {/* Block labels */}
          <g fontFamily="ui-monospace, SFMono-Regular, monospace" fill="rgba(255,255,255,0.55)" fontSize="1.35" textAnchor="middle" letterSpacing="0.05">
            <text x={data.bbox.minX + data.bbox.w * 0.25} y={data.bbox.minY + data.bbox.h * 0.18}>BLOCK A</text>
            <text x={data.bbox.minX + data.bbox.w * 0.75} y={data.bbox.minY + data.bbox.h * 0.18}>BLOCK B</text>
            <text x={data.bbox.minX + data.bbox.w * 0.25} y={data.bbox.minY + data.bbox.h * 0.53}>BLOCK C</text>
            <text x={data.bbox.minX + data.bbox.w * 0.75} y={data.bbox.minY + data.bbox.h * 0.53}>BLOCK D</text>
            <text x={data.bbox.minX + data.bbox.w * 0.5} y={data.bbox.minY + data.bbox.h * 0.85}>BLOCK E</text>
          </g>
        </g>

        {/* Farm boundary outline (above overlay) */}
        <polygon points={polygonPoints} fill="none" stroke="#22c55e" strokeWidth="0.55" strokeOpacity="0.9" />
        <polygon points={polygonPoints} fill="none" stroke="#22c55e" strokeWidth="1.6" strokeOpacity="0.18" />

        {/* Vignette */}
        <rect width="100" height="100" fill={`url(#vignette-${uid})`} pointerEvents="none" />

        {/* Pins */}
        {pins.map((p, i) => {
          const color = p.tone === "crit" ? "#ef4444" : p.tone === "warn" ? "#f59e0b" : "#22c55e";
          return (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="3.2" fill={color} fillOpacity="0.18" />
              <circle cx={p.x} cy={p.y} r="1.55" fill={color} stroke="#0a0a0a" strokeWidth="0.3" />
              <circle cx={p.x} cy={p.y} r="0.55" fill="#fff" />
            </g>
          );
        })}
      </svg>

      {/* TOP overlays */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3 text-[10px] uppercase tracking-wider">
        <div className="flex flex-col gap-1.5">
          <span className="rounded bg-black/70 px-2 py-1 font-mono backdrop-blur">
            {Math.abs(location.lat).toFixed(3)}°{location.lat >= 0 ? "N" : "S"} · {Math.abs(location.lng).toFixed(3)}°{location.lng >= 0 ? "E" : "W"}
          </span>
          <span className="rounded bg-black/70 px-2 py-1 backdrop-blur">Sentinel-2 L2A · 10 m · {ramp.range}</span>
        </div>
        <div className="flex items-start gap-2">
          <span className="inline-flex items-center gap-1.5 rounded bg-black/70 px-2 py-1 backdrop-blur">
            <Layers size={11} /> {ramp.label} overlay
          </span>
          <span className="relative grid size-9 place-items-center rounded-full border border-white/30 bg-black/70 backdrop-blur">
            <span className="absolute top-1 text-[8px] font-semibold text-emerald-300">N</span>
            <svg viewBox="0 0 12 12" className="mt-1 size-3.5">
              <path d="M6,2 L8.4,9.4 L6,7.6 L3.6,9.4 Z" fill="#10b981" stroke="#fff" strokeWidth="0.25" />
            </svg>
          </span>
        </div>
      </div>

      {/* BOTTOM overlays: legend + scale + timeline */}
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/95 via-black/55 to-transparent p-3 pt-12">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex w-60 items-center justify-between text-[10px] uppercase tracking-wider opacity-85">
              <span>{ramp.lo}</span>
              <span className="font-mono text-emerald-300">{ramp.label}</span>
              <span>{ramp.hi}</span>
            </div>
            <div
              className="h-2 w-60 rounded-sm border border-white/15"
              style={{
                background: `linear-gradient(to right, ${ramp.stops.map(([t, c]) => `${c} ${Math.round(t * 100)}%`).join(", ")})`,
              }}
            />
          </div>
          <div className="text-right text-[10px] uppercase tracking-wider opacity-85">
            <div className="mb-1 flex items-center justify-end gap-2">
              <span className="opacity-70">0</span>
              <div className="relative h-1.5 w-16">
                <div className="absolute inset-x-0 top-0 border-t border-white" />
                <div className="absolute inset-x-0 bottom-0 border-t border-white" />
                <div className="absolute -top-1 left-0 h-3.5 border-l border-white" />
                <div className="absolute -top-1 right-0 h-3.5 border-l border-white" />
                <div className="absolute -top-0.5 left-1/2 h-2.5 -translate-x-1/2 border-l border-white" />
              </div>
              <span>250 m</span>
            </div>
            <span className="font-mono opacity-65">EPSG:4326 · WGS 84</span>
          </div>
        </div>

        {passes && passes.length > 0 && passLabel && passNdvi !== null && (
          <div>
            <div className="mb-1.5 flex items-center gap-2 text-[10px] uppercase tracking-wider opacity-95">
              <span className="rounded bg-emerald-500/30 px-1.5 py-0.5 font-mono text-emerald-200">SAT</span>
              <span className="font-mono">
                {passLabel.toLocaleDateString("en-US", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}
              </span>
              <span className="ml-auto tabular-nums">
                {ramp.label}{" "}
                <span className="text-emerald-300">
                  {passNdvi.toFixed(2)}
                  {ramp.unit ? ` ${ramp.unit}` : ""}
                </span>
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={passes.length - 1}
              value={activePass}
              onChange={(e) => setActivePass(Number(e.target.value))}
              className="w-full accent-emerald-400"
              aria-label="Satellite pass timeline"
            />
          </div>
        )}
      </div>
    </div>
  );
}
