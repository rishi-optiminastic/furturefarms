import { NextResponse } from "next/server";
import { riskAlerts } from "@/lib/data";

export function GET(req: Request) {
  const url = new URL(req.url);
  const farmId = url.searchParams.get("farmId");
  const filtered = farmId ? riskAlerts.filter((r) => r.farmId === farmId) : riskAlerts;
  return NextResponse.json({ risks: filtered });
}
