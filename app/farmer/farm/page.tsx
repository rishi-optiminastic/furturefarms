import { Activity, Battery, Droplets, Map, Radio, Satellite, Sparkles, Thermometer, Wifi, WifiOff } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { FarmMap } from "@/components/charts/farm-map";
import { NdviHeatmap } from "@/components/charts/ndvi-heatmap";
import { AreaChart } from "@/components/charts/area-chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { farms, remoteSensing, sensors, soilReadings } from "@/lib/data";
import { formatRelative } from "@/lib/format";

const FARMER_FARM = "farm_aravalli";

export default function FarmerFarmView() {
  const farm = farms.find((f) => f.id === FARMER_FARM)!;
  const farmSensors = sensors.filter((s) => s.farmId === FARMER_FARM);
  const farmRs = remoteSensing.filter((r) => r.farmId === FARMER_FARM).slice().reverse();
  const farmSoil = soilReadings.filter((s) => s.farmId === FARMER_FARM).slice().reverse();

  const passes = farmRs.map((r) => ({ capturedAt: r.capturedAt, ndvi: r.ndvi }));
  const ndviTrend = farmRs.map((r) => Math.round(r.ndvi * 100));
  const moistureTrend = farmSoil.map((s) => s.moisturePct);
  const nitrogenTrend = farmSoil.map((s) => s.nitrogenPpm);
  const phTrend = farmSoil.map((s) => Math.round(s.ph * 10));

  return (
    <div className="space-y-6">
      <PageIntro>
        Your field with NDVI, soil-moisture, and thermal satellite overlays — plus the live sensor mesh.
      </PageIntro>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Map size={16} className="text-emerald-500" />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Farm overview</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Field intelligence</h1>
          <p className="text-sm text-muted-foreground">Latest satellite pass {formatRelative(farm.satelliteRefresh)} · 4 IoT nodes online</p>
        </div>
        <Badge variant="outline" className="gap-1.5 bg-emerald-500/10"><Satellite size={12} /> Sentinel-2 · 10m resolution</Badge>
      </header>

      <Tabs defaultValue="ndvi" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ndvi">NDVI overlay</TabsTrigger>
          <TabsTrigger value="moisture">Soil moisture</TabsTrigger>
          <TabsTrigger value="thermal">Thermal</TabsTrigger>
        </TabsList>
        <TabsContent value="ndvi" className="mt-0">
          <FarmMap
            boundary={farm.boundary}
            location={farm.location}
            overlay="ndvi"
            passes={passes}
            className="h-[420px] w-full"
            pins={[
              { x: 32, y: 38, label: "Sensor A", tone: "ok" },
              { x: 58, y: 56, label: "Sensor B", tone: "ok" },
              { x: 48, y: 24, label: "Stress", tone: "warn" },
            ]}
          />
        </TabsContent>
        <TabsContent value="moisture" className="mt-0">
          <FarmMap
            boundary={farm.boundary}
            location={farm.location}
            overlay="moisture"
            passes={passes}
            className="h-[420px] w-full"
            pins={[
              { x: 32, y: 38, label: "Sensor A", tone: "ok" },
              { x: 58, y: 56, label: "Sensor B", tone: "ok" },
            ]}
          />
        </TabsContent>
        <TabsContent value="thermal" className="mt-0">
          <FarmMap
            boundary={farm.boundary}
            location={farm.location}
            overlay="thermal"
            passes={passes}
            className="h-[420px] w-full"
            pins={[
              { x: 32, y: 38, label: "Sensor A", tone: "ok" },
              { x: 48, y: 24, label: "Hotspot", tone: "warn" },
            ]}
          />
        </TabsContent>
      </Tabs>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2 rounded-2xl border bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Soil trend · 16 weeks</h2>
            <div className="flex gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-emerald-500" />Moisture %</span>
              <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-amber-500" />N ppm</span>
              <span className="inline-flex items-center gap-1"><span className="size-2 rounded-full bg-sky-500" />pH × 10</span>
            </div>
          </div>
          <AreaChart
            height={220}
            yMin={0}
            yMax={80}
            labels={farmSoil.map((_, i) => `W${i + 1}`)}
            series={[
              { name: "Moisture", data: moistureTrend, color: "#10b981" },
              { name: "Nitrogen", data: nitrogenTrend, color: "#f59e0b" },
              { name: "pH×10", data: phTrend, color: "#0ea5e9" },
            ]}
          />
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">NDVI tile grid</h2>
            <Badge variant="outline" className="gap-1.5"><Satellite size={11} /> 10m</Badge>
          </div>
          <NdviHeatmap seed={farm.id} rows={6} cols={8} className="aspect-[4/3]" />
          <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-wider text-muted-foreground">
            <span>Stressed</span>
            <div className="flex h-2 flex-1 mx-2 rounded-full bg-gradient-to-r from-red-700 via-yellow-500 to-emerald-500" />
            <span>Vigorous</span>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Sensor mesh</h2>
          <Badge variant="outline" className="gap-1.5"><Activity size={11} /> Live · 30s sync</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {farmSensors.map((s) => {
            const Icon = s.type === "soil-moisture" ? Droplets : s.type === "weather-station" ? Thermometer : Sparkles;
            const StatusIcon = s.status === "offline" ? WifiOff : Wifi;
            const statusColor = s.status === "online" ? "text-emerald-500" : s.status === "degraded" ? "text-amber-500" : "text-red-500";
            return (
              <div key={s.id} className="rounded-2xl border bg-card p-4">
                <div className="flex items-center justify-between">
                  <Icon size={16} className="text-muted-foreground" />
                  <StatusIcon size={14} className={statusColor} />
                </div>
                <div className="mt-2 text-sm font-medium">{s.label}</div>
                <div className="mt-1 text-2xl font-semibold tabular-nums">{s.value}<span className="ml-1 text-sm font-normal text-muted-foreground">{s.unit}</span></div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Battery size={11} />{s.batteryPct}%</span>
                  <span>{formatRelative(s.lastReadingAt)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5">
        <h2 className="mb-3 font-semibold">Provenance · last 6 satellite passes</h2>
        <ul className="space-y-2">
          {farmRs.map((r) => (
            <li key={r.capturedAt} className="flex items-center justify-between rounded-lg border bg-background/60 p-3 text-sm">
              <div className="flex items-center gap-3">
                <Radio size={14} className="text-emerald-500" />
                <div>
                  <div className="font-medium capitalize">{r.source}</div>
                  <div className="text-[11px] text-muted-foreground">{new Date(r.capturedAt).toUTCString().slice(5, 22)} · cloud {r.cloudCoverPct}%</div>
                </div>
              </div>
              <div className="flex gap-4 text-right text-xs tabular-nums">
                <div><div className="font-semibold">{r.ndvi.toFixed(2)}</div><div className="text-[10px] uppercase text-muted-foreground">NDVI</div></div>
                <div><div className="font-semibold">{r.ndmi.toFixed(2)}</div><div className="text-[10px] uppercase text-muted-foreground">NDMI</div></div>
                <div><div className="font-semibold">{r.lstC}°</div><div className="text-[10px] uppercase text-muted-foreground">LST</div></div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
