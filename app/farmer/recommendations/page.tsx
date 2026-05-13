import { Check, Lightbulb, ShieldCheck, Sparkles, X } from "lucide-react";
import { SeverityBadge } from "@/components/charts/severity-badge";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/page-intro";
import { recommendations } from "@/lib/data";
import { formatRelative, formatUsd } from "@/lib/format";

const FARMER_FARM = "farm_aravalli";

export default function FarmerRecommendations() {
  const all = recommendations.filter((r) => r.farmId === FARMER_FARM);
  const groups: { label: string; items: typeof all }[] = [
    { label: "Apply this week", items: all.filter((r) => r.windowDays <= 14 && r.status === "new") },
    { label: "Plan ahead", items: all.filter((r) => r.windowDays > 14 && r.status === "new") },
    { label: "Already acted on", items: all.filter((r) => r.status !== "new") },
  ];

  const totalUplift = all.filter((r) => r.status === "new").reduce((acc, r) => acc + r.yieldUpliftPct, 0);
  const totalRevenue = all.filter((r) => r.status === "new").reduce((acc, r) => acc + r.revenueImpactUsd, 0);
  const totalCarbon = all.filter((r) => r.status === "new").reduce((acc, r) => acc + r.carbonDeltaTco2e, 0);

  return (
    <div className="space-y-6">
      <PageIntro>
        AI-ranked advice for this farm. Each card shows the predicted yield, revenue, sustainability, and carbon impact. Accept, ask why, or dismiss.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <Lightbulb size={16} className="text-amber-500" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Recommendations</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Earnings sitting on the table</h1>
        <p className="text-sm text-muted-foreground">Each recommendation is generated from your latest sensor data, satellite pass, and forecast — ranked by impact and confidence.</p>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <SummaryTile label="Yield upside" value={`+${totalUplift.toFixed(1)}%`} hint="if all applied" tone="emerald" />
        <SummaryTile label="Revenue upside" value={formatUsd(totalRevenue, true)} hint="next harvest" tone="amber" />
        <SummaryTile label="Carbon co-benefit" value={`+${totalCarbon.toFixed(1)} tCO₂e`} hint="annualized" tone="sky" />
      </section>

      <section className="space-y-6">
        {groups.map((g) => (
          <div key={g.label}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">{g.label}</h2>
            <div className="space-y-3">
              {g.items.length === 0 && <p className="text-sm text-muted-foreground">Nothing here yet.</p>}
              {g.items.map((r) => (
                <article key={r.id} className="overflow-hidden rounded-2xl border bg-card">
                  <div className="flex flex-wrap items-start gap-3 border-b bg-muted/30 px-5 py-3">
                    <SeverityBadge severity={r.severity} />
                    <Badge variant="outline" className="capitalize">{r.category.replace(/-/g, " ")}</Badge>
                    <Badge variant="outline" className="gap-1.5"><ShieldCheck size={11} /> Confidence {Math.round(r.modelConfidence * 100)}%</Badge>
                    <span className="ml-auto text-[11px] uppercase tracking-wider text-muted-foreground">{formatRelative(r.generatedAt)} · window {r.windowDays}d</span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold">{r.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{r.rationale}</p>

                    <div className="mt-4 grid gap-3 sm:grid-cols-4">
                      <Stat label="Yield Δ" value={`${r.yieldUpliftPct >= 0 ? "+" : ""}${r.yieldUpliftPct.toFixed(1)}%`} tone={r.yieldUpliftPct >= 0 ? "good" : "bad"} />
                      <Stat label="Revenue Δ" value={formatUsd(r.revenueImpactUsd, true)} tone={r.revenueImpactUsd >= 0 ? "good" : "bad"} />
                      <Stat label="Sustainability Δ" value={`${r.sustainabilityDelta >= 0 ? "+" : ""}${r.sustainabilityDelta.toFixed(1)}`} tone={r.sustainabilityDelta >= 0 ? "good" : "bad"} />
                      <Stat label="Carbon Δ" value={`${r.carbonDeltaTco2e >= 0 ? "+" : ""}${r.carbonDeltaTco2e.toFixed(1)} t`} tone={r.carbonDeltaTco2e >= 0 ? "good" : "bad"} />
                    </div>

                    {r.status === "new" && (
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700">
                          <Check size={14} /> Accept plan
                        </button>
                        <button className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm hover:bg-muted">
                          <Sparkles size={14} /> Ask why
                        </button>
                        <button className="inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm text-muted-foreground hover:bg-muted">
                          <X size={14} /> Dismiss
                        </button>
                      </div>
                    )}
                    {r.status === "accepted" && <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Accepted — tracking</Badge>}
                    {r.status === "applied" && <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">Applied · verified by sensor</Badge>}
                    {r.status === "dismissed" && <Badge variant="outline" className="bg-muted text-muted-foreground">Dismissed</Badge>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function SummaryTile({ label, value, hint, tone }: { label: string; value: string; hint: string; tone: "emerald" | "amber" | "sky" }) {
  const toneClass =
    tone === "emerald"
      ? "from-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : tone === "amber"
        ? "from-amber-500/15 text-amber-700 dark:text-amber-300"
        : "from-sky-500/15 text-sky-700 dark:text-sky-300";
  return (
    <div className={`rounded-2xl border bg-gradient-to-br ${toneClass} to-card p-4`}>
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-3xl font-semibold tabular-nums">{value}</div>
      <div className="text-[11px] text-muted-foreground">{hint}</div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: "good" | "bad" }) {
  return (
    <div className="rounded-lg border bg-background/60 p-3">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`text-base font-semibold tabular-nums ${tone === "good" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>{value}</div>
    </div>
  );
}
