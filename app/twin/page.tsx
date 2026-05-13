import Link from "next/link";
import { ArrowUpRight, Globe } from "lucide-react";
import { FarmTile } from "@/components/charts/farm-tile";
import { ScoreRadial } from "@/components/charts/score-radial";
import { Sparkline } from "@/components/charts/sparkline";
import { farms, scoreCards, remoteSensing, sensors } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import { PageIntro } from "@/components/page-intro";

export default function TwinFleet() {
  const fleet = farms.map((f) => ({
    farm: f,
    score: scoreCards.find((s) => s.farmId === f.id)!,
    rs: remoteSensing.filter((r) => r.farmId === f.id).slice().reverse(),
    nodes: sensors.filter((s) => s.farmId === f.id),
  }));

  const totalNodes = sensors.length;
  const onlineNodes = sensors.filter((s) => s.status === "online").length;
  const totalHa = farms.reduce((a, f) => a + f.acreage, 0);

  return (
    <div className="space-y-10">
      <PageIntro>
        Every farm on the platform as a live digital twin — fused from satellite, IoT, drone, weather, and operations. Tap a tile to open the what-if simulator.
      </PageIntro>
      <header>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-4xl tracking-tight text-zinc-100 md:text-5xl">Digital twins</h1>
            <p className="mt-3 max-w-xl text-[14px] text-zinc-400">
              Tap a farm to open the what-if simulator.
            </p>
          </div>
          <Link href="/atlas" className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-3 py-1.5 text-[12px] text-zinc-300 hover:bg-zinc-900">
            <Globe size={12} /> View atlas
          </Link>
        </div>
        <dl className="mt-8 grid max-w-md grid-cols-3 gap-x-6 border-t border-zinc-800 pt-6">
          <Stat label="Twins" value={String(farms.length)} />
          <Stat label="Hectares" value={`${(totalHa / 1000).toFixed(1)}k`} />
          <Stat label="Mesh online" value={`${onlineNodes}/${totalNodes}`} />
        </dl>
      </header>

      <div className="grid gap-x-4 gap-y-8 md:grid-cols-2 lg:grid-cols-4">
        {fleet.map(({ farm, score, rs, nodes }) => {
          const onlinePct = Math.round((nodes.filter((n) => n.status === "online").length / nodes.length) * 100);
          const ndviNow = rs[0]?.ndvi ?? 0.6;
          const trendDelta = score.trend.at(-1)! - score.trend[0];
          return (
            <Link key={farm.id} href={`/twin/${farm.id}`} className="group block">
              <div className="relative overflow-hidden">
                <FarmTile boundary={farm.boundary} seed={farm.id} ndvi={ndviNow} className="aspect-[4/5] rounded-none border border-zinc-800" />
                <div className="absolute right-3 top-3">
                  <ScoreRadial value={score.composite} size={42} thickness={4} />
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-linear-to-t from-black/90 to-transparent px-3 pt-8 pb-3 text-[11px] text-white/80">
                  <span>{onlinePct}% mesh</span>
                  <span className="font-mono">NDVI {ndviNow.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-xl leading-tight text-zinc-100">{farm.name}</h3>
                <span className={`font-mono text-[11px] tabular-nums ${trendDelta >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                  {trendDelta >= 0 ? "+" : ""}{trendDelta}
                </span>
              </div>
              <div className="mt-0.5 text-[12px] text-zinc-500">
                {farm.region}, {farm.country} · {formatNumber(farm.acreage)} ha
              </div>
              <Sparkline data={score.trend} className="mt-2 text-emerald-400" width={220} height={20} />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wider text-zinc-500">{label}</dt>
      <dd className="mt-1 font-serif text-3xl tabular-nums text-zinc-100">{value}</dd>
    </div>
  );
}
