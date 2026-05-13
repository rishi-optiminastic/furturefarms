import { NextResponse } from "next/server";
import { verificationEvents } from "@/lib/data";

export function GET(req: Request) {
  const url = new URL(req.url);
  const farmId = url.searchParams.get("farmId");
  const list = farmId ? verificationEvents.filter((e) => e.farmId === farmId) : verificationEvents;
  return NextResponse.json({ events: list });
}
