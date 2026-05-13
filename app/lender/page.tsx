import Link from "next/link";
import { ArrowUpRight, CheckCircle2, XCircle } from "lucide-react";
import { ScoreRadial } from "@/components/charts/score-radial";
import { Sparkline } from "@/components/charts/sparkline";
import { farms, lenders, loanApplications, loanServicing, scoreCards } from "@/lib/data";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { PageIntro } from "@/components/page-intro";

const ME = "lnd_juno";

export default function LenderOverview() {
  const me = lenders.find((l) => l.id === ME)!;
  const myApps = loanApplications.filter((a) => a.lenderId === ME);
  const myServ = loanServicing.filter((s) => s.lenderId === ME);
  const allApps = loanApplications;

  const funded = myServ.reduce((a, s) => a + s.outstandingUsd, 0);
  const pipelineUsd = myApps.filter((a) => ["submitted", "ai-underwritten"].includes(a.status)).reduce((a, s) => a + s.amountUsd, 0);
  const approvedUsd = myApps.filter((a) => a.status === "approved").reduce((a, s) => a + s.amountUsd, 0);
  const avgScore = Math.round(myApps.reduce((a, s) => a + s.aiCreditScore, 0) / myApps.length);

  const statusMix = aggregateBy(allApps, (a) => a.status);

  return (
    <div className="space-y-12">
      <PageIntro>
        Your lending portfolio. Live underwriting queue, book composition, expected yield, and a servicing watchlist that fires weeks before a missed payment.
      </PageIntro>
      <header>
        <h1 className="font-serif text-4xl tracking-tight md:text-5xl">Lender</h1>
        <p className="mt-3 text-[14px] text-muted-foreground">{me.name}</p>
        <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6 md:grid-cols-4">
          <Stat label="Outstanding" value={formatUsd(funded, true)} />
          <Stat label="Approved" value={formatUsd(approvedUsd, true)} />
          <Stat label="Pipeline" value={formatUsd(pipelineUsd, true)} />
          <Stat label="Avg score" value={`${avgScore}/100`} />
        </dl>
      </header>

      {/* QUEUE */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-serif text-2xl tracking-tight">Queue</h2>
          <Link href="/lender/applications" className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
            All applications <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="border-y border-border">
          <div className="grid grid-cols-[48px_1.4fr_120px_120px_140px_auto] items-center gap-4 border-b border-border px-4 py-2 text-[11px] uppercase tracking-wider text-muted-foreground">
            <span>Score</span>
            <span>Farm · product</span>
            <span className="text-right">Ask</span>
            <span className="text-right">PD · LGD</span>
            <span className="text-right">Expected yield</span>
            <span className="text-right">Status</span>
          </div>
          {myApps.map((a) => {
            const farm = farms.find((f) => f.id === a.farmId)!;
            const score = scoreCards.find((s) => s.farmId === a.farmId)!;
            return (
              <Link
                key={a.id}
                href={`/lender/applications#${a.id}`}
                className="grid grid-cols-[48px_1.4fr_120px_120px_140px_auto] items-center gap-4 border-b border-border px-4 py-4 last:border-0 hover:bg-muted/40"
              >
                <ScoreRadial value={a.aiCreditScore} size={40} thickness={4} />
                <div className="min-w-0">
                  <div className="font-serif text-[16px] leading-tight">{farm.name}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {a.product.replace(/-/g, " ")} · trust {score.composite}
                  </div>
                </div>
                <div className="text-right font-mono text-[13px] tabular-nums">{formatUsd(a.amountUsd, true)}</div>
                <div className="text-right font-mono text-[11px] tabular-nums text-muted-foreground">{a.pdPct}% · {a.lgdPct}%</div>
                <div className="text-right">
                  <div className="font-mono text-[13px] tabular-nums">{formatUsd(a.expectedYieldUsd, true)}</div>
                  <div className="text-[10px] text-muted-foreground">@ {a.rateAprPct}% APR</div>
                </div>
                <span className={cn("ml-auto text-[11px] uppercase tracking-wider", statusTone(a.status))}>
                  {a.status.replace(/-/g, " ")}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* MIX + SERVICING */}
      <section className="grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="font-serif text-2xl tracking-tight">Pipeline</h2>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {statusMix.map((s) => (
              <li key={s.key} className="flex items-center justify-between py-3 text-[13px]">
                <span className="inline-flex items-center gap-2 capitalize">
                  {s.key === "approved" || s.key === "funded" ? (
                    <CheckCircle2 size={12} className="text-emerald-600" />
                  ) : s.key === "rejected" ? (
                    <XCircle size={12} className="text-rose-600" />
                  ) : (
                    <span className="size-1.5 rounded-full bg-amber-500" />
                  )}
                  {s.key.replace(/-/g, " ")}
                </span>
                <span className="font-mono tabular-nums text-muted-foreground">{s.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-2xl tracking-tight">Servicing</h2>
            <Link href="/lender/servicing" className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
              All loans <ArrowUpRight size={13} />
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {myServ.slice().sort((a, b) => b.earlyWarningScore - a.earlyWarningScore).map((s) => {
              const farm = farms.find((f) => f.id === s.farmId)!;
              const score = scoreCards.find((sc) => sc.farmId === s.farmId)!;
              const tone = s.earlyWarningScore > 50 ? "rose" : s.earlyWarningScore > 25 ? "amber" : "emerald";
              return (
                <li key={s.id} className="grid grid-cols-[1.4fr_auto_auto] items-center gap-4 py-3">
                  <div>
                    <div className="font-serif text-[15px] leading-tight">{farm.name}</div>
                    <div className="text-[11px] text-muted-foreground">{formatUsd(s.outstandingUsd, true)} · trust {score.composite}</div>
                  </div>
                  <Sparkline data={score.trend} width={80} height={20} className="text-emerald-500" />
                  <span className={cn("font-mono text-[12px] tabular-nums",
                    tone === "emerald" && "text-emerald-700 dark:text-emerald-400",
                    tone === "amber" && "text-amber-700 dark:text-amber-400",
                    tone === "rose" && "text-rose-700 dark:text-rose-400",
                  )}>{s.earlyWarningScore}</span>
                </li>
              );
            })}
          </ul>
        </div>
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
  if (s === "approved" || s === "funded") return "text-emerald-700 dark:text-emerald-400";
  if (s === "rejected") return "text-rose-700 dark:text-rose-400";
  if (s === "ai-underwritten") return "text-sky-700 dark:text-sky-400";
  return "text-amber-700 dark:text-amber-400";
}

function aggregateBy<T>(items: T[], by: (t: T) => string) {
  const map = new Map<string, number>();
  items.forEach((it) => {
    const k = by(it);
    map.set(k, (map.get(k) ?? 0) + 1);
  });
  const total = items.length;
  return [...map.entries()]
    .map(([key, count]) => ({ key, count, share: count / total }))
    .sort((a, b) => b.count - a.count);
}
