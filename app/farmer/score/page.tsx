import { ShieldCheck, Star, TrendingUp } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { ScoreRadial } from "@/components/charts/score-radial";
import { ScoreBar } from "@/components/charts/score-bar";
import { AreaChart } from "@/components/charts/area-chart";
import { StarRating } from "@/components/charts/star-rating";
import { Badge } from "@/components/ui/badge";
import { farms, scoreCards } from "@/lib/data";
import { ANTI_GAMING_RULES, SCORING_WEIGHTS, bandFor } from "@/lib/scoring";
import { formatNumber } from "@/lib/format";

const FARMER_FARM = "farm_aravalli";

export default function FarmerScore() {
  const farm = farms.find((f) => f.id === FARMER_FARM)!;
  const score = scoreCards.find((s) => s.farmId === FARMER_FARM)!;
  const band = bandFor(score.composite);

  const dimensions: Array<{ label: string; value: number; weight: number; key: keyof typeof SCORING_WEIGHTS }> = [
    { label: "Soil health", value: score.soilHealth, weight: SCORING_WEIGHTS.soilHealth, key: "soilHealth" },
    { label: "Water efficiency", value: score.waterEfficiency, weight: SCORING_WEIGHTS.waterEfficiency, key: "waterEfficiency" },
    { label: "Consistency", value: score.consistency, weight: SCORING_WEIGHTS.consistency, key: "consistency" },
    { label: "Crop quality", value: score.cropQuality, weight: SCORING_WEIGHTS.cropQuality, key: "cropQuality" },
    { label: "Fulfillment history", value: score.fulfillment, weight: SCORING_WEIGHTS.fulfillment, key: "fulfillment" },
    { label: "Sustainability practice", value: score.sustainability, weight: SCORING_WEIGHTS.sustainability, key: "sustainability" },
    { label: "Carbon readiness", value: score.carbonReadiness, weight: SCORING_WEIGHTS.carbonReadiness, key: "carbonReadiness" },
    { label: "Compliance quality", value: score.compliance, weight: SCORING_WEIGHTS.compliance, key: "compliance" },
    { label: "Reporting reliability", value: score.reportingReliability, weight: SCORING_WEIGHTS.reportingReliability, key: "reportingReliability" },
  ];

  return (
    <div className="space-y-6">
      <PageIntro>
        Your trust score broken down by 9 dimensions — recomputed every satellite pass, hash-anchored end-to-end.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <Star size={16} className="text-amber-500" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Trust score</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Your global trust grade</h1>
        <p className="text-sm text-muted-foreground">Updated every satellite pass. Each input is hash-anchored so this score is auditable end-to-end.</p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5">
          <ScoreRadial value={score.composite} label="composite" size={180} thickness={14} />
          <div className="mt-3 flex flex-col items-center gap-1">
            <StarRating stars={score.stars} size={18} />
            <Badge variant="outline" className={`mt-1 capitalize ${band.bg}`}>{band.band}</Badge>
            <div className="mt-2 text-sm text-muted-foreground">
              Rank <span className="font-semibold text-foreground">{score.rank}</span> / {formatNumber(score.rankOutOf)} farms · {farm.crops.join(" + ")} cohort
            </div>
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">13-month composite trajectory</h2>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <TrendingUp size={12} /> +{score.trend.at(-1)! - score.trend[0]} pts
            </span>
          </div>
          <AreaChart
            height={200}
            yMin={50}
            yMax={100}
            labels={["May 25", "Jul 25", "Sep 25", "Nov 25", "Jan 26", "Mar 26", "May 26"]}
            series={[{ name: "Composite", data: score.trend, color: "#10b981" }]}
          />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-4 font-semibold">Score dimensions</h2>
          <div className="space-y-3">
            {dimensions.map((d) => (
              <ScoreBar key={d.key} label={d.label} value={d.value} weight={d.weight} />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-500" />
              <h2 className="font-semibold">Anti-gaming guardrails</h2>
            </div>
            <ul className="space-y-3 text-sm">
              {ANTI_GAMING_RULES.map((r) => (
                <li key={r.name}>
                  <div className="font-medium">{r.name}</div>
                  <p className="text-muted-foreground">{r.description}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border bg-gradient-to-br from-emerald-500/10 to-card p-5">
            <h2 className="font-semibold">What lifts your score next</h2>
            <p className="mt-1 text-sm text-muted-foreground">If you accept all open recommendations, the model expects:</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center justify-between"><span>Soil health</span><span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">+3.2</span></li>
              <li className="flex items-center justify-between"><span>Carbon readiness</span><span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">+5.4</span></li>
              <li className="flex items-center justify-between"><span>Reporting reliability</span><span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">+1.8</span></li>
              <li className="flex items-center justify-between border-t pt-2"><span className="font-medium">Composite forecast</span><span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">→ 91</span></li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
