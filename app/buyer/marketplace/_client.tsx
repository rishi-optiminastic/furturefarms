"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Leaf, Map, Search, Sparkles, TrendingUp } from "lucide-react";
import { ScoreRadial } from "@/components/charts/score-radial";
import { Sparkline } from "@/components/charts/sparkline";
import { StarRating } from "@/components/charts/star-rating";
import { NdviHeatmap } from "@/components/charts/ndvi-heatmap";
import { Badge } from "@/components/ui/badge";
import { PageIntro } from "@/components/page-intro";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Farm, Farmer, ScoreCard } from "@/lib/types";

interface Row {
  farm: Farm;
  score: ScoreCard;
  farmer: Farmer;
  openRecs: number;
}

const SORTS = [
  { key: "composite", label: "Highest score" },
  { key: "carbon", label: "Carbon-ready" },
  { key: "fulfillment", label: "Best fulfillment" },
  { key: "trend", label: "Fastest improving" },
] as const;

export function MarketplaceClient({ farms }: { farms: Row[] }) {
  const [q, setQ] = useState("");
  const [cropFilter, setCropFilter] = useState<string>("all");
  const [minScore, setMinScore] = useState(0);
  const [certs, setCerts] = useState<Set<string>>(new Set());
  const [carbonOnly, setCarbonOnly] = useState(false);
  const [sort, setSort] = useState<(typeof SORTS)[number]["key"]>("composite");

  const cropOptions = useMemo(() => Array.from(new Set(farms.flatMap((r) => r.farm.crops))).sort(), [farms]);
  const certOptions = useMemo(() => Array.from(new Set(farms.flatMap((r) => r.farm.certifications))).sort(), [farms]);

  const filtered = useMemo(() => {
    const list = farms.filter((r) => {
      if (q) {
        const term = q.toLowerCase();
        const hay = `${r.farm.name} ${r.farm.region} ${r.farm.country} ${r.farm.crops.join(" ")}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      if (cropFilter !== "all" && !r.farm.crops.includes(cropFilter as Row["farm"]["crops"][number])) return false;
      if (minScore && r.score.composite < minScore) return false;
      if (carbonOnly && r.score.carbonReadiness < 80) return false;
      if (certs.size && ![...certs].every((c) => r.farm.certifications.includes(c as Row["farm"]["certifications"][number]))) return false;
      return true;
    });
    list.sort((a, b) => {
      switch (sort) {
        case "composite": return b.score.composite - a.score.composite;
        case "carbon": return b.score.carbonReadiness - a.score.carbonReadiness;
        case "fulfillment": return b.score.fulfillment - a.score.fulfillment;
        case "trend": return (b.score.trend.at(-1)! - b.score.trend[0]) - (a.score.trend.at(-1)! - a.score.trend[0]);
      }
    });
    return list;
  }, [farms, q, cropFilter, minScore, carbonOnly, certs, sort]);

  return (
    <div className="space-y-6">
      <PageIntro>
        Browse and filter every farm on the platform. Sort by trust score, sustainability, fulfillment, or improvement trend. Click a card to drill into the farm profile.
      </PageIntro>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Map size={16} className="text-sky-500" />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Marketplace</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Verified supply, ranked by trust.</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} farms across {new Set(filtered.map((r) => r.farm.country)).size} countries match your filters.</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={sort} onValueChange={(v) => v && setSort(v as typeof sort)}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </header>

      <div className="grid gap-3 rounded-2xl border bg-card p-4 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-end">
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Search</div>
          <div className="flex items-center gap-2 rounded-lg border bg-background px-3">
            <Search size={14} className="text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Farm, region, crop…" className="border-0 px-0 shadow-none focus-visible:ring-0" />
          </div>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Crop</div>
          <Select value={cropFilter} onValueChange={(v) => setCropFilter(v ?? "all")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All crops</SelectItem>
              {cropOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">Min score · {minScore}</div>
          <input type="range" min={0} max={95} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} className="w-full accent-sky-500" />
        </div>
        <button
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm",
            carbonOnly ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/40" : "hover:bg-muted",
          )}
          onClick={() => setCarbonOnly((v) => !v)}
        >
          <Leaf size={14} /> Carbon-ready
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {certOptions.map((c) => {
          const active = certs.has(c);
          return (
            <button
              key={c}
              onClick={() => {
                const next = new Set(certs);
                if (active) next.delete(c); else next.add(c);
                setCerts(next);
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-xs capitalize",
                active ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40" : "hover:bg-muted text-muted-foreground",
              )}
            >
              {c.replace(/-/g, " ")}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((r) => {
          const delta = r.score.trend.at(-1)! - r.score.trend[0];
          return (
            <Link
              href={`/buyer/farms/${r.farm.id}`}
              key={r.farm.id}
              className="group flex flex-col overflow-hidden rounded-2xl border bg-card transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <div className="relative">
                <NdviHeatmap seed={r.farm.id} className="aspect-[16/9] rounded-none border-0" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3 text-white">
                  <div>
                    <Badge variant="outline" className="border-white/30 bg-black/40 text-white">{r.farm.region}</Badge>
                    <div className="mt-1 text-[10px] uppercase tracking-wider opacity-80">NDVI tile · 10m</div>
                  </div>
                  <div className="flex items-center gap-1 rounded-md bg-black/60 px-2 py-1 text-[11px]">
                    <TrendingUp size={11} className="text-emerald-300" />
                    <span className="tabular-nums text-emerald-300">{delta >= 0 ? "+" : ""}{delta}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">{r.farm.name}</h3>
                    <div className="text-xs text-muted-foreground">{r.farm.country} · {r.farm.acreage} ha · {r.farm.crops.join(" + ")}</div>
                  </div>
                  <ScoreRadial value={r.score.composite} size={56} thickness={6} />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "Carbon", value: r.score.carbonReadiness },
                    { label: "Water", value: r.score.waterEfficiency },
                    { label: "Fulfill", value: r.score.fulfillment },
                  ].map((m) => (
                    <div key={m.label} className="rounded-md border bg-muted/30 py-1.5">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.label}</div>
                      <div className="text-sm font-semibold tabular-nums">{m.value}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <StarRating stars={r.score.stars} />
                  <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Rank {r.score.rank} / {r.score.rankOutOf}</span>
                </div>

                {r.farm.certifications.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.farm.certifications.map((c) => (
                      <Badge key={c} variant="outline" className="bg-emerald-500/10 text-[10px] text-emerald-700 dark:text-emerald-300">
                        {c.replace(/-/g, " ")}
                      </Badge>
                    ))}
                  </div>
                )}

                <Sparkline data={r.score.trend} className="mt-auto pt-3 text-emerald-500" width={300} height={32} />
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border bg-card p-8 text-center text-sm text-muted-foreground">
          <Sparkles className="mx-auto mb-3 text-muted-foreground" size={28} />
          No farms match these filters yet. Loosen your score threshold or remove a certification.
        </div>
      )}
    </div>
  );
}
