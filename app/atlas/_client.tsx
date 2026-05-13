"use client";

import "leaflet/dist/leaflet.css";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import {
  AttributionControl,
  MapContainer,
  Marker,
  Polygon,
  ScaleControl,
  TileLayer,
  ZoomControl,
  useMap,
} from "react-leaflet";
import {
  ArrowUpRight,
  Banknote,
  ChevronDown,
  Cpu,
  Droplets,
  Layers as LayersIcon,
  Leaf,
  Lightbulb,
  Locate,
  Search,
  ShieldAlert,
  Sigma,
  Sun,
  Thermometer,
  Umbrella,
  X,
} from "lucide-react";
import { Sparkline } from "@/components/charts/sparkline";
import { Logo } from "@/components/logo";
import { PageIntro } from "@/components/page-intro";
import { cn } from "@/lib/utils";
import { formatNumber, formatRelative } from "@/lib/format";
import type { Farm, ScoreCard, SensorStatus, SensorType } from "@/lib/types";

export interface FarmRow {
  farm: Farm;
  score: ScoreCard;
  sensors: Array<{ id: string; type: SensorType; status: SensorStatus }>;
  sensorOnline: number;
  sensorTotal: number;
  ndvi: number;
  ndmi: number;
  risks: number;
  criticalRisks: number;
  recs: number;
  loans: number;
  policies: number;
  triggers: number;
}

export interface FeedEvent {
  type: "risk" | "claim" | "verify";
  id: string;
  farmId: string;
  severity: string;
  text: string;
  at: string;
}

export interface AtlasClientProps {
  farms: FarmRow[];
  events: FeedEvent[];
}

type Layer = "score" | "ndvi" | "risk" | "carbon" | "water" | "sustainability";

const LAYER_META: Array<{ key: Layer; label: string; icon: typeof Sigma }> = [
  { key: "score",          label: "Trust",          icon: Sigma },
  { key: "ndvi",           label: "NDVI",           icon: Leaf },
  { key: "risk",           label: "Risk",           icon: ShieldAlert },
  { key: "carbon",         label: "Carbon",         icon: Sun },
  { key: "water",          label: "Water",          icon: Droplets },
  { key: "sustainability", label: "Sustain",        icon: Leaf },
];

function scoreColor(v: number) {
  if (v >= 85) return "#059669";
  if (v >= 75) return "#10b981";
  if (v >= 60) return "#eab308";
  if (v >= 45) return "#f97316";
  return "#ef4444";
}

function metricFor(r: FarmRow, layer: Layer) {
  switch (layer) {
    case "score":          return { value: r.score.composite,         color: scoreColor(r.score.composite),         suffix: "" };
    case "ndvi":           return { value: r.ndvi,                    color: scoreColor(Math.min(100, r.ndvi * 110)), suffix: "", isFloat: true };
    case "risk":           return { value: r.risks,                   color: r.risks >= 2 ? "#ef4444" : r.risks === 1 ? "#f97316" : "#059669", suffix: " open" };
    case "carbon":         return { value: r.score.carbonReadiness,   color: scoreColor(r.score.carbonReadiness),   suffix: "" };
    case "water":          return { value: r.score.waterEfficiency,   color: scoreColor(r.score.waterEfficiency),   suffix: "" };
    case "sustainability": return { value: r.score.sustainability,    color: scoreColor(r.score.sustainability),    suffix: "" };
  }
}

