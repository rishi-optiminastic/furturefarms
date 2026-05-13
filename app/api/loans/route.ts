import { NextResponse } from "next/server";
import { lenders, loanApplications, loanServicing } from "@/lib/data";

export function GET(req: Request) {
  const url = new URL(req.url);
  const lenderId = url.searchParams.get("lenderId");
  const status = url.searchParams.get("status");
  const farmId = url.searchParams.get("farmId");

  let apps = loanApplications;
  if (lenderId) apps = apps.filter((a) => a.lenderId === lenderId);
  if (farmId) apps = apps.filter((a) => a.farmId === farmId);
  if (status) apps = apps.filter((a) => a.status === status);

  return NextResponse.json({
    applications: apps,
    servicing: loanServicing.filter((s) => (lenderId ? s.lenderId === lenderId : true) && (farmId ? s.farmId === farmId : true)),
    lenders,
    count: apps.length,
  });
}
