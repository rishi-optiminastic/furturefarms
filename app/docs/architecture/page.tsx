import Link from "next/link";

export default function ArchitectureDoc() {
  return (
    <div className="space-y-10">
      <header>
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Architecture</span>
        <h1 className="text-3xl font-semibold tracking-tight">System architecture</h1>
        <p className="text-muted-foreground">Cloud-native, event-driven, geospatial-first. Designed to scale from a 1k-farm pilot to a 10M-farm verified supply network without re-architecting.</p>
      </header>

      <section>
        <h2 className="text-xl font-semibold">Topology</h2>
        <p>FutureFarms runs as a constellation of services on AWS, deployable to GCP or Azure. The control plane is multi-tenant; the geospatial worker pool is single-tenant per region for data sovereignty.</p>

        <div className="not-prose mt-4 grid gap-3 lg:grid-cols-3">
          {[
            {
              title: "Edge & ingestion",
              tone: "violet",
              items: [
                "MQTT broker for IoT (EMQX)",
                "Kafka (MSK) for events",
                "API Gateway + Lambda for sync writes",
                "Sentinel/Landsat connectors via Sentinel Hub + STAC",
                "Drone uploads via signed S3 URLs",
                "Farmer mobile app (offline-first)",
              ],
            },
            {
              title: "Processing core",
              tone: "emerald",
              items: [
                "FastAPI control plane (containers on EKS)",
                "Geospatial worker pool (Python + GDAL + rasterio)",
                "Triton Inference Server (GPU) for vision models",
                "TimescaleDB hot store + PostGIS",
                "Object lake on S3 (parquet + cloud-optimized GeoTIFF)",
                "Feature store via Feast",
              ],
            },
            {
              title: "Trust & consumers",
              tone: "fuchsia",
              items: [
                "MRV ledger (immutable append + S3 notarization)",
                "Signed API for buyers, insurers, registries",
                "Mobile + web frontends (Next.js 16)",
                "GraphQL gateway for partner integrations",
                "Stripe-style event webhooks",
                "Carbon registry connectors (Verra, Gold Standard)",
              ],
            },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border bg-card p-4">
              <div className={`mb-2 inline-flex rounded-full px-2 py-0.5 text-[11px] uppercase tracking-wider ${toneChip(c.tone)}`}>{c.title}</div>
              <ul className="space-y-1 text-sm">
                {c.items.map((i) => <li key={i} className="flex gap-2"><span className="text-muted-foreground">·</span>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Data flow · request lifecycle</h2>
        <p>From satellite pass to farmer notification.</p>
        <div className="not-prose">
          <FlowDiagram
            stages={[
              { label: "Satellite pass", sub: "Sentinel-2 L2A", tone: "violet" },
              { label: "STAC ingest", sub: "AOI clip, reproject, tile", tone: "violet" },
              { label: "Sensor join", sub: "Kafka → Timescale window", tone: "sky" },
              { label: "Feature build", sub: "NDVI / NDMI / LST + soil", tone: "emerald" },
              { label: "Model fan-out", sub: "9 scoring models", tone: "amber" },
              { label: "Composer", sub: "Bayesian composite", tone: "amber" },
              { label: "Anti-gaming", sub: "cohort + outlier filters", tone: "fuchsia" },
              { label: "Ledger sign", sub: "hash anchor + S3", tone: "fuchsia" },
              { label: "Fan-in", sub: "farmer mobile, buyer UI", tone: "rose" },
            ]}
          />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">MRV workflow</h2>
        <p>Every signal is measured, transformed into a verifiable claim, and reported with provenance.</p>
        <div className="not-prose grid gap-4 md:grid-cols-3">
          <Pillar
            title="Measurement"
            color="emerald"
            items={[
              "Satellite — NDVI, NDMI, LST, EVI, salinity index",
              "IoT — soil moisture, pH, EC, N, P, K, temp",
              "Drone — RGB, NIR, thermal, LiDAR DEM",
              "Operational — fertilizer, irrigation, yield logs",
              "External — weather, commodity prices, outbreaks",
            ]}
          />
          <Pillar
            title="Reporting"
            color="sky"
            items={[
              "Per-farm dashboards (mobile + web)",
              "Buyer trust scores + supply forecast",
              "Auditor lineage explorer",
              "Public-facing certificates (signed JWT)",
              "Webhook event stream for partners",
            ]}
          />
          <Pillar
            title="Verification"
            color="fuchsia"
            items={[
              "Hash-anchored provenance per input",
              "Multi-source corroboration rule",
              "Anti-gaming filters (5 layers)",
              "Auditor sign-off for high-magnitude moves",
              "External notary mirror (S3 + buyer endpoint)",
            ]}
          />
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Geospatial intelligence stack</h2>
        <p>The geospatial layer is the heart of the platform. Every farm is an Area of Interest with a polygon boundary, and we generate cloud-optimized GeoTIFFs at 10m and aggregated parquet rollups at the per-block scale.</p>
        <div className="not-prose">
          <FlowDiagram
            stages={[
              { label: "AOI registration", sub: "polygon + CRS + crop", tone: "violet" },
              { label: "STAC search", sub: "Sentinel + Landsat + Planet", tone: "violet" },
              { label: "Tile fetch", sub: "COG slice on AOI", tone: "sky" },
              { label: "Index compute", sub: "NDVI/NDMI/LST/EVI", tone: "emerald" },
              { label: "Time-series store", sub: "Parquet + Iceberg", tone: "emerald" },
              { label: "Vision model", sub: "UNet segmentation", tone: "amber" },
              { label: "Field zone vector", sub: "blocks + management zones", tone: "fuchsia" },
            ]}
          />
          <p className="mt-4 text-sm text-muted-foreground">All raster work uses GDAL via rasterio. Field-zone vectors are stored in PostGIS and joined to the soil sensor stream by spatial intersection.</p>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Non-functional targets</h2>
        <div className="not-prose grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { k: "Score freshness", v: "≤ 6h post-pass" },
            { k: "MRV signing latency", v: "≤ 60s" },
            { k: "Mobile app cold start", v: "≤ 1.6s on mid-tier Android" },
            { k: "API p99 latency", v: "≤ 220ms" },
            { k: "Ingest throughput", v: "2.4M msg/min sensor" },
            { k: "Geospatial workers", v: "100k AOI/h sustained" },
            { k: "Recovery point", v: "RPO 60s, RTO 5min" },
            { k: "Data sovereignty", v: "regional pinning" },
          ].map((m) => (
            <div key={m.k} className="rounded-xl border bg-card p-3">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{m.k}</div>
              <div className="mt-1 text-sm font-medium">{m.v}</div>
            </div>
          ))}
        </div>
      </section>

      <nav className="not-prose flex justify-between border-t pt-4 text-sm">
        <Link href="/" className="text-muted-foreground hover:text-foreground">← Home</Link>
        <Link href="/docs/ml" className="font-medium text-emerald-600 dark:text-emerald-400">Next · AI / ML pipeline →</Link>
      </nav>
    </div>
  );
}

function FlowDiagram({ stages }: { stages: { label: string; sub: string; tone: string }[] }) {
  const toneClass = (t: string) =>
    t === "violet" ? "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30" :
    t === "sky" ? "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30" :
    t === "emerald" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30" :
    t === "amber" ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30" :
    t === "fuchsia" ? "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30" :
    t === "rose" ? "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30" :
    "bg-muted text-muted-foreground border-border";
  return (
    <div className="mt-4 flex flex-wrap items-stretch gap-2 overflow-x-auto rounded-2xl border bg-card p-3">
      {stages.map((s, i) => (
        <div key={s.label} className="flex items-center gap-2">
          <div className={`rounded-lg border px-3 py-2 text-xs ${toneClass(s.tone)}`}>
            <div className="font-medium">{s.label}</div>
            <div className="opacity-70">{s.sub}</div>
          </div>
          {i < stages.length - 1 && <span className="text-muted-foreground">→</span>}
        </div>
      ))}
    </div>
  );
}

function Pillar({ title, color, items }: { title: string; color: string; items: string[] }) {
  const bg = color === "emerald" ? "bg-emerald-500/10" : color === "sky" ? "bg-sky-500/10" : color === "fuchsia" ? "bg-fuchsia-500/10" : "bg-muted";
  return (
    <div className={`rounded-2xl border p-4 ${bg}`}>
      <div className="text-sm font-semibold">{title}</div>
      <ul className="mt-2 space-y-1 text-sm">
        {items.map((i) => <li key={i} className="flex gap-2"><span className="text-muted-foreground">·</span>{i}</li>)}
      </ul>
    </div>
  );
}

function toneChip(tone: string) {
  switch (tone) {
    case "violet": return "bg-violet-500/15 text-violet-700 dark:text-violet-300";
    case "emerald": return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
    case "fuchsia": return "bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300";
    case "sky": return "bg-sky-500/15 text-sky-700 dark:text-sky-300";
    case "amber": return "bg-amber-500/15 text-amber-700 dark:text-amber-300";
    case "rose": return "bg-rose-500/15 text-rose-700 dark:text-rose-300";
    default: return "bg-muted text-muted-foreground";
  }
}
