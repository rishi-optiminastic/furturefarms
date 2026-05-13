"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarClock,
  Cloud,
  CloudRain,
  Cpu,
  Droplets,
  Flame,
  History,
  Layers,
  Leaf,
  Map as MapIcon,
  RotateCcw,
  Satellite,
  Sigma,
  Sparkles,
  Sprout,
  Thermometer,
  TrendingDown,
  TrendingUp,
  Waves,
} from "lucide-react";
import { FarmMap } from "@/components/charts/farm-map";
import { ForecastFan } from "@/components/charts/forecast-fan";
import { ScoreRadial } from "@/components/charts/score-radial";
import { SeverityBadge } from "@/components/charts/severity-badge";
import { Sparkline } from "@/components/charts/sparkline";
import { Timeline } from "@/components/charts/timeline";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/page-intro";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { simulateTwin, topLeversFor, TWIN_BASELINE } from "@/lib/simulator";
import { formatNumber, formatRelative, formatUsd, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  Contract,
  Farm,
  Farmer,
  InsurancePolicy,
  LoanApplication,
  Recommendation,
  RemoteSensingFrame,
  RevenueForecast,
  RiskAlert,
  ScoreCard,
  Sensor,
  SoilReading,
  TwinInputs,
  VerificationEvent,
} from "@/lib/types";

interface TwinClientProps {
  farm: Farm;
  farmer: Farmer;
  score: ScoreCard;
  sensors: Sensor[];
  soil: SoilReading[];
  remoteSensing: RemoteSensingFrame[];
  recommendations: Recommendation[];
  risks: RiskAlert[];
  contracts: Contract[];
  verification: VerificationEvent[];
  forecast: RevenueForecast;
  loans: LoanApplication[];
  policies: InsurancePolicy[];
}

type Layer = "ndvi" | "moisture" | "thermal";

const PRESETS: Array<{
  key: string;
  label: string;
  hint: string;
  inputs: Partial<TwinInputs>;
  tone: string;
}> = [
  { key: "baseline", label: "Baseline", hint: "Current management at current weather", inputs: TWIN_BASELINE, tone: "text-zinc-300" },
  { key: "regen",    label: "Regen+ pivot", hint: "Cover crop, no-till, +5% N efficiency", inputs: { coverCrop: true, noTill: true, nitrogenPct: 90 }, tone: "text-emerald-300" },
  { key: "drought",  label: "Drought stress", hint: "−25% rainfall, +3°C heat, irrigation pulled", inputs: { rainfallAnomalyPct: -25, heatStressC: 3, irrigationPct: 80 }, tone: "text-amber-300" },
  { key: "flood",    label: "Excess rain", hint: "+30% rainfall, −20% N efficiency", inputs: { rainfallAnomalyPct: 30, nitrogenPct: 110 }, tone: "text-sky-300" },
  { key: "shock",    label: "Price shock", hint: "−15% basis, irrigation neutral", inputs: { marketPriceShockPct: -15 }, tone: "text-rose-300" },
];

