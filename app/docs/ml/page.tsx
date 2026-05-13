import Link from "next/link";

const models = [
  {
    name: "Soil nutrient model",
    task: "Predict N / P / K / pH / OM from sensor + satellite spectral + lab assay history.",
    arch: "Gradient-boosted trees (XGBoost) + temporal joins; weekly retraining per crop × region cohort.",
    inputs: ["Sentinel-2 NDVI / NDMI / SAVI", "Hourly soil sensor rollups", "Lab assays (CSV → S3)", "Weather lags (–7d, –30d)"],
    output: "Per-block nutrient vector + 95% CI",
    metric: "F1 0.84 · MAE 4.2 ppm",
    deploy: "Triton CPU pool · batched at 1-min cadence",
  },
  {
    name: "Crop stress segmentation",
    task: "Detect stressed pixels on the field (heat, disease, nutrient).",
    arch: "U-Net (EfficientNet-B3 encoder) trained on stratified field-visit photos + Sentinel patches.",
    inputs: ["10m RGB+NIR patches", "Drone RGB tiles", "Field-visit ground-truth"],
    output: "Per-pixel stress mask + class probabilities",
    metric: "IoU 0.78 · 14ms / patch on T4",
    deploy: "Triton GPU pool",
  },
  {
    name: "Yield forecaster",
    task: "Forecast per-field yield 3–6 months ahead.",
    arch: "Temporal Fusion Transformer over multi-modal sequence (NDVI tile, soil, weather, ops).",
    inputs: ["Historical yields", "Phenology stages", "Soil + NDVI temporal series", "Weather forecast ensemble"],
    output: "Yield distribution (mean, σ, P10, P90)",
    metric: "MAPE 7.4% · CRPS 0.31",
    deploy: "Batch nightly + on-demand per buyer query",
  },
  {
    name: "Disease & pest risk",
    task: "Probability of outbreak in next 7–14 days.",
    arch: "Gradient-boosted classifier with engineered features: humidity-temp signatures, regional outbreak feed.",
    inputs: ["Weather", "Spore monitoring", "Adjacent-farm reports", "Variety susceptibility"],
    output: "Risk probability + recommended intervention",
    metric: "AUC 0.92 · brier 0.07",
    deploy: "Daily batch; intra-day if rules trigger",
  },
  {
    name: "Drought & water-stress ensemble",
    task: "Predict moisture deficit risk + irrigation timing.",
    arch: "Ensemble of CHIRPS anomaly, SMAP soil moisture, FAO ET₀, plus on-farm sensor regression.",
    inputs: ["CHIRPS rainfall anomaly", "SMAP L3 SM", "ECMWF ensemble", "Soil moisture sensors"],
    output: "Days-to-stress + recommended irrigation window",
    metric: "MAE 1.8 days",
    deploy: "Hourly during dry season",
  },
  {
    name: "Score composer",
    task: "Combine sub-scores into a transparent composite.",
    arch: "Bayesian linear weighting with cohort priors + 5-layer anti-gaming filters.",
    inputs: ["Sub-scores", "Cohort distributions", "Verification weights", "Auditor overrides"],
    output: "0–100 composite + 1–5 stars + rank",
    metric: "Calibrated to buyer fulfillment outcomes (Brier 0.06)",
    deploy: "Recompute on any input change with debounce",
  },
];

