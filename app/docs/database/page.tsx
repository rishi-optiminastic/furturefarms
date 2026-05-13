import Link from "next/link";

export default function DatabaseDoc() {
  return (
    <div className="space-y-10">
      <header>
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Database</span>
        <h1 className="text-3xl font-semibold tracking-tight">Postgres + PostGIS + Timescale schema</h1>
        <p className="text-muted-foreground">A single source of truth for entities; raster + time-series state lives in specialized stores referenced by key.</p>
      </header>

      <section>
        <h2 className="text-xl font-semibold">Entity relationships</h2>
        <div className="not-prose">
          <pre className="overflow-x-auto rounded-2xl border bg-zinc-950 p-4 text-xs text-zinc-100 leading-relaxed">{`
                       ┌────────────┐
                       │  buyers    │
                       └─────┬──────┘
                             │   1..*
                             ▼
        ┌────────────┐  ┌──────────┐       ┌──────────────┐
        │  farmers   │1─│  farms   │1─────*│  contracts   │
        └────────────┘  └────┬─────┘       └──────┬───────┘
                             │ 1                  │ 1..*
                  ┌──────────┴──────────┐         ▼
                  ▼                     ▼   ┌────────────────┐
            ┌──────────┐         ┌──────────┐│ milestones    │
            │ sensors  │ * ───── │  blocks   │└────────────────┘
            └────┬─────┘         └─────┬─────┘
                 │ *                   │ 1..*
                 ▼                     ▼
         ┌──────────────┐       ┌──────────────┐
         │ sensor_reads │       │ rs_frames    │  (Sentinel/Landsat/Planet)
         └──────────────┘       └──────────────┘
                 │                     │
                 └──────┬──────────────┘
                        ▼
                 ┌──────────────┐
                 │ features     │  Postgres / Feast / Parquet
                 └──────┬───────┘
                        ▼
                 ┌──────────────┐       ┌──────────────────┐
                 │ scores       │──────▶│ provenance_edges │ (immutable)
                 └──────┬───────┘       └──────────────────┘
                        ▼
       ┌──────────────────────────┐     ┌────────────────────┐
       │ recommendations / risks  │     │ verification_events│
       └──────────────────────────┘     └────────────────────┘
`}</pre>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">DDL · core tables</h2>
        <pre className="not-prose overflow-x-auto rounded-2xl border bg-zinc-950 p-4 text-xs text-zinc-100">{`-- enable extensions on a fresh DB
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS timescaledb;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE farmers (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  phone       TEXT,
  language    TEXT,
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE farms (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  farmer_id     TEXT REFERENCES farmers(id) ON DELETE RESTRICT,
  region        TEXT NOT NULL,
  country       TEXT NOT NULL,
  acreage_ha    NUMERIC(10,2) NOT NULL,
  crops         TEXT[] NOT NULL,
  certifications TEXT[] NOT NULL DEFAULT '{}',
  boundary      GEOGRAPHY(POLYGON, 4326) NOT NULL,
  centroid      GEOGRAPHY(POINT, 4326)
    GENERATED ALWAYS AS (ST_Centroid(boundary::geometry)::geography) STORED,
  joined_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  satellite_refreshed_at TIMESTAMPTZ
);
CREATE INDEX farms_boundary_gix ON farms USING GIST (boundary);

CREATE TABLE buyers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  regions TEXT[] NOT NULL,
  procurement_tons INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE sensors (
  id            TEXT PRIMARY KEY,
  farm_id       TEXT REFERENCES farms(id) ON DELETE CASCADE,
  type          TEXT NOT NULL,
  label         TEXT,
  status        TEXT NOT NULL DEFAULT 'online',
  battery_pct   INT,
  location      GEOGRAPHY(POINT, 4326),
  last_reading_at TIMESTAMPTZ
);

-- Hypertable for high-cardinality, time-ordered sensor reads
CREATE TABLE sensor_reads (
  sensor_id TEXT NOT NULL,
  taken_at  TIMESTAMPTZ NOT NULL,
  value     DOUBLE PRECISION,
  unit      TEXT,
  metadata  JSONB
);
SELECT create_hypertable('sensor_reads', 'taken_at', chunk_time_interval => interval '7 days');
CREATE INDEX sensor_reads_idx ON sensor_reads (sensor_id, taken_at DESC);

CREATE TABLE rs_frames (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id     TEXT REFERENCES farms(id) ON DELETE CASCADE,
  source      TEXT NOT NULL,
  captured_at TIMESTAMPTZ NOT NULL,
  cloud_cover_pct NUMERIC(5,2),
  ndvi        NUMERIC(4,3),
  ndmi        NUMERIC(4,3),
  lst_c       NUMERIC(5,2),
  raster_uri  TEXT, -- s3://bucket/cog/...
  metadata    JSONB
);
CREATE INDEX rs_frames_idx ON rs_frames (farm_id, captured_at DESC);

CREATE TABLE scores (
  farm_id     TEXT REFERENCES farms(id),
  as_of       TIMESTAMPTZ NOT NULL,
  composite   SMALLINT NOT NULL,
  soil_health SMALLINT,
  water_eff   SMALLINT,
  consistency SMALLINT,
  crop_quality SMALLINT,
  fulfillment SMALLINT,
  sustainability SMALLINT,
  carbon_readiness SMALLINT,
  compliance  SMALLINT,
  reporting   SMALLINT,
  star        SMALLINT,
  rank        INT,
  cohort_rank_out_of INT,
  provenance_hash TEXT NOT NULL,
  PRIMARY KEY (farm_id, as_of)
);

CREATE TABLE recommendations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id       TEXT REFERENCES farms(id),
  title         TEXT NOT NULL,
  rationale     TEXT NOT NULL,
  category      TEXT NOT NULL,
  severity      TEXT NOT NULL,
  yield_uplift_pct NUMERIC(6,2),
  revenue_impact_usd NUMERIC(12,2),
  carbon_delta_tco2e NUMERIC(8,3),
  sustainability_delta NUMERIC(5,2),
  model_confidence NUMERIC(4,3),
  generated_at  TIMESTAMPTZ NOT NULL,
  window_days   INT,
  status        TEXT NOT NULL DEFAULT 'new'
);

CREATE TABLE risk_alerts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id     TEXT REFERENCES farms(id),
  type        TEXT NOT NULL,
  severity    TEXT NOT NULL,
  probability NUMERIC(4,3),
  eta_days    INT,
  description TEXT,
  evidence    JSONB,
  model_confidence NUMERIC(4,3),
  detected_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE contracts (
  id          TEXT PRIMARY KEY,
  buyer_id    TEXT REFERENCES buyers(id),
  farm_id     TEXT REFERENCES farms(id),
  crop        TEXT NOT NULL,
  volume_tons NUMERIC(12,2),
  price_per_ton_usd NUMERIC(10,2),
  delivery_at TIMESTAMPTZ,
  status      TEXT NOT NULL,
  fulfillment_confidence NUMERIC(4,3),
  metadata    JSONB
);

CREATE TABLE targets (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scope_type    TEXT NOT NULL CHECK (scope_type IN ('farm','buyer','contract')),
  scope_id      TEXT NOT NULL,
  kind          TEXT NOT NULL,
  baseline      NUMERIC,
  current       NUMERIC,
  goal          NUMERIC,
  unit          TEXT,
  deadline      DATE,
  predicted_achievement NUMERIC(4,3)
);

-- The ledger: append-only, hash-anchored
CREATE TABLE verification_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id     TEXT REFERENCES farms(id),
  type        TEXT NOT NULL,
  source      TEXT,
  occurred_at TIMESTAMPTZ NOT NULL,
  summary     TEXT,
  verifier_id TEXT,
  hash        TEXT NOT NULL,
  prev_hash   TEXT,
  payload     JSONB NOT NULL
);
CREATE UNIQUE INDEX verification_chain_idx ON verification_events (hash);
CREATE INDEX verification_farm_time_idx ON verification_events (farm_id, occurred_at DESC);
`}</pre>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Object storage layout</h2>
        <pre className="not-prose overflow-x-auto rounded-2xl border bg-zinc-950 p-4 text-xs text-zinc-100">{`s3://verdant-data/
  raw/satellite/{provider}/{year}/{month}/{day}/{tile}.tif
  raw/drone/{farm_id}/{flight_id}/{frame}.tif
  features/parquet/{farm_id}/year={y}/month={m}/...
  models/{name}/{version}/model.onnx
  ledger/{year}/{month}/{day}/{batch}.parquet  (hourly Merkle roots)
  reports/buyers/{buyer_id}/contracts/{contract_id}.pdf
  carbon/{registry}/{project_id}/{vintage}/cert.pdf`}</pre>
      </section>

      <nav className="not-prose flex justify-between border-t pt-4 text-sm">
        <Link href="/docs/ml" className="text-muted-foreground hover:text-foreground">← AI / ML</Link>
        <Link href="/docs/api" className="font-medium text-emerald-600 dark:text-emerald-400">Next · API & engine logic →</Link>
      </nav>
    </div>
  );
}
