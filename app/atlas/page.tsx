import {
  claimEvents,
  farms,
  insurancePolicies,
  loanApplications,
  recommendations,
  remoteSensing,
  riskAlerts,
  scoreCards,
  sensors,
  verificationEvents,
} from "@/lib/data";
import { AtlasShell } from "./_shell";

export default function AtlasPage() {
  const enriched = farms.map((f) => {
    const farmSensors = sensors.filter((s) => s.farmId === f.id);
    return {
      farm: f,
      score: scoreCards.find((s) => s.farmId === f.id)!,
      sensors: farmSensors.map((s) => ({ id: s.id, type: s.type, status: s.status })),
      sensorOnline: farmSensors.filter((s) => s.status === "online").length,
      sensorTotal: farmSensors.length,
      ndvi: remoteSensing.find((r) => r.farmId === f.id)?.ndvi ?? 0.6,
      ndmi: remoteSensing.find((r) => r.farmId === f.id)?.ndmi ?? 0.5,
      risks: riskAlerts.filter((r) => r.farmId === f.id).length,
      criticalRisks: riskAlerts.filter((r) => r.farmId === f.id && (r.severity === "high" || r.severity === "critical")).length,
      recs: recommendations.filter((r) => r.farmId === f.id && r.status === "new").length,
      loans: loanApplications.filter((l) => l.farmId === f.id).length,
      policies: insurancePolicies.filter((p) => p.farmId === f.id).length,
      triggers: claimEvents.filter((c) => c.farmId === f.id && (c.status === "trigger-pending" || c.status === "monitoring")).length,
    };
  });

  const events = [
    ...riskAlerts.map((r) => ({ type: "risk" as const, id: r.id, farmId: r.farmId, severity: r.severity, text: r.description, at: r.detectedAt })),
    ...claimEvents.map((c) => ({ type: "claim" as const, id: c.id, farmId: c.farmId, severity: c.status === "paid" ? "info" : "high", text: `${c.peril.replace(/-/g, " ")} · ${c.status.replace(/-/g, " ")}`, at: c.triggeredAt })),
    ...verificationEvents.slice(0, 8).map((v) => ({ type: "verify" as const, id: v.id, farmId: v.farmId, severity: "info", text: v.summary, at: v.occurredAt })),
  ]
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))
    .slice(0, 10);

  return <AtlasShell farms={enriched} events={events} />;
}
