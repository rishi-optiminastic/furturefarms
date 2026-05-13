import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Boxes,
  Cpu,
  Database,
  GitBranch,
  Hash,
  Radar,
  Satellite,
} from "lucide-react";
import { farms, recommendations, riskAlerts, scoreCards, sensors, verificationEvents } from "@/lib/data";
import { formatNumber, formatRelative, titleCase } from "@/lib/format";
import { PageIntro } from "@/components/page-intro";

export default function MrvLedger() {
  const events = [...verificationEvents].sort((a, b) => +new Date(b.occurredAt) - +new Date(a.occurredAt));
  const criticalRisks = riskAlerts.filter((r) => r.severity === "high" || r.severity === "critical");
  const sensorAnomalies = sensors.filter((s) => s.status !== "online");

  const ingestCounters = [
    { label: "Satellite frames · 24h", value: formatNumber(412), icon: Satellite, accent: "from-violet-500 to-fuchsia-500" },
    { label: "Sensor events · 24h", value: formatNumber(184_320), icon: Radar, accent: "from-emerald-500 to-lime-500" },
    { label: "ML inferences · 24h", value: formatNumber(28_440), icon: Cpu, accent: "from-amber-500 to-orange-500" },
    { label: "Provenance hashes · 24h", value: formatNumber(8_120), icon: Hash, accent: "from-sky-500 to-indigo-500" },
  ];

  return (
    <div className="space-y-6">
      <PageIntro>
        Live audit ledger. Every satellite pass, sensor anomaly, and auto-verification appended here with a content hash — replayable for 13 months.
      </PageIntro>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Activity size={16} className="text-violet-400" />
            <span className="text-[11px] uppercase tracking-wider text-zinc-400">Live ledger</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">MRV stream · all sources</h1>
          <p className="text-sm text-zinc-400">Continuous measurement → reporting → verification across {farms.length} farms in pilot scope.</p>
        </div>
        <div className="flex gap-2 text-xs">
          <Link href="/mrv/queue" className="rounded-full border border-white/20 px-3 py-1.5 hover:bg-white/5">
            <ListChecksIcon /> Audit queue · {criticalRisks.length}
          </Link>
          <Link href="/mrv/pipeline" className="rounded-full border border-white/20 px-3 py-1.5 hover:bg-white/5">
            <GitBranch className="inline mr-1" size={11} /> Pipeline graph
          </Link>
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {ingestCounters.map((c) => (
          <div key={c.label} className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/40 p-4">
            <div className={`pointer-events-none absolute -inset-px -z-10 opacity-20 bg-gradient-to-br ${c.accent}`} />
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-400">{c.label}</div>
                <div className="mt-1 text-2xl font-semibold tabular-nums">{c.value}</div>
              </div>
              <c.icon size={20} className="text-white/80" />
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Event stream · last 48h</h2>
            <span className="text-[11px] uppercase tracking-wider text-zinc-400">{events.length} events</span>
          </div>
          <ol className="relative ml-3 border-l border-dashed border-white/20">
            {events.slice(0, 12).map((e) => {
              const farm = farms.find((f) => f.id === e.farmId);
              const tone =
                e.type === "sensor-anomaly" ? "amber" :
                e.type === "auto-verification" ? "emerald" :
                e.type === "satellite-pass" ? "violet" : "zinc";
              const toneClass =
                tone === "amber" ? "bg-amber-400" :
                tone === "emerald" ? "bg-emerald-400" :
                tone === "violet" ? "bg-violet-400" : "bg-zinc-400";
              return (
                <li key={e.id} className="relative pb-4 pl-6 last:pb-0">
                  <span className={`absolute -left-[6px] top-1.5 size-3 rounded-full ring-2 ring-[#0a0a14] ${toneClass}`} />
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-sm font-medium">{titleCase(e.type)}</span>
                    <span className="text-[11px] uppercase tracking-wider text-zinc-500">{farm?.name}</span>
                    <span className="ml-auto text-[11px] uppercase tracking-wider text-zinc-500">{formatRelative(e.occurredAt)}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-400">{e.summary}</p>
                  <div className="mt-1 flex items-center gap-2 font-mono text-[10px] text-zinc-500">
                    <span>{e.source}</span>
                    <span>·</span>
                    <span>{e.hash}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
            <div className="mb-3 flex items-center gap-2">
              <AlertTriangle size={16} className="text-amber-400" />
              <h2 className="font-semibold">Anomaly queue</h2>
            </div>
            <ul className="space-y-3">
              {sensorAnomalies.slice(0, 4).map((s) => {
                const farm = farms.find((f) => f.id === s.farmId);
                return (
                  <li key={s.id} className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="capitalize">{s.label}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider ${s.status === "offline" ? "bg-red-500/20 text-red-300" : "bg-amber-500/20 text-amber-300"}`}>{s.status}</span>
                    </div>
                    <div className="text-[11px] text-zinc-400">{farm?.name} · last seen {formatRelative(s.lastReadingAt)}</div>
                  </li>
                );
              })}
              {criticalRisks.slice(0, 3).map((r) => {
                const farm = farms.find((f) => f.id === r.farmId);
                return (
                  <li key={r.id} className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="capitalize">{r.type.replace(/-/g, " ")}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider ${r.severity === "critical" ? "bg-red-500/20 text-red-300" : "bg-amber-500/20 text-amber-300"}`}>{r.severity}</span>
                    </div>
                    <div className="text-[11px] text-zinc-400">{farm?.name} · ETA {r.etaDays}d</div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/15 to-black/40 p-5">
            <div className="mb-2 flex items-center gap-2">
              <Boxes size={16} className="text-violet-300" />
              <h2 className="font-semibold">Auto-verification rules · live</h2>
            </div>
            <ul className="space-y-2 text-xs text-zinc-300">
              <li>· Satellite + sensor must agree within 14d before score change is signed.</li>
              <li>· Score increments &gt; 6 pts in 30d require human auditor sign-off.</li>
              <li>· Hashes anchor to internal ledger every 60s; mirrored to S3 + buyer audit endpoint.</li>
              <li>· Any sensor with &gt; 3σ deviation from cohort is quarantined for review.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-black/40 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Farm trust roster · in pilot</h2>
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">{farms.length} farms · {formatNumber(scoreCards.reduce((a, s) => a + (s.composite > 80 ? 1 : 0), 0))} verified ≥ 80</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-[11px] uppercase tracking-wider text-zinc-400">
                <th className="py-2 pr-4">Farm</th>
                <th className="py-2 pr-4">Region</th>
                <th className="py-2 pr-4 text-right">Composite</th>
                <th className="py-2 pr-4 text-right">Compliance</th>
                <th className="py-2 pr-4 text-right">Reporting</th>
                <th className="py-2 pr-4">Last verified</th>
                <th className="py-2 pr-4">Provenance</th>
              </tr>
            </thead>
            <tbody>
              {farms.map((f) => {
                const s = scoreCards.find((x) => x.farmId === f.id)!;
                const lastEvent = events.find((e) => e.farmId === f.id);
                return (
                  <tr key={f.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-2 pr-4">
                      <Link href={`/buyer/farms/${f.id}`} className="font-medium hover:underline">{f.name}</Link>
                    </td>
                    <td className="py-2 pr-4 text-zinc-400">{f.region}, {f.country}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{s.composite}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{s.compliance}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{s.reportingReliability}</td>
                    <td className="py-2 pr-4 text-zinc-400">{lastEvent ? formatRelative(lastEvent.occurredAt) : "—"}</td>
                    <td className="py-2 pr-4 font-mono text-[10px] text-zinc-500">{lastEvent?.hash}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-black/40 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Database size={16} className="text-emerald-400" />
          <h2 className="font-semibold">Data lineage · sample provenance graph</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-5">
          {[
            { label: "Sentinel-2 raw", sub: "tile T43QFA · 13.2 GB", color: "violet" },
            { label: "Sensor stream", sub: "Kafka topic sensors.raw", color: "emerald" },
            { label: "Feature store", sub: "soil_ndvi_join · 14d window", color: "sky" },
            { label: "Model inference", sub: "soil_score_v3.2 · 0.91", color: "amber" },
            { label: "Signed score", sub: "0xa1b2…f3 · ledger anchored", color: "fuchsia" },
          ].map((n, i, arr) => (
            <div key={n.label} className="relative rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">Stage {i + 1}</div>
              <div className="mt-1 text-sm font-medium">{n.label}</div>
              <div className="text-[11px] text-zinc-400">{n.sub}</div>
              {i < arr.length - 1 && (
                <span className="absolute -right-3 top-1/2 hidden -translate-y-1/2 md:block text-zinc-500">→</span>
              )}
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-zinc-400">{recommendations.length} active recommendations attached to the most recent score iteration · downstream consumers: buyer marketplace, farmer mobile, carbon registry connector.</p>
      </section>
    </div>
  );
}

function ListChecksIcon() {
  return (
    <span className="inline-flex items-center gap-1">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 6h11M11 12h11M11 18h11" /><path d="M3 6l2 2 3-3M3 12l2 2 3-3M3 18l2 2 3-3" /></svg>
    </span>
  );
}
