import type { Farm, ScoreCard, TwinInputs, TwinOutputs } from "./types";

export const TWIN_BASELINE: TwinInputs = {
  irrigationPct: 100,
  nitrogenPct: 100,
  coverCrop: false,
  noTill: false,
  plantingShiftDays: 0,
  rainfallAnomalyPct: 0,
  heatStressC: 0,
  marketPriceShockPct: 0,
};

interface CropProfile {
  baseYieldT: number;          // tons / ha at baseline
  basePriceUsd: number;        // USD / ton
  baseInputUsd: number;        // USD / ha at baseline
  baseWaterM3: number;         // m3 / ha at baseline
  waterStressPct: number;      // tolerance to lower irrigation (lower = more sensitive)
  nitrogenSensitivity: number; // 0-1, higher = more responsive to N
  heatLossPerC: number;        // % yield loss per °C above baseline heat
  rainElasticity: number;      // % yield change per 10pp rainfall anomaly
}

const CROP_PROFILES: Record<string, CropProfile> = {
  millet:    { baseYieldT: 1.4, basePriceUsd:  420, baseInputUsd: 240, baseWaterM3: 2_400, waterStressPct: 30, nitrogenSensitivity: 0.30, heatLossPerC: 1.4, rainElasticity: 1.6 },
  pulses:    { baseYieldT: 1.0, basePriceUsd: 1180, baseInputUsd: 410, baseWaterM3: 2_900, waterStressPct: 20, nitrogenSensitivity: 0.18, heatLossPerC: 1.8, rainElasticity: 2.1 },
  rice:     { baseYieldT: 5.4, basePriceUsd:  430, baseInputUsd: 980, baseWaterM3: 12_400, waterStressPct: 10, nitrogenSensitivity: 0.40, heatLossPerC: 1.6, rainElasticity: 1.2 },
  wheat:     { baseYieldT: 3.2, basePriceUsd:  290, baseInputUsd: 520, baseWaterM3: 4_200, waterStressPct: 18, nitrogenSensitivity: 0.45, heatLossPerC: 2.4, rainElasticity: 1.4 },
  maize:     { baseYieldT: 5.6, basePriceUsd:  220, baseInputUsd: 640, baseWaterM3: 5_400, waterStressPct: 14, nitrogenSensitivity: 0.55, heatLossPerC: 2.0, rainElasticity: 1.8 },
  soybean:   { baseYieldT: 3.4, basePriceUsd:  540, baseInputUsd: 720, baseWaterM3: 4_800, waterStressPct: 16, nitrogenSensitivity: 0.10, heatLossPerC: 1.7, rainElasticity: 1.5 },
  coffee:    { baseYieldT: 0.9, basePriceUsd: 6400, baseInputUsd: 1340, baseWaterM3: 3_600, waterStressPct: 22, nitrogenSensitivity: 0.20, heatLossPerC: 2.6, rainElasticity: 2.2 },
  cotton:    { baseYieldT: 1.8, basePriceUsd: 1700, baseInputUsd: 980, baseWaterM3: 7_600, waterStressPct: 18, nitrogenSensitivity: 0.35, heatLossPerC: 1.5, rainElasticity: 1.4 },
  sugarcane: { baseYieldT: 72,  basePriceUsd:   38, baseInputUsd: 1240, baseWaterM3: 14_800, waterStressPct: 12, nitrogenSensitivity: 0.30, heatLossPerC: 1.0, rainElasticity: 1.0 },
  vegetables:{ baseYieldT: 22,  basePriceUsd:  340, baseInputUsd: 1640, baseWaterM3: 6_800, waterStressPct: 14, nitrogenSensitivity: 0.40, heatLossPerC: 2.0, rainElasticity: 1.8 },
};

