import Link from "next/link";
import { AlertTriangle, ArrowRight, Globe2, Leaf, ShieldCheck, TrendingUp, Truck } from "lucide-react";
import { KpiCard } from "@/components/charts/kpi-card";
import { Sparkline } from "@/components/charts/sparkline";
import { ScoreRadial } from "@/components/charts/score-radial";
import { StarRating } from "@/components/charts/star-rating";
import { SeverityBadge } from "@/components/charts/severity-badge";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageIntro } from "@/components/page-intro";
import { buyers, contracts, farms, recommendations, riskAlerts, scoreCards, targets } from "@/lib/data";
import { formatNumber, formatUsd } from "@/lib/format";

const BUYER_ID = "buy_origo_cpg";

export default function BuyerOverview() {
  const buyer = buyers.find((b) => b.id === BUYER_ID)!;
  const myContracts = contracts.filter((c) => c.buyerId === BUYER_ID);
  const supplyTons = myContracts.reduce((acc, c) => acc + c.volumeTons, 0);
  const supplyValue = myContracts.reduce((acc, c) => acc + c.volumeTons * c.pricePerTonUsd, 0);
  const atRisk = myContracts.filter((c) => c.status === "at-risk");
  const averageConfidence = myContracts.reduce((acc, c) => acc + c.fulfillmentConfidence, 0) / Math.max(1, myContracts.length);

  const portfolioRows = myContracts.map((c) => {
    const farm = farms.find((f) => f.id === c.farmId)!;
    const score = scoreCards.find((s) => s.farmId === c.farmId)!;
    return { contract: c, farm, score };
  });

  const buyerTargets = targets.filter((t) => t.scope.type === "buyer" && t.scope.id === BUYER_ID);
  const incidents = riskAlerts
    .filter((r) => myContracts.some((c) => c.farmId === r.farmId))
    .sort((a, b) => (b.severity === "high" || b.severity === "critical" ? 1 : 0) - (a.severity === "high" || a.severity === "critical" ? 1 : 0))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <PageIntro>
        Your procurement console — supplier portfolio, live supply alerts, sustainability targets, and new farms to source from.
      </PageIntro>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge variant="outline" className="mb-2 gap-1.5"><Globe2 size={12} /> {buyer.regions.join(" · ")}</Badge>
          <h1 className="text-3xl font-semibold tracking-tight">{buyer.name}</h1>
          <p className="text-sm text-muted-foreground">{buyer.category} · committed to {formatNumber(buyer.procurementTons)}t this year across {myContracts.length} farms.</p>
        </div>
        <Link href="/buyer/marketplace" className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">
          Discover farms <ArrowRight size={14} />
        </Link>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Active contracts" value={myContracts.length} hint={`${atRisk.length} at risk`} tone={atRisk.length ? "warn" : "good"} icon={<Truck size={12} />} trend={[2,2,3,3,3,4,4,4,4,4,5,5,5]} />
        <KpiCard label="Committed supply" value={formatNumber(supplyTons)} unit="tons" hint="this season" trend={[420,460,510,580,640,720,780,860,900,940,970,990,1010].map((x) => x * 2)} icon={<Leaf size={12} />} />
        <KpiCard label="Portfolio value" value={formatUsd(supplyValue, true)} hint="locked-in" trend={[2,3,4,4,5,6,7,8,8,8,9,9,10]} icon={<TrendingUp size={12} />} />
        <KpiCard label="Avg. confidence" value={`${Math.round(averageConfidence * 100)}%`} tone={averageConfidence > 0.85 ? "good" : "warn"} hint="MRV-weighted fulfillment" trend={[78,80,82,84,84,86,86,88,88,87,88,89,89]} icon={<ShieldCheck size={12} />} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card lg:col-span-2">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <div>
              <h2 className="font-semibold">Supplier portfolio</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Scores refresh on every satellite pass and sensor sync.</p>
            </div>
            <Link href="/buyer/contracts" className="text-xs text-muted-foreground hover:text-foreground">All contracts →</Link>
          </div>
          <ul className="divide-y">
            {portfolioRows.map(({ contract: c, farm, score }) => (
              <li key={c.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <Link href={`/buyer/farms/${farm.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <ScoreRadial value={score.composite} size={48} thickness={6} />
                  <div className="min-w-0">
                    <div className="truncate font-medium">{farm.name}</div>
                    <div className="text-xs text-muted-foreground">{farm.region}, {farm.country} · {c.crop} · {c.volumeTons}t</div>
                  </div>
                </Link>
                <Sparkline data={score.trend} width={88} height={32} className="text-emerald-500" />
                <div className="text-right text-sm">
                  <div className={`tabular-nums font-semibold ${c.fulfillmentConfidence > 0.85 ? "text-emerald-600 dark:text-emerald-400" : c.fulfillmentConfidence > 0.7 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400"}`}>
                    {Math.round(c.fulfillmentConfidence * 100)}%
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">confidence</div>
                </div>
                <Badge
                  variant="outline"
                  className={
                    c.status === "active"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : c.status === "at-risk"
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "bg-muted text-muted-foreground"
                  }
                >
                  {c.status}
                </Badge>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Supply alerts</h2>
              <Badge variant="outline" className="gap-1.5"><AlertTriangle size={11} /> Live</Badge>
            </div>
            <ul className="space-y-3">
              {incidents.map((i) => {
                const farm = farms.find((f) => f.id === i.farmId);
                return (
                  <li key={i.id} className="rounded-xl border bg-background/60 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize">{i.type.replace(/-/g, " ")}</span>
                      <SeverityBadge severity={i.severity} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{farm?.name} · ETA {i.etaDays}d · {Math.round(i.probability * 100)}% likely</p>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl border bg-gradient-to-br from-sky-500/10 to-card p-5">
            <h2 className="font-semibold">Sustainability targets</h2>
            <p className="mt-1 text-xs text-muted-foreground">Procurement-wide commitments tracked at the supply layer.</p>
            <div className="mt-4 space-y-3">
              {buyerTargets.map((t) => {
                const range = Math.abs(t.goal - t.baseline) || 1;
                const dirUp = t.goal >= t.baseline;
                const completed = Math.max(0, Math.min(1, dirUp ? (t.current - t.baseline) / range : (t.baseline - t.current) / range));
                return (
                  <div key={t.id}>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-medium capitalize">{t.kind.replace(/-/g, " ")}</span>
                      <span className="tabular-nums">{t.current}/{t.goal} {t.unit}</span>
                    </div>
                    <Progress value={completed * 100} className="mt-1 h-1.5" />
                    <div className="mt-1 text-[11px] text-muted-foreground">{Math.round(t.predictedAchievement * 100)}% likely · by {new Date(t.deadline).getFullYear()}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Recommended new suppliers</h2>
            <p className="text-xs text-muted-foreground">Top-scoring farms in your active regions that match your procurement filters.</p>
          </div>
          <Link href="/buyer/marketplace" className="text-xs text-muted-foreground hover:text-foreground">Open marketplace →</Link>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {farms
            .filter((f) => !myContracts.some((c) => c.farmId === f.id))
            .slice(0, 3)
            .map((f) => {
              const score = scoreCards.find((s) => s.farmId === f.id)!;
              return (
                <Link key={f.id} href={`/buyer/farms/${f.id}`} className="rounded-xl border bg-background/60 p-4 transition hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">{f.name}</div>
                    <ScoreRadial value={score.composite} size={44} thickness={5} />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{f.region}, {f.country}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <StarRating stars={score.stars} />
                    <Sparkline data={score.trend} width={70} height={26} className="text-emerald-500" />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1 text-[10px]">
                    {f.certifications.slice(0, 2).map((c) => (
                      <Badge key={c} variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                        {c.replace(/-/g, " ")}
                      </Badge>
                    ))}
                  </div>
                </Link>
              );
            })}
        </div>
      </section>
    </div>
  );
}
