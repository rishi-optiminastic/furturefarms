import { NextResponse } from "next/server";
import { farms, scoreCards } from "@/lib/data";
import { simulateTwin, TWIN_BASELINE } from "@/lib/simulator";
import type { TwinInputs } from "@/lib/types";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const farm = farms.find((f) => f.id === id);
  const score = scoreCards.find((s) => s.farmId === id);
  if (!farm || !score) return NextResponse.json({ error: "farm not found" }, { status: 404 });

  let body: Partial<TwinInputs> = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const inputs: TwinInputs = { ...TWIN_BASELINE, ...body };
  const out = simulateTwin(farm, score, inputs);
  const baseline = simulateTwin(farm, score, TWIN_BASELINE);
  return NextResponse.json({ farmId: id, inputs, baseline, scenario: out });
}

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const farm = farms.find((f) => f.id === id);
  const score = scoreCards.find((s) => s.farmId === id);
  if (!farm || !score) return NextResponse.json({ error: "farm not found" }, { status: 404 });
  return NextResponse.json({ farmId: id, baseline: simulateTwin(farm, score, TWIN_BASELINE) });
}
