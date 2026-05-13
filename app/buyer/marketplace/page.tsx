import { MarketplaceClient } from "./_client";
import { farms, scoreCards, farmers, recommendations } from "@/lib/data";

export default function BuyerMarketplace() {
  const enriched = farms.map((f) => {
    const score = scoreCards.find((s) => s.farmId === f.id)!;
    const farmer = farmers.find((p) => p.id === f.farmerId)!;
    const recs = recommendations.filter((r) => r.farmId === f.id).length;
    return { farm: f, score, farmer, openRecs: recs };
  });
  return <MarketplaceClient farms={enriched} />;
}
