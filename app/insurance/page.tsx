import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Cloud,
  Droplets,
  Flame,
  Wind,
  Zap,
} from "lucide-react";
import { claimEvents, farms, insuranceCarriers, insurancePolicies } from "@/lib/data";
import { formatRelative, formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageIntro } from "@/components/page-intro";

const ME = "ins_axos";

export default function InsuranceOverview() {
  const me = insuranceCarriers.find((c) => c.id === ME)!;
  const allPolicies = insurancePolicies;

  const sumInsured = allPolicies.reduce((s, p) => s + p.sumInsuredUsd, 0);
  const grossPremium = allPolicies.reduce((s, p) => s + p.premiumUsd, 0);
  const triggered = claimEvents.filter((c) => c.status === "trigger-pending" || c.status === "monitoring").length;
  const paid = claimEvents.filter((c) => c.status === "paid");
  const avgCycleHours = paid.reduce((s, c) => s + (c.cycleTimeHours ?? 0), 0) / Math.max(1, paid.length);

  return (
    <div className="space-y-12">
      <PageIntro>
        Parametric insurance carrier console. Triggers fire from satellite + IoT + weather feeds; three independent sources verify; payout settles in hours, not weeks.
      </PageIntro>
      <header>
        <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Insurance</h1>
        <p className="mt-3 text-[14px] text-muted-foreground">{me.name}</p>
        <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6 md:grid-cols-4">
          <Stat label="Sum insured" value={formatUsd(sumInsured, true)} />
          <Stat label="Premium" value={formatUsd(grossPremium, true)} />
          <Stat label="Active triggers" value={String(triggered)} />
          <Stat label="Avg cycle" value={`${avgCycleHours.toFixed(1)}h`} />
        </dl>
      </header>

      {/* TRIGGER FEED */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-serif text-2xl tracking-tight">Trigger feed</h2>
          <Link href="/insurance/claims" className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
            All claims <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="border-y border-border">
          <div className="grid grid-cols-[28px_1.4fr_1.2fr_120px_120px] items-center gap-4 border-b border-border px-4 py-2 text-[11px] uppercase tracking-wider text-muted-foreground">
            <span></span>
            <span>Farm · peril</span>
            <span>Trigger</span>
            <span className="text-right">Payout</span>
            <span className="text-right">Status</span>
          </div>
          {claimEvents
            .slice()
            .sort((a, b) => statusOrder(a.status) - statusOrder(b.status))
            .map((c) => {
              const farm = farms.find((f) => f.id === c.farmId)!;
              const pct = (c.metricValue / c.threshold) * 100;
              return (
                <div key={c.id} className="grid grid-cols-[28px_1.4fr_1.2fr_120px_120px] items-center gap-4 border-b border-border px-4 py-4 last:border-0">
                  <div>{perilIcon(c.peril)}</div>
                  <div className="min-w-0">
                    <div className="font-serif text-[16px] leading-tight">{farm.name}</div>
                    <div className="text-[11px] text-muted-foreground capitalize">{c.peril.replace(/-/g, " ")}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-muted-foreground">
                      <span className="font-mono text-foreground">{c.metricValue}</span> / <span className="font-mono">{c.threshold}</span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden bg-border">
                      <div className={cn("h-full",
                        Math.abs(pct) >= 100 ? "bg-rose-600" : Math.abs(pct) >= 80 ? "bg-amber-500" : "bg-emerald-600",
                      )} style={{ width: `${Math.min(100, Math.abs(pct))}%` }} />
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-[13px] tabular-nums">{formatUsd(c.payoutUsd, true)}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {c.cycleTimeHours ? `${c.cycleTimeHours}h` : formatRelative(c.triggeredAt)}
                    </div>
                  </div>
                  <span className={cn("text-right text-[11px] uppercase tracking-wider", statusTone(c.status))}>
                    {c.status.replace(/-/g, " ")}
                  </span>
                </div>
              );
            })}
        </div>
      </section>

      {/* POLICIES */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-serif text-2xl tracking-tight">Policies</h2>
          <Link href="/insurance/policies" className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
            All policies <ArrowUpRight size={13} />
          </Link>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {allPolicies.map((p) => {
            const farm = farms.find((f) => f.id === p.farmId)!;
            const liveMax = (p.liveSignal ?? []).reduce((m, s) => Math.max(m, s.pctOfThreshold), 0);
            const tone = liveMax >= 100 ? "rose" : liveMax >= 80 ? "amber" : "emerald";
            return (
              <li key={p.id} className="grid grid-cols-[1.4fr_1.2fr_1fr_80px] items-center gap-4 py-3.5">
                <div className="min-w-0">
                  <div className="font-serif text-[15px] leading-tight">{farm.name}</div>
                  <div className="text-[11px] text-muted-foreground capitalize">{p.coverage.join(" · ").replace(/-/g, " ")}</div>
                </div>
                <div className="font-mono text-[12px] tabular-nums">{formatUsd(p.sumInsuredUsd, true)}</div>
                <div className="font-mono text-[12px] tabular-nums text-muted-foreground">{formatUsd(p.premiumUsd, true)}</div>
                <div className={cn("text-right font-mono text-[12px] tabular-nums",
                  tone === "emerald" && "text-emerald-700 dark:text-emerald-400",
                  tone === "amber" && "text-amber-600 dark:text-amber-400",
                  tone === "rose" && "text-rose-700 dark:text-rose-400",
                )}>{liveMax}%</div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-serif text-3xl tabular-nums">{value}</dd>
    </div>
  );
}

function statusTone(s: string) {
  switch (s) {
    case "paid": return "text-emerald-700 dark:text-emerald-400";
    case "verified": return "text-sky-700 dark:text-sky-400";
    case "trigger-pending": return "text-amber-700 dark:text-amber-400";
    case "monitoring": return "text-violet-700 dark:text-violet-400";
    default: return "text-rose-700 dark:text-rose-400";
  }
}

function perilIcon(p: string) {
  switch (p) {
    case "drought": return <Droplets size={12} className="text-amber-500" />;
    case "flood":
    case "excess-rain":
    case "frost":
      return <Cloud size={12} className="text-sky-500" />;
    case "heat-stress": return <Flame size={12} className="text-orange-500" />;
    case "pest-outbreak": return <Zap size={12} className="text-violet-500" />;
    case "wind": return <Wind size={12} className="text-zinc-500" />;
    default: return <Activity size={12} className="text-rose-500" />;
  }
}

function statusOrder(s: string) {
  return { "trigger-pending": 0, monitoring: 1, verified: 2, paid: 3, disputed: 4 }[s as never] ?? 9;
}
