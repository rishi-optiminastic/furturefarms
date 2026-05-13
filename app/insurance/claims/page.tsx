import Link from "next/link";
import { Activity, ArrowRight, CheckCircle2, Clock, Cpu, Layers, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/page-intro";
import { Timeline } from "@/components/charts/timeline";
import { claimEvents, farms, insuranceCarriers, insurancePolicies } from "@/lib/data";
import { formatRelative, formatUsd, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function InsuranceClaims() {
  const ordered = claimEvents
    .slice()
    .sort((a, b) => statusOrder(a.status) - statusOrder(b.status));

  return (
    <div className="space-y-6">
      <PageIntro>
        Trigger queue. Each row is a peril event auto-detected by the engine. Detection → verification → payout runs as a deterministic state machine.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <Activity size={16} className="text-rose-500" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Trigger queue</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Parametric trigger pipeline</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Each row is a peril event auto-detected by the trigger engine. Verification, payout authorization, and
          fund release run as a deterministic state machine — no human intervention unless flagged for dispute.
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-4">
        {(["monitoring", "trigger-pending", "verified", "paid"] as const).map((s) => {
          const count = claimEvents.filter((c) => c.status === s).length;
          return (
            <div key={s} className="rounded-xl border bg-card p-4">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground capitalize">{s.replace("-", " ")}</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums">{count}</div>
            </div>
          );
        })}
      </div>

      <div className="space-y-4">
        {ordered.map((c) => {
          const farm = farms.find((f) => f.id === c.farmId)!;
          const policy = insurancePolicies.find((p) => p.id === c.policyId)!;
          const carrier = insuranceCarriers.find((cc) => cc.id === policy.carrierId)!;
          const tone =
            c.status === "paid" ? "emerald"
              : c.status === "verified" ? "sky"
                : c.status === "trigger-pending" ? "amber"
                  : c.status === "monitoring" ? "violet"
                    : "rose";

          return (
            <article key={c.id} className="overflow-hidden rounded-2xl border bg-card">
              <div className={cn(
                "flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3 text-xs",
                tone === "emerald" && "bg-emerald-500/5",
                tone === "sky" && "bg-sky-500/5",
                tone === "amber" && "bg-amber-500/5",
                tone === "violet" && "bg-violet-500/5",
                tone === "rose" && "bg-rose-500/5",
              )}>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">{c.id}</Badge>
                  <span className="text-muted-foreground">·</span>
                  <Badge variant="outline" className="capitalize">{c.peril.replace(/-/g, " ")}</Badge>
                  <span className="text-muted-foreground">·</span>
                  <span>{carrier.name}</span>
                  <span className="text-muted-foreground">·</span>
                  <span>policy <span className="font-mono">{policy.id}</span></span>
                </div>
                <Badge variant="outline" className={cn(
                  "uppercase",
                  tone === "emerald" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                  tone === "sky" && "bg-sky-500/15 text-sky-700 dark:text-sky-300",
                  tone === "amber" && "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                  tone === "violet" && "bg-violet-500/15 text-violet-700 dark:text-violet-300",
                  tone === "rose" && "bg-rose-500/15 text-rose-700 dark:text-rose-300",
                )}>{c.status.replace(/-/g, " ")}</Badge>
              </div>

              <div className="grid gap-5 p-5 md:grid-cols-[1fr_1.6fr_1fr]">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Insured farm</div>
                  <div className="mt-1 text-sm font-semibold">{farm.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {farm.region}, {farm.country} · {farm.acreage} ha · {farm.crops.join(" + ")}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                    <Stat label="Metric" value={String(c.metricValue)} />
                    <Stat label="Threshold" value={String(c.threshold)} />
                    <Stat label="Triggered" value={formatRelative(c.triggeredAt)} />
                    <Stat label="Cycle" value={c.cycleTimeHours ? `${c.cycleTimeHours}h` : "—"} />
                  </div>
                  <Link href={`/twin/${farm.id}`} className="mt-3 inline-flex items-center gap-1 text-xs text-rose-600 hover:underline">
                    <Cpu size={12} /> Open digital twin →
                  </Link>
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <Layers size={13} className="text-rose-500" />
                    <h3 className="text-sm font-semibold">Verification trail</h3>
                  </div>
                  <Timeline
                    items={[
                      {
                        id: `${c.id}-detect`,
                        title: "Peril detected by trigger engine",
                        description: `${c.peril.replace(/-/g, " ")} threshold breach detected from ${c.evidence[0]}.`,
                        occurredAt: c.triggeredAt,
                        tone: "warn",
                        meta: <span className="font-mono">trigger-engine v3.2</span>,
                      },
                      {
                        id: `${c.id}-verify`,
                        title: "3-source verification",
                        description: `Cross-validated against: ${c.evidence.join(" · ")}.`,
                        occurredAt: c.triggeredAt,
                        tone: c.status === "monitoring" ? "neutral" : "good",
                        meta: <span className="font-mono">verification-kernel</span>,
                      },
                      {
                        id: `${c.id}-payout`,
                        title: c.status === "paid" ? "Payout released" : "Payout queued",
                        description: c.status === "paid"
                          ? `Funds released to farmer wallet within ${c.cycleTimeHours}h of trigger.`
                          : `Awaiting final attestation. Auto-pay on T+0 once threshold confirmed.`,
                        occurredAt: c.triggeredAt,
                        tone: c.status === "paid" ? "good" : "neutral",
                        meta: <span className="font-mono">escrow-orchestrator</span>,
                      },
                    ]}
                  />
                </div>

                <div>
                  <div className="rounded-xl border bg-muted/20 p-4">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Payout</div>
                    <div className="mt-1 text-2xl font-semibold tabular-nums">{formatUsd(c.payoutUsd, true)}</div>
                    <div className="text-[11px] text-muted-foreground">
                      Authorized by {carrier.name} · {carrier.reinsurerRating} reinsurer
                    </div>

                    {c.status === "paid" && (
                      <div className="mt-3 flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-2 text-[11px] text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={12} /> Funds released in {c.cycleTimeHours}h
                      </div>
                    )}
                    {c.status === "trigger-pending" && (
                      <div className="mt-3 flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-2 text-[11px] text-amber-700 dark:text-amber-300">
                        <Clock size={12} /> ETA &lt; 12h
                      </div>
                    )}
                    {c.status === "monitoring" && (
                      <div className="mt-3 flex items-center gap-1.5 rounded-md border border-violet-500/40 bg-violet-500/10 px-2.5 py-2 text-[11px] text-violet-700 dark:text-violet-300">
                        <Activity size={12} /> Pre-trigger watch
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t bg-muted/30 px-5 py-3 text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <ShieldCheck size={12} className="text-emerald-500" />
                  <span>Hash-anchored evidence · auditor-signed · re-verifiable for 13mo</span>
                </div>
                <Link href={`/insurance/policies`} className="inline-flex items-center gap-1 text-rose-600 hover:gap-2 transition-all">
                  Open policy <ArrowRight size={11} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-background/60 p-2">
      <div className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-xs font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function statusOrder(s: string) {
  return { "trigger-pending": 0, monitoring: 1, verified: 2, paid: 3, disputed: 4 }[s as never] ?? 9;
}
