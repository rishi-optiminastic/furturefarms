import { NextResponse } from "next/server";
import { claimEvents, insuranceCarriers, insurancePolicies } from "@/lib/data";

export function GET(req: Request) {
  const url = new URL(req.url);
  const carrierId = url.searchParams.get("carrierId");
  const farmId = url.searchParams.get("farmId");
  const status = url.searchParams.get("status");

  let policies = insurancePolicies;
  if (carrierId) policies = policies.filter((p) => p.carrierId === carrierId);
  if (farmId) policies = policies.filter((p) => p.farmId === farmId);
  if (status) policies = policies.filter((p) => p.status === status);

  return NextResponse.json({
    policies,
    claims: claimEvents.filter((c) => (farmId ? c.farmId === farmId : true)),
    carriers: insuranceCarriers,
    count: policies.length,
  });
}
