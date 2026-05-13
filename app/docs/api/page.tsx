import Link from "next/link";

const endpoints = [
  {
    method: "GET",
    path: "/api/farms",
    desc: "List + filter farms in the marketplace. Supports crop, region, minScore.",
    sample: `GET /api/farms?crop=coffee&minScore=80
200 OK
{
  "farms": [
    { "id": "farm_andes", "name": "Andes Highland Coffee",
      "score": { "composite": 90, "stars": 5, "rank": 8 }, ... }
  ],
  "count": 1
}`,
  },
  {
    method: "GET",
    path: "/api/farms/{id}",
    desc: "Hydrate a farm with score, sensors, recommendations, risks, contracts.",
    sample: `GET /api/farms/farm_aravalli
200 OK
{
  "farm": { "id": "farm_aravalli", "acreage": 38, ... },
  "score": { "composite": 88, ... },
  "sensors": [...],
  "remoteSensing": [...],
  "recommendations": [...],
  "risks": [...],
  "contracts": [...],
  "verification": [...]
}`,
  },
  {
    method: "GET",
    path: "/api/recommendations?farmId=…",
    desc: "Active recommendations ranked by impact.",
    sample: `GET /api/recommendations?farmId=farm_punjab
200 OK
{ "recommendations": [
  { "title": "Shift irrigation to 5-9am window…",
    "yieldUpliftPct": 9.1,
    "revenueImpactUsd": 3120,
    "modelConfidence": 0.93,
    "severity": "high" }
]}`,
  },
  {
    method: "GET",
    path: "/api/risks?farmId=…",
    desc: "Active risk alerts, each with evidence trail.",
    sample: `GET /api/risks?farmId=farm_sahel
200 OK
{ "risks": [
  { "type": "drought", "severity": "critical",
    "probability": 0.91, "etaDays": 21,
    "suggestedAction": "Activate emergency water harvesting…",
    "evidence": ["CHIRPS anomaly", "SMAP soil moisture", ...] }
]}`,
  },
  {
    method: "GET",
    path: "/api/contracts?buyerId=…",
    desc: "Buyer portfolio: each contract enriched with farm + score + buyer.",
    sample: `GET /api/contracts?buyerId=buy_origo_cpg
200 OK
{ "contracts": [
  { "id": "C-7821", "volumeTons": 1800,
    "fulfillmentConfidence": 0.96,
    "farm": { "id": "farm_iowa", ... },
    "score": { "composite": 93, ... } }
]}`,
  },
  {
    method: "GET",
    path: "/api/targets?scopeType=buyer&scopeId=…",
    desc: "Continuous tracking against a baseline → goal.",
    sample: `GET /api/targets?scopeType=buyer&scopeId=buy_origo_cpg
200 OK
{ "targets": [
  { "kind": "regenerative-threshold",
    "baseline": 18, "current": 41, "goal": 60,
    "predictedAchievement": 0.72 }
]}`,
  },
  {
    method: "GET",
    path: "/api/verification?farmId=…",
    desc: "Hash-anchored MRV trail.",
    sample: `GET /api/verification?farmId=farm_aravalli
200 OK
{ "events": [
  { "type": "satellite-pass",
    "source": "Sentinel-2 L2A · tile T43QFA",
    "hash": "0xa1b2…f3",
    "occurredAt": "2026-05-10T03:24:00Z",
    "summary": "NDVI frame captured, 4% cloud cover…" }
]}`,
  },
];

