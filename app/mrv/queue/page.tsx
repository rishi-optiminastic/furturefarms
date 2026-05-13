import Link from "next/link";
import { CheckCircle2, ListChecks, ShieldCheck, X } from "lucide-react";
import { SeverityBadge } from "@/components/charts/severity-badge";
import { PageIntro } from "@/components/page-intro";
import { farms, riskAlerts, sensors, verificationEvents } from "@/lib/data";
import { formatRelative, titleCase } from "@/lib/format";

export default function MrvQueue() {
  const offline = sensors.filter((s) => s.status !== "online");
  const critical = riskAlerts.filter((r) => r.severity === "critical" || r.severity === "high");
  const pendingScoreRevisions = verificationEvents.filter((v) => v.type === "auto-verification").slice(0, 6);

  return (
    <div className="space-y-6">
      <PageIntro>
        Items that need a human auditor. Anything the engine can&apos;t auto-verify lands here — decisions are signed, hashed, and appended to the ledger.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <ListChecks size={16} className="text-violet-400" />
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">Audit queue</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Items requiring auditor decision</h1>
        <p className="text-sm text-zinc-400">Anything the engine cannot auto-verify lands here. Decisions are signed, hashed, and pinned to the ledger.</p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-black/40">
        <header className="border-b border-white/10 px-5 py-3 text-sm font-semibold">Risk alerts pending verification</header>
        <ul className="divide-y divide-white/5">
          {critical.map((r) => {
            const farm = farms.find((f) => f.id === r.farmId);
            return (
              <li key={r.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_auto_auto]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={r.severity} />
                    <span className="text-sm font-medium capitalize">{r.type.replace(/-/g, " ")}</span>
                    <span className="text-[11px] uppercase tracking-wider text-zinc-500">{farm?.name}</span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-300">{r.description}</p>
                  <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-zinc-500">
                    {r.evidence.map((e) => <span key={e} className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5">{e}</span>)}
                  </div>
                </div>
                <div className="text-right text-xs">
                  <div className="text-zinc-400">Conf {Math.round(r.modelConfidence * 100)}%</div>
                  <div className="text-zinc-400">P {Math.round(r.probability * 100)}%</div>
                  <div className="text-zinc-400">ETA {r.etaDays}d</div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-3 py-1.5 text-xs font-medium text-emerald-950"><CheckCircle2 size={12} /> Sign</button>
                  <button className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-xs"><X size={12} /> Reject</button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-2xl border border-white/10 bg-black/40">
        <header className="border-b border-white/10 px-5 py-3 text-sm font-semibold">Sensor anomalies</header>
        <ul className="divide-y divide-white/5">
          {offline.map((s) => {
            const farm = farms.find((f) => f.id === s.farmId);
            return (
              <li key={s.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <div>
                  <div className="font-medium">{s.label}</div>
                  <div className="text-xs text-zinc-400">{farm?.name} · last seen {formatRelative(s.lastReadingAt)} · battery {s.batteryPct}%</div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider ${s.status === "offline" ? "bg-red-500/20 text-red-300" : "bg-amber-500/20 text-amber-300"}`}>{s.status}</span>
              </li>
            );
          })}
          {offline.length === 0 && <li className="px-5 py-3 text-sm text-zinc-400">All sensors online.</li>}
        </ul>
      </section>

      <section className="rounded-2xl border border-white/10 bg-black/40">
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-sm font-semibold">
          <span>Score revisions awaiting sign-off</span>
          <span className="text-[11px] uppercase tracking-wider text-zinc-400">{pendingScoreRevisions.length} pending</span>
        </header>
        <ul className="divide-y divide-white/5">
          {pendingScoreRevisions.map((v) => {
            const farm = farms.find((f) => f.id === v.farmId);
            return (
              <li key={v.id} className="grid gap-3 px-5 py-3 md:grid-cols-[1fr_auto_auto] md:items-center">
                <div>
                  <div className="flex items-center gap-2 text-sm">
                    <ShieldCheck size={14} className="text-emerald-400" />
                    <span className="font-medium">{titleCase(v.type)}</span>
                    <span className="text-[11px] uppercase tracking-wider text-zinc-500">{farm?.name}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-400">{v.summary}</p>
                </div>
                <span className="font-mono text-[10px] text-zinc-500">{v.hash}</span>
                <div className="flex items-center gap-2">
                  <Link href={`/buyer/farms/${v.farmId}`} className="rounded-full border border-white/20 px-3 py-1.5 text-xs">Open evidence →</Link>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
