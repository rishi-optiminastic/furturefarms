import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CircleDollarSign,
  Cpu,
  FileSpreadsheet,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { ScoreRadial } from "@/components/charts/score-radial";
import { ScoreBar } from "@/components/charts/score-bar";
import { Sparkline } from "@/components/charts/sparkline";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/page-intro";
import { contracts, farms, lenders, loanApplications, scoreCards } from "@/lib/data";
import { formatNumber, formatUsd, formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function LenderApplications() {
  return (
    <div className="space-y-6">
      <PageIntro>
        Loan files scored by the AI credit kernel. Every factor is weighted and shown — every decision is explainable and auditable. Click into a card to inspect the kernel&apos;s reasoning.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <FileSpreadsheet size={16} className="text-amber-500" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Underwriting queue</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">AI-priced applications</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Each file is scored, decomposed, and price-discovered against FutureFarms&apos; rate book in under 4 minutes.
          Click into a row to inspect the kernel&apos;s factor weights.
        </p>
      </header>

      <div className="space-y-4">
        {loanApplications.map((a) => {
          const farm = farms.find((f) => f.id === a.farmId)!;
          const score = scoreCards.find((s) => s.farmId === a.farmId)!;
          const lender = lenders.find((l) => l.id === a.lenderId)!;
          const farmContracts = contracts.filter((c) => c.farmId === a.farmId);
          const collateralValue = a.collateral.reduce((s, c) => s + c.valueUsd, 0);
          const coverageRatio = collateralValue / Math.max(1, a.amountUsd);

          const statusTone =
            a.status === "approved" || a.status === "funded" ? "emerald"
              : a.status === "rejected" ? "rose"
                : a.status === "ai-underwritten" ? "sky"
                  : "amber";

          return (
            <article id={a.id} key={a.id} className="overflow-hidden rounded-2xl border bg-card scroll-mt-24">
              <div className={cn(
                "flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 text-xs",
                statusTone === "emerald" && "bg-emerald-500/5",
                statusTone === "sky" && "bg-sky-500/5",
                statusTone === "rose" && "bg-rose-500/5",
                statusTone === "amber" && "bg-amber-500/5",
              )}>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono">{a.id}</Badge>
                  <span className="text-muted-foreground">·</span>
                  <span className="font-medium">{lender.name}</span>
                  <span className="text-muted-foreground">·</span>
                  <span className="capitalize">{a.product.replace(/-/g, " ")}</span>
                  <span className="text-muted-foreground">·</span>
                  <span>submitted {formatRelative(a.submittedAt)}</span>
                </div>
                <Badge variant="outline" className={cn(
                  "uppercase",
                  statusTone === "emerald" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                  statusTone === "sky" && "bg-sky-500/15 text-sky-700 dark:text-sky-300",
                  statusTone === "rose" && "bg-rose-500/15 text-rose-700 dark:text-rose-300",
                  statusTone === "amber" && "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                )}>{a.status.replace(/-/g, " ")}</Badge>
              </div>

              <div className="grid gap-5 p-5 lg:grid-cols-[1fr_1.4fr_1fr]">
                {/* LEFT: borrower + ask */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <ScoreRadial value={a.aiCreditScore} size={68} thickness={7} label="kernel" />
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">AI credit score</div>
                      <div className="text-2xl font-semibold tabular-nums">{a.aiCreditScore}/100</div>
                      <div className="text-[11px] text-muted-foreground">
                        PD <span className="font-mono">{a.pdPct}%</span> · LGD <span className="font-mono">{a.lgdPct}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border bg-muted/30 p-4">
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Borrower</div>
                    <div className="mt-1 text-sm font-medium">{farm.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {farm.region}, {farm.country} · {formatNumber(farm.acreage)} ha · {farm.crops.join(" + ")}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span>Trust score</span>
                      <Badge variant="outline">{score.composite}/100 · rank {score.rank}</Badge>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span>13mo trend</span>
                      <Sparkline data={score.trend} width={120} height={24} className="text-emerald-500" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <Box label="Ask" value={formatUsd(a.amountUsd, true)} />
                    <Box label="Tenor" value={`${a.tenorMonths}mo`} />
                    <Box label="APR" value={`${a.rateAprPct}%`} />
                    <Box label="Expected yield" value={formatUsd(a.expectedYieldUsd, true)} />
                  </div>

                  <Link href={`/twin/${farm.id}`} className="inline-flex items-center gap-1 text-xs text-amber-600 hover:underline">
                    <Cpu size={12} /> Open digital twin →
                  </Link>
                </div>

                {/* MIDDLE: factor decomposition */}
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <Sparkles size={14} className="text-amber-500" />
                    <h3 className="font-semibold">Kernel decomposition</h3>
                    <Badge variant="outline" className="ml-auto text-[10px]">v3.2 · explainable</Badge>
                  </div>
                  <ul className="space-y-2.5">
                    {a.factors.map((f) => (
                      <li key={f.name} className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="flex items-center gap-1.5">
                            {f.contribution >= 0 ? (
                              <TrendingUp size={11} className="text-emerald-500" />
                            ) : (
                              <TrendingDown size={11} className="text-rose-500" />
                            )}
                            <span className="font-medium">{f.name}</span>
                            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">×{Math.round(f.weight * 100)}%</span>
                          </span>
                          <span className={cn("font-mono tabular-nums",
                            f.contribution >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
                          )}>
                            {f.contribution >= 0 ? "+" : ""}{f.contribution}
                          </span>
                        </div>
                        <ContributionBar contribution={f.contribution} />
                        <div className="text-[10px] text-muted-foreground">{f.signal}</div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* RIGHT: collateral + decision */}
                <div className="space-y-4">
                  <div className="rounded-xl border bg-muted/20 p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="font-semibold">Collateral stack</h3>
                      <Badge variant="outline" className={cn(
                        coverageRatio >= 1.5 ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : coverageRatio >= 1 ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                            : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                      )}>
                        {coverageRatio.toFixed(2)}× coverage
                      </Badge>
                    </div>
                    {a.collateral.length === 0 || a.collateral[0].type === "none" ? (
                      <p className="text-xs text-muted-foreground">No tangible collateral.</p>
                    ) : (
                      <ul className="space-y-2">
                        {a.collateral.map((c, i) => (
                          <li key={i} className="rounded-lg border bg-background/60 p-2.5 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-medium capitalize">{c.type.replace(/-/g, " ")}</span>
                              <span className="font-mono tabular-nums">{formatUsd(c.valueUsd, true)}</span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-muted-foreground">{c.description}</div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {farmContracts.length > 0 && (
                    <div className="rounded-xl border bg-muted/20 p-4">
                      <div className="mb-2 flex items-center gap-2">
                        <ShieldCheck size={12} className="text-emerald-500" />
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Buyer contracts</h3>
                      </div>
                      <ul className="space-y-1.5 text-xs">
                        {farmContracts.map((c) => (
                          <li key={c.id} className="flex items-center justify-between">
                            <span className="font-mono">{c.id}</span>
                            <span className="text-muted-foreground">{c.volumeTons}t · {Math.round(c.fulfillmentConfidence * 100)}%</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {a.decisionReasons && a.decisionReasons.length > 0 && (
                    <div className="rounded-xl border bg-emerald-500/5 p-4">
                      <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 size={12} /> Decision rationale
                      </div>
                      <ul className="space-y-1 text-xs text-foreground/90">
                        {a.decisionReasons.map((r) => (
                          <li key={r}>· {r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {a.status === "rejected" && (
                    <div className="rounded-xl border bg-rose-500/5 p-4 text-xs text-rose-700 dark:text-rose-300">
                      <div className="mb-1 flex items-center gap-1.5 font-semibold uppercase tracking-wider">
                        <XCircle size={12} /> Rerouted
                      </div>
                      Re-applied via TerraImpact regenerative grant facility. Signal preserved.
                    </div>
                  )}

                  <div className="rounded-xl border bg-muted/30 p-3 text-[11px] text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <span>Coverage</span>
                      <span className="font-mono">{coverageRatio.toFixed(2)}×</span>
                    </div>
                    <ScoreBar label="Loan coverage" value={Math.min(100, Math.round(coverageRatio * 50))} />
                  </div>
                </div>
              </div>

              {/* Footer actions */}
              {a.status !== "rejected" && a.status !== "funded" && (
                <div className="flex items-center justify-between gap-3 border-t bg-muted/30 px-5 py-3 text-xs">
                  <div className="flex items-center gap-3">
                    <CircleDollarSign size={12} className="text-amber-500" />
                    <span>
                      Suggested rate <span className="font-mono">{a.rateAprPct}%</span> · pricing engine v3.2 ·
                      coverage {coverageRatio.toFixed(2)}× · risk-adj NIM {((a.rateAprPct - a.pdPct * a.lgdPct / 100) / 1).toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="rounded-full border px-3 py-1.5 hover:bg-background">Request site visit</button>
                    <button className="rounded-full border px-3 py-1.5 hover:bg-background">Counter-offer</button>
                    <button className="inline-flex items-center gap-1 rounded-full bg-foreground px-3 py-1.5 font-medium text-background">
                      Approve <ArrowRight size={11} />
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <section className="rounded-2xl border bg-card p-5 text-xs text-muted-foreground">
        <div className="mb-2 flex items-center gap-2 font-semibold text-foreground">
          <Layers size={14} className="text-amber-500" /> How the kernel scores
        </div>
        <p>
          The credit kernel ingests the 9-dimension trust score, contract coverage, climate-adjusted yield model,
          and 13 months of provenance-anchored MRV. Factors are weighted per product and lender risk appetite.
          Every score is reproducible and explainable — no black-box. Outputs feed downstream into the rate book,
          escrow orchestrator, and parametric insurance attachment.
        </p>
      </section>
    </div>
  );
}

function Box({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-background/60 px-2 py-2">
      <div className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function ContributionBar({ contribution }: { contribution: number }) {
  const pct = Math.min(100, Math.abs(contribution) * 4);
  const positive = contribution >= 0;
  return (
    <div className="relative h-1.5 overflow-hidden rounded-full bg-muted">
      <div
        className={cn(
          "absolute top-0 h-full",
          positive ? "left-1/2 bg-emerald-500" : "right-1/2 bg-rose-500",
        )}
        style={{ width: `${pct / 2}%` }}
      />
      <div className="absolute left-1/2 top-0 h-full w-px bg-border/80" />
    </div>
  );
}
