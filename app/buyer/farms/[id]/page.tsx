import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Award,
  CalendarDays,
  CheckCircle2,
  Droplets,
  FileSignature,
  Globe2,
  Leaf,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Thermometer,
  TrendingUp,
} from "lucide-react";
import { ScoreRadial } from "@/components/charts/score-radial";
import { ScoreBar } from "@/components/charts/score-bar";
import { Sparkline } from "@/components/charts/sparkline";
import { StarRating } from "@/components/charts/star-rating";
import { SeverityBadge } from "@/components/charts/severity-badge";
import { FarmMap } from "@/components/charts/farm-map";
import { AreaChart } from "@/components/charts/area-chart";
import { Timeline } from "@/components/charts/timeline";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/page-intro";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  contracts,
  farmers,
  farms,
  recommendations,
  remoteSensing,
  riskAlerts,
  scoreCards,
  sensors,
  soilReadings,
  verificationEvents,
} from "@/lib/data";
import { SCORING_WEIGHTS } from "@/lib/scoring";
import { formatNumber, formatUsd, formatRelative, titleCase } from "@/lib/format";

export default async function BuyerFarmDetail(ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const farm = farms.find((f) => f.id === id);
  if (!farm) return notFound();

  const score = scoreCards.find((s) => s.farmId === id)!;
  const farmer = farmers.find((p) => p.id === farm.farmerId)!;
  const farmSensors = sensors.filter((s) => s.farmId === id);
  const farmSoil = soilReadings.filter((s) => s.farmId === id).slice().reverse();
  const farmRs = remoteSensing.filter((r) => r.farmId === id).slice().reverse();
  const farmRecs = recommendations.filter((r) => r.farmId === id);
  const farmRisks = riskAlerts.filter((r) => r.farmId === id);
  const farmContracts = contracts.filter((c) => c.farmId === id);
  const farmVerification = verificationEvents.filter((v) => v.farmId === id);

  const dimensions = [
    { label: "Soil health", value: score.soilHealth, weight: SCORING_WEIGHTS.soilHealth },
    { label: "Water efficiency", value: score.waterEfficiency, weight: SCORING_WEIGHTS.waterEfficiency },
    { label: "Consistency", value: score.consistency, weight: SCORING_WEIGHTS.consistency },
    { label: "Crop quality", value: score.cropQuality, weight: SCORING_WEIGHTS.cropQuality },
    { label: "Fulfillment", value: score.fulfillment, weight: SCORING_WEIGHTS.fulfillment },
    { label: "Sustainability", value: score.sustainability, weight: SCORING_WEIGHTS.sustainability },
    { label: "Carbon readiness", value: score.carbonReadiness, weight: SCORING_WEIGHTS.carbonReadiness },
    { label: "Compliance", value: score.compliance, weight: SCORING_WEIGHTS.compliance },
    { label: "Reporting", value: score.reportingReliability, weight: SCORING_WEIGHTS.reportingReliability },
  ];

  return (
    <div className="space-y-6">
      <Link href="/buyer/marketplace" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft size={12} /> Back to marketplace
      </Link>

      <PageIntro>
        Full supplier profile — trust score, field overlays, soil signal, sensor mesh, active risks, AI recommendations, contracts, and the MRV audit chain.
      </PageIntro>

      <header className="grid gap-5 rounded-3xl border bg-gradient-to-br from-sky-500/10 via-card to-card p-5 md:grid-cols-[1fr_auto] md:p-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Globe2 size={12} /> {farm.region}, {farm.country}
            <span>·</span>
            <span>{formatNumber(farm.acreage)} ha</span>
            <span>·</span>
            <span className="capitalize">{farm.crops.join(" + ")}</span>
            <span>·</span>
            <span>Joined {new Date(farm.joinedAt).toLocaleDateString()}</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">{farm.name}</h1>
          <div className="flex flex-wrap gap-2">
            {farm.certifications.length > 0 ? (
              farm.certifications.map((c) => (
                <Badge key={c} variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                  <Award size={11} /> {c.replace(/-/g, " ")}
                </Badge>
              ))
            ) : (
              <Badge variant="outline" className="text-muted-foreground">No certifications yet</Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
            <span className="inline-flex items-center gap-1.5"><Mail size={14} className="text-muted-foreground" />{farmer.name}</span>
            <span className="inline-flex items-center gap-1.5"><Phone size={14} className="text-muted-foreground" />{farmer.phone}</span>
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-muted-foreground" />Sentinel + IoT verified</span>
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <ScoreRadial value={score.composite} label="composite" size={160} thickness={12} />
          <StarRating stars={score.stars} size={16} />
          <Badge variant="outline">Rank {score.rank}/{formatNumber(score.rankOutOf)}</Badge>
          <div className="mt-1 flex w-full gap-2">
            <Link href="/buyer/contracts" className="flex-1 rounded-full bg-foreground px-3 py-2 text-center text-xs font-medium text-background">
              <FileSignature className="inline mr-1" size={12} /> Draft contract
            </Link>
            <button className="flex-1 rounded-full border px-3 py-2 text-center text-xs font-medium">
              <CalendarDays className="inline mr-1" size={12} /> Schedule audit
            </button>
          </div>
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Tabs defaultValue="ndvi" className="rounded-2xl border bg-card p-3">
          <TabsList className="m-2">
            <TabsTrigger value="ndvi">NDVI</TabsTrigger>
            <TabsTrigger value="moisture">Moisture</TabsTrigger>
            <TabsTrigger value="thermal">Thermal</TabsTrigger>
          </TabsList>
          <TabsContent value="ndvi" className="mt-0 px-2 pb-2">
            <FarmMap boundary={farm.boundary} location={farm.location} overlay="ndvi" passes={farmRs.map((r) => ({ capturedAt: r.capturedAt, ndvi: r.ndvi }))} className="h-[360px]" />
          </TabsContent>
          <TabsContent value="moisture" className="mt-0 px-2 pb-2">
            <FarmMap boundary={farm.boundary} location={farm.location} overlay="moisture" passes={farmRs.map((r) => ({ capturedAt: r.capturedAt, ndvi: r.ndmi }))} className="h-[360px]" />
          </TabsContent>
          <TabsContent value="thermal" className="mt-0 px-2 pb-2">
            <FarmMap boundary={farm.boundary} location={farm.location} overlay="thermal" passes={farmRs.map((r) => ({ capturedAt: r.capturedAt, ndvi: r.ndvi }))} className="h-[360px]" />
          </TabsContent>
        </Tabs>
        <div className="space-y-4">
          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">13-month trajectory</h2>
              <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                <TrendingUp size={12} /> {score.trend.at(-1)! - score.trend[0] >= 0 ? "+" : ""}{score.trend.at(-1)! - score.trend[0]} pts
              </span>
            </div>
            <Sparkline data={score.trend} width={320} height={48} className="text-emerald-500" />
            <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-md border bg-muted/30 p-2">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">12mo low</div>
                <div className="text-sm font-semibold tabular-nums">{Math.min(...score.trend)}</div>
              </div>
              <div className="rounded-md border bg-muted/30 p-2">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">12mo high</div>
                <div className="text-sm font-semibold tabular-nums">{Math.max(...score.trend)}</div>
              </div>
              <div className="rounded-md border bg-muted/30 p-2">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Volatility</div>
                <div className="text-sm font-semibold tabular-nums">±{Math.round(Math.max(...score.trend) - Math.min(...score.trend))}</div>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-500" />
              <h2 className="font-semibold">Fulfillment confidence</h2>
            </div>
            {farmContracts.length === 0 && <p className="text-sm text-muted-foreground">No live contracts. Add this farm to your portfolio to begin tracking.</p>}
            <ul className="space-y-2">
              {farmContracts.map((c) => (
                <li key={c.id} className="rounded-lg border bg-background/60 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{c.id} · {c.volumeTons}t {c.crop}</span>
                    <Badge variant="outline" className={c.status === "active" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : c.status === "at-risk" ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" : ""}>{c.status}</Badge>
                  </div>
                  <div className="mt-1 text-muted-foreground">Delivery {new Date(c.deliveryAt).toLocaleDateString()} · {Math.round(c.fulfillmentConfidence * 100)}% confidence</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr]">
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-3 font-semibold">Score dimensions</h2>
          <div className="space-y-3">
            {dimensions.map((d) => (
              <ScoreBar key={d.label} label={d.label} value={d.value} weight={d.weight} />
            ))}
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-3 font-semibold">Soil signal · 16 weeks</h2>
          <AreaChart
            height={180}
            yMin={0} yMax={80}
            series={[
              { name: "Moisture %", data: farmSoil.map((s) => s.moisturePct), color: "#10b981" },
              { name: "N ppm", data: farmSoil.map((s) => s.nitrogenPpm), color: "#f59e0b" },
              { name: "K ppm", data: farmSoil.map((s) => s.potassiumPpm), color: "#0ea5e9" },
            ]}
          />
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <Pill icon={<Droplets size={11} />} label="Moisture" value={`${farmSoil.at(-1)?.moisturePct}%`} />
            <Pill icon={<Leaf size={11} />} label="Nitrogen" value={`${farmSoil.at(-1)?.nitrogenPpm} ppm`} />
            <Pill icon={<Thermometer size={11} />} label="Temp" value={`${farmSoil.at(-1)?.temperatureC}°C`} />
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-3 font-semibold">Active risks</h2>
          {farmRisks.length === 0 && <p className="text-sm text-muted-foreground">No active risk alerts.</p>}
          <ul className="space-y-2">
            {farmRisks.map((r) => (
              <li key={r.id} className="rounded-lg border bg-background/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize">{r.type.replace(/-/g, " ")}</span>
                  <SeverityBadge severity={r.severity} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{r.description}</p>
                <div className="mt-2 flex items-center justify-between text-[11px] uppercase tracking-wider text-muted-foreground">
                  <span>ETA · {r.etaDays}d</span>
                  <span>{Math.round(r.probability * 100)}% likely</span>
                  <span>Conf {Math.round(r.modelConfidence * 100)}%</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border bg-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Open recommendations</h2>
            <Badge variant="outline">{farmRecs.filter((r) => r.status === "new").length} new</Badge>
          </div>
          <ul className="space-y-3">
            {farmRecs.slice(0, 4).map((r) => (
              <li key={r.id} className="rounded-xl border bg-background/60 p-3">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={r.severity} />
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{r.category.replace(/-/g, " ")}</span>
                  <span className="ml-auto text-[11px] tabular-nums text-emerald-600 dark:text-emerald-400">+{r.yieldUpliftPct.toFixed(1)}%</span>
                </div>
                <div className="mt-1.5 text-sm font-medium">{r.title}</div>
                <p className="mt-1 text-xs text-muted-foreground">{r.rationale}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Activity size={16} className="text-violet-500" />
            <h2 className="font-semibold">MRV provenance · 24h</h2>
          </div>
          <Timeline
            items={farmVerification.slice(0, 6).map((v) => ({
              id: v.id,
              title: titleCase(v.type),
              description: v.summary,
              occurredAt: v.occurredAt,
              tone: v.type === "sensor-anomaly" ? "warn" : v.type === "auto-verification" ? "good" : "neutral",
              meta: (
                <span className="font-mono">{v.source}</span>
              ),
              badge: <Badge variant="outline" className="text-[10px]">{v.hash}</Badge>,
            }))}
          />
          <Link href="/mrv" className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <Sparkles size={11} /> Full MRV audit chain →
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5">
        <h2 className="mb-3 font-semibold">Sensor mesh · last sync {formatRelative(farmSensors[0]?.lastReadingAt ?? new Date().toISOString())}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {farmSensors.map((s) => (
            <div key={s.id} className="rounded-xl border bg-background/60 p-3">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-muted-foreground">
                <span>{s.type.replace(/-/g, " ")}</span>
                <span className={s.status === "online" ? "text-emerald-500" : s.status === "degraded" ? "text-amber-500" : "text-red-500"}>{s.status}</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-xl font-semibold tabular-nums">{s.value}</span>
                <span className="text-xs text-muted-foreground">{s.unit}</span>
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">Battery {s.batteryPct}% · {formatRelative(s.lastReadingAt)}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Buyer match scoring</h2>
          <Badge variant="outline">Origo Foods</Badge>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <MatchTile icon={<Leaf size={14} />} label="Sustainability fit" value={`${score.sustainability}/100`} tone={score.sustainability > 80 ? "good" : "warn"} hint="Matches your supplier standard" />
          <MatchTile icon={<CheckCircle2 size={14} />} label="Volume fit" value={`${formatNumber(farm.acreage * 1.4)}t avail`} tone="good" hint="At 1.4t/ha typical for this crop" />
          <MatchTile icon={<TrendingUp size={14} />} label="Reliability percentile" value={`Top ${100 - Math.round((score.rank / score.rankOutOf) * 100)}%`} tone="good" hint="Versus global cohort" />
        </div>
        <div className="mt-4 rounded-xl border bg-muted/30 p-4 text-sm">
          <strong>Procurement engine notes:</strong> projected lot price {formatUsd((farm.acreage * 1.4) * 580, true)} · MRV-verified · 12-week onboarding window · suggested entry contract: 200t pilot followed by full-season expansion at re-score.
        </div>
      </section>
    </div>
  );
}

function Pill({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-md border bg-muted/30 px-2 py-1.5">
      <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">{icon}{label}</div>
      <div className="text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function MatchTile({ icon, label, value, tone, hint }: { icon: React.ReactNode; label: string; value: string; tone: "good" | "warn"; hint: string }) {
  return (
    <div className={`rounded-xl border p-4 ${tone === "good" ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">{icon}{label}</div>
      <div className="mt-1 text-xl font-semibold tabular-nums">{value}</div>
      <div className="text-[11px] text-muted-foreground">{hint}</div>
    </div>
  );
}