export default function ApiDoc() {
  return (
    <div className="space-y-10">
      <header>
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">API · Engine logic</span>
        <h1 className="text-3xl font-semibold tracking-tight">REST API & engine internals</h1>
        <p className="text-muted-foreground">A minimal, predictable REST surface for the prototype. In production this is mirrored by a GraphQL gateway and a signed event webhook stream for partners.</p>
      </header>

      <section>
        <h2 className="text-xl font-semibold">Conventions</h2>
        <ul className="list-disc pl-6 text-sm">
          <li>All responses are JSON. Timestamps are ISO-8601 UTC.</li>
          <li>Authentication: Bearer tokens (JWT, 15min) + refresh; per-route scopes.</li>
          <li>Idempotency: client-supplied <code>Idempotency-Key</code> required on every POST.</li>
          <li>Pagination: cursor-based on time-ordered endpoints, <code>?after=…&limit=…</code>.</li>
          <li>Rate limits: 600 req/min default; bursts allowed; per-tenant overrides.</li>
          <li>Webhook signatures: HMAC-SHA256 over body + delivery-id; replay window 5 min.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Endpoints</h2>
        <div className="not-prose space-y-4">
          {endpoints.map((e) => (
            <div key={e.path} className="rounded-2xl border bg-card p-4">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-300">{e.method}</span>
                <code className="text-sm">{e.path}</code>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{e.desc}</p>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-zinc-950 p-3 text-xs text-zinc-100">{e.sample}</pre>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Webhook events</h2>
        <pre className="not-prose overflow-x-auto rounded-2xl border bg-zinc-950 p-4 text-xs text-zinc-100">{`POST https://partner.example.com/futurefarms-webhook
X-FutureFarms-Signature: t=1715520000,v1=…
Content-Type: application/json
{
  "id": "evt_01HXYZ…",
  "type": "score.recomputed",
  "created": "2026-05-12T03:24:11Z",
  "data": {
    "farm_id": "farm_aravalli",
    "composite": 88,
    "delta": +1,
    "provenance_hash": "0xa1b2…f3"
  }
}`}</pre>
        <p className="text-sm text-muted-foreground">Event types: <code>score.recomputed</code>, <code>risk.detected</code>, <code>recommendation.created</code>, <code>contract.confidence_changed</code>, <code>verification.signed</code>, <code>target.achieved</code>.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Engine pseudo-code</h2>

        <h3 className="font-medium">Score recomputation</h3>
        <pre className="not-prose overflow-x-auto rounded-2xl border bg-zinc-950 p-4 text-xs text-zinc-100">{`def recompute_score(farm_id, trigger):
    inputs = collect_inputs(farm_id, window="90d")
    if not corroborated(inputs):
        return None  # wait for 2nd source

    sub = {
      "soil_health":   soil_score(inputs),
      "water_eff":     water_score(inputs),
      "consistency":   consistency_score(inputs),
      "crop_quality":  crop_quality_score(inputs),
      "fulfillment":   fulfillment_score(inputs),
      "sustainability": sustainability_score(inputs),
      "carbon_ready":  carbon_score(inputs),
      "compliance":    compliance_score(inputs),
      "reporting":     reporting_score(inputs),
    }
    composite = bayesian_weighted(sub, WEIGHTS, cohort_prior(farm_id))

    if anti_gaming_violation(farm_id, composite):
        composite = capped(composite, last_score(farm_id))

    hash = sign(payload=dict(farm_id=farm_id, sub=sub, composite=composite,
                             inputs=hashes_of(inputs), trigger=trigger))
    write_score(farm_id, composite, sub, hash)
    emit("score.recomputed", farm_id, composite, hash)
`}</pre>

        <h3 className="font-medium">Marketplace ranking</h3>
        <pre className="not-prose overflow-x-auto rounded-2xl border bg-zinc-950 p-4 text-xs text-zinc-100">{`def rank_farms(buyer, filters):
    candidates = farms.filter(crop=filters.crop, region=filters.region,
                              min_score=filters.min_score,
                              certifications=filters.certifications)
    for f in candidates:
        f.match_score = (
            0.45 * f.composite +
            0.15 * f.sustainability +
            0.15 * f.fulfillment +
            0.10 * f.carbon_ready +
            0.10 * region_proximity(buyer, f) +
            0.05 * volume_fit(buyer, f)
        )
        f.match_score *= reliability_priors(f)
    return sorted(candidates, key=lambda f: -f.match_score)`}</pre>
      </section>

      <nav className="not-prose flex justify-between border-t pt-4 text-sm">
        <Link href="/docs/database" className="text-muted-foreground hover:text-foreground">← Database</Link>
        <Link href="/docs/strategy" className="font-medium text-emerald-600 dark:text-emerald-400">Next · Moat & roadmap →</Link>
      </nav>
    </div>
  );
}
