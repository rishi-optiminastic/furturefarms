import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";
import { ScoreRadial } from "@/components/charts/score-radial";
import { Sparkline } from "@/components/charts/sparkline";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageIntro } from "@/components/page-intro";
import { buyers, contracts, farms, scoreCards } from "@/lib/data";
import { formatNumber, formatUsd } from "@/lib/format";

const BUYER_ID = "buy_origo_cpg";

export default function BuyerContracts() {
  const my = contracts.filter((c) => c.buyerId === BUYER_ID).map((c) => ({
    contract: c,
    farm: farms.find((f) => f.id === c.farmId)!,
    score: scoreCards.find((s) => s.farmId === c.farmId)!,
    buyer: buyers.find((b) => b.id === c.buyerId)!,
  }));

  const totalTons = my.reduce((acc, m) => acc + m.contract.volumeTons, 0);
  const totalValue = my.reduce((acc, m) => acc + m.contract.volumeTons * m.contract.pricePerTonUsd, 0);

  return (
    <div className="space-y-6">
      <PageIntro>
        Every active procurement contract with delivery milestones, fulfillment confidence, and portfolio-wide stress-test scenarios.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-sky-500" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Contracts</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Live procurement portfolio</h1>
        <p className="text-sm text-muted-foreground">{my.length} contracts · {formatNumber(totalTons)} tons committed · {formatUsd(totalValue, true)} value</p>
      </header>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Contract</th>
              <th className="px-4 py-3">Farm</th>
              <th className="px-4 py-3">Crop</th>
              <th className="px-4 py-3 text-right">Volume</th>
              <th className="px-4 py-3 text-right">Value</th>
              <th className="px-4 py-3 text-right">Score</th>
              <th className="px-4 py-3 text-right">Confidence</th>
              <th className="px-4 py-3">Progress</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {my.map((m) => {
              const done = m.contract.milestones.filter((x) => x.done).length;
              const total = m.contract.milestones.length;
              const pct = total ? (done / total) * 100 : 0;
              return (
                <tr key={m.contract.id} className="text-sm hover:bg-muted/40">
                  <td className="px-4 py-3 font-mono text-xs">{m.contract.id}</td>
                  <td className="px-4 py-3">
                    <Link href={`/buyer/farms/${m.farm.id}`} className="hover:underline">
                      <div className="font-medium">{m.farm.name}</div>
                      <div className="text-[11px] text-muted-foreground">{m.farm.region}, {m.farm.country}</div>
                    </Link>
                  </td>
                  <td className="px-4 py-3 capitalize">{m.contract.crop}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatNumber(m.contract.volumeTons)} t</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatUsd(m.contract.volumeTons * m.contract.pricePerTonUsd, true)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2 justify-end">
                      <Sparkline data={m.score.trend} width={48} height={20} className="text-emerald-500" />
                      <ScoreRadial value={m.score.composite} size={36} thickness={4} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <span className={
                      m.contract.fulfillmentConfidence > 0.85 ? "text-emerald-600 dark:text-emerald-400" :
                      m.contract.fulfillmentConfidence > 0.7 ? "text-amber-600 dark:text-amber-400" :
                      "text-red-600 dark:text-red-400"
                    }>
                      {Math.round(m.contract.fulfillmentConfidence * 100)}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Progress value={pct} className="h-1.5 w-28" />
                    <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">{done}/{total} milestones</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={
                      m.contract.status === "active" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" :
                      m.contract.status === "at-risk" ? "bg-amber-500/10 text-amber-700 dark:text-amber-300" :
                      m.contract.status === "defaulted" ? "bg-red-500/10 text-red-700 dark:text-red-300" :
                      "bg-muted text-muted-foreground"
                    }>
                      {m.contract.status}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="rounded-2xl border bg-gradient-to-br from-sky-500/10 to-card p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-sky-500" />
          <h2 className="font-semibold">Procurement risk simulation</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Aggregate confidence across portfolio. Each contract weighted by tonnage.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border bg-background/60 p-4">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Base case</div>
            <div className="mt-1 text-3xl font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">94.8%</div>
            <div className="text-[11px] text-muted-foreground">Volume delivered on plan</div>
          </div>
          <div className="rounded-xl border bg-background/60 p-4">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Stress (drought)</div>
            <div className="mt-1 text-3xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums">87.1%</div>
            <div className="text-[11px] text-muted-foreground">If 25% rainfall shortfall holds</div>
          </div>
          <div className="rounded-xl border bg-background/60 p-4">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Stress (disease outbreak)</div>
            <div className="mt-1 text-3xl font-semibold text-amber-600 dark:text-amber-400 tabular-nums">81.4%</div>
            <div className="text-[11px] text-muted-foreground">If Cerrado rust spreads</div>
          </div>
        </div>
      </section>
    </div>
  );
}
