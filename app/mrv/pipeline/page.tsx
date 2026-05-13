import { Workflow } from "lucide-react";
import { PageIntro } from "@/components/page-intro";

const stages = [
  {
    label: "Source signals",
    color: "violet",
    items: [
      { name: "Sentinel-2 L2A", detail: "10m, 5-day revisit" },
      { name: "Landsat-9", detail: "30m thermal" },
      { name: "Planet daily", detail: "3m PlanetScope" },
      { name: "Soil IoT", detail: "30s cadence" },
      { name: "Weather APIs", detail: "ECMWF, GFS, IMD" },
      { name: "Drone uploads", detail: "RGB + NIR + LiDAR" },
      { name: "Farmer entries", detail: "fertilizer, irrigation, yield" },
      { name: "Buyer ERP feed", detail: "contract milestones" },
    ],
  },
  {
    label: "Ingestion bus",
    color: "sky",
    items: [
      { name: "Edge gateway", detail: "MQTT → Kafka" },
      { name: "Geospatial ETL", detail: "AOI clip + reproject" },
      { name: "Schema registry", detail: "Avro / Protobuf" },
      { name: "Dead-letter queue", detail: "auto-replay" },
    ],
  },
  {
    label: "Feature store",
    color: "emerald",
    items: [
      { name: "Soil temporal joins", detail: "14d / 90d windows" },
      { name: "NDVI / NDMI tiles", detail: "10m mosaic" },
      { name: "Weather lags", detail: "−7d / −30d" },
      { name: "Cohort normalization", detail: "crop × region" },
      { name: "Provenance edges", detail: "hash-anchored" },
    ],
  },
  {
    label: "Model layer",
    color: "amber",
    items: [
      { name: "Soil nutrient model", detail: "XGB · F1 0.84" },
      { name: "Crop stress UNet", detail: "patch IoU 0.78" },
      { name: "Yield forecaster", detail: "TFT · MAPE 7.4%" },
      { name: "Disease risk model", detail: "GBM · AUC 0.92" },
      { name: "Drought ensemble", detail: "SMAP + CHIRPS" },
      { name: "Score composer", detail: "Bayesian weighting" },
    ],
  },
  {
    label: "Verification & ledger",
    color: "fuchsia",
    items: [
      { name: "Anti-gaming filters", detail: "outlier + cohort" },
      { name: "Auditor sign-off", detail: "humans-in-loop" },
      { name: "Provenance ledger", detail: "60s anchoring" },
      { name: "External notary", detail: "S3 + buyer endpoint" },
    ],
  },
  {
    label: "Consumers",
    color: "rose",
    items: [
      { name: "Farmer mobile", detail: "recs + risk + score" },
      { name: "Buyer marketplace", detail: "ranked supply" },
      { name: "Contract engine", detail: "fulfillment confidence" },
      { name: "Carbon registry", detail: "tCO₂e certificates" },
      { name: "Insurance + finance", detail: "underwriting feeds" },
    ],
  },
];

const colorMap: Record<string, string> = {
  violet: "from-violet-500/30 to-violet-500/0",
  sky: "from-sky-500/30 to-sky-500/0",
  emerald: "from-emerald-500/30 to-emerald-500/0",
  amber: "from-amber-500/30 to-amber-500/0",
  fuchsia: "from-fuchsia-500/30 to-fuchsia-500/0",
  rose: "from-rose-500/30 to-rose-500/0",
};

export default function MrvPipeline() {
  return (
    <div className="space-y-6">
      <PageIntro>
        How raw satellite, IoT, drone, and ERP signals flow through ingestion, the geospatial ETL, model heads, and out into the marketplace and rate book.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <Workflow size={16} className="text-violet-400" />
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">Pipeline graph</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">FutureFarms MRV pipeline · stage-by-stage</h1>
        <p className="text-sm text-zinc-400">Inputs flow left → right. Every stage is event-driven and emits provenance to the ledger.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-6">
        {stages.map((s, i) => (
          <div key={s.label} className={`relative overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-4 bg-gradient-to-br ${colorMap[s.color]}`}>
            <div className="text-[10px] uppercase tracking-wider text-zinc-400">Stage {i + 1}</div>
            <div className="mt-1 text-sm font-semibold">{s.label}</div>
            <ul className="mt-3 space-y-2">
              {s.items.map((it) => (
                <li key={it.name} className="rounded-lg border border-white/10 bg-white/5 p-2 text-xs">
                  <div className="font-medium">{it.name}</div>
                  <div className="text-[10px] text-zinc-400">{it.detail}</div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
          <h2 className="font-semibold">Throughput envelope</h2>
          <ul className="mt-3 space-y-2 text-sm text-zinc-300">
            <li>· Designed for <span className="font-mono">2.4M sensor msgs/min</span> at 10k farm pilot</li>
            <li>· Geospatial ETL parallelism scales horizontally on K8s with KEDA on Kafka lag</li>
            <li>· Feature store backed by Postgres + PostGIS, hot reads via TimescaleDB hypertables</li>
            <li>· Model inference: Triton on GPU node pool for vision models; CPU pool for tabular</li>
            <li>· Per-farm warm cache invalidated on score recomputation</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
          <h2 className="font-semibold">Verification guarantees</h2>
          <ul className="mt-3 space-y-2 text-sm text-zinc-300">
            <li>· Each input hashed (SHA-256) at ingest; signature carried through downstream lineage</li>
            <li>· Score recomputation requires ≥ 2 corroborating sources per dimension</li>
            <li>· Any human override carries auditor signature + immutable rationale</li>
            <li>· Audit-only view exposed to buyers, insurers, and carbon registries via signed API</li>
            <li>· 13-month provenance horizon retained; 30d hot, rest in cold S3 + Glacier</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
