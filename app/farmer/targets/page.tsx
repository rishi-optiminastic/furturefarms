import { CheckCircle, Flag, Sparkles, Target as TargetIcon, TrendingUp } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { targets, contracts, buyers } from "@/lib/data";
import { titleCase } from "@/lib/format";

const FARMER_FARM = "farm_aravalli";

export default function FarmerTargets() {
  const farmTargets = targets.filter(
    (t) =>
      (t.scope.type === "farm" && t.scope.id === FARMER_FARM) ||
      (t.scope.type === "contract" && contracts.find((c) => c.id === t.scope.id)?.farmId === FARMER_FARM),
  );

  return (
    <div className="space-y-6">
      <PageIntro>
        Goals and contract commitments. FutureFarms predicts whether you&apos;ll hit each one based on live sensor and satellite data.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <TargetIcon size={16} className="text-emerald-500" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Targets & baselines</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Goals you're tracking against</h1>
        <p className="text-sm text-muted-foreground">Each target is a contract or self-defined commitment. FutureFarms continuously predicts whether you'll hit it.</p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {farmTargets.map((t) => {
          const directionUp = t.goal >= t.baseline;
          const range = Math.abs(t.goal - t.baseline) || 1;
          const completed = directionUp ? Math.max(0, Math.min(1, (t.current - t.baseline) / range)) : Math.max(0, Math.min(1, (t.baseline - t.current) / range));
          const linkedContract = t.scope.type === "contract" ? contracts.find((c) => c.id === t.scope.id) : undefined;
          const linkedBuyer = linkedContract ? buyers.find((b) => b.id === linkedContract.buyerId) : undefined;
          const predictTone = t.predictedAchievement >= 0.7 ? "emerald" : t.predictedAchievement >= 0.45 ? "amber" : "red";
          return (
            <article key={t.id} className="rounded-2xl border bg-card p-5">
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <Badge variant="outline" className="mb-2 capitalize">
                    {t.scope.type === "contract" ? `Contract ${t.scope.id}` : "Personal goal"}
                  </Badge>
                  <h3 className="font-semibold capitalize">{titleCase(t.kind)}</h3>
                  {linkedBuyer && <p className="text-xs text-muted-foreground">For {linkedBuyer.name}</p>}
                </div>
                <Badge
                  variant="outline"
                  className={
                    predictTone === "emerald"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : predictTone === "amber"
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "bg-red-500/10 text-red-700 dark:text-red-300"
                  }
                >
                  <Sparkles size={11} /> {Math.round(t.predictedAchievement * 100)}% likely
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-muted-foreground">Baseline {t.baseline} {t.unit}</span>
                  <span className="font-semibold">Now {t.current} {t.unit}</span>
                  <span className="text-muted-foreground">Goal {t.goal} {t.unit}</span>
                </div>
                <Progress value={completed * 100} className="h-2" />
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-muted-foreground">
                  <span>{Math.round(completed * 100)}% complete</span>
                  <span>Deadline {new Date(t.deadline).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs">
                <CheckCircle size={14} className="text-emerald-500" />
                <span>Tracked via {linkedContract ? "buyer contract MRV" : "self-reported + satellite verification"}</span>
              </div>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border bg-gradient-to-br from-emerald-500/10 to-card p-5">
        <div className="flex items-center gap-2">
          <Flag size={16} className="text-emerald-500" />
          <h2 className="font-semibold">Create a new commitment</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Pre-commit to a measurable improvement and unlock premium contract eligibility automatically when you hit it.</p>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
          {["Reach 92 soil health by Dec", "Cut N runoff by 25%", "Sequester +1.5 tCO₂e/ha"].map((t) => (
            <button key={t} className="rounded-xl border bg-background/60 p-3 text-left text-sm hover:bg-background">
              <div className="flex items-center justify-between">
                <span>{t}</span>
                <TrendingUp size={14} className="text-emerald-500" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
