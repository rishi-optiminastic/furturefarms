import { NextResponse } from "next/server";
import { recommendations } from "@/lib/data";

export function GET(req: Request) {
  const url = new URL(req.url);
  const farmId = url.searchParams.get("farmId");
  const filtered = farmId ? recommendations.filter((r) => r.farmId === farmId) : recommendations;
  return NextResponse.json({ recommendations: filtered });
}
