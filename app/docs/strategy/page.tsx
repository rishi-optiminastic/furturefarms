import Link from "next/link";

function toneText(t: string) {
  switch (t) {
    case "emerald": return "text-emerald-700 dark:text-emerald-300";
    case "sky": return "text-sky-700 dark:text-sky-300";
    case "violet": return "text-violet-700 dark:text-violet-300";
    case "amber": return "text-amber-700 dark:text-amber-300";
    case "rose": return "text-rose-700 dark:text-rose-300";
    case "fuchsia": return "text-fuchsia-700 dark:text-fuchsia-300";
    default: return "text-muted-foreground";
  }
}

function toneRing(t: string) {
  switch (t) {
    case "emerald": return "ring-emerald-500/30";
    case "sky": return "ring-sky-500/30";
    case "amber": return "ring-amber-500/30";
    case "fuchsia": return "ring-fuchsia-500/30";
    default: return "ring-border";
  }
}

export default function StrategyDoc() {
  return (
    <div className="space-y-10">
      <header>
        <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Strategy</span>
        <h1 className="text-3xl font-semibold tracking-tight">Moat, network effects, and roadmap</h1>
        <p className="text-muted-foreground">How FutureFarms compounds advantage over time — and how the product evolves from MVP to enterprise platform.</p>
      </header>

      <section>
        <h2 className="text-xl font-semibold">Defensibility</h2>
        <div className="not-prose grid gap-3 md:grid-cols-2">
          {[
            {
              title: "Verified ground-truth at scale",
              body: "We are the only place where satellite, IoT, drone, and farmer-entered ops are co-located and continuously reconciled. Each new farm tightens our models everywhere — especially in its crop+region cohort. After 50k farms, this becomes effectively impossible to clone.",
            },
            {
              title: "Two-sided trust network",
              body: "Farmers join for recommendations and contract access. Buyers join because they can find verified supply. Each side increases the value of the other. We charge buyers, not farmers — alignment is structural.",
            },
            {
              title: "MRV ledger as substrate",
              body: "Once carbon registries, insurers, and lenders rely on our provenance graph, switching costs become high for downstream consumers. We become the regulatory-grade source of record.",
            },
            {
              title: "Distribution via aggregators",
              body: "Co-ops, FPOs, processors, and government agri-departments onboard 100–10k farms each. We partner — never disintermediate — and become rails for ag-tech everywhere.",
            },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border bg-card p-4">
              <h3 className="font-semibold">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Data flywheel</h2>
        <div className="not-prose mt-4 grid grid-cols-1 gap-2 md:grid-cols-5">
          {[
            { step: "1", label: "More farms onboard", color: "emerald" },
            { step: "2", label: "More ground-truth labels", color: "sky" },
            { step: "3", label: "Sharper models per cohort", color: "violet" },
            { step: "4", label: "Better recs + buyer trust", color: "amber" },
            { step: "5", label: "Higher farmer earnings → more farms", color: "rose" },
          ].map((s, i, arr) => (
            <div key={s.step} className="relative rounded-xl border bg-card p-4">
              <div className={`text-[10px] uppercase tracking-wider ${toneText(s.color)}`}>Stage {s.step}</div>
              <div className="mt-1 text-sm font-medium">{s.label}</div>
              {i < arr.length - 1 && <span className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-muted-foreground md:block">→</span>}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Monetization</h2>
        <div className="not-prose grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl border bg-card p-4">
            <h3 className="font-semibold">Buyer-side (primary)</h3>
            <ul className="mt-2 space-y-1 text-sm">
              <li>· <strong>Seat licenses</strong>: $1.2k–6k/user/yr for procurement teams</li>
              <li>· <strong>Marketplace take-rate</strong>: 1–3% of GMV on contracts originated</li>
              <li>· <strong>MRV-as-a-service</strong>: $0.05–0.40/ha/yr for ongoing verification</li>
              <li>· <strong>Premium reports</strong>: $5k–25k for region risk + supply forecast</li>
            </ul>
          </div>
          <div className="rounded-2xl border bg-card p-4">
            <h3 className="font-semibold">Adjacent revenue</h3>
            <ul className="mt-2 space-y-1 text-sm">
              <li>· <strong>Carbon issuance fee</strong>: 8–12% of credits issued via our pipeline</li>
              <li>· <strong>Insurance feed</strong>: API revenue from parametric underwriters</li>
              <li>· <strong>Lender feed</strong>: white-label credit scoring for agri-finance</li>
              <li>· <strong>Government dashboards</strong>: per-region SaaS to ministries</li>
            </ul>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">Farmers are never charged. Their participation is the moat — paying them would be paying for the moat to exist.</p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Roadmap</h2>
        <div className="not-prose grid gap-3 md:grid-cols-4">
          {[
            {
              phase: "Q0–Q2 · MVP",
              tone: "emerald",
              bullets: [
                "1k farms across 2 regions",
                "Sentinel-2 + soil IoT mesh",
                "Trust score v1 (5 dims)",
                "Two design-partner buyers",
                "Manual auditor sign-off",
              ],
            },
            {
              phase: "Q3–Q4 · Marketplace",
              tone: "sky",
              bullets: [
                "10k farms · 4 crops",
                "Trust score v2 (9 dims, anti-gaming)",
                "Public marketplace launch",
                "Contract engine + milestones",
                "Carbon registry connector (Verra pilot)",
              ],
            },
            {
              phase: "Year 2 · Network",
              tone: "amber",
              bullets: [
                "100k farms · 12 crops · 8 countries",
                "Insurance + lending integrations",
                "Drone imagery program",
                "Aggregator co-pilot mode",
                "Multi-tenant gov dashboards",
              ],
            },
            {
              phase: "Year 3+ · Substrate",
              tone: "fuchsia",
              bullets: [
                "1M+ farms",
                "Carbon issuance at scale",
                "Cross-supply-chain provenance API",
                "Open MRV standard published",
                "Regulatory-grade source of record",
              ],
            },
          ].map((p) => (
            <div key={p.phase} className={`rounded-2xl border bg-card p-4 ring-1 ${toneRing(p.tone)}`}>
              <div className={`text-[11px] uppercase tracking-wider ${toneText(p.tone)}`}>{p.phase}</div>
              <ul className="mt-2 space-y-1 text-sm">
                {p.bullets.map((b) => <li key={b} className="flex gap-2"><span className="text-muted-foreground">·</span>{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Future expansion vectors</h2>
        <div className="not-prose grid gap-3 md:grid-cols-2">
          {[
            { title: "Carbon markets", body: "Issue regen-ag credits directly from our MRV ledger. Verra-listed methodology compatible. Capture issuance fee + ongoing monitoring." },
            { title: "Regenerative finance", body: "Trust score → working capital. Score-collateralized green loans with insurers and DFIs. Per-loan revenue share." },
            { title: "Insurance underwriting", body: "Parametric crop insurance priced from our risk models. Premium feeds + claim adjustments via satellite verification." },
            { title: "Climate risk scoring", body: "Aggregate FutureFarms data into regional climate-risk indices for asset managers, sovereign portfolios, and food companies." },
            { title: "Agricultural lending", body: "Yield + score-based credit lines from banks; we provide the underwriting score plus continuous monitoring during the loan." },
            { title: "Open MRV standard", body: "Publish FutureFarms&apos; provenance schema as an open standard. Become the &quot;EDI&quot; of agricultural verification." },
          ].map((v) => (
            <div key={v.title} className="rounded-2xl border bg-card p-4">
              <h3 className="font-semibold">{v.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Competitive landscape</h2>
        <div className="not-prose overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="px-4 py-3">Cohort</th>
                <th className="px-4 py-3">Examples</th>
                <th className="px-4 py-3">Strength</th>
                <th className="px-4 py-3">FutureFarms edge</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr><td className="px-4 py-3 font-medium">Farm-mgmt SaaS</td><td className="px-4 py-3 text-muted-foreground">Climate FieldView, Granular</td><td className="px-4 py-3">Deep US row-crop UX</td><td className="px-4 py-3">Multi-region · buyer marketplace · MRV trust layer</td></tr>
              <tr><td className="px-4 py-3 font-medium">Earth-obs analytics</td><td className="px-4 py-3 text-muted-foreground">Planet, Indigo, Regrow</td><td className="px-4 py-3">Imagery + carbon</td><td className="px-4 py-3">Multi-modal fusion · farmer mobile · marketplace liquidity</td></tr>
              <tr><td className="px-4 py-3 font-medium">Supply-chain tracing</td><td className="px-4 py-3 text-muted-foreground">Provenance, IBM Food Trust</td><td className="px-4 py-3">Provenance ledger</td><td className="px-4 py-3">Continuous farm-state verification · not just hand-off events</td></tr>
              <tr><td className="px-4 py-3 font-medium">Commodity procurement</td><td className="px-4 py-3 text-muted-foreground">Agrofy, Indigo Marketplace</td><td className="px-4 py-3">Trading liquidity</td><td className="px-4 py-3">Quality-graded marketplace backed by verified MRV</td></tr>
              <tr><td className="px-4 py-3 font-medium">Smallholder advisory</td><td className="px-4 py-3 text-muted-foreground">CropIn, Plantix</td><td className="px-4 py-3">Local language UX</td><td className="px-4 py-3">Trust score monetizes into actual contracts &amp; finance</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Incentive structure</h2>
        <div className="not-prose grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border bg-card p-4">
            <h3 className="font-semibold">Farmers</h3>
            <ul className="mt-2 list-disc pl-5 text-sm">
              <li>Higher trust score → premium contract access</li>
              <li>Carbon &amp; regen revenue share</li>
              <li>Cheaper inputs via co-op deals unlocked at thresholds</li>
              <li>Insurance + credit pricing benefits</li>
            </ul>
          </div>
          <div className="rounded-2xl border bg-card p-4">
            <h3 className="font-semibold">Buyers</h3>
            <ul className="mt-2 list-disc pl-5 text-sm">
              <li>Procurement risk reduction (modeled fulfillment confidence)</li>
              <li>Regulatory + ESG reporting outsourced to FutureFarms</li>
              <li>Pre-negotiated contract templates with MRV clauses</li>
              <li>Forward-looking supply forecasts at country/region level</li>
            </ul>
          </div>
          <div className="rounded-2xl border bg-card p-4">
            <h3 className="font-semibold">FutureFarms</h3>
            <ul className="mt-2 list-disc pl-5 text-sm">
              <li>Win when both sides win — take rate scales with verified GMV</li>
              <li>MRV substrate captured value compounds across adjacent markets</li>
              <li>Every new farm makes every existing farm&apos;s scoring sharper</li>
              <li>The flywheel converts trust into liquidity</li>
            </ul>
          </div>
        </div>
      </section>

      <nav className="not-prose flex justify-between border-t pt-4 text-sm">
        <Link href="/docs/api" className="text-muted-foreground hover:text-foreground">← API</Link>
        <Link href="/" className="font-medium text-emerald-600 dark:text-emerald-400">Back to home →</Link>
      </nav>
    </div>
  );
}
