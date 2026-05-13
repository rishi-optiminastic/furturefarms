import Link from "next/link";
import { AlertTriangle, Banknote, CheckCircle2, Cpu, ShieldCheck, TrendingUp } from "lucide-react";
import { Sparkline } from "@/components/charts/sparkline";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/page-intro";
import { farms, lenders, loanApplications, loanServicing, riskAlerts, scoreCards } from "@/lib/data";
import { formatNumber, formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function LenderServicing() {
  const total = loanServicing.reduce((s, l) => s + l.outstandingUsd, 0);
  const flagged = loanServicing.filter((s) => s.earlyWarningScore > 25).length;
  const onTime = loanServicing.filter((s) => s.daysPastDue === 0).length;

  return (
    <div className="space-y-6">
      <PageIntro>
        Active loans, each bound to its borrower&apos;s digital twin. The early-warning score is driven by live farm-state — default risk surfaces weeks before a missed payment.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <Banknote size={16} className="text-amber-500" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Servicing portfolio</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Loans, mirrored to the field.</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Every active loan is bound to its borrower&apos;s digital twin. Field state, risk alerts, and
          procurement events stream into the early-warning model so default risk is detected weeks before
          a missed payment.
        </p>
      </header>

      <section className="grid gap-3 md:grid-cols-4">
        <Hero label="Outstanding" value={formatUsd(total, true)} sub={`${loanServicing.length} active loans`} tone="amber" trend={[60,68,72,80,84,90,96,102,108,116,120,124,128]} />
        <Hero label="On-time" value={`${onTime}/${loanServicing.length}`} sub="No DPD across portfolio" tone="emerald" trend={[3,3,3,4,4,4,4,4,4,4,4,4,4]} />
        <Hero label="Early-warning flags" value={String(flagged)} sub="Twin-driven · auto-watched" tone="violet" trend={[1,1,2,2,2,2,2,2,2,2,2,2,2]} />
        <Hero label="Avg ticket" value={formatUsd(Math.round(total / loanServicing.length), true)} sub="Across products" tone="sky" trend={[40,44,48,54,60,68,72,76,82,88,92,96,100]} />
      </section>

      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="grid grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto] items-center gap-3 border-b px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground">
          <div>Borrower</div>
          <div>Outstanding</div>
          <div>Next payment</div>
          <div>Trust score</div>
          <div>Early warning</div>
          <div></div>
        </div>
        {loanServicing.map((s) => {
          const farm = farms.find((f) => f.id === s.farmId)!;
          const score = scoreCards.find((sc) => sc.farmId === s.farmId)!;
          const lender = lenders.find((l) => l.id === s.lenderId)!;
          const app = loanApplications.find((a) => a.id === s.applicationId)!;
          const farmRisks = riskAlerts.filter((r) => r.farmId === s.farmId);
          const tone = s.earlyWarningScore > 50 ? "rose" : s.earlyWarningScore > 25 ? "amber" : "emerald";
          return (
            <div key={s.id} className="grid grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto] items-center gap-3 border-b px-5 py-4 text-sm last:border-0">
              <div className="min-w-0">
                <div className="font-medium">{farm.name}</div>
                <div className="text-[11px] text-muted-foreground">
                  {lender.name} · {app.product.replace(/-/g, " ")} · {app.tenorMonths}mo @ {app.rateAprPct}% APR
                </div>
              </div>
              <div className="font-mono tabular-nums">{formatUsd(s.outstandingUsd, true)}</div>
              <div className="text-xs">
                <div className="font-mono tabular-nums">{formatUsd(s.nextPaymentUsd, true)}</div>
                <div className="text-[11px] text-muted-foreground">{new Date(s.nextPaymentAt).toLocaleDateString()}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono tabular-nums">{score.composite}</span>
                <Sparkline data={score.trend} width={56} height={22} className="text-emerald-500" />
              </div>
              <div className="space-y-1">
                <Badge variant="outline" className={cn(
                  "text-[10px]",
                  tone === "emerald" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                  tone === "amber" && "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                  tone === "rose" && "bg-rose-500/15 text-rose-700 dark:text-rose-300",
                )}>
                  {s.earlyWarningScore}/100
                </Badge>
                {s.warnings.length > 0 ? (
                  <div className="flex items-start gap-1 text-[11px] text-amber-700 dark:text-amber-300">
                    <AlertTriangle size={11} className="mt-0.5 shrink-0" />
                    <span>{s.warnings[0]}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={11} /> No active warnings
                  </div>
                )}
                {farmRisks.slice(0, 1).map((r) => (
                  <div key={r.id} className="text-[10px] text-muted-foreground">
                    Twin: {r.type.replace(/-/g, " ")} · {Math.round(r.probability * 100)}%
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-end gap-2">
                <Link href={`/twin/${farm.id}`} className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] hover:bg-muted">
                  <Cpu size={11} /> Twin
                </Link>
              </div>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl border bg-card p-5">
        <div className="mb-3 flex items-center gap-2 font-semibold">
          <ShieldCheck size={14} className="text-emerald-500" />
          Risk de-escalation playbook
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <Play
            tone="emerald"
            title="Auto-restructure"
            body="When EW > 30 and twin risk score > 55, propose tenor extension + interest holiday backed by parametric trigger."
          />
          <Play
            tone="amber"
            title="Procurement lock"
            body="Buyer escrow takes over the next milestone payment as collateral when fulfillment confidence drops below 70%."
          />
          <Play
            tone="violet"
            title="Insurance co-trigger"
            body="If a parametric peril fires for a borrower, payout routes 60% to lender principal, 40% to farmer working capital."
          />
        </div>
      </section>
    </div>
  );
}

function Hero({ label, value, sub, tone, trend }: { label: string; value: string; sub: string; tone: "amber" | "emerald" | "sky" | "violet"; trend: number[] }) {
  const tones = {
    amber: "text-amber-600 dark:text-amber-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
    sky: "text-sky-600 dark:text-sky-400",
    violet: "text-violet-600 dark:text-violet-400",
  };
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className={cn("inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider", tones[tone])}>
          <TrendingUp size={11} /> {label}
        </div>
        <Sparkline data={trend} className={tones[tone]} width={64} height={24} />
      </div>
      <div className="mt-2 text-2xl font-semibold tabular-nums">{value}</div>
      <div className="text-[11px] text-muted-foreground">{sub}</div>
    </div>
  );
}

function Play({ title, body, tone }: { title: string; body: string; tone: "emerald" | "amber" | "violet" }) {
  const tones = {
    emerald: "border-emerald-500/40 bg-emerald-500/5",
    amber: "border-amber-500/40 bg-amber-500/5",
    violet: "border-violet-500/40 bg-violet-500/5",
  };
  return (
    <div className={cn("rounded-xl border p-4", tones[tone])}>
      <div className="text-sm font-semibold">{title}</div>
      <p className="mt-1 text-xs text-muted-foreground">{body}</p>
    </div>
  );
}
