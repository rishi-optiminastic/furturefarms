import { NextResponse } from "next/server";
import {
  farms,
  scoreCards,
  farmers,
  sensors,
  soilReadings,
  remoteSensing,
  recommendations,
  riskAlerts,
  verificationEvents,
  contracts,
} from "@/lib/data";

export async function GET(_req: Request, ctx: RouteContext<"/api/farms/[id]">) {
  const { id } = await ctx.params;
  const farm = farms.find((f) => f.id === id);
  if (!farm) return NextResponse.json({ error: "Farm not found" }, { status: 404 });

  const score = scoreCards.find((s) => s.farmId === id);
  const farmer = farmers.find((p) => p.id === farm.farmerId);

  return NextResponse.json({
    farm,
    farmer,
    score,
    sensors: sensors.filter((s) => s.farmId === id),
    soilReadings: soilReadings.filter((s) => s.farmId === id),
    remoteSensing: remoteSensing.filter((r) => r.farmId === id),
    recommendations: recommendations.filter((r) => r.farmId === id),
    risks: riskAlerts.filter((r) => r.farmId === id),
    verification: verificationEvents.filter((v) => v.farmId === id),
    contracts: contracts.filter((c) => c.farmId === id),
  });
}