export default function MlDoc() {
  return (
    <div className="space-y-10">
      <header>
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">AI / ML</span>
        <h1 className="text-3xl font-semibold tracking-tight">Model layer & data flywheel</h1>
        <p className="text-muted-foreground">Nine specialized models per farm. Each one is auditable, version-pinned, and re-evaluated against fresh ground-truth weekly.</p>
      </header>

      <section>
        <h2 className="text-xl font-semibold">Model fleet</h2>
        <div className="not-prose grid gap-4 lg:grid-cols-2">
          {models.map((m) => (
            <div key={m.name} className="rounded-2xl border bg-card p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{m.name}</h3>
                <span className="rounded-full border bg-muted px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">{m.metric}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{m.task}</p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="grid grid-cols-[110px_1fr] gap-3"><dt className="uppercase tracking-wider text-muted-foreground">Architecture</dt><dd>{m.arch}</dd></div>
                <div className="grid grid-cols-[110px_1fr] gap-3"><dt className="uppercase tracking-wider text-muted-foreground">Inputs</dt><dd>{m.inputs.join(" · ")}</dd></div>
                <div className="grid grid-cols-[110px_1fr] gap-3"><dt className="uppercase tracking-wider text-muted-foreground">Output</dt><dd>{m.output}</dd></div>
                <div className="grid grid-cols-[110px_1fr] gap-3"><dt className="uppercase tracking-wider text-muted-foreground">Deploy</dt><dd>{m.deploy}</dd></div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Recommendation engine logic</h2>
        <p>Recommendations are produced by a constrained optimization that finds the action with the highest expected value subject to cost, sustainability, and contract constraints.</p>
        <pre className="not-prose overflow-x-auto rounded-2xl border bg-zinc-950 p-4 text-xs text-zinc-100">{`def recommend(farm, horizon_days=30):
    state    = featurize(farm, horizon_days)
    actions  = action_catalog.applicable(state)
    yield_uplift = yield_model.delta(state, actions)
    revenue      = price_curve(farm.crops) @ yield_uplift
    cost         = cost_model.estimate(actions)
    carbon       = carbon_model.delta(state, actions)
    sustainability = sustainability_score.delta(state, actions)

    scored = []
    for a, y, r, c, k, s in zip(actions, yield_uplift, revenue, cost, carbon, sustainability):
        if violates_constraints(state, a):
            continue
        ev = (r - c) + 0.15 * k.usd_equivalent + 0.10 * s
        confidence = ensemble_confidence(yield_model, a, state)
        scored.append(Recommendation(a, ev=ev, conf=confidence, ...))

    return rank_top_k(scored, k=5, diversify_by="category")`}</pre>
        <ul className="mt-3 list-disc pl-6 text-sm">
          <li>EV combines revenue impact + carbon-equivalent uplift + sustainability score delta.</li>
          <li>Diversification ensures we never overload the farmer with five fertilizer recs in a row.</li>
          <li>Each rec carries a calibrated confidence — farmers can sort by impact, by confidence, or by &quot;easy wins&quot;.</li>
          <li>Acceptance feedback is the gold standard label for future ranking — closing the loop on the flywheel.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Risk prediction logic</h2>
        <p>Each risk type has a dedicated probability head. They feed a portfolio-level &quot;contract failure&quot; model that fuses them with operational signals.</p>
        <div className="not-prose grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border bg-card p-4">
            <h3 className="font-semibold">Per-risk heads</h3>
            <ul className="mt-2 space-y-1 text-sm">
              <li>· <strong>Nutrient depletion</strong> — Bayesian decay over current soil + crop uptake model</li>
              <li>· <strong>Drought</strong> — CHIRPS anomaly + SMAP trajectory + sensor join</li>
              <li>· <strong>Disease</strong> — humidity-temp + regional outbreak + variety susceptibility</li>
              <li>· <strong>Heat stress</strong> — forecast ensemble vs. crop-stage GDD thresholds</li>
              <li>· <strong>Flood</strong> — gauge + saturation index + storm tracker</li>
              <li>· <strong>Yield shortfall</strong> — TFT P10 below contract floor</li>
            </ul>
          </div>
          <div className="rounded-2xl border bg-card p-4">
            <h3 className="font-semibold">Contract failure composer</h3>
            <p className="text-sm">Each open contract receives a fulfillment confidence:</p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs text-zinc-100">{`P(fulfill) = (1 - P_drought) * (1 - P_disease)
           * (1 - P_heat) * (1 - P_flood)
           * yield_P10_meets_volume
           * historical_reliability`}</pre>
            <p className="mt-2 text-xs text-muted-foreground">Surfaced in the buyer dashboard. Drops below 0.85 trigger automatic supply-replacement suggestions.</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Explainability</h2>
        <p>Every score and recommendation surfaces the top contributing features (SHAP for tabular models, attention rollouts for the TFT, occlusion maps for vision models). Buyers can request a signed explainability report for any contract decision they take.</p>
      </section>

      <nav className="not-prose flex justify-between border-t pt-4 text-sm">
        <Link href="/docs/architecture" className="text-muted-foreground hover:text-foreground">← Architecture</Link>
        <Link href="/docs/database" className="font-medium text-emerald-600 dark:text-emerald-400">Next · Database schema →</Link>
      </nav>
    </div>
  );
}