/** Build the SVG marker icon for a farm at a given layer & selection state. */
function buildMarkerIcon(r: FarmRow, layer: Layer, selected: boolean) {
  const m = metricFor(r, layer);
  const onlinePct = r.sensorTotal > 0 ? r.sensorOnline / r.sensorTotal : 1;
  const showPulse = r.triggers > 0 || r.criticalRisks > 0;
  const size = selected ? 52 : 44;
  const c = size / 2;
  const ringR = c - 5;
  const innerR = ringR - 3;
  const circumf = 2 * Math.PI * ringR;
  const isFloat = "isFloat" in m && m.isFloat;
  const numericDisplay = isFloat
    ? (m.value as number).toFixed(2)
    : String(Math.round(m.value as number));
  const fontSize = numericDisplay.length >= 3 ? size * 0.30 : size * 0.36;

  const labelText = `${escapeHtml(r.farm.name)} · ${LAYER_META.find((l) => l.key === layer)!.label.toUpperCase()} ${numericDisplay}${m.suffix}`;

  const html = `
    <div class="atlas-marker ${selected ? "is-selected" : ""}" style="width:${size}px;height:${size}px;">
      ${showPulse ? `<span class="atlas-pulse-ring"></span>` : ""}
      <svg class="atlas-marker-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        ${selected ? `<circle cx="${c}" cy="${c}" r="${ringR + 3}" fill="none" stroke="${m.color}" stroke-width="1" opacity="0.35"/>` : ""}
        <circle cx="${c}" cy="${c}" r="${innerR}" fill="#ffffff"/>
        <circle cx="${c}" cy="${c}" r="${ringR}" fill="none" stroke="${m.color}" stroke-width="2.5" opacity="0.35"/>
        <circle cx="${c}" cy="${c}" r="${ringR}" fill="none" stroke="${m.color}" stroke-width="3.2"
                stroke-dasharray="${onlinePct * circumf} ${circumf}"
                stroke-dashoffset="${circumf * 0.25}"
                stroke-linecap="round"
                transform="rotate(-90 ${c} ${c})"/>
        <text x="${c}" y="${c + fontSize * 0.36}" font-size="${fontSize}"
              font-family="ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
              font-weight="700" letter-spacing="-0.02em"
              text-anchor="middle" fill="${m.color}">${numericDisplay}</text>
      </svg>
      <span class="atlas-marker-label">${labelText}</span>
    </div>
  `;

  return L.divIcon({
    className: "atlas-marker-wrap",
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Imperatively flies the map when a target is set. Each new target fires one flight. */
function MapFlyTo({ target }: { target: { lat: number; lng: number; zoom?: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    const z = target.zoom ?? map.getZoom();
    map.flyTo([target.lat, target.lng], z, { duration: 1.0 });
  }, [map, target]);
  return null;
}

/** Reports the current map zoom level back up. */
function MapState({ onZoom }: { onZoom: (z: number) => void }) {
  const map = useMap();
  useEffect(() => {
    const cb = () => onZoom(map.getZoom());
    map.on("zoomend", cb);
    cb();
    return () => { map.off("zoomend", cb); };
  }, [map, onZoom]);
  return null;
}

/** Translates the abstract 0..1 boundary polygon → real geo coords near the farm centroid. */
function geoBoundary(farm: Farm, kmHalf = 2.2): [number, number][] {
  const dLat = kmHalf / 111;
  const dLng = kmHalf / (111 * Math.cos((farm.location.lat * Math.PI) / 180));
  return farm.boundary.polygon.map(([x, y]) => {
    const lng = farm.location.lng + (x - 0.5) * 2 * dLng;
    const lat = farm.location.lat - (y - 0.5) * 2 * dLat;
    return [lat, lng] as [number, number];
  });
}

export function AtlasClient({ farms, events }: AtlasClientProps) {
  const [selectedId, setSelectedId] = useState<string | null>("farm_iowa");
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [layer, setLayer] = useState<Layer>("score");
  const [q, setQ] = useState("");
  const [countryFilter, setCountryFilter] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(3);
  const [basemap, setBasemap] = useState<"light" | "voyager" | "terrain">("light");

  const countries = useMemo(
    () => Array.from(new Set(farms.map((f) => f.farm.country))).sort(),
    [farms],
  );

  const filtered = useMemo(() => {
    return farms.filter((r) => {
      if (countryFilter && r.farm.country !== countryFilter) return false;
      if (q) {
        const term = q.toLowerCase();
        if (!`${r.farm.name} ${r.farm.region} ${r.farm.country} ${r.farm.crops.join(" ")}`
          .toLowerCase()
          .includes(term)) return false;
      }
      return true;
    });
  }, [farms, q, countryFilter]);

  const selected = farms.find((r) => r.farm.id === selectedId) ?? null;

  // Fly target — only set on explicit user action (side-rail row click, "Zoom to" btn,
  // event-feed click). Clicking a marker just selects, no camera move.
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);

  // Tile providers
  const tiles = {
    light: {
      url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &middot; &copy; <a href="https://carto.com/attributions">CARTO</a>',
    },
    voyager: {
      url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      attribution: '&copy; OSM &middot; &copy; CARTO',
    },
    terrain: {
      url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
      attribution: '&copy; OpenTopoMap',
    },
  };

  return (
    <div className="grid h-screen grid-cols-1 grid-rows-[auto_1fr] bg-white text-zinc-950 md:grid-cols-[1fr_360px] md:grid-rows-[auto_1fr]">
      {/* TOP BAR */}
      <header className="col-span-full flex items-center justify-between gap-4 border-b border-zinc-200 bg-white/95 px-5 py-2.5 backdrop-blur">
        <div className="flex items-center gap-4">
          <Logo variant="inline" />
          <span className="h-4 w-px bg-zinc-200" />
          <h1 className="font-serif text-lg leading-none">Atlas</h1>
          <span className="text-[11px] text-zinc-500">
            {filtered.length} of {farms.length} farms · {formatNumber(filtered.reduce((s, f) => s + f.farm.acreage, 0))} ha
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {LAYER_META.map((l) => {
            const Icon = l.icon;
            const active = layer === l.key;
            return (
              <button
                key={l.key}
                onClick={() => setLayer(l.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] uppercase tracking-wider transition",
                  active
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                    : "border-zinc-200 text-zinc-600 hover:bg-emerald-50/40 hover:text-emerald-700",
                )}
              >
                <Icon size={11} />
                {l.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* MAP CANVAS */}
      <main className="relative overflow-hidden">
        <MapContainer
          center={[20, 20]}
          zoom={3}
          minZoom={2}
          maxZoom={18}
          worldCopyJump
          zoomControl={false}
          attributionControl={false}
          className="atlas-leaflet h-full w-full"
          style={{ background: "#f8faf9" }}
        >
          <TileLayer
            key={basemap}
            url={tiles[basemap].url}
            attribution={tiles[basemap].attribution}
            subdomains={basemap === "terrain" ? ["a", "b", "c"] : ["a", "b", "c", "d"]}
            maxZoom={basemap === "terrain" ? 17 : 19}
          />
          <ZoomControl position="topright" />
          <ScaleControl position="bottomleft" imperial={false} />
          <AttributionControl position="bottomright" prefix={false} />

          {/* Selected-farm boundary polygon (rough — placed near centroid) */}
          {selected && (
            <Polygon
              positions={geoBoundary(selected.farm, Math.max(0.6, 24 / Math.pow(2, zoomLevel)))}
              pathOptions={{
                color: "#059669",
                weight: 1.4,
                opacity: 0.85,
                fillColor: "#10b981",
                fillOpacity: 0.12,
                dashArray: "3,3",
              }}
            />
          )}

          {/* Farm markers */}
          {filtered.map((r) => {
            const icon = buildMarkerIcon(r, layer, selectedId === r.farm.id);
            return (
              <Marker
                key={r.farm.id + "-" + layer + "-" + (selectedId === r.farm.id ? "s" : "u")}
                position={[r.farm.location.lat, r.farm.location.lng]}
                icon={icon}
                eventHandlers={{
                  click: () => setSelectedId(r.farm.id),
                  mouseover: () => setHoverId(r.farm.id),
                  mouseout: () => setHoverId(null),
                }}
              />
            );
          })}

          <MapFlyTo target={flyTarget} />
          <MapState onZoom={setZoomLevel} />
        </MapContainer>

        {/* HOVER TOOLTIP */}
        {hoverId && hoverId !== selectedId && (() => {
          const r = farms.find((f) => f.farm.id === hoverId)!;
          return (
            <div className="pointer-events-none absolute left-1/2 top-16 -translate-x-1/2 rounded-md border border-zinc-200 bg-white/95 px-3 py-1.5 text-[11px] shadow-md backdrop-blur">
              <span className="font-serif">{r.farm.name}</span>
              <span className="text-zinc-500"> · {r.farm.region}, {r.farm.country}</span>
              <span className="ml-2 font-mono text-emerald-700">{r.score.composite}</span>
            </div>
          );
        })()}

        {/* TOP-LEFT — basemap switcher */}
        <div className="absolute left-4 top-4 z-[400] flex overflow-hidden rounded-md border border-zinc-200 bg-white shadow-sm">
          {(["light", "voyager", "terrain"] as const).map((bm) => (
            <button
              key={bm}
              onClick={() => setBasemap(bm)}
              className={cn(
                "px-2.5 py-1 text-[11px] uppercase tracking-wider transition border-r border-zinc-200 last:border-r-0",
                basemap === bm
                  ? "bg-emerald-600 text-white"
                  : "text-zinc-600 hover:bg-emerald-50",
              )}
            >{bm}</button>
          ))}
        </div>

        {/* POPOVER */}
        {selected && (
          <div className="pointer-events-auto absolute right-4 top-20 z-[400] w-[300px] rounded-lg border border-zinc-200 bg-white p-4 shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                  {selected.farm.country} · {selected.farm.region}
                </div>
                <h2 className="mt-0.5 font-serif text-xl leading-tight text-zinc-900">{selected.farm.name}</h2>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X size={12} />
              </button>
            </div>

            <div className="mt-2.5">
              <Sparkline data={selected.score.trend} className="text-emerald-600" width={260} height={28} />
              <div className="mt-0.5 flex justify-between font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                <span>13mo trust</span>
                <span>min {Math.min(...selected.score.trend)} · max {Math.max(...selected.score.trend)}</span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <PopStat label="Trust" value={String(selected.score.composite)} />
              <PopStat label="NDVI" value={selected.ndvi.toFixed(2)} />
              <PopStat label="Mesh" value={`${selected.sensorOnline}/${selected.sensorTotal}`} />
            </div>

            <ul className="mt-4 space-y-1.5 text-[12px]">
              <PopRow icon={<Leaf size={11} />} label="Hectares" value={formatNumber(selected.farm.acreage)} />
              <PopRow icon={<LayersIcon size={11} />} label="Crops" value={selected.farm.crops.join(", ")} />
              <PopRow icon={<ShieldAlert size={11} />} label="Risks" value={`${selected.risks} (${selected.criticalRisks} critical)`} tone={selected.criticalRisks ? "warn" : undefined} />
              <PopRow icon={<Lightbulb size={11} />} label="New advice" value={String(selected.recs)} />
              <PopRow icon={<Banknote size={11} />} label="Loans" value={String(selected.loans)} />
              <PopRow icon={<Umbrella size={11} />} label="Policies" value={`${selected.policies} (${selected.triggers} live)`} tone={selected.triggers ? "warn" : undefined} />
              <PopRow icon={<Thermometer size={11} />} label="NDMI" value={selected.ndmi.toFixed(2)} />
            </ul>

            <div className="mt-3 grid grid-cols-2 gap-1.5">
              <Link
                href={`/twin/${selected.farm.id}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 px-3 py-2 text-[12px] font-medium text-white hover:bg-emerald-700"
              >
                <Cpu size={12} /> Twin
              </Link>
              <button
                onClick={() =>
                  setFlyTarget({ lat: selected.farm.location.lat, lng: selected.farm.location.lng, zoom: 10 })
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-[12px] hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Locate size={12} /> Zoom to
              </button>
            </div>

            <div className="mt-3 border-t border-zinc-200 pt-2 font-mono text-[10px] text-zinc-500">
              {Math.abs(selected.farm.location.lat).toFixed(3)}°{selected.farm.location.lat >= 0 ? "N" : "S"} ·{" "}
              {Math.abs(selected.farm.location.lng).toFixed(3)}°{selected.farm.location.lng >= 0 ? "E" : "W"}
            </div>
          </div>
        )}

        {/* BOTTOM-RIGHT — zoom & coords pill */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-[400] -translate-x-1/2 rounded-full border border-zinc-200 bg-white/92 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-500 shadow-sm backdrop-blur">
          zoom · {zoomLevel.toFixed(1)}
        </div>
      </main>

      {/* SIDE RAIL */}
      <aside className="flex flex-col border-t border-zinc-200 bg-white md:border-l md:border-t-0">
        <div className="border-b border-zinc-200 p-4">
          <PageIntro className="mb-3">
            Live map of every farm. Click a marker for trust score, sensors, risks, loans, and insurance triggers. Click a row in the list to fly the camera.
          </PageIntro>
          <div className="flex items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5">
            <Search size={12} className="text-zinc-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search farms"
              className="w-full bg-transparent text-[13px] placeholder:text-zinc-400 focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <button
              onClick={() => setCountryFilter(null)}
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] transition",
                !countryFilter
                  ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                  : "border-zinc-200 text-zinc-500 hover:bg-emerald-50/40",
              )}
            >all</button>
            {countries.map((c) => (
              <button
                key={c}
                onClick={() => setCountryFilter(c === countryFilter ? null : c)}
                className={cn(
                  "rounded-full border px-2 py-0.5 text-[10px] transition",
                  c === countryFilter
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                    : "border-zinc-200 text-zinc-500 hover:bg-emerald-50/40",
                )}
              >{c}</button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <Section label="Farms" count={filtered.length} />
          <ul>
            {filtered.map((r) => {
              const isSel = selectedId === r.farm.id;
              const isHover = hoverId === r.farm.id;
              const m = metricFor(r, layer);
              return (
                <li
                  key={r.farm.id}
                  onMouseEnter={() => setHoverId(r.farm.id)}
                  onMouseLeave={() => setHoverId(null)}
                  onClick={() => {
                    setSelectedId(r.farm.id);
                    setFlyTarget({ lat: r.farm.location.lat, lng: r.farm.location.lng, zoom: 5 });
                  }}
                  className={cn(
                    "group cursor-pointer border-b border-zinc-100 px-4 py-3 transition",
                    isSel ? "bg-emerald-50" : isHover ? "bg-zinc-50" : "hover:bg-zinc-50",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="size-2 shrink-0 rounded-full" style={{ background: m.color }} />
                      <div className="min-w-0">
                        <div className="truncate font-serif text-[14px] leading-tight text-zinc-900">{r.farm.name}</div>
                        <div className="text-[10px] text-zinc-500">{r.farm.country} · {r.farm.region}</div>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-zinc-700">{r.score.composite}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-500">
                    <span>{formatNumber(r.farm.acreage)} ha · {r.farm.crops.join(", ")}</span>
                    <span className="font-mono">
                      {r.criticalRisks > 0 && <span className="text-rose-600">{r.criticalRisks}!</span>}{" "}
                      {r.triggers > 0 && <span className="text-amber-600">{r.triggers}t</span>}{" "}
                      <span className="text-zinc-600">{r.sensorOnline}/{r.sensorTotal}</span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <Section label="Live events" count={events.length} />
          <ul className="pb-4">
            {events.map((e) => {
              const farm = farms.find((f) => f.farm.id === e.farmId);
              const tone =
                e.type === "claim" ? (e.severity === "info" ? "good" : "bad") :
                e.type === "risk"  ? (e.severity === "critical" || e.severity === "high" ? "bad" : "warn") :
                "info";
              return (
                <li
                  key={e.id}
                  onClick={() => {
                    if (!farm) return;
                    setSelectedId(farm.farm.id);
                    setFlyTarget({ lat: farm.farm.location.lat, lng: farm.farm.location.lng, zoom: 5 });
                  }}
                  className="cursor-pointer border-b border-zinc-100 px-4 py-2.5 hover:bg-zinc-50"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className={cn(
                      "font-mono text-[9px] uppercase tracking-[0.18em]",
                      tone === "good" ? "text-emerald-600" :
                      tone === "bad"  ? "text-rose-600" :
                      tone === "warn" ? "text-amber-600" : "text-sky-600",
                    )}>{e.type}</span>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">{formatRelative(e.at)}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[12px] text-zinc-700">{e.text}</div>
                  {farm && <div className="text-[10px] text-zinc-500">{farm.farm.name}</div>}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-zinc-200 px-4 py-3">
          <Link href="/twin" className="inline-flex items-center gap-1.5 text-[12px] text-emerald-700 hover:gap-2 transition-all">
            All digital twins <ArrowUpRight size={12} />
          </Link>
        </div>
      </aside>
    </div>
  );
}

function Section({ label, count }: { label: string; count: number }) {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200 bg-white/95 px-4 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-500 backdrop-blur">
      <span className="inline-flex items-center gap-1.5"><ChevronDown size={9} /> {label}</span>
      <span>{count}</span>
    </div>
  );
}

function PopStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-zinc-200 pt-1.5">
      <div className="text-[9px] uppercase tracking-wider text-zinc-500">{label}</div>
      <div className="mt-0.5 font-serif text-lg tabular-nums leading-none text-emerald-700">{value}</div>
    </div>
  );
}

function PopRow({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone?: "warn" }) {
  return (
    <li className="flex items-center justify-between">
      <span className="inline-flex items-center gap-1.5 text-zinc-500">
        <span className="text-zinc-400">{icon}</span>
        {label}
      </span>
      <span className={cn("font-mono tabular-nums", tone === "warn" ? "text-amber-700" : "text-zinc-900")}>{value}</span>
    </li>
  );
}
