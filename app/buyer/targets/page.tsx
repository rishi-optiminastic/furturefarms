import { Flag, Sparkles, Target as TargetIcon } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { contracts, farms, targets } from "@/lib/data";
import { titleCase } from "@/lib/format";

const BUYER_ID = "buy_origo_cpg";

export default function BuyerTargetsPage() {
  const buyerScopedTargets = targets.filter((t) => {
    if (t.scope.type === "buyer") return t.scope.id === BUYER_ID;
    if (t.scope.type === "contract") {
      const c = contracts.find((c) => c.id === t.scope.id);
      return c?.buyerId === BUYER_ID;
    }
    return false;
  });

  return (
    <div className="space-y-6">
      <PageIntro>
        Your sustainability commitments across the supplier network — continuously tracked against satellite and sensor ground-truth.
      </PageIntro>
      <header>
        <div className="flex items-center gap-2">
          <TargetIcon size={16} className="text-sky-500" />
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Targets & baselines</span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">Procurement commitments</h1>
        <p className="text-sm text-muted-foreground">Shared sustainability objectives across your supplier network — continuously tracked against satellite + sensor ground-truth.</p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {buyerScopedTargets.map((t) => {
          const range = Math.abs(t.goal - t.baseline) || 1;
          const dirUp = t.goal >= t.baseline;
          const completed = Math.max(0, Math.min(1, dirUp ? (t.current - t.baseline) / range : (t.baseline - t.current) / range));
          const linkedContract = t.scope.type === "contract" ? contracts.find((c) => c.id === t.scope.id) : undefined;
          const linkedFarm = linkedContract ? farms.find((f) => f.id === linkedContract.farmId) : undefined;
          const tone = t.predictedAchievement >= 0.7 ? "emerald" : t.predictedAchievement >= 0.45 ? "amber" : "red";
          return (
            <article key={t.id} className="rounded-2xl border bg-card p-5">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <Badge variant="outline" className="mb-1.5 capitalize">{t.scope.type}</Badge>
                  <h3 className="font-semibold">{titleCase(t.kind)}</h3>
                  {linkedFarm && <p className="text-xs text-muted-foreground">{linkedFarm.name} · {linkedContract?.id}</p>}
                </div>
                <Badge
                  variant="outline"
                  className={
                    tone === "emerald"
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : tone === "amber"
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "bg-red-500/10 text-red-700 dark:text-red-300"
                  }
                >
                  <Sparkles size={11} /> {Math.round(t.predictedAchievement * 100)}% likely
                </Badge>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-muted-foreground">Baseline {t.baseline}{t.unit ? ` ${t.unit}` : ""}</span>
                  <span className="font-semibold">Now {t.current}{t.unit ? ` ${t.unit}` : ""}</span>
                  <span className="text-muted-foreground">Goal {t.goal}{t.unit ? ` ${t.unit}` : ""}</span>
                </div>
                <Progress value={completed * 100} className="h-2" />
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-muted-foreground">
                  <span>{Math.round(completed * 100)}% complete</span>
                  <span>by {new Date(t.deadline).toLocaleDateString()}</span>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border bg-gradient-to-br from-emerald-500/10 to-card p-5">
        <div className="flex items-center gap-2">
          <Flag size={16} className="text-emerald-500" />
          <h2 className="font-semibold">Auto-suggested commitments</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">FutureFarms recommends commitments your portfolio could realistically hit and that would unlock premium pricing or carbon credit eligibility.</p>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
          {[
            { t: "Scope-3 emissions –30% by 2028", reason: "Top 12% supplier base already on regen track" },
            { t: "70% supply from MRV-verified farms", reason: "Currently 41%, projected 58% by Q4" },
            { t: "Zero deforestation guarantee", reason: "All farms boundary-mapped, 100% baseline locked" },
          ].map((s) => (
            <button key={s.t} className="rounded-xl border bg-background/60 p-3 text-left text-sm hover:bg-background">
              <div className="font-medium">{s.t}</div>
              <div className="mt-1 text-xs text-muted-foreground">{s.reason}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
