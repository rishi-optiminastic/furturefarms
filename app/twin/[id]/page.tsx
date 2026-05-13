import { notFound } from "next/navigation";
import {
  contracts,
  farmers,
  farms,
  insurancePolicies,
  loanApplications,
  recommendations,
  remoteSensing,
  revenueForecasts,
  riskAlerts,
  scoreCards,
  sensors,
  soilReadings,
  verificationEvents,
} from "@/lib/data";
import { TwinClient } from "./_client";

export default async function TwinDetail(ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const farm = farms.find((f) => f.id === id);
  if (!farm) return notFound();

  const score = scoreCards.find((s) => s.farmId === id)!;
  const farmer = farmers.find((p) => p.id === farm.farmerId)!;
  const farmSensors = sensors.filter((s) => s.farmId === id);
  const farmSoil = soilReadings.filter((s) => s.farmId === id).slice().reverse();
  const farmRs = remoteSensing.filter((r) => r.farmId === id).slice().reverse();
  const farmRecs = recommendations.filter((r) => r.farmId === id);
  const farmRisks = riskAlerts.filter((r) => r.farmId === id);
  const farmContracts = contracts.filter((c) => c.farmId === id);
  const farmVerification = verificationEvents.filter((v) => v.farmId === id);
  const farmForecast = revenueForecasts.find((f) => f.farmId === id)!;
  const farmLoans = loanApplications.filter((l) => l.farmId === id);
  const farmPolicies = insurancePolicies.filter((p) => p.farmId === id);

  return (
    <TwinClient
      farm={farm}
      farmer={farmer}
      score={score}
      sensors={farmSensors}
      soil={farmSoil}
      remoteSensing={farmRs}
      recommendations={farmRecs}
      risks={farmRisks}
      contracts={farmContracts}
      verification={farmVerification}
      forecast={farmForecast}
      loans={farmLoans}
      policies={farmPolicies}
    />
  );
}