function profileFor(crops: string[]): CropProfile {
  const matched = crops.map((c) => CROP_PROFILES[c]).filter(Boolean) as CropProfile[];
  if (matched.length === 0) return CROP_PROFILES.maize;
  // Average across crops if mixed
  const avg = (k: keyof CropProfile) =>
    matched.reduce((a, p) => a + (p[k] as number), 0) / matched.length;
  return {
    baseYieldT: avg("baseYieldT"),
    basePriceUsd: avg("basePriceUsd"),
    baseInputUsd: avg("baseInputUsd"),
    baseWaterM3: avg("baseWaterM3"),
    waterStressPct: avg("waterStressPct"),
    nitrogenSensitivity: avg("nitrogenSensitivity"),
    heatLossPerC: avg("heatLossPerC"),
    rainElasticity: avg("rainElasticity"),
  };
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export function simulateTwin(farm: Farm, score: ScoreCard, inputs: TwinInputs): TwinOutputs {
  const profile = profileFor(farm.crops);
  const warnings: string[] = [];

  // ── Yield response ─────────────────────────────────────────────
  // Irrigation effect — losses below 100%, mild gain above (with diminishing returns)
  const irrigDelta = inputs.irrigationPct - 100;
  const irrigEffect =
    irrigDelta < 0
      ? -Math.pow(Math.abs(irrigDelta) / profile.waterStressPct, 1.4) * 0.25
      :  Math.tanh(irrigDelta / 60) * 0.06;

  // Nitrogen effect — Mitscherlich-style diminishing return
  const nDelta = inputs.nitrogenPct - 100;
  const nEffect = profile.nitrogenSensitivity * Math.tanh(nDelta / 50) * 0.18;

  // Cover crop / no-till — long-run resilience uplift
  const regenEffect =
    (inputs.coverCrop ? 0.04 : 0) +
    (inputs.noTill ? 0.03 : 0);

  // Planting shift — sweet spot around 0, asymmetric loss as we move further
  const shiftLoss = -Math.pow(Math.abs(inputs.plantingShiftDays) / 14, 1.6) * 0.08;

  // Climate stresses
  const rainEffect = (inputs.rainfallAnomalyPct / 10) * (profile.rainElasticity / 100);
  const heatLoss = inputs.heatStressC > 0
    ? -(inputs.heatStressC * profile.heatLossPerC) / 100
    : (-inputs.heatStressC * 0.4) / 100; // mild upside if cooler

  // Soil/water/composite multiplier from current score (0.85 at score=50, 1.10 at score=95)
  const scoreMult = 0.85 + ((score.composite - 50) / 45) * 0.25;

  const yieldMult = clamp(1 + irrigEffect + nEffect + regenEffect + shiftLoss + rainEffect + heatLoss, 0.15, 1.45) * scoreMult;
  const yieldT = profile.baseYieldT * yieldMult;

  // ── Cost response ─────────────────────────────────────────────
  // Inputs scale roughly linearly with N + irrigation; cover crop adds, no-till saves
  const inputCost =
    profile.baseInputUsd *
    (0.55 + 0.25 * (inputs.nitrogenPct / 100) + 0.20 * (inputs.irrigationPct / 100)) +
    (inputs.coverCrop ? 90 : 0) -
    (inputs.noTill ? 70 : 0);

  // ── Revenue ───────────────────────────────────────────────────
  const adjPrice = profile.basePriceUsd * (1 + inputs.marketPriceShockPct / 100);
  const revenue = yieldT * adjPrice;

  // ── Resource use ──────────────────────────────────────────────
  const water = profile.baseWaterM3 * (inputs.irrigationPct / 100);

  // ── Carbon delta ──────────────────────────────────────────────
  // Cover crop & no-till sequester; high N application emits N2O
  const carbon =
    (inputs.coverCrop ? 0.9 : 0) +
    (inputs.noTill ? 0.6 : 0) -
    Math.max(0, (inputs.nitrogenPct - 100) / 100) * 0.4 -
    Math.max(0, (inputs.irrigationPct - 100) / 100) * 0.15 +
    (farm.crops.includes("rice") && inputs.irrigationPct < 90 ? 1.8 : 0); // AWD methane reduction proxy

  // ── Risk score (higher = riskier, 0-100) ──────────────────────
  const risk = clamp(
    25 +
      Math.max(0, -irrigEffect * 100) * 0.45 +
      Math.max(0, -rainEffect * 100) * 1.1 +
      Math.max(0, inputs.heatStressC) * 4 +
      Math.max(0, Math.abs(inputs.plantingShiftDays) - 4) * 1.6 -
      regenEffect * 80 -
      (score.composite - 70) * 0.4,
    0, 100
  );

  // ── Composite score delta vs baseline ─────────────────────────
  const scoreDelta = clamp(
    (regenEffect * 20) +
      (Math.max(0, -inputs.marketPriceShockPct) * 0) + // price shock doesn't move score
      (inputs.coverCrop ? 1.6 : 0) +
      (inputs.noTill ? 1.2 : 0) -
      Math.max(0, (inputs.nitrogenPct - 110) / 8) -
      Math.max(0, (inputs.irrigationPct - 115) / 10) -
      Math.max(0, inputs.heatStressC - 2) * 0.6,
    -8, 8
  );

  // ── Fulfillment confidence ────────────────────────────────────
  const fulfillment = clamp(
    score.fulfillment / 100 * 0.85 + (1 - risk / 100) * 0.18 + (yieldMult - 1) * 0.25,
    0, 0.99
  );

  // ── Warnings ──────────────────────────────────────────────────
  if (inputs.irrigationPct < 70 && !farm.crops.includes("rice")) warnings.push("Irrigation below 70% — yield drag accelerates non-linearly past 60%.");
  if (inputs.nitrogenPct > 130) warnings.push("N application > 130% raises runoff penalty under premium contracts and trims composite score.");
  if (inputs.heatStressC > 4) warnings.push("Heat anomaly > 4°C — pollination window risk; consider 5am irrigation pull-forward.");
  if (Math.abs(inputs.plantingShiftDays) > 10) warnings.push("Planting shift > 10 days — windows misalign with monsoon onset / harvest logistics.");
  if (farm.crops.includes("rice") && inputs.irrigationPct < 80) warnings.push("AWD-style irrigation cuts methane 30-50% but only on certified IR varieties — confirm with buyer.");
  if (revenue < inputCost * 1.05) warnings.push("Net margin under 5% — flag to underwriting for restructure.");

  return {
    yieldTPerHa: round(yieldT, 2),
    revenueUsdPerHa: round(revenue, 0),
    inputCostUsdPerHa: round(inputCost, 0),
    netMarginUsdPerHa: round(revenue - inputCost, 0),
    waterUseM3PerHa: round(water, 0),
    carbonDeltaTco2ePerHa: round(carbon, 2),
    riskScore: round(risk, 0),
    scoreDelta: round(scoreDelta, 1),
    fulfillmentConfidence: round(fulfillment, 2),
    warnings,
  };
}

function round(n: number, d: number) {
  const p = 10 ** d;
  return Math.round(n * p) / p;
}

/** Inverse-style helper: which lever moves a given KPI most? */
export function topLeversFor(farm: Farm, score: ScoreCard) {
  const baseline = simulateTwin(farm, score, TWIN_BASELINE);
  const tweaks: Array<{ name: string; field: keyof TwinInputs; up: number; down: number }> = [
    { name: "Irrigation", field: "irrigationPct", up: 115, down: 85 },
    { name: "Nitrogen", field: "nitrogenPct", up: 115, down: 85 },
    { name: "Cover crop", field: "coverCrop", up: 1, down: 0 },
    { name: "No-till", field: "noTill", up: 1, down: 0 },
  ];
  return tweaks.map((t) => {
    const inputs = { ...TWIN_BASELINE, [t.field]: t.field === "coverCrop" || t.field === "noTill" ? !!t.up : t.up };
    const out = simulateTwin(farm, score, inputs as TwinInputs);
    return {
      name: t.name,
      revenueDelta: out.revenueUsdPerHa - baseline.revenueUsdPerHa,
      marginDelta: out.netMarginUsdPerHa - baseline.netMarginUsdPerHa,
      carbonDelta: out.carbonDeltaTco2ePerHa - baseline.carbonDeltaTco2ePerHa,
    };
  });
}
