import { NextResponse } from "next/server";
import { targets } from "@/lib/data";

export function GET(req: Request) {
  const url = new URL(req.url);
  const scopeType = url.searchParams.get("scopeType");
  const scopeId = url.searchParams.get("scopeId");
  let list = targets;
  if (scopeType) list = list.filter((t) => t.scope.type === scopeType);
  if (scopeId) list = list.filter((t) => t.scope.id === scopeId);
  return NextResponse.json({ targets: list });
}