export function TwinClient(p: TwinClientProps) {
  const { farm, farmer, score, sensors, soil, remoteSensing, recommendations, risks, contracts, verification, forecast, loans, policies } = p;
  const [inputs, setInputs] = useState<TwinInputs>(TWIN_BASELINE);
  const [layer, setLayer] = useState<Layer>("ndvi");

  const baseline = useMemo(() => simulateTwin(farm, score, TWIN_BASELINE), [farm, score]);
  const out = useMemo(() => simulateTwin(farm, score, inputs), [farm, score, inputs]);
  const levers = useMemo(() => topLeversFor(farm, score), [farm, score]);

  const passes = remoteSensing.map((r) => ({ capturedAt: r.capturedAt, ndvi: layer === "moisture" ? r.ndmi : r.ndvi }));

  const set = <K extends keyof TwinInputs>(k: K, v: TwinInputs[K]) => setInputs((s) => ({ ...s, [k]: v }));
  const reset = () => setInputs(TWIN_BASELINE);
  const dirty = JSON.stringify(inputs) !== JSON.stringify(TWIN_BASELINE);

  const totalRevenue = out.revenueUsdPerHa * farm.acreage;
  const baselineRevenue = baseline.revenueUsdPerHa * farm.acreage;
  const revenueDelta = totalRevenue - baselineRevenue;
  const totalMargin = out.netMarginUsdPerHa * farm.acreage;
  const baselineMargin = baseline.netMarginUsdPerHa * farm.acreage;

  // Forecast scenarios scaled by current sim multiplier
  const yieldMult = out.yieldTPerHa / Math.max(0.001, baseline.yieldTPerHa);
  const priceMult = 1 + inputs.marketPriceShockPct / 100;
  const trajMult = yieldMult * priceMult;
  const scaled = (arr: number[]) => arr.map((v) => Math.round(v * trajMult));

  return (
    <div className="space-y-6">
      <Link href="/twin" className="inline-flex items-center gap-1 text-[12px] text-zinc-500 hover:text-emerald-400">
        <ArrowLeft size={11} /> Back
      </Link>

      <PageIntro>
        Move the sliders to simulate changes in irrigation, fertilizer, weather, or price — yield, revenue, margin, water use, carbon, risk, and score all recompute instantly.
      </PageIntro>

      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-serif text-4xl tracking-tight md:text-5xl">{farm.name}</h1>
          <p className="mt-2 text-[13px] text-zinc-400">
            {farm.region}, {farm.country} · {formatNumber(farm.acreage)} ha · {farm.crops.join(" + ")}
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">Score Δ</div>
            <div className={cn("mt-1 font-serif text-4xl tabular-nums", out.scoreDelta >= 0 ? "text-emerald-400" : "text-rose-400")}>
              {out.scoreDelta >= 0 ? "+" : ""}{out.scoreDelta}
            </div>
          </div>
          <ScoreRadial value={score.composite} size={88} thickness={8} label="trust" />
        </div>
      </header>

      {/* Live KPI ribbon */}
      <section>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <KpiTile
            label="Revenue / season"
            value={formatUsd(totalRevenue, true)}
            sub={revenueDelta === 0 ? "= baseline" : `${revenueDelta > 0 ? "+" : ""}${formatUsd(revenueDelta, true)} vs baseline`}
            tone={revenueDelta >= 0 ? "good" : "bad"}
          />
          <KpiTile
            label="Net margin"
            value={formatUsd(totalMargin, true)}
            sub={`${totalMargin > 0 ? Math.round((totalMargin / totalRevenue) * 100) : 0}% margin · ${formatUsd(totalMargin - baselineMargin, true)} Δ`}
            tone={totalMargin > 0 ? "good" : "bad"}
          />
          <KpiTile
            label="Yield"
            value={`${out.yieldTPerHa.toFixed(1)} t/ha`}
            sub={`${formatNumber(Math.round(out.yieldTPerHa * farm.acreage))} t total · ${(yieldMult * 100 - 100).toFixed(1)}% Δ`}
            tone={yieldMult >= 1 ? "good" : "warn"}
          />
          <KpiTile
            label="Water use"
            value={`${formatNumber(Math.round(out.waterUseM3PerHa))} m³/ha`}
            sub={`${formatNumber(Math.round((out.waterUseM3PerHa - baseline.waterUseM3PerHa) * farm.acreage))} m³ Δ total`}
            tone={out.waterUseM3PerHa <= baseline.waterUseM3PerHa ? "good" : "warn"}
          />
          <KpiTile
            label="Carbon"
            value={`${out.carbonDeltaTco2ePerHa >= 0 ? "+" : ""}${out.carbonDeltaTco2ePerHa.toFixed(1)} tCO₂e/ha`}
            sub={`${formatNumber(Math.round(out.carbonDeltaTco2ePerHa * farm.acreage * 10) / 10)} tCO₂e farm Δ`}
            tone={out.carbonDeltaTco2ePerHa >= 0 ? "good" : "bad"}
          />
        </div>
      </section>

      {/* SIM + MAP */}
      <section className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        {/* Map with overlay tabs */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.025]">
          <Tabs defaultValue="ndvi" onValueChange={(v) => setLayer(v as Layer)} className="p-3">
            <div className="flex items-center justify-between gap-3">
              <TabsList>
                <TabsTrigger value="ndvi"><Sprout size={12} className="mr-1" /> NDVI</TabsTrigger>
                <TabsTrigger value="moisture"><Droplets size={12} className="mr-1" /> Moisture</TabsTrigger>
                <TabsTrigger value="thermal"><Thermometer size={12} className="mr-1" /> Thermal</TabsTrigger>
              </TabsList>
              <Badge variant="outline" className="border-emerald-400/30 bg-emerald-400/10 text-emerald-200 gap-1.5">
                <Satellite size={11} /> Sentinel-2 · 10m · {remoteSensing.length} passes
              </Badge>
            </div>
            <TabsContent value="ndvi" className="mt-3">
              <FarmMap
                boundary={farm.boundary}
                location={farm.location}
                overlay="ndvi"
                passes={passes}
                className="h-[440px] w-full"
                pins={[
                  { x: 30, y: 38, label: "Soil A", tone: "ok" },
                  { x: 60, y: 56, label: "Soil B", tone: out.riskScore > 55 ? "warn" : "ok" },
                  { x: 48, y: 22, label: "Stress", tone: inputs.heatStressC > 3 ? "crit" : inputs.heatStressC > 1 ? "warn" : "ok" },
                ]}
              />
            </TabsContent>
            <TabsContent value="moisture" className="mt-3">
              <FarmMap boundary={farm.boundary} location={farm.location} overlay="moisture" passes={passes} className="h-[440px] w-full" />
            </TabsContent>
            <TabsContent value="thermal" className="mt-3">
              <FarmMap boundary={farm.boundary} location={farm.location} overlay="thermal" passes={passes} className="h-[440px] w-full" />
            </TabsContent>
          </Tabs>
        </div>

        {/* What-if simulator panel */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-emerald-300" />
              <h2 className="font-semibold">What-if simulator</h2>
            </div>
            <button
              onClick={reset}
              disabled={!dirty}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[11px]",
                dirty ? "hover:bg-white/10 text-zinc-200" : "text-zinc-500 opacity-50",
              )}
            >
              <RotateCcw size={11} /> Reset
            </button>
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                onClick={() => setInputs({ ...TWIN_BASELINE, ...p.inputs })}
                title={p.hint}
                className={cn("rounded-md border border-white/10 px-2 py-1 text-[10px] uppercase tracking-wider hover:bg-white/10", p.tone)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <Slider
              icon={<Droplets size={12} />}
              label="Irrigation"
              value={inputs.irrigationPct}
              onChange={(v) => set("irrigationPct", v)}
              min={40} max={150} step={5} unit="%"
              hint="of baseline application"
            />
            <Slider
              icon={<Leaf size={12} />}
              label="Nitrogen"
              value={inputs.nitrogenPct}
              onChange={(v) => set("nitrogenPct", v)}
              min={40} max={150} step={5} unit="%"
              hint="of baseline application"
            />
            <Slider
              icon={<CalendarClock size={12} />}
              label="Planting shift"
              value={inputs.plantingShiftDays}
              onChange={(v) => set("plantingShiftDays", v)}
              min={-14} max={14} step={1} unit="d"
              hint="vs default sowing window"
            />
            <Slider
              icon={<CloudRain size={12} />}
              label="Rainfall anomaly"
              value={inputs.rainfallAnomalyPct}
              onChange={(v) => set("rainfallAnomalyPct", v)}
              min={-40} max={40} step={5} unit="%"
              hint="vs 10y normal"
            />
            <Slider
              icon={<Flame size={12} />}
              label="Heat anomaly"
              value={inputs.heatStressC}
              onChange={(v) => set("heatStressC", v)}
              min={-5} max={8} step={1} unit="°C"
              hint="peak window deviation"
            />
            <Slider
              icon={<Banknote size={12} />}
              label="Price shock"
              value={inputs.marketPriceShockPct}
              onChange={(v) => set("marketPriceShockPct", v)}
              min={-25} max={25} step={1} unit="%"
              hint="market basis vs forecast"
            />

            <div className="grid grid-cols-2 gap-2 pt-2">
              <Toggle
                icon={<Sprout size={12} />}
                label="Cover crop"
                value={inputs.coverCrop}
                onChange={(v) => set("coverCrop", v)}
                hint="off-season legume"
              />
              <Toggle
                icon={<Layers size={12} />}
                label="No-till"
                value={inputs.noTill}
                onChange={(v) => set("noTill", v)}
                hint="residue retained"
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-white/10 bg-black/40 p-3">
            <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-400">
              <span>Risk score</span>
              <span className={out.riskScore > 60 ? "text-rose-300" : out.riskScore > 35 ? "text-amber-300" : "text-emerald-300"}>
                {out.riskScore}/100
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className={cn("h-full rounded-full",
                  out.riskScore > 60 ? "bg-rose-500" : out.riskScore > 35 ? "bg-amber-500" : "bg-emerald-500",
                )}
                style={{ width: `${out.riskScore}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400">
              <span>Fulfillment confidence</span>
              <span className="font-mono text-zinc-200">{Math.round(out.fulfillmentConfidence * 100)}%</span>
            </div>
          </div>

          {out.warnings.length > 0 && (
            <div className="mt-4 space-y-1.5">
              {out.warnings.map((w) => (
                <div key={w} className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                  <AlertTriangle size={12} className="mt-0.5 shrink-0" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* REVENUE FORECAST */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-semibold">Revenue forecast · 12 month rolling</h2>
            <p className="text-xs text-zinc-400">
              Scenario fan reflects current sim · expected {formatUsd(forecast.expectedRevenueUsd * trajMult, true)} ·
              σ {forecast.priceVolatilityPct}% · price-shock applied {inputs.marketPriceShockPct}% · yield mult {(yieldMult * 100).toFixed(0)}%
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] text-zinc-400">
            <Legend color="#10b981" label="Best (P90)" dashed />
            <Legend color="#0ea5e9" label="Expected (P50)" />
            <Legend color="#0ea5e9" label="Worst (P10)" dashed />
            <Legend color="#ef4444" label="Stress" dashed />
          </div>
        </div>
        <ForecastFan
          best={scaled(forecast.scenarios.best)}
          expected={scaled(forecast.scenarios.expected)}
          worst={scaled(forecast.scenarios.worst)}
          stress={scaled(forecast.scenarios.stress)}
          labels={forecast.monthlyLabels}
          height={260}
          className="text-zinc-300"
        />

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">Driver decomposition</div>
            <ul className="mt-2 space-y-2 text-xs">
              {forecast.drivers.slice(0, 6).map((d) => (
                <li key={d.name} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5">
                    {d.direction === "up" ? <TrendingUp size={11} className="text-emerald-300" /> :
                     d.direction === "down" ? <TrendingDown size={11} className="text-rose-300" /> :
                     <Sigma size={11} className="text-zinc-400" />}
                    {d.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-12 overflow-hidden rounded-full bg-white/10">
                      <div className={cn("h-full",
                        d.direction === "up" ? "bg-emerald-400" : d.direction === "down" ? "bg-rose-400" : "bg-zinc-400",
                      )} style={{ width: `${Math.round(d.share * 100)}%` }} />
                    </div>
                    <span className="font-mono tabular-nums text-zinc-300">{Math.round(d.share * 100)}%</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">Top levers (per ha)</div>
            <ul className="mt-2 space-y-2 text-xs">
              {levers.map((l) => (
                <li key={l.name} className="flex items-center justify-between gap-3">
                  <span>{l.name}</span>
                  <div className="text-right">
                    <div className={cn("font-mono tabular-nums", l.marginDelta >= 0 ? "text-emerald-300" : "text-rose-300")}>
                      {l.marginDelta >= 0 ? "+" : ""}{formatUsd(l.marginDelta, true)} margin
                    </div>
                    <div className="text-[10px] text-zinc-500">{l.carbonDelta >= 0 ? "+" : ""}{l.carbonDelta.toFixed(1)} tCO₂e</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">Connected systems</div>
            <ul className="mt-2 space-y-2 text-xs">
              <Conn icon={<Banknote size={11} />} label="Loan applications" value={`${loans.length} on file`} href="/lender/applications" />
              <Conn icon={<MapIcon size={11} />} label="Active contracts" value={`${contracts.length} buyers`} href="/buyer/contracts" />
              <Conn icon={<Cloud size={11} />} label="Insurance policies" value={`${policies.length} active`} href="/insurance/policies" />
              <Conn icon={<Activity size={11} />} label="Risk alerts" value={`${risks.length} open`} />
              <Conn icon={<Sparkles size={11} />} label="AI recommendations" value={`${recommendations.filter((r) => r.status === "new").length} new`} href="/farmer/recommendations" />
            </ul>
          </div>
        </div>
      </section>

      {/* SOIL · SENSORS · MRV */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <h2 className="mb-3 font-semibold flex items-center gap-2"><Activity size={14} className="text-emerald-300" /> Sensor mesh · last sync</h2>
          <div className="space-y-2">
            {sensors.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/30 p-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium">{s.label}</div>
                  <div className="text-[10px] text-zinc-500">{titleCase(s.type)} · {formatRelative(s.lastReadingAt)}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold tabular-nums">{s.value}<span className="ml-1 text-[10px] text-zinc-400">{s.unit}</span></div>
                  <div className={cn("text-[10px] uppercase tracking-wider",
                    s.status === "online" ? "text-emerald-300" : s.status === "degraded" ? "text-amber-300" : "text-rose-300",
                  )}>{s.status} · bat {s.batteryPct}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <h2 className="mb-3 font-semibold flex items-center gap-2"><Waves size={14} className="text-sky-300" /> Soil signal · 16 weeks</h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <SoilStat label="Moisture %" series={soil.map((s) => s.moisturePct)} color="#10b981" />
            <SoilStat label="N ppm" series={soil.map((s) => s.nitrogenPpm)} color="#f59e0b" />
            <SoilStat label="K ppm" series={soil.map((s) => s.potassiumPpm)} color="#0ea5e9" />
            <SoilStat label="OM %" series={soil.map((s) => s.organicMatterPct * 10)} color="#a78bfa" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
            <Box label="pH" value={soil.at(-1)?.ph.toFixed(1) ?? "—"} />
            <Box label="EC dS/m" value={soil.at(-1)?.salinityDsM.toFixed(2) ?? "—"} />
            <Box label="Temp °C" value={soil.at(-1)?.temperatureC.toString() ?? "—"} />
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <h2 className="mb-3 font-semibold flex items-center gap-2"><History size={14} className="text-violet-300" /> MRV provenance</h2>
          <div className="text-[11px] text-zinc-300 [&_*]:!text-current">
            <Timeline
              items={verification.slice(0, 5).map((v) => ({
                id: v.id,
                title: titleCase(v.type),
                description: v.summary,
                occurredAt: v.occurredAt,
                tone: v.type === "sensor-anomaly" ? "warn" : v.type === "auto-verification" ? "good" : "neutral",
                meta: <span className="font-mono text-zinc-400">{v.source}</span>,
                badge: <Badge variant="outline" className="border-white/15 bg-white/5 text-[10px] text-zinc-300">{v.hash}</Badge>,
              }))}
            />
          </div>
          <Link href="/mrv" className="mt-3 inline-flex items-center gap-1 text-xs text-emerald-300 hover:gap-2 transition-all">
            Open audit chain <ArrowRight size={11} />
          </Link>
        </div>
      </section>

      {/* RISKS + RECS */}
      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <h2 className="mb-3 font-semibold">Active risks</h2>
          {risks.length === 0 && <p className="text-sm text-zinc-400">No active risks for this twin.</p>}
          <ul className="space-y-2">
            {risks.map((r) => (
              <li key={r.id} className="rounded-lg border border-white/10 bg-black/30 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium capitalize">{r.type.replace(/-/g, " ")}</span>
                  <SeverityBadge severity={r.severity} />
                </div>
                <p className="mt-1 text-xs text-zinc-400">{r.description}</p>
                <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-500">
                  <span>ETA {r.etaDays}d</span>
                  <span>{Math.round(r.probability * 100)}% likely</span>
                  <span>conf {Math.round(r.modelConfidence * 100)}%</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <h2 className="mb-3 font-semibold">AI recommendations</h2>
          <ul className="space-y-2">
            {recommendations.slice(0, 4).map((r) => (
              <li key={r.id} className="rounded-lg border border-white/10 bg-black/30 p-3">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={r.severity} />
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500">{r.category.replace(/-/g, " ")}</span>
                  <span className="ml-auto text-[11px] tabular-nums text-emerald-300">+{r.yieldUpliftPct.toFixed(1)}%</span>
                </div>
                <div className="mt-1.5 text-sm font-medium">{r.title}</div>
                <p className="mt-1 text-xs text-zinc-400">{r.rationale}</p>
                <div className="mt-2 flex items-center justify-between text-[10px] uppercase tracking-wider text-zinc-500">
                  <span>{formatUsd(r.revenueImpactUsd, true)} expected lift</span>
                  <span>conf {Math.round(r.modelConfidence * 100)}%</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function KpiTile({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: "good" | "bad" | "warn" }) {
  const toneClass = tone === "good" ? "text-emerald-400" : tone === "bad" ? "text-rose-400" : "text-amber-400";
  return (
    <div className="border-t border-zinc-800 pt-3">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">{label}</div>
      <div className={cn("mt-1.5 font-serif text-2xl tabular-nums leading-none", toneClass)}>{value}</div>
      <div className="mt-1.5 text-[11px] text-zinc-500">{sub}</div>
    </div>
  );
}

function Slider({
  icon, label, value, onChange, min, max, step, unit, hint,
}: {
  icon: React.ReactNode; label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step: number; unit: string; hint: string;
}) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between text-[11px] text-zinc-300">
        <span className="inline-flex items-center gap-1.5"><span className="text-emerald-300">{icon}</span>{label}</span>
        <span className="font-mono tabular-nums text-zinc-100">{value > 0 && unit !== "%" ? "+" : ""}{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 w-full accent-emerald-400"
      />
      <div className="text-[10px] text-zinc-500">{hint}</div>
    </label>
  );
}

function Toggle({
  icon, label, value, onChange, hint,
}: {
  icon: React.ReactNode; label: string; value: boolean; onChange: (v: boolean) => void; hint: string;
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={cn(
        "rounded-xl border px-3 py-2 text-left transition",
        value
          ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-100"
          : "border-white/10 bg-white/[0.02] text-zinc-300 hover:bg-white/[0.05]",
      )}
    >
      <div className="flex items-center gap-1.5 text-[11px]">
        <span className={value ? "text-emerald-300" : "text-zinc-400"}>{icon}</span>
        <span className="font-medium">{label}</span>
        <span className="ml-auto text-[10px] uppercase tracking-wider">{value ? "on" : "off"}</span>
      </div>
      <div className="mt-0.5 text-[10px] text-zinc-500">{hint}</div>
    </button>
  );
}

function Legend({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <svg width="18" height="6" aria-hidden>
        <line x1="0" y1="3" x2="18" y2="3" stroke={color} strokeWidth="2" strokeDasharray={dashed ? "3,2" : ""} />
      </svg>
      {label}
    </span>
  );
}

function SoilStat({ label, series, color }: { label: string; series: number[]; color: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/30 p-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-zinc-400">{label}</span>
        <span className="text-xs font-semibold tabular-nums text-zinc-100">{series.at(-1)}</span>
      </div>
      <Sparkline data={series} className="mt-1" stroke={color} fill={color} width={120} height={26} />
    </div>
  );
}

function Box({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-black/30 px-2 py-1.5">
      <div className="text-[9px] uppercase tracking-wider text-zinc-500">{label}</div>
      <div className="text-xs font-semibold tabular-nums text-zinc-100">{value}</div>
    </div>
  );
}

function Conn({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) {
  const inner = (
    <span className="flex items-center justify-between gap-2 rounded-md border border-white/10 bg-white/[0.02] px-2.5 py-2">
      <span className="inline-flex items-center gap-1.5 text-zinc-300">{icon}{label}</span>
      <span className="font-mono text-[11px] text-zinc-200">{value}{href && <ArrowRight size={10} className="ml-1 inline" />}</span>
    </span>
  );
  return href ? <Link href={href}>{inner}</Link> : <li>{inner}</li>;
}
