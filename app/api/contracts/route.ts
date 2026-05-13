import { NextResponse } from "next/server";
import { contracts, farms, scoreCards, buyers } from "@/lib/data";

export function GET(req: Request) {
  const url = new URL(req.url);
  const buyerId = url.searchParams.get("buyerId");
  const farmId = url.searchParams.get("farmId");
  let list = contracts;
  if (buyerId) list = list.filter((c) => c.buyerId === buyerId);
  if (farmId) list = list.filter((c) => c.farmId === farmId);
  const enriched = list.map((c) => ({
    ...c,
    farm: farms.find((f) => f.id === c.farmId),
    buyer: buyers.find((b) => b.id === c.buyerId),
    score: scoreCards.find((s) => s.farmId === c.farmId),
  }));
  return NextResponse.json({ contracts: enriched });
}
