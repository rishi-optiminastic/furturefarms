import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  Cpu,
  Globe,
  Sprout,
  ShieldCheck,
  Store,
  Umbrella,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { FarmTile } from "@/components/charts/farm-tile";
import { ScoreRadial } from "@/components/charts/score-radial";
import { Sparkline } from "@/components/charts/sparkline";
import { farms, scoreCards, remoteSensing } from "@/lib/data";
import { formatNumber } from "@/lib/format";

export default function LandingPage() {
  const featuredFarms = farms.slice(0, 8).map((farm) => ({
    farm,
    score: scoreCards.find((s) => s.farmId === farm.id)!,
    ndvi: remoteSensing.find((r) => r.farmId === farm.id)?.ndvi ?? 0.65,
  }));

  const haTotal = farms.reduce((a, f) => a + f.acreage, 0);
  const avgComposite = Math.round(scoreCards.reduce((a, s) => a + s.composite, 0) / scoreCards.length);

  return (
    <div className="bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="mx-auto flex max-w-[1180px] items-center justify-between px-6 pt-6 md:px-10">
        <Logo />
        <nav className="hidden items-center gap-6 text-[13px] text-zinc-500 md:flex">
          <Link href="/atlas" className="hover:text-zinc-900 dark:hover:text-zinc-100">Atlas</Link>
          <Link href="/twin" className="hover:text-zinc-900 dark:hover:text-zinc-100">Twin</Link>
          <Link href="/farmer" className="hover:text-zinc-900 dark:hover:text-zinc-100">Farmer</Link>
          <Link href="/buyer" className="hover:text-zinc-900 dark:hover:text-zinc-100">Buyer</Link>
          <Link href="/lender" className="hover:text-zinc-900 dark:hover:text-zinc-100">Lender</Link>
          <Link href="/insurance" className="hover:text-zinc-900 dark:hover:text-zinc-100">Insurance</Link>
          <Link href="/mrv" className="hover:text-zinc-900 dark:hover:text-zinc-100">MRV</Link>
        </nav>
        <Link
          href="/twin"
          className="inline-flex items-center gap-1.5 rounded-md bg-zinc-950 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          Open the twin <ArrowUpRight size={14} strokeWidth={2.4} />
        </Link>
      </header>

      {/* HERO */}
      <section className="mx-auto max-w-[1180px] px-6 pt-20 pb-16 md:px-10 md:pt-28">
        <h1 className="max-w-3xl font-serif text-5xl leading-[1] tracking-tight md:text-7xl">
          One verified state for every farm.
        </h1>
        <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
          Trust scoring from satellite, IoT, and operations. Procurement, financing, and insurance settle against the same data.
        </p>

        <dl className="mt-12 grid max-w-md grid-cols-3 gap-x-6 border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <Stat label="Farms" value={String(farms.length)} />
          <Stat label="Hectares" value={`${(haTotal / 1000).toFixed(1)}k`} />
          <Stat label="Avg trust" value={`${avgComposite}/100`} />
        </dl>
      </section>

      {/* PERSONAS */}
      <section className="mx-auto max-w-[1180px] px-6 pb-20 md:px-10">
        <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {[
            { href: "/atlas",     icon: Globe,       role: "Network",   hed: "Atlas",             dek: "Live map of every farm." },
            { href: "/twin",      icon: Cpu,         role: "Operator",  hed: "Digital twin",      dek: "What-if simulator on every farm." },
            { href: "/lender",    icon: Banknote,    role: "Lender",    hed: "Credit kernel",     dek: "Explainable underwriting in 4 minutes." },
            { href: "/insurance", icon: Umbrella,    role: "Insurer",   hed: "Parametric",        dek: "Auto-triggered payouts in hours." },
            { href: "/buyer",     icon: Store,       role: "Buyer",     hed: "Marketplace",       dek: "Score-ranked verified supply." },
            { href: "/farmer",    icon: Sprout,      role: "Farmer",    hed: "Field advisory",    dek: "Soil, sensors, recommendations." },
            { href: "/mrv",       icon: ShieldCheck, role: "Auditor",   hed: "MRV trail",         dek: "Hash-anchored chain of evidence." },
          ].map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="group grid grid-cols-[120px_1fr_auto] items-center gap-6 py-5 transition hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
                <div className="flex items-center gap-2 text-[13px]">
                  <r.icon size={14} className="text-zinc-400" />
                  <span className="text-zinc-500">{r.role}</span>
                </div>
                <div className="grid grid-cols-[1fr_2fr] items-baseline gap-6">
                  <h3 className="font-serif text-xl">{r.hed}</h3>
                  <p className="hidden text-[13px] text-zinc-500 md:block">{r.dek}</p>
                </div>
                <ArrowUpRight size={18} className="text-zinc-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-900 dark:group-hover:text-zinc-100" strokeWidth={1.6} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* FARM TILES */}
      <section className="mx-auto max-w-[1180px] px-6 pb-24 md:px-10">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-serif text-3xl tracking-tight">The network</h2>
          <Link href="/twin" className="hidden text-[13px] text-zinc-500 hover:text-zinc-900 md:inline-flex md:items-center md:gap-1 dark:hover:text-zinc-100">
            All twins <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {featuredFarms.map(({ farm, score, ndvi }) => {
            const delta = score.trend.at(-1)! - score.trend[0];
            return (
              <Link key={farm.id} href={`/twin/${farm.id}`} className="group block">
                <div className="relative overflow-hidden">
                  <FarmTile boundary={farm.boundary} seed={farm.id} ndvi={ndvi} className="aspect-[4/5] rounded-md border border-zinc-200 dark:border-zinc-800" />
                  <div className="absolute right-3 top-3">
                    <ScoreRadial value={score.composite} size={42} thickness={4} />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg leading-tight">{farm.name}</h3>
                  <span className={`text-[11px] tabular-nums ${delta >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`}>
                    {delta >= 0 ? "+" : ""}{delta}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-zinc-500">
                  {farm.country} · {formatNumber(farm.acreage)} ha
                </div>
                <Sparkline data={score.trend} className="mt-2 text-emerald-600 dark:text-emerald-500" width={220} height={20} />
              </Link>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-zinc-200 py-6 dark:border-zinc-800">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-6 text-[12px] text-zinc-500 md:px-10">
          <span>FutureFarms · prototype</span>
          <span>{new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wider text-zinc-500">{label}</dt>
      <dd className="mt-1 font-serif text-3xl tabular-nums">{value}</dd>
    </div>
  );
}
