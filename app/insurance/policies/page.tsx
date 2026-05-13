import Link from "next/link";
import { Activity, ArrowRight, Cpu, Layers, ShieldCheck, Umbrella } from "lucide-react";
import { Sparkline } from "@/components/charts/sparkline";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/page-intro";
import { farms, insuranceCarriers, insurancePolicies, scoreCards } from "@/lib/data";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function InsurancePolicies() {
  return (
    <div className="space-y-6">
      <PageIntro>
        Every parametric policy on the book. Each row shows its perils, sum insured, premium, and the live signal-vs-threshold for every trigger contract.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <Umbrella size={16} className="text-rose-500" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Policy book</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">All parametric policies</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Each policy is a bundle of trigger contracts, each defined by a metric, a threshold, a window, and a
          data source. The trigger engine evaluates them every six hours from satellite + IoT inputs.
        </p>
      </header>

      <div className="space-y-4">
        {insurancePolicies.map((p) => {
          const farm = farms.find((f) => f.id === p.farmId)!;
          const score = scoreCards.find((s) => s.farmId === p.farmId)!;
          const carrier = insuranceCarriers.find((c) => c.id === p.carrierId)!;
          const liveMax = (p.liveSignal ?? []).reduce((m, s) => Math.max(m, s.pctOfThreshold), 0);
          const tone = liveMax >= 100 ? "rose" : liveMax >= 80 ? "amber" : liveMax >= 50 ? "sky" : "emerald";

          return (
            <article key={p.id} className="overflow-hidden rounded-2xl border bg-card">
              <div className={cn("flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 text-xs",
                tone === "rose" && "bg-rose-500/5",
                tone === "amber" && "bg-amber-500/5",
                tone === "sky" && "bg-sky-500/5",
                tone === "emerald" && "bg-emerald-500/5",
              )}>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">{p.id}</Badge>
                  <span className="text-muted-foreground">·</span>
                  <span className="font-medium">{carrier.name}</span>
                  <span className="text-muted-foreground">·</span>
                  <span>{carrier.reinsurerRating} reinsurer</span>
                </div>
                <Badge variant="outline" className={cn(
                  "uppercase",
                  p.status === "active" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                  p.status === "trigger-pending" && "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                  p.status === "triggered" && "bg-rose-500/15 text-rose-700 dark:text-rose-300",
                  p.status === "paid-out" && "bg-violet-500/15 text-violet-700 dark:text-violet-300",
                  p.status === "binding" && "bg-sky-500/15 text-sky-700 dark:text-sky-300",
                  p.status === "expired" && "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
                  p.status === "lapsed" && "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
                )}>{p.status.replace(/-/g, " ")}</Badge>
              </div>

              <div className="grid gap-5 p-5 md:grid-cols-[1.2fr_2fr]">
                <div>
                  <div className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">Insured</div>
                  <div className="text-base font-semibold">{farm.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {farm.region}, {farm.country} · {farm.acreage} ha · {farm.crops.join(" + ")}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                    <Stat label="Sum insured" value={formatUsd(p.sumInsuredUsd, true)} />
                    <Stat label="Premium" value={formatUsd(p.premiumUsd, true)} />
                    <Stat label="Effective" value={`${new Date(p.startAt).toLocaleDateString()}`} />
                    <Stat label="Expiry" value={`${new Date(p.endAt).toLocaleDateString()}`} />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.coverage.map((c) => (
                      <Badge key={c} variant="outline" className="capitalize bg-rose-500/10">{c.replace(/-/g, " ")}</Badge>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Trust score</span>
                    <span className="flex items-center gap-2">
                      <Sparkline data={score.trend} width={80} height={20} className="text-emerald-500" />
                      <span className="font-mono">{score.composite}</span>
                    </span>
                  </div>

                  <Link href={`/twin/${farm.id}`} className="mt-3 inline-flex items-center gap-1 text-xs text-rose-600 hover:underline">
                    <Cpu size={12} /> Open digital twin →
                  </Link>
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <Activity size={13} className="text-rose-500" />
                    <h3 className="text-sm font-semibold">Trigger contracts</h3>
                    <span className="ml-auto text-[10px] uppercase tracking-wider text-muted-foreground">live · 6h refresh</span>
                  </div>
                  <ul className="space-y-2">
                    {p.triggers.map((t, i) => {
                      const live = p.liveSignal?.find((s) => s.metric.toLowerCase().includes(t.peril.replace(/-/g, " ").split(" ")[0]));
                      const pct = live?.pctOfThreshold ?? 0;
                      const triggered = pct >= 100;
                      return (
                        <li key={i} className="rounded-lg border bg-muted/20 p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs">
                              <Badge variant="outline" className="capitalize">{t.peril.replace(/-/g, " ")}</Badge>
                              <span className="text-muted-foreground">{t.metric}</span>
                            </div>
                            <span className="font-mono text-xs tabular-nums">
                              {t.operator} <span className={triggered ? "text-rose-600 dark:text-rose-400" : ""}>{t.threshold}</span> · window {t.windowDays}d
                            </span>
                          </div>
                          <div className="mt-2 grid gap-2 md:grid-cols-[1fr_auto]">
                            <div>
                              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                <span>{live ? `current ${live.current}` : "no live signal"}</span>
                                <span className={cn("tabular-nums",
                                  pct >= 100 ? "text-rose-600 dark:text-rose-400" : pct >= 80 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400",
                                )}>{pct}% of trigger</span>
                              </div>
                              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                                <div className={cn("h-full",
                                  pct >= 100 ? "bg-rose-500" : pct >= 80 ? "bg-amber-500" : "bg-emerald-500",
                                )} style={{ width: `${Math.min(100, pct)}%` }} />
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <Layers size={11} className="text-muted-foreground" />
                              <span className="font-mono text-muted-foreground">{t.dataSource}</span>
                              <span className="font-semibold tabular-nums">{formatUsd(t.payoutUsd, true)}</span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="border-t bg-muted/30 px-5 py-3 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={12} className="text-emerald-500" />
                  <span className="text-muted-foreground">3-source verification rule · cycle target ≤ 12h</span>
                </div>
                <Link href="/insurance/claims" className="inline-flex items-center gap-1 text-rose-600 hover:gap-2 transition-all">
                  Trigger queue <ArrowRight size={11} />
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
      <div className="text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}
