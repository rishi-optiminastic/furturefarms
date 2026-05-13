import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CloudRain,
  Droplets,
  Flame,
  Lightbulb,
  Sparkles,
  Thermometer,
  TrendingUp,
} from "lucide-react";
import { ScoreRadial } from "@/components/charts/score-radial";
import { Sparkline } from "@/components/charts/sparkline";
import { SeverityBadge } from "@/components/charts/severity-badge";
import { StarRating } from "@/components/charts/star-rating";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/page-intro";
import {
  farms,
  scoreCards,
  sensors,
  recommendations,
  riskAlerts,
  contracts,
} from "@/lib/data";
import { formatNumber, formatRelative } from "@/lib/format";

const FARMER_FARM = "farm_aravalli";

export default function FarmerHome() {
  const farm = farms.find((f) => f.id === FARMER_FARM)!;
  const score = scoreCards.find((s) => s.farmId === FARMER_FARM)!;
  const farmSensors = sensors.filter((s) => s.farmId === FARMER_FARM);
  const farmRecs = recommendations.filter((r) => r.farmId === FARMER_FARM);
  const farmRisks = riskAlerts.filter((r) => r.farmId === FARMER_FARM);
  const farmContracts = contracts.filter((c) => c.farmId === FARMER_FARM);
  const moisture = farmSensors.find((s) => s.type === "soil-moisture")!;
  const ph = farmSensors.find((s) => s.type === "soil-ph")!;
  const nitrogen = farmSensors.find((s) => s.type === "nitrogen")!;
  const weather = farmSensors.find((s) => s.type === "weather-station")!;

  return (
    <div className="space-y-6">
      <PageIntro>
        Your farm at a glance — live sensors, weekly advice, risk radar, weather, and contract status.
      </PageIntro>
      <section className="overflow-hidden rounded-3xl border bg-gradient-to-br from-emerald-500/15 via-card to-card p-5 shadow-sm md:p-8">
        <div className="flex flex-wrap items-center gap-5 md:gap-8">
          <ScoreRadial value={score.composite} label="Trust Score" size={148} thickness={12} />
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight">You're in the top {Math.round((score.rank / score.rankOutOf) * 100)}% globally</h1>
                <StarRating stars={score.stars} size={18} />
              </div>
              <p className="text-sm text-muted-foreground">
                Rank {score.rank} of {formatNumber(score.rankOutOf)} farms in the millet + pulses cohort. Trend{" "}
                <span className="text-emerald-600 dark:text-emerald-400 font-medium">+{score.trend.at(-1)! - score.trend[0]} points</span> over 13 months.
              </p>
            </div>
            <Sparkline data={score.trend} width={320} height={48} className="text-emerald-500" />
            <div className="flex flex-wrap gap-2 text-xs">
              {farm.certifications.map((c) => (
                <Badge key={c} variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                  {c.replace(/-/g, " ")}
                </Badge>
              ))}
              <Badge variant="outline">{farm.acreage} ha</Badge>
              <Badge variant="outline">{farm.crops.join(" + ")}</Badge>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SensorTile icon={Droplets} label="Soil moisture" value={`${moisture.value}%`} band={moisture.value < 22 ? "warn" : "good"} hint="Block A · 30 cm" trend={moisture.history24h ?? []} />
        <SensorTile icon={Sparkles} label="Soil pH" value={ph.value.toString()} hint="Block A · stable" trend={[6.5,6.5,6.6,6.6,6.6,6.6,6.7,6.7,6.6,6.6,6.6,6.6]} band={ph.value < 5.8 || ph.value > 7.5 ? "warn" : "good"} />
        <SensorTile icon={Sparkles} label="Nitrogen" value={`${nitrogen.value} ppm`} hint="Block B · trending steady" trend={[40,40,40,41,41,42,42,42,42,42,42,42]} band={nitrogen.value < 25 ? "warn" : "good"} />
        <SensorTile icon={Thermometer} label="Air temp" value={`${weather.value}°C`} hint="Heat index normal" trend={[28,29,30,30,30,31,32,32,31,31,31,31]} band={weather.value > 38 ? "warn" : "good"} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Lightbulb size={16} className="text-amber-500" />
                <h2 className="font-semibold">Top recommendations for this week</h2>
              </div>
              <p className="text-xs text-muted-foreground">Ranked by yield + revenue impact, anti-gaming filtered.</p>
            </div>
            <Link href="/farmer/recommendations" className="text-xs text-muted-foreground hover:text-foreground">See all →</Link>
          </div>
          <ul className="space-y-3">
            {farmRecs.slice(0, 3).map((r) => (
              <li key={r.id} className="rounded-xl border bg-background/60 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={r.severity} />
                      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{r.category.replace(/-/g, " ")}</span>
                    </div>
                    <h3 className="mt-1.5 font-medium">{r.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{r.rationale}</p>
                  </div>
                  <div className="grid w-28 shrink-0 grid-cols-1 gap-1 text-right text-[11px]">
                    <div className="rounded-md bg-emerald-500/10 px-2 py-1.5 text-emerald-700 dark:text-emerald-300">
                      <div className="font-semibold tabular-nums">+{r.yieldUpliftPct.toFixed(1)}%</div>
                      <div className="opacity-70">yield</div>
                    </div>
                    <div className="rounded-md bg-amber-500/10 px-2 py-1.5 text-amber-700 dark:text-amber-300">
                      <div className="font-semibold tabular-nums">${(r.revenueImpactUsd / 1000).toFixed(1)}k</div>
                      <div className="opacity-70">revenue</div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle size={16} className="text-orange-500" />
              <h2 className="font-semibold">Risk radar</h2>
            </div>
            {farmRisks.slice(0, 2).map((r) => (
              <div key={r.id} className="rounded-xl border bg-background/60 p-3 mb-2 last:mb-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize">{r.type.replace(/-/g, " ")}</span>
                  <SeverityBadge severity={r.severity} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.description}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] uppercase tracking-wider text-muted-foreground">
                  <span>ETA · {r.etaDays}d</span>
                  <span>{Math.round(r.probability * 100)}% likely</span>
                </div>
              </div>
            ))}
            {farmRisks.length === 0 && <p className="text-sm text-muted-foreground">No active risk alerts.</p>}
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <CloudRain size={16} className="text-sky-500" />
              <h2 className="font-semibold">5-day weather outlook</h2>
            </div>
            <div className="grid grid-cols-5 gap-2 text-center">
              {[
                { d: "Tue", t: "31°", l: "24°", icon: "☀️", r: "0mm" },
                { d: "Wed", t: "32°", l: "25°", icon: "🌤️", r: "0mm" },
                { d: "Thu", t: "29°", l: "23°", icon: "⛅", r: "4mm" },
                { d: "Fri", t: "27°", l: "22°", icon: "🌧️", r: "16mm" },
                { d: "Sat", t: "28°", l: "22°", icon: "🌦️", r: "8mm" },
              ].map((d) => (
                <div key={d.d} className="rounded-lg border bg-background/60 p-2 text-xs">
                  <div className="text-[10px] uppercase text-muted-foreground">{d.d}</div>
                  <div className="text-lg">{d.icon}</div>
                  <div className="font-medium">{d.t}</div>
                  <div className="text-muted-foreground">{d.l}</div>
                  <div className="mt-1 text-[10px] text-sky-600 dark:text-sky-400">{d.r}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Active contracts</h2>
            <Link href="/farmer/targets" className="text-xs text-muted-foreground hover:text-foreground">Targets →</Link>
          </div>
          <div className="space-y-3">
            {farmContracts.length === 0 && <p className="text-sm text-muted-foreground">No active contracts yet — improve your score to unlock more buyers.</p>}
            {farmContracts.map((c) => (
              <div key={c.id} className="rounded-xl border bg-background/60 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium">{c.id} · {c.crop} · {c.volumeTons}t</div>
                    <div className="text-xs text-muted-foreground">Delivery {new Date(c.deliveryAt).toLocaleDateString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold tabular-nums">${(c.volumeTons * c.pricePerTonUsd / 1000).toFixed(1)}k</div>
                    <div className="text-[11px] text-emerald-600 dark:text-emerald-400">{Math.round(c.fulfillmentConfidence * 100)}% confidence</div>
                  </div>
                </div>
                <div className="mt-2 flex gap-1">
                  {c.milestones.map((m) => (
                    <div key={m.label} className={`h-1.5 flex-1 rounded-full ${m.done ? "bg-emerald-500" : "bg-muted"}`} title={m.label} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Link href="/farmer/farm" className="group flex flex-col rounded-2xl border bg-gradient-to-br from-emerald-500/10 via-sky-500/10 to-violet-500/10 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Open farm overlay</h2>
            <span className="text-xs text-muted-foreground group-hover:text-foreground">View →</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Latest satellite pass {formatRelative(farm.satelliteRefresh)}. NDVI tilt 0.68 · 4% cloud.</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { label: "NDVI", value: "0.68" },
              { label: "NDMI", value: "0.51" },
              { label: "LST", value: "30°C" },
            ].map((m) => (
              <div key={m.label} className="rounded-lg border bg-background/70 p-2">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.label}</div>
                <div className="text-lg font-semibold tabular-nums">{m.value}</div>
              </div>
            ))}
          </div>
          <div className="mt-auto pt-4 text-xs font-medium inline-flex items-center gap-1">
            See NDVI, moisture and thermal overlays <ArrowRight size={12} />
          </div>
        </Link>
      </section>
    </div>
  );
}

interface SensorTileProps {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
  hint?: string;
  trend?: number[];
  band: "good" | "warn" | "bad";
}

function SensorTile({ icon: Icon, label, value, hint, trend, band }: SensorTileProps) {
  const tone = band === "good" ? "text-emerald-600 dark:text-emerald-400" : band === "warn" ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400";
  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          <Icon size={12} />
          <span>{label}</span>
        </div>
        <div className={`size-2 rounded-full ${band === "good" ? "bg-emerald-500" : band === "warn" ? "bg-amber-500" : "bg-red-500"}`} />
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className={`text-2xl font-semibold tabular-nums ${tone}`}>{value}</span>
        {trend && trend.length > 0 && <Sparkline data={trend} width={70} height={26} className={tone} />}
      </div>
      {hint && <div className="mt-1 text-[11px] text-muted-foreground">{hint}</div>}
    </div>
  );
}
