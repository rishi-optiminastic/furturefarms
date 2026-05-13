import { NextResponse } from "next/server";
import { farms, scoreCards, farmers } from "@/lib/data";

export function GET(req: Request) {
  const url = new URL(req.url);
  const crop = url.searchParams.get("crop");
  const region = url.searchParams.get("region");
  const minScore = Number(url.searchParams.get("minScore") ?? 0);

  const enriched = farms.map((f) => {
    const score = scoreCards.find((s) => s.farmId === f.id)!;
    const farmer = farmers.find((p) => p.id === f.farmerId)!;
    return { ...f, score, farmer };
  });

  const filtered = enriched.filter((f) => {
    if (crop && !f.crops.includes(crop as never)) return false;
    if (region && !f.region.toLowerCase().includes(region.toLowerCase()) && !f.country.toLowerCase().includes(region.toLowerCase())) return false;
    if (minScore && f.score.composite < minScore) return false;
    return true;
  });

  return NextResponse.json({ farms: filtered, count: filtered.length });
}
