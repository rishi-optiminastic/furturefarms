import type {
  Buyer,
  ClaimEvent,
  Contract,
  Farm,
  Farmer,
  InsuranceCarrier,
  InsurancePolicy,
  Lender,
  LoanApplication,
  LoanServicing,
  Recommendation,
  RemoteSensingFrame,
  RevenueForecast,
  RiskAlert,
  ScoreCard,
  Sensor,
  SoilReading,
  Target,
  VerificationEvent,
} from "./types";

export const farmers: Farmer[] = [
  { id: "fm_001", name: "Ravi Suthar", phone: "+91 98 1234 0001", language: "hi", joinedAt: "2023-04-12", avatarSeed: "ravi" },
  { id: "fm_002", name: "Nguyen Thi Lan", phone: "+84 90 1234 002", language: "vi", joinedAt: "2022-11-03", avatarSeed: "lan" },
  { id: "fm_003", name: "Lucas Pereira", phone: "+55 61 9999 0003", language: "pt", joinedAt: "2021-08-22", avatarSeed: "lucas" },
  { id: "fm_004", name: "Sarah Halverson", phone: "+1 319 555 0104", language: "en", joinedAt: "2020-03-15", avatarSeed: "sarah" },
  { id: "fm_005", name: "Harpreet Singh", phone: "+91 98 7654 0005", language: "pa", joinedAt: "2024-01-09", avatarSeed: "harpreet" },
  { id: "fm_006", name: "Catalina Restrepo", phone: "+57 310 555 0006", language: "es", joinedAt: "2022-06-30", avatarSeed: "catalina" },
  { id: "fm_007", name: "Wanjiru Kamau", phone: "+254 712 555 007", language: "sw", joinedAt: "2023-09-18", avatarSeed: "wanjiru" },
  { id: "fm_008", name: "Aïssata Diallo", phone: "+227 90 12 0008", language: "fr", joinedAt: "2024-04-01", avatarSeed: "aissata" },
];

export const farms: Farm[] = [
  {
    id: "farm_aravalli",
    name: "Aravalli Hills Farm",
    farmerId: "fm_001",
    region: "Rajasthan",
    country: "India",
    location: { lat: 26.91, lng: 75.78 },
    boundary: { polygon: [[0.18, 0.22], [0.62, 0.18], [0.74, 0.48], [0.66, 0.78], [0.28, 0.82], [0.12, 0.54]] },
    acreage: 38,
    crops: ["millet", "pulses"],
    certifications: ["regenerative-organic", "carbon-verified"],
    joinedAt: "2023-04-12",
    satelliteRefresh: "2026-05-11T03:24:00Z",
  },
  {
    id: "farm_mekong",
    name: "Mekong Delta Cooperative",
    farmerId: "fm_002",
    region: "Can Tho",
    country: "Vietnam",
    location: { lat: 10.03, lng: 105.78 },
    boundary: { polygon: [[0.10, 0.30], [0.55, 0.25], [0.82, 0.40], [0.78, 0.78], [0.30, 0.86], [0.08, 0.62]] },
    acreage: 124,
    crops: ["rice"],
    certifications: ["global-gap"],
    joinedAt: "2022-11-03",
    satelliteRefresh: "2026-05-12T01:18:00Z",
  },
  {
    id: "farm_cerrado",
    name: "Cerrado Soy Estate",
    farmerId: "fm_003",
    region: "Mato Grosso",
    country: "Brazil",
    location: { lat: -12.65, lng: -55.42 },
    boundary: { polygon: [[0.05, 0.18], [0.78, 0.12], [0.88, 0.62], [0.62, 0.92], [0.18, 0.88], [0.04, 0.54]] },
    acreage: 1480,
    crops: ["soybean", "maize"],
    certifications: ["global-gap", "carbon-verified"],
    joinedAt: "2021-08-22",
    satelliteRefresh: "2026-05-12T11:02:00Z",
  },
  {
    id: "farm_iowa",
    name: "Heartland Acres",
    farmerId: "fm_004",
    region: "Iowa",
    country: "USA",
    location: { lat: 41.88, lng: -93.1 },
    boundary: { polygon: [[0.12, 0.14], [0.86, 0.16], [0.88, 0.86], [0.14, 0.84]] },
    acreage: 880,
    crops: ["maize", "soybean"],
    certifications: ["regenerative-organic", "carbon-verified"],
    joinedAt: "2020-03-15",
    satelliteRefresh: "2026-05-12T15:40:00Z",
  },
  {
    id: "farm_punjab",
    name: "Punjab Wheatfield",
    farmerId: "fm_005",
    region: "Punjab",
    country: "India",
    location: { lat: 30.73, lng: 76.78 },
    boundary: { polygon: [[0.20, 0.20], [0.72, 0.18], [0.84, 0.52], [0.62, 0.84], [0.18, 0.78]] },
    acreage: 65,
    crops: ["wheat", "rice"],
    certifications: [],
    joinedAt: "2024-01-09",
    satelliteRefresh: "2026-05-11T05:10:00Z",
  },
  {
    id: "farm_andes",
    name: "Andes Highland Coffee",
    farmerId: "fm_006",
    region: "Caldas",
    country: "Colombia",
    location: { lat: 5.07, lng: -75.51 },
    boundary: { polygon: [[0.30, 0.10], [0.74, 0.22], [0.84, 0.66], [0.50, 0.92], [0.18, 0.72], [0.14, 0.32]] },
    acreage: 22,
    crops: ["coffee"],
    certifications: ["rainforest-alliance", "fair-trade", "regenerative-organic"],
    joinedAt: "2022-06-30",
    satelliteRefresh: "2026-05-12T13:55:00Z",
  },
  {
    id: "farm_kenya",
    name: "Rift Valley Smallholder Hub",
    farmerId: "fm_007",
    region: "Nakuru",
    country: "Kenya",
    location: { lat: -0.3, lng: 36.07 },
    boundary: { polygon: [[0.22, 0.18], [0.68, 0.14], [0.86, 0.46], [0.74, 0.80], [0.32, 0.88], [0.10, 0.58]] },
    acreage: 48,
    crops: ["maize", "pulses"],
    certifications: ["fair-trade"],
    joinedAt: "2023-09-18",
    satelliteRefresh: "2026-05-12T07:30:00Z",
  },
  {
    id: "farm_sahel",
    name: "Pearl Millet Collective",
    farmerId: "fm_008",
    region: "Maradi",
    country: "Niger",
    location: { lat: 13.5, lng: 7.1 },
    boundary: { polygon: [[0.15, 0.25], [0.65, 0.20], [0.82, 0.50], [0.70, 0.80], [0.20, 0.78]] },
    acreage: 92,
    crops: ["millet"],
    certifications: [],
    joinedAt: "2024-04-01",
    satelliteRefresh: "2026-05-11T08:05:00Z",
  },
];

const trend = (base: number, dir: 1 | 0 | -1, jitter = 3): number[] => {
  const out: number[] = [];
  for (let i = 12; i >= 0; i--) {
    const drift = dir * (12 - i) * 0.6;
    const noise = ((i * 9301 + 49297) % 233280) / 233280;
    out.push(Math.max(20, Math.min(100, Math.round(base - dir * i * 0.6 + drift + (noise - 0.5) * jitter * 2))));
  }
  return out;
};

export const scoreCards: ScoreCard[] = [
  {
    farmId: "farm_aravalli", asOf: "2026-05-12",
    composite: 88, soilHealth: 90, waterEfficiency: 86, consistency: 84, cropQuality: 88,
    fulfillment: 92, sustainability: 94, carbonReadiness: 89, compliance: 91, reportingReliability: 87,
    trend: trend(82, 1), stars: 5, rank: 12, rankOutOf: 480,
  },
  {
    farmId: "farm_mekong", asOf: "2026-05-12",
    composite: 81, soilHealth: 78, waterEfficiency: 72, consistency: 88, cropQuality: 83,
    fulfillment: 89, sustainability: 74, carbonReadiness: 70, compliance: 86, reportingReliability: 82,
    trend: trend(80, 0), stars: 4, rank: 41, rankOutOf: 480,
  },
  {
    farmId: "farm_cerrado", asOf: "2026-05-12",
    composite: 83, soilHealth: 76, waterEfficiency: 80, consistency: 86, cropQuality: 88,
    fulfillment: 90, sustainability: 72, carbonReadiness: 78, compliance: 88, reportingReliability: 86,
    trend: trend(80, 1, 2), stars: 4, rank: 28, rankOutOf: 480,
  },
  {
    farmId: "farm_iowa", asOf: "2026-05-12",
    composite: 93, soilHealth: 92, waterEfficiency: 91, consistency: 95, cropQuality: 94,
    fulfillment: 96, sustainability: 88, carbonReadiness: 92, compliance: 96, reportingReliability: 95,
    trend: trend(89, 1, 2), stars: 5, rank: 3, rankOutOf: 480,
  },
  {
    farmId: "farm_punjab", asOf: "2026-05-12",
    composite: 64, soilHealth: 58, waterEfficiency: 52, consistency: 70, cropQuality: 68,
    fulfillment: 72, sustainability: 56, carbonReadiness: 48, compliance: 70, reportingReliability: 66,
    trend: trend(70, -1, 4), stars: 3, rank: 187, rankOutOf: 480,
  },
  {
    farmId: "farm_andes", asOf: "2026-05-12",
    composite: 90, soilHealth: 88, waterEfficiency: 92, consistency: 90, cropQuality: 95,
    fulfillment: 93, sustainability: 91, carbonReadiness: 86, compliance: 92, reportingReliability: 88,
    trend: trend(86, 1, 2), stars: 5, rank: 8, rankOutOf: 480,
  },
  {
    farmId: "farm_kenya", asOf: "2026-05-12",
    composite: 71, soilHealth: 68, waterEfficiency: 64, consistency: 74, cropQuality: 76,
    fulfillment: 78, sustainability: 70, carbonReadiness: 62, compliance: 80, reportingReliability: 68,
    trend: trend(64, 1, 3), stars: 4, rank: 96, rankOutOf: 480,
  },
  {
    farmId: "farm_sahel", asOf: "2026-05-12",
    composite: 52, soilHealth: 46, waterEfficiency: 38, consistency: 58, cropQuality: 60,
    fulfillment: 64, sustainability: 50, carbonReadiness: 36, compliance: 62, reportingReliability: 54,
    trend: trend(54, -1, 4), stars: 2, rank: 312, rankOutOf: 480,
  },
];

const repeat = <T,>(n: number, fn: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => fn(i));

export const sensors: Sensor[] = farms.flatMap((f) => {
  const isPremium = ["farm_iowa", "farm_aravalli", "farm_andes"].includes(f.id);
  const isStruggling = f.id === "farm_sahel" || f.id === "farm_punjab";
  return [
    {
      id: `${f.id}_s_moist`, farmId: f.id, type: "soil-moisture", label: "Soil Moisture · Block A",
      status: isStruggling ? "degraded" : "online", batteryPct: isStruggling ? 38 : 86,
      lastReadingAt: "2026-05-12T08:42:00Z",
      value: isStruggling ? 18 : isPremium ? 32 : 27, unit: "%",
      history24h: repeat(24, (i) => Math.round((isStruggling ? 16 : 28) + Math.sin(i / 3) * 3 + (i % 5))),
    },
    {
      id: `${f.id}_s_ph`, farmId: f.id, type: "soil-ph", label: "Soil pH · Block A",
      status: "online", batteryPct: 92, lastReadingAt: "2026-05-12T08:42:00Z",
      value: isPremium ? 6.6 : isStruggling ? 5.4 : 6.2, unit: "pH",
    },
    {
      id: `${f.id}_s_n`, farmId: f.id, type: "nitrogen", label: "Nitrogen · Block B",
      status: f.id === "farm_kenya" ? "degraded" : "online",
      batteryPct: 71, lastReadingAt: "2026-05-12T08:42:00Z",
      value: isPremium ? 42 : isStruggling ? 18 : 31, unit: "ppm",
    },
    {
      id: `${f.id}_s_wx`, farmId: f.id, type: "weather-station", label: "Weather Station",
      status: f.id === "farm_sahel" ? "offline" : "online",
      batteryPct: 64, lastReadingAt: "2026-05-12T08:42:00Z",
      value: f.country === "USA" ? 22 : f.country === "Niger" ? 41 : 31, unit: "°C",
    },
  ];
});

const ago = (days: number) => {
  const d = new Date("2026-05-12T08:00:00Z");
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString();
};

export const soilReadings: SoilReading[] = farms.flatMap((f) => {
  const profile =
    f.id === "farm_iowa" || f.id === "farm_aravalli"
      ? { ph: 6.7, n: 44, p: 28, k: 38, m: 32, s: 0.3, t: 22, om: 4.2 }
      : f.id === "farm_sahel" || f.id === "farm_punjab"
        ? { ph: 5.4, n: 18, p: 12, k: 20, m: 18, s: 0.9, t: 34, om: 1.4 }
        : { ph: 6.2, n: 30, p: 22, k: 28, m: 26, s: 0.5, t: 27, om: 2.8 };
  return repeat(8, (i) => ({
    farmId: f.id,
    takenAt: ago(i * 14),
    ph: +(profile.ph + (i % 3 - 1) * 0.1).toFixed(2),
    nitrogenPpm: profile.n + (i % 3) * 2,
    phosphorusPpm: profile.p + (i % 2) * 2,
    potassiumPpm: profile.k + (i % 4),
    moisturePct: profile.m + (i % 5),
    salinityDsM: +(profile.s + (i % 2) * 0.05).toFixed(2),
    temperatureC: profile.t + (i % 4 - 2),
    organicMatterPct: +(profile.om + (i % 3) * 0.1).toFixed(2),
  }));
});

export const remoteSensing: RemoteSensingFrame[] = farms.flatMap((f) => {
  const ndviBase = f.id === "farm_sahel" ? 0.32 : f.id === "farm_punjab" ? 0.48 : f.id === "farm_iowa" ? 0.82 : 0.68;
  return repeat(6, (i) => ({
    farmId: f.id,
    capturedAt: ago(i * 7),
    source: i % 3 === 0 ? "sentinel-2" : i % 3 === 1 ? "landsat-9" : "planet",
    ndvi: +(ndviBase + (i % 4) * 0.02 - 0.04).toFixed(2),
    ndmi: +(ndviBase * 0.7 + (i % 3) * 0.02).toFixed(2),
    lstC: f.country === "Niger" ? 42 - i : f.country === "USA" ? 24 + i : 30 + (i % 3),
    cloudCoverPct: i % 4 === 0 ? 5 : i * 4,
  }));
});

export const recommendations: Recommendation[] = [
  {
    id: "rec_001", farmId: "farm_aravalli",
    title: "Apply potassium-rich foliar spray to Block B",
    rationale: "K levels trending 12% below seasonal optimum; satellite NDMI shows stress emerging in northeast quadrant.",
    category: "nutrition", severity: "medium",
    yieldUpliftPct: 6.2, revenueImpactUsd: 1840, sustainabilityDelta: 0.4,
    carbonDeltaTco2e: 0.0, modelConfidence: 0.88,
    generatedAt: ago(1), windowDays: 7, status: "new",
  },
  {
    id: "rec_002", farmId: "farm_aravalli",
    title: "Introduce cowpea cover crop after millet harvest",
    rationale: "Cowpea fixes 60-80 kg N/ha and will lift soil organic matter ahead of next pulse cycle.",
    category: "rotation", severity: "info",
    yieldUpliftPct: 4.8, revenueImpactUsd: 980, sustainabilityDelta: 1.4,
    carbonDeltaTco2e: 0.9, modelConfidence: 0.81,
    generatedAt: ago(3), windowDays: 45, status: "new",
  },
  {
    id: "rec_003", farmId: "farm_punjab",
    title: "Shift irrigation to 5-9am window — heat stress trending high",
    rationale: "Forecast LST exceeds 38°C four of next seven days. Evening irrigation drives evapotranspiration losses above 30%.",
    category: "irrigation", severity: "high",
    yieldUpliftPct: 9.1, revenueImpactUsd: 3120, sustainabilityDelta: 1.1,
    carbonDeltaTco2e: 0.0, modelConfidence: 0.93,
    generatedAt: ago(0), windowDays: 5, status: "new",
  },
  {
    id: "rec_004", farmId: "farm_punjab",
    title: "Apply gypsum to neutralize Block C salinity",
    rationale: "EC trending 0.9 dS/m — yield drag estimated at 14% if unaddressed before tillering.",
    category: "soil-health", severity: "high",
    yieldUpliftPct: 11.4, revenueImpactUsd: 4280, sustainabilityDelta: 0.7,
    carbonDeltaTco2e: 0.2, modelConfidence: 0.86,
    generatedAt: ago(2), windowDays: 14, status: "new",
  },
  {
    id: "rec_005", farmId: "farm_iowa",
    title: "Reduce nitrogen application 18% — already near saturation",
    rationale: "Tissue tests + leaf NDVI show plants are not nutrient-limited. Over-application risks runoff penalty under buyer contract.",
    category: "nutrition", severity: "medium",
    yieldUpliftPct: 1.2, revenueImpactUsd: 6800, sustainabilityDelta: 2.2,
    carbonDeltaTco2e: 1.6, modelConfidence: 0.94,
    generatedAt: ago(1), windowDays: 10, status: "accepted",
  },
  {
    id: "rec_006", farmId: "farm_mekong",
    title: "Alternate wet-dry irrigation in fields 4–7",
    rationale: "AWD cuts methane emissions 30-50% with negligible yield impact for IR504 rice variety.",
    category: "carbon", severity: "low",
    yieldUpliftPct: -0.4, revenueImpactUsd: 0, sustainabilityDelta: 3.1,
    carbonDeltaTco2e: 2.4, modelConfidence: 0.79,
    generatedAt: ago(4), windowDays: 30, status: "new",
  },
  {
    id: "rec_007", farmId: "farm_cerrado",
    title: "Schedule fungicide pass — soybean rust risk elevated",
    rationale: "Humidity + temperature pattern matches 2022 outbreak signature in adjacent region. Confidence rising daily.",
    category: "pest-disease", severity: "high",
    yieldUpliftPct: 7.8, revenueImpactUsd: 21400, sustainabilityDelta: -0.3,
    carbonDeltaTco2e: -0.1, modelConfidence: 0.87,
    generatedAt: ago(1), windowDays: 4, status: "new",
  },
  {
    id: "rec_008", farmId: "farm_andes",
    title: "Plant shade canopy on 2.4ha south-facing slope",
    rationale: "Inga edulis cover will reduce LST 3-5°C and protect berries through forecast dry spell.",
    category: "soil-health", severity: "medium",
    yieldUpliftPct: 3.8, revenueImpactUsd: 5640, sustainabilityDelta: 1.9,
    carbonDeltaTco2e: 3.2, modelConfidence: 0.83,
    generatedAt: ago(2), windowDays: 60, status: "new",
  },
  {
    id: "rec_009", farmId: "farm_kenya",
    title: "Adopt biochar amendment for Block 2",
    rationale: "Low OM + recurrent dry spell — biochar improves moisture retention by 18-24% in similar Rift Valley soils.",
    category: "soil-health", severity: "medium",
    yieldUpliftPct: 8.2, revenueImpactUsd: 1980, sustainabilityDelta: 2.4,
    carbonDeltaTco2e: 1.8, modelConfidence: 0.74,
    generatedAt: ago(2), windowDays: 30, status: "new",
  },
  {
    id: "rec_010", farmId: "farm_sahel",
    title: "Adopt zaï pit planting + manure micro-dosing",
    rationale: "Combination has lifted millet yields 40-120% across 14 comparable Sahel pilots. Highest-leverage intervention available.",
    category: "soil-health", severity: "critical",
    yieldUpliftPct: 62.0, revenueImpactUsd: 2840, sustainabilityDelta: 4.6,
    carbonDeltaTco2e: 1.1, modelConfidence: 0.71,
    generatedAt: ago(0), windowDays: 21, status: "new",
  },
];

export const riskAlerts: RiskAlert[] = [
  {
    id: "risk_001", farmId: "farm_punjab", type: "heat-stress", severity: "high",
    probability: 0.86, etaDays: 4,
    description: "Heat dome forecast lifts max temps to 41°C across 5-day window during wheat grain-fill.",
    suggestedAction: "Bring irrigation forward to 5am and apply foliar potassium silicate.",
    modelConfidence: 0.89, detectedAt: ago(0),
    evidence: ["ECMWF ensemble", "GFS deterministic", "Last-week LST trend", "Tissue test from 2026-05-08"],
  },
  {
    id: "risk_002", farmId: "farm_punjab", type: "soil-degradation", severity: "high",
    probability: 0.78, etaDays: 14,
    description: "Salinity creeping toward 1.1 dS/m in Block C — yield drag accelerates beyond 1.0.",
    suggestedAction: "Apply gypsum + leaching irrigation cycle. Re-test in 21 days.",
    modelConfidence: 0.81, detectedAt: ago(2),
    evidence: ["Soil sensor trend (60d)", "Lab assay 2026-04-22", "Sentinel-2 spectral salinity index"],
  },
  {
    id: "risk_003", farmId: "farm_cerrado", type: "disease", severity: "high",
    probability: 0.74, etaDays: 7,
    description: "Asian soybean rust spore risk model fires — adjacent municipality reported outbreak May 8.",
    suggestedAction: "Apply triazole + strobilurin fungicide pass within 4 days.",
    modelConfidence: 0.83, detectedAt: ago(1),
    evidence: ["Regional outbreak feed", "Humidity + temp signature", "Aerobiological model"],
  },
  {
    id: "risk_004", farmId: "farm_sahel", type: "drought", severity: "critical",
    probability: 0.91, etaDays: 21,
    description: "30-day rainfall anomaly -68% versus 10-year normal. Soil moisture trajectory hits failure point ~June 6.",
    suggestedAction: "Activate emergency water harvesting + zaï pit retrofit on 30% of acreage.",
    modelConfidence: 0.78, detectedAt: ago(1),
    evidence: ["CHIRPS rainfall anomaly", "SMAP soil moisture trend", "Local pond level reports"],
  },
  {
    id: "risk_005", farmId: "farm_mekong", type: "flood", severity: "medium",
    probability: 0.42, etaDays: 12,
    description: "Upstream river gauge rising — moderate flood probability if forecast typhoon track holds.",
    suggestedAction: "Pre-drain Block 7 paddies, secure stored harvest, confirm pump fuel.",
    modelConfidence: 0.71, detectedAt: ago(0),
    evidence: ["Mekong River Commission gauge", "JTWC track", "Saturation Index"],
  },
  {
    id: "risk_006", farmId: "farm_kenya", type: "nutrient-depletion", severity: "medium",
    probability: 0.58, etaDays: 28,
    description: "Nitrogen depletion likely after current maize cycle — soil N reserves projected below 22 ppm.",
    suggestedAction: "Plan green manure cover crop or short-cycle legume.",
    modelConfidence: 0.76, detectedAt: ago(3),
    evidence: ["Soil sensor trend", "Crop uptake model", "Comparable region cohort"],
  },
  {
    id: "risk_007", farmId: "farm_aravalli", type: "yield-shortfall", severity: "low",
    probability: 0.18, etaDays: 60,
    description: "Slight yield drag possible if monsoon arrives 7+ days late — already mitigated by sowing window choice.",
    suggestedAction: "Hold current plan; monitor IMD forecast updates weekly.",
    modelConfidence: 0.66, detectedAt: ago(4),
    evidence: ["IMD long-range outlook", "Historical analog years", "Local rain gauge"],
  },
  {
    id: "risk_008", farmId: "farm_iowa", type: "contract-failure", severity: "low",
    probability: 0.05, etaDays: 90,
    description: "Probability of missing volume commitment on Contract C-7821 is below 5%.",
    suggestedAction: "No action required. Continue current management.",
    modelConfidence: 0.95, detectedAt: ago(2),
    evidence: ["Yield forecast model", "Stage-stage progression", "Contract scope"],
  },
];

export const buyers: Buyer[] = [
  { id: "buy_global_grains", name: "Global Grains Trading", category: "Trader", regions: ["South Asia", "Africa", "South America"], procurementTons: 240000 },
  { id: "buy_origo_cpg", name: "Origo Foods", category: "CPG", regions: ["EU", "North America"], procurementTons: 18000 },
  { id: "buy_kawa_roasters", name: "Kawa Roasters", category: "Roaster", regions: ["LATAM", "Africa"], procurementTons: 4200 },
  { id: "buy_indus_mill", name: "Indus Mill Co", category: "Mill", regions: ["South Asia"], procurementTons: 88000 },
  { id: "buy_terraverde", name: "TerraVerde Retail", category: "Retailer", regions: ["EU"], procurementTons: 32000 },
];

export const contracts: Contract[] = [
  {
    id: "C-7821", buyerId: "buy_origo_cpg", farmId: "farm_iowa", crop: "soybean",
    volumeTons: 1800, pricePerTonUsd: 540, deliveryAt: "2026-10-15",
    status: "active", fulfillmentConfidence: 0.96,
    milestones: [
      { label: "Plant verified", dueAt: "2026-04-25", done: true },
      { label: "V6 stage verified", dueAt: "2026-06-30", done: false },
      { label: "Yield prediction lock", dueAt: "2026-09-01", done: false },
      { label: "Delivery", dueAt: "2026-10-15", done: false },
    ],
  },
  {
    id: "C-7822", buyerId: "buy_origo_cpg", farmId: "farm_aravalli", crop: "pulses",
    volumeTons: 80, pricePerTonUsd: 1180, deliveryAt: "2026-11-20",
    status: "active", fulfillmentConfidence: 0.89,
    milestones: [
      { label: "Plant verified", dueAt: "2026-06-15", done: false },
      { label: "Bloom verified", dueAt: "2026-08-10", done: false },
      { label: "Yield lock", dueAt: "2026-10-01", done: false },
      { label: "Delivery", dueAt: "2026-11-20", done: false },
    ],
  },
  {
    id: "C-7823", buyerId: "buy_kawa_roasters", farmId: "farm_andes", crop: "coffee",
    volumeTons: 14, pricePerTonUsd: 6400, deliveryAt: "2026-12-05",
    status: "active", fulfillmentConfidence: 0.92,
    milestones: [
      { label: "Cherry set verified", dueAt: "2026-07-01", done: false },
      { label: "Mill audit", dueAt: "2026-10-15", done: false },
      { label: "Delivery", dueAt: "2026-12-05", done: false },
    ],
  },
  {
    id: "C-7824", buyerId: "buy_indus_mill", farmId: "farm_punjab", crop: "wheat",
    volumeTons: 220, pricePerTonUsd: 290, deliveryAt: "2026-06-25",
    status: "at-risk", fulfillmentConfidence: 0.61,
    milestones: [
      { label: "Grain fill verified", dueAt: "2026-05-15", done: false },
      { label: "Pre-harvest audit", dueAt: "2026-06-10", done: false },
      { label: "Delivery", dueAt: "2026-06-25", done: false },
    ],
  },
  {
    id: "C-7825", buyerId: "buy_global_grains", farmId: "farm_cerrado", crop: "soybean",
    volumeTons: 6200, pricePerTonUsd: 520, deliveryAt: "2026-09-30",
    status: "active", fulfillmentConfidence: 0.84,
    milestones: [
      { label: "R3 stage verified", dueAt: "2026-06-20", done: false },
      { label: "Disease check", dueAt: "2026-07-25", done: false },
      { label: "Harvest verified", dueAt: "2026-09-15", done: false },
      { label: "Delivery", dueAt: "2026-09-30", done: false },
    ],
  },
  {
    id: "C-7826", buyerId: "buy_terraverde", farmId: "farm_mekong", crop: "rice",
    volumeTons: 520, pricePerTonUsd: 430, deliveryAt: "2026-10-30",
    status: "active", fulfillmentConfidence: 0.88,
    milestones: [
      { label: "Transplant verified", dueAt: "2026-06-15", done: false },
      { label: "Mid-tiller verified", dueAt: "2026-07-30", done: false },
      { label: "Harvest verified", dueAt: "2026-10-10", done: false },
      { label: "Delivery", dueAt: "2026-10-30", done: false },
    ],
  },
];

export const targets: Target[] = [
  {
    id: "tgt_001", scope: { type: "farm", id: "farm_aravalli" }, kind: "soil-health-score",
    baseline: 76, current: 88, goal: 92, unit: "score", deadline: "2026-12-31",
    predictedAchievement: 0.78,
  },
  {
    id: "tgt_002", scope: { type: "farm", id: "farm_aravalli" }, kind: "carbon-sequestration",
    baseline: 0, current: 1.4, goal: 3.0, unit: "tCO2e/ha", deadline: "2027-06-30",
    predictedAchievement: 0.66,
  },
  {
    id: "tgt_003", scope: { type: "contract", id: "C-7821" }, kind: "nitrogen-runoff-reduction",
    baseline: 100, current: 78, goal: 60, unit: "% of baseline", deadline: "2026-10-15",
    predictedAchievement: 0.81,
  },
  {
    id: "tgt_004", scope: { type: "farm", id: "farm_punjab" }, kind: "water-efficiency",
    baseline: 100, current: 92, goal: 70, unit: "% of baseline", deadline: "2026-12-31",
    predictedAchievement: 0.34,
  },
  {
    id: "tgt_005", scope: { type: "buyer", id: "buy_origo_cpg" }, kind: "regenerative-threshold",
    baseline: 18, current: 41, goal: 60, unit: "% of supply", deadline: "2027-12-31",
    predictedAchievement: 0.72,
  },
];

/* ── Financing layer ──────────────────────────────────────────────── */

export const lenders: Lender[] = [
  { id: "lnd_kisan", name: "Kisan Credit Bank", type: "Bank", aumUsd: 4_200_000_000, defaultRatePct: 3.4, regions: ["South Asia"] },
  { id: "lnd_juno", name: "Juno Embedded Capital", type: "Embedded-Fintech", aumUsd: 320_000_000, defaultRatePct: 1.9, regions: ["Global"] },
  { id: "lnd_terra", name: "TerraImpact Fund", type: "Impact-Fund", aumUsd: 880_000_000, defaultRatePct: 2.6, regions: ["LATAM", "Africa"] },
  { id: "lnd_savannah", name: "Savannah MFI", type: "MFI", aumUsd: 64_000_000, defaultRatePct: 4.1, regions: ["Africa"] },
  { id: "lnd_iowa_farm", name: "Iowa Farm Trust", type: "Cooperative", aumUsd: 1_100_000_000, defaultRatePct: 1.4, regions: ["North America"] },
];

export const loanApplications: LoanApplication[] = [
  {
    id: "app_001", farmId: "farm_aravalli", lenderId: "lnd_terra",
    product: "regenerative-linked", amountUsd: 28_000, tenorMonths: 18, rateAprPct: 9.2,
    status: "ai-underwritten", submittedAt: ago(2),
    aiCreditScore: 84, pdPct: 3.1, lgdPct: 22, expectedYieldUsd: 4_410,
    factors: [
      { name: "Verified yield consistency", weight: 0.22, contribution: 19, signal: "84 (5y CV 9%)" },
      { name: "Sustainability index", weight: 0.18, contribution: 17, signal: "94/100 — regen-organic" },
      { name: "Procurement contract C-7822", weight: 0.20, contribution: 18, signal: "Origo Foods · 80t pulses · 89% confidence" },
      { name: "Soil organic matter trajectory", weight: 0.10, contribution: 8, signal: "+0.4 pp per season" },
      { name: "Sensor mesh integrity", weight: 0.08, contribution: 7, signal: "4/4 nodes online · 92% uptime" },
      { name: "MRV reporting reliability", weight: 0.12, contribution: 11, signal: "Hash-anchored, no anomalies in 13mo" },
      { name: "Climate-adjusted revenue confidence", weight: 0.10, contribution: 4, signal: "Monsoon outlook +1σ" },
    ],
    collateral: [
      { type: "procurement-contract", valueUsd: 94_400, description: "C-7822 — Origo Foods, 80t pulses @ $1,180/t" },
      { type: "warehouse-receipt", valueUsd: 8_200, description: "Cold-store millet inventory · Jaipur node" },
    ],
  },
  {
    id: "app_002", farmId: "farm_punjab", lenderId: "lnd_kisan",
    product: "input-credit", amountUsd: 14_000, tenorMonths: 9, rateAprPct: 11.8,
    status: "submitted", submittedAt: ago(1),
    aiCreditScore: 58, pdPct: 12.4, lgdPct: 38, expectedYieldUsd: 760,
    factors: [
      { name: "Heat-stress alert (active)", weight: 0.18, contribution: -14, signal: "Risk r-001 · 86% probability" },
      { name: "Soil salinity drift", weight: 0.16, contribution: -12, signal: "EC trending 0.9 → 1.1 dS/m" },
      { name: "Water efficiency score", weight: 0.14, contribution: -8, signal: "52/100 · below cohort" },
      { name: "Procurement contract C-7824", weight: 0.18, contribution: 11, signal: "Indus Mill · 220t · 61% conf" },
      { name: "Yield consistency", weight: 0.14, contribution: 6, signal: "70/100" },
      { name: "MRV reporting", weight: 0.10, contribution: 5, signal: "66/100 · improving" },
      { name: "Recovery plan attached", weight: 0.10, contribution: 8, signal: "Gypsum + leaching cycle" },
    ],
    collateral: [
      { type: "procurement-contract", valueUsd: 63_800, description: "C-7824 — Indus Mill, 220t wheat @ $290/t (at-risk)" },
    ],
  },
  {
    id: "app_003", farmId: "farm_iowa", lenderId: "lnd_iowa_farm",
    product: "term-loan", amountUsd: 480_000, tenorMonths: 60, rateAprPct: 6.4,
    status: "approved", submittedAt: ago(8), decisionAt: ago(2),
    aiCreditScore: 96, pdPct: 0.6, lgdPct: 14, expectedYieldUsd: 102_400,
    factors: [
      { name: "Composite trust score", weight: 0.22, contribution: 22, signal: "93 · top 3 of 480" },
      { name: "Procurement portfolio", weight: 0.20, contribution: 19, signal: "C-7821 + 4 standing buyers · $4.1M ann." },
      { name: "Equipment collateral", weight: 0.16, contribution: 15, signal: "$320k assessed · 4 telemetry-tracked units" },
      { name: "Reporting reliability", weight: 0.10, contribution: 10, signal: "95/100" },
      { name: "Sustainability premium", weight: 0.12, contribution: 11, signal: "88/100 · regen-organic" },
      { name: "Cash-flow stability (5y)", weight: 0.12, contribution: 11, signal: "CV 6%" },
      { name: "Insurance stack", weight: 0.08, contribution: 8, signal: "3 active parametric policies" },
    ],
    collateral: [
      { type: "land", valueUsd: 1_240_000, description: "320 ha · Story County · USDA verified" },
      { type: "equipment", valueUsd: 320_000, description: "4 John Deere units · ISOBUS telemetry" },
      { type: "procurement-contract", valueUsd: 972_000, description: "C-7821 — Origo Foods, 1,800t soy" },
    ],
    decisionReasons: ["Top-decile composite", "Procurement coverage > 2× loan", "Auto-priced into Verdant rate book"],
  },
  {
    id: "app_004", farmId: "farm_andes", lenderId: "lnd_terra",
    product: "regenerative-linked", amountUsd: 36_000, tenorMonths: 24, rateAprPct: 7.8,
    status: "approved", submittedAt: ago(5), decisionAt: ago(1),
    aiCreditScore: 91, pdPct: 1.4, lgdPct: 18, expectedYieldUsd: 6_120,
    factors: [
      { name: "Coffee quality consistency", weight: 0.22, contribution: 21, signal: "Cup score 86.5 — 3y mean" },
      { name: "Procurement contract C-7823", weight: 0.18, contribution: 17, signal: "Kawa · 14t · 92% conf" },
      { name: "Rainforest Alliance + Fair Trade", weight: 0.16, contribution: 15, signal: "Premium-grade certified" },
      { name: "Carbon sequestration trajectory", weight: 0.14, contribution: 13, signal: "Shade canopy expanding 2.4ha" },
      { name: "Sensor mesh integrity", weight: 0.08, contribution: 7, signal: "4/4 nodes online" },
      { name: "Microclimate volatility", weight: 0.12, contribution: 8, signal: "LST σ 1.2°C — low" },
      { name: "Reporting reliability", weight: 0.10, contribution: 10, signal: "88/100" },
    ],
    collateral: [
      { type: "procurement-contract", valueUsd: 89_600, description: "C-7823 — Kawa Roasters, 14t coffee @ $6,400/t" },
      { type: "land", valueUsd: 180_000, description: "22 ha · Caldas highland · titled" },
    ],
    decisionReasons: ["Sustainability-linked rate cut −120bps applied", "Fair-Trade premium underwrites buffer"],
  },
  {
    id: "app_005", farmId: "farm_kenya", lenderId: "lnd_savannah",
    product: "input-credit", amountUsd: 4_800, tenorMonths: 8, rateAprPct: 14.5,
    status: "ai-underwritten", submittedAt: ago(0),
    aiCreditScore: 71, pdPct: 6.8, lgdPct: 30, expectedYieldUsd: 410,
    factors: [
      { name: "Recovery trajectory", weight: 0.18, contribution: 14, signal: "+7 pts in 13mo · improving" },
      { name: "Cohort resilience", weight: 0.16, contribution: 12, signal: "Top quartile of Rift Valley smallholders" },
      { name: "Recommendation uptake", weight: 0.14, contribution: 11, signal: "Biochar + cover crop accepted" },
      { name: "Sensor coverage", weight: 0.10, contribution: 4, signal: "1 node degraded" },
      { name: "Buyer interest signal", weight: 0.14, contribution: 9, signal: "2 CPGs in active discovery" },
      { name: "Drought exposure", weight: 0.16, contribution: -6, signal: "21d ETA risk · medium" },
      { name: "Mobile money repayment history", weight: 0.12, contribution: 10, signal: "M-Pesa 24mo · 100% on-time" },
    ],
    collateral: [
      { type: "warehouse-receipt", valueUsd: 7_400, description: "Maize stored at Nakuru aggregation center" },
    ],
  },
  {
    id: "app_006", farmId: "farm_mekong", lenderId: "lnd_juno",
    product: "procurement-backed", amountUsd: 92_000, tenorMonths: 12, rateAprPct: 8.4,
    status: "funded", submittedAt: ago(14), decisionAt: ago(10),
    aiCreditScore: 82, pdPct: 2.6, lgdPct: 16, expectedYieldUsd: 11_280,
    factors: [
      { name: "Procurement contract C-7826", weight: 0.24, contribution: 22, signal: "TerraVerde · 520t rice · 88% conf" },
      { name: "AWD methane-reduction premium", weight: 0.14, contribution: 12, signal: "Locked into TerraVerde scope-3 buy" },
      { name: "Cooperative aggregation", weight: 0.16, contribution: 14, signal: "12 farms pooled · risk diversified" },
      { name: "Yield consistency", weight: 0.14, contribution: 12, signal: "88/100" },
      { name: "Flood exposure", weight: 0.14, contribution: -8, signal: "12d ETA · medium" },
      { name: "Sensor coverage", weight: 0.08, contribution: 7, signal: "4/4 online" },
      { name: "Reporting", weight: 0.10, contribution: 9, signal: "82/100" },
    ],
    collateral: [
      { type: "procurement-contract", valueUsd: 223_600, description: "C-7826 — TerraVerde Retail, 520t rice @ $430/t" },
    ],
    decisionReasons: ["Procurement-backed escrow flow approved", "Embedded into TerraVerde supplier finance program"],
  },
  {
    id: "app_007", farmId: "farm_sahel", lenderId: "lnd_savannah",
    product: "input-credit", amountUsd: 2_200, tenorMonths: 6, rateAprPct: 18.0,
    status: "rejected", submittedAt: ago(4), decisionAt: ago(2),
    aiCreditScore: 39, pdPct: 24.0, lgdPct: 52, expectedYieldUsd: 95,
    factors: [
      { name: "Critical drought trajectory", weight: 0.20, contribution: -22, signal: "91% probability · 21d ETA" },
      { name: "Composite score", weight: 0.18, contribution: -10, signal: "52/100 — declining" },
      { name: "No procurement coverage", weight: 0.16, contribution: -14, signal: "Open market only" },
      { name: "Soil OM critical", weight: 0.10, contribution: -6, signal: "1.4% · below regen threshold" },
      { name: "Recovery roadmap available", weight: 0.16, contribution: 11, signal: "Zaï pit retrofit eligible for grant" },
      { name: "Cohort climate risk", weight: 0.12, contribution: -7, signal: "Sahel rainfall anomaly −68%" },
      { name: "Sensor outage", weight: 0.08, contribution: -3, signal: "Weather station offline" },
    ],
    collateral: [
      { type: "none", valueUsd: 0, description: "No tangible collateral submitted" },
    ],
    decisionReasons: ["Re-route to TerraImpact regenerative grant facility", "Re-apply post zaï pit retrofit"],
  },
  {
    id: "app_008", farmId: "farm_cerrado", lenderId: "lnd_juno",
    product: "equipment-lease", amountUsd: 220_000, tenorMonths: 36, rateAprPct: 7.4,
    status: "approved", submittedAt: ago(11), decisionAt: ago(3),
    aiCreditScore: 88, pdPct: 1.8, lgdPct: 12, expectedYieldUsd: 28_400,
    factors: [
      { name: "Procurement portfolio", weight: 0.22, contribution: 21, signal: "C-7825 · 6,200t soy · $3.2M" },
      { name: "Equipment ROI model", weight: 0.18, contribution: 16, signal: "Sprayer pays back in 14 months" },
      { name: "Disease early-warning active", weight: 0.10, contribution: -4, signal: "Soybean rust 74%" },
      { name: "Yield consistency", weight: 0.14, contribution: 13, signal: "86/100" },
      { name: "Verified land area", weight: 0.12, contribution: 12, signal: "1,480ha · INPE deforestation-clean" },
      { name: "Carbon scope 3 contract", weight: 0.10, contribution: 9, signal: "Origo scope-3 supplier of record" },
      { name: "Sensor mesh", weight: 0.10, contribution: 9, signal: "4/4 online" },
    ],
    collateral: [
      { type: "equipment", valueUsd: 220_000, description: "Self-propelled boom sprayer · 36m" },
      { type: "procurement-contract", valueUsd: 3_224_000, description: "C-7825 — Global Grains, 6,200t soy" },
    ],
    decisionReasons: ["Lease title held by lender", "Equipment telemetry-monitored"],
  },
];

export const loanServicing: LoanServicing[] = [
  {
    id: "srv_001", applicationId: "app_003", farmId: "farm_iowa", lenderId: "lnd_iowa_farm",
    outstandingUsd: 462_300, nextPaymentUsd: 9_840, nextPaymentAt: "2026-06-01",
    daysPastDue: 0, earlyWarningScore: 8, warnings: [],
  },
  {
    id: "srv_002", applicationId: "app_006", farmId: "farm_mekong", lenderId: "lnd_juno",
    outstandingUsd: 78_400, nextPaymentUsd: 8_120, nextPaymentAt: "2026-05-28",
    daysPastDue: 0, earlyWarningScore: 24,
    warnings: ["Flood probability rising to 42% · pre-drain triggered"],
  },
  {
    id: "srv_003", applicationId: "app_008", farmId: "farm_cerrado", lenderId: "lnd_juno",
    outstandingUsd: 218_400, nextPaymentUsd: 6_840, nextPaymentAt: "2026-06-10",
    daysPastDue: 0, earlyWarningScore: 31,
    warnings: ["Soybean rust risk 74% · fungicide pass scheduled"],
  },
  {
    id: "srv_004", applicationId: "app_004", farmId: "farm_andes", lenderId: "lnd_terra",
    outstandingUsd: 35_200, nextPaymentUsd: 1_640, nextPaymentAt: "2026-06-05",
    daysPastDue: 0, earlyWarningScore: 6, warnings: [],
  },
];

/* ── Insurance layer ──────────────────────────────────────────────── */

export const insuranceCarriers: InsuranceCarrier[] = [
  { id: "ins_axos", name: "Axos Re", reinsurerRating: "AA+", premiumPoolUsd: 220_000_000 },
  { id: "ins_rooted", name: "Rooted Mutual", reinsurerRating: "AA", premiumPoolUsd: 84_000_000 },
  { id: "ins_savannah_micro", name: "Savannah Micro-Cover", reinsurerRating: "A", premiumPoolUsd: 12_000_000 },
];

export const insurancePolicies: InsurancePolicy[] = [
  {
    id: "pol_iowa_001", farmId: "farm_iowa", carrierId: "ins_axos",
    coverage: ["heat-stress", "excess-rain", "yield-collapse"],
    sumInsuredUsd: 880_000, premiumUsd: 18_400,
    startAt: "2026-04-01", endAt: "2026-11-30", status: "active",
    triggers: [
      { peril: "heat-stress", metric: "Days LST > 35°C in pollination window", operator: ">=", threshold: 6, windowDays: 30, payoutUsd: 220_000, dataSource: "Sentinel-3 LST + ECMWF" },
      { peril: "excess-rain", metric: "10-day cumulative rainfall mm", operator: ">=", threshold: 220, windowDays: 10, payoutUsd: 180_000, dataSource: "CHIRPS + NOAA" },
      { peril: "yield-collapse", metric: "% below 5y rolling yield mean", operator: ">=", threshold: 25, windowDays: 365, payoutUsd: 480_000, dataSource: "Verdant yield model + USDA NASS" },
    ],
    liveSignal: [
      { metric: "Heat-stress days (rolling)", current: 1, threshold: 6, pctOfThreshold: 17 },
      { metric: "10-day rainfall mm", current: 38, threshold: 220, pctOfThreshold: 17 },
    ],
  },
  {
    id: "pol_punjab_001", farmId: "farm_punjab", carrierId: "ins_rooted",
    coverage: ["heat-stress", "drought"],
    sumInsuredUsd: 22_000, premiumUsd: 1_840,
    startAt: "2026-03-15", endAt: "2026-07-15", status: "trigger-pending",
    triggers: [
      { peril: "heat-stress", metric: "Consecutive days LST > 38°C", operator: ">=", threshold: 4, windowDays: 14, payoutUsd: 9_000, dataSource: "Sentinel-3 LST" },
      { peril: "drought", metric: "30-day rainfall anomaly %", operator: "<=", threshold: -40, windowDays: 30, payoutUsd: 13_000, dataSource: "CHIRPS" },
    ],
    liveSignal: [
      { metric: "Days > 38°C (window)", current: 3, threshold: 4, pctOfThreshold: 75 },
      { metric: "Rainfall anomaly %", current: -32, threshold: -40, pctOfThreshold: 80 },
    ],
  },
  {
    id: "pol_aravalli_001", farmId: "farm_aravalli", carrierId: "ins_rooted",
    coverage: ["drought", "yield-collapse"],
    sumInsuredUsd: 58_000, premiumUsd: 2_320,
    startAt: "2026-04-01", endAt: "2026-12-31", status: "active",
    triggers: [
      { peril: "drought", metric: "Monsoon onset delay (days)", operator: ">=", threshold: 14, windowDays: 30, payoutUsd: 18_000, dataSource: "IMD onset model" },
      { peril: "yield-collapse", metric: "% below cohort yield", operator: ">=", threshold: 20, windowDays: 180, payoutUsd: 40_000, dataSource: "Verdant cohort model" },
    ],
    liveSignal: [
      { metric: "Monsoon onset delay (proj.)", current: 5, threshold: 14, pctOfThreshold: 36 },
    ],
  },
  {
    id: "pol_mekong_001", farmId: "farm_mekong", carrierId: "ins_axos",
    coverage: ["flood", "wind", "excess-rain"],
    sumInsuredUsd: 240_000, premiumUsd: 7_200,
    startAt: "2026-05-01", endAt: "2026-11-30", status: "active",
    triggers: [
      { peril: "flood", metric: "Upstream gauge above 4.2m", operator: ">=", threshold: 1, windowDays: 7, payoutUsd: 120_000, dataSource: "Mekong River Commission" },
      { peril: "wind", metric: "Sustained wind > 100 km/h", operator: ">=", threshold: 1, windowDays: 7, payoutUsd: 60_000, dataSource: "JTWC + ASCAT" },
      { peril: "excess-rain", metric: "Typhoon-window rainfall mm", operator: ">=", threshold: 320, windowDays: 5, payoutUsd: 60_000, dataSource: "GPM IMERG" },
    ],
    liveSignal: [
      { metric: "Gauge level (m)", current: 3.6, threshold: 4.2, pctOfThreshold: 86 },
      { metric: "Forecast wind (km/h)", current: 78, threshold: 100, pctOfThreshold: 78 },
    ],
  },
  {
    id: "pol_andes_001", farmId: "farm_andes", carrierId: "ins_axos",
    coverage: ["frost", "excess-rain", "pest-outbreak"],
    sumInsuredUsd: 96_000, premiumUsd: 2_880,
    startAt: "2026-04-01", endAt: "2027-03-31", status: "active",
    triggers: [
      { peril: "frost", metric: "Nights below 2°C in flowering window", operator: ">=", threshold: 2, windowDays: 30, payoutUsd: 38_000, dataSource: "Local AWS + ECMWF" },
      { peril: "pest-outbreak", metric: "Coffee leaf rust regional index", operator: ">=", threshold: 0.7, windowDays: 60, payoutUsd: 32_000, dataSource: "CIAT outbreak feed" },
    ],
    liveSignal: [
      { metric: "Min night temp °C", current: 8, threshold: 2, pctOfThreshold: 0 },
    ],
  },
  {
    id: "pol_sahel_001", farmId: "farm_sahel", carrierId: "ins_savannah_micro",
    coverage: ["drought"],
    sumInsuredUsd: 6_400, premiumUsd: 320,
    startAt: "2026-04-15", endAt: "2026-10-31", status: "triggered",
    triggers: [
      { peril: "drought", metric: "30-day rainfall anomaly %", operator: "<=", threshold: -50, windowDays: 30, payoutUsd: 6_400, dataSource: "CHIRPS" },
    ],
    liveSignal: [
      { metric: "Rainfall anomaly %", current: -68, threshold: -50, pctOfThreshold: 136 },
    ],
  },
  {
    id: "pol_kenya_001", farmId: "farm_kenya", carrierId: "ins_savannah_micro",
    coverage: ["drought", "yield-collapse"],
    sumInsuredUsd: 9_200, premiumUsd: 460,
    startAt: "2026-04-01", endAt: "2026-12-31", status: "active",
    triggers: [
      { peril: "drought", metric: "30-day rainfall anomaly %", operator: "<=", threshold: -35, windowDays: 30, payoutUsd: 4_800, dataSource: "CHIRPS" },
      { peril: "yield-collapse", metric: "% below cohort yield", operator: ">=", threshold: 25, windowDays: 180, payoutUsd: 4_400, dataSource: "Verdant cohort model" },
    ],
    liveSignal: [
      { metric: "Rainfall anomaly %", current: -18, threshold: -35, pctOfThreshold: 51 },
    ],
  },
  {
    id: "pol_cerrado_001", farmId: "farm_cerrado", carrierId: "ins_axos",
    coverage: ["pest-outbreak", "drought"],
    sumInsuredUsd: 3_100_000, premiumUsd: 86_800,
    startAt: "2026-04-01", endAt: "2026-10-31", status: "active",
    triggers: [
      { peril: "pest-outbreak", metric: "Asian soybean rust regional index", operator: ">=", threshold: 0.65, windowDays: 30, payoutUsd: 1_200_000, dataSource: "EMBRAPA outbreak feed" },
      { peril: "drought", metric: "60-day rainfall anomaly %", operator: "<=", threshold: -30, windowDays: 60, payoutUsd: 1_900_000, dataSource: "CHIRPS + INMET" },
    ],
    liveSignal: [
      { metric: "ASR regional index", current: 0.58, threshold: 0.65, pctOfThreshold: 89 },
      { metric: "60-day rainfall anomaly %", current: -12, threshold: -30, pctOfThreshold: 40 },
    ],
  },
];

export const claimEvents: ClaimEvent[] = [
  {
    id: "clm_001", policyId: "pol_sahel_001", farmId: "farm_sahel", peril: "drought",
    triggeredAt: ago(2), metricValue: -68, threshold: -50, status: "paid",
    payoutUsd: 6_400,
    evidence: ["CHIRPS 30d anomaly", "SMAP soil moisture trend", "Local pond gauge concurrence"],
    cycleTimeHours: 9,
  },
  {
    id: "clm_002", policyId: "pol_punjab_001", farmId: "farm_punjab", peril: "heat-stress",
    triggeredAt: ago(0), metricValue: 3, threshold: 4, status: "trigger-pending",
    payoutUsd: 9_000,
    evidence: ["Sentinel-3 LST 3 consec days", "Forecast 41°C 4-day window"],
  },
  {
    id: "clm_003", policyId: "pol_mekong_001", farmId: "farm_mekong", peril: "flood",
    triggeredAt: ago(0), metricValue: 3.6, threshold: 4.2, status: "monitoring",
    payoutUsd: 120_000,
    evidence: ["MRC gauge rising", "JTWC track analysis"],
  },
  {
    id: "clm_004", policyId: "pol_cerrado_001", farmId: "farm_cerrado", peril: "pest-outbreak",
    triggeredAt: ago(0), metricValue: 0.58, threshold: 0.65, status: "monitoring",
    payoutUsd: 1_200_000,
    evidence: ["EMBRAPA outbreak feed", "Aerobiological model"],
  },
  {
    id: "clm_005", policyId: "pol_iowa_001", farmId: "farm_iowa", peril: "excess-rain",
    triggeredAt: ago(45), metricValue: 232, threshold: 220, status: "paid",
    payoutUsd: 180_000,
    evidence: ["CHIRPS 10d total", "NOAA station 045-IA-371", "Cooperator field photos"],
    cycleTimeHours: 6,
  },
];

/* ── Revenue forecasts (per-farm 12-month) ─────────────────────────── */

const monthLabels = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"];

function buildForecast(
  farmId: string,
  base: number,
  shape: "rising" | "humped" | "stressed" | "harvest-spike",
  costBase: number,
  drivers: RevenueForecast["drivers"],
  vol: number,
  yieldT: number,
): RevenueForecast {
  const expected: number[] = [];
  const best: number[] = [];
  const worst: number[] = [];
  const stress: number[] = [];
  const inputs: number[] = [];
  const margin: number[] = [];
  for (let i = 0; i < 12; i++) {
    let mult: number;
    if (shape === "rising") mult = 0.7 + i * 0.06;
    else if (shape === "humped") mult = 0.6 + Math.sin((i / 11) * Math.PI) * 0.9;
    else if (shape === "stressed") mult = 0.9 - Math.max(0, i - 4) * 0.08;
    else mult = i === 4 || i === 5 ? 2.6 : i > 5 && i < 9 ? 1.6 : 0.6;
    const e = Math.round(base * mult);
    expected.push(e);
    best.push(Math.round(e * (1 + vol)));
    worst.push(Math.round(e * (1 - vol * 0.85)));
    stress.push(Math.round(e * (1 - vol * 1.4)));
    const c = Math.round(costBase * (0.9 + Math.cos(i / 4) * 0.18));
    inputs.push(c);
    margin.push(e - c);
  }
  return {
    farmId, asOf: "2026-05-12", horizonMonths: 12,
    monthlyLabels: monthLabels,
    scenarios: { best, expected, worst, stress },
    inputCostsUsd: inputs,
    netMarginUsd: margin,
    drivers,
    priceVolatilityPct: Math.round(vol * 100),
    expectedYieldTons: yieldT,
    expectedRevenueUsd: expected.reduce((a, b) => a + b, 0),
  };
}

export const revenueForecasts: RevenueForecast[] = [
  buildForecast("farm_aravalli", 1_320, "humped", 540,
    [
      { name: "Pulse premium price", share: 0.32, direction: "up", note: "Origo contract locks $1,180/t" },
      { name: "Monsoon outlook +1σ", share: 0.18, direction: "up", note: "IMD ensemble favorable" },
      { name: "Soil organic matter trajectory", share: 0.14, direction: "up", note: "+0.4 pp YoY" },
      { name: "Heat-stress micro risk", share: 0.10, direction: "down", note: "Mid-season monitor" },
      { name: "Sustainability premium", share: 0.10, direction: "up", note: "Regen-organic premium 12%" },
      { name: "Cohort price baseline", share: 0.16, direction: "flat", note: "Rajasthan cohort stable" },
    ], 0.14, 102),
  buildForecast("farm_iowa", 18_400, "harvest-spike", 7_200,
    [
      { name: "Soy futures (CBOT)", share: 0.30, direction: "up", note: "+4.2% YoY" },
      { name: "Yield model (record-class)", share: 0.22, direction: "up", note: "73 bu/ac forecast" },
      { name: "Carbon scope-3 premium (Origo)", share: 0.14, direction: "up", note: "$28/t blend" },
      { name: "N input cost", share: 0.10, direction: "down", note: "Urea +9%" },
      { name: "Equipment depreciation", share: 0.10, direction: "down", note: "5-year amortization" },
      { name: "Crop insurance offset", share: 0.14, direction: "flat", note: "USDA RMA stack" },
    ], 0.09, 4_640),
  buildForecast("farm_punjab", 740, "stressed", 380,
    [
      { name: "Heat-stress trajectory", share: 0.28, direction: "down", note: "Peak above 41°C" },
      { name: "Salinity drag (Block C)", share: 0.18, direction: "down", note: "EC 0.9 → 1.1 dS/m" },
      { name: "Wheat MSP floor", share: 0.20, direction: "up", note: "₹2,425/q ≈ $292/t" },
      { name: "Indus Mill contract (at-risk)", share: 0.14, direction: "down", note: "61% conf" },
      { name: "Recovery plan upside", share: 0.10, direction: "up", note: "Gypsum + leaching" },
      { name: "Fuel for irrigation shift", share: 0.10, direction: "down", note: "5am pump cycle" },
    ], 0.18, 196),
  buildForecast("farm_andes", 4_200, "humped", 1_540,
    [
      { name: "Specialty cup-score premium", share: 0.32, direction: "up", note: "86.5 score band" },
      { name: "Kawa Roasters contract", share: 0.22, direction: "up", note: "$6,400/t · 14t" },
      { name: "Shade canopy mitigation", share: 0.12, direction: "up", note: "+2.4 ha planted" },
      { name: "Leaf rust regional risk", share: 0.10, direction: "down", note: "Index 0.42 — watch" },
      { name: "FX (COP)", share: 0.10, direction: "flat", note: "Hedged 60%" },
      { name: "Logistics (Buenaventura)", share: 0.14, direction: "down", note: "Port congestion" },
    ], 0.16, 18.6),
  buildForecast("farm_mekong", 3_600, "harvest-spike", 1_400,
    [
      { name: "Long-grain rice basis", share: 0.26, direction: "up", note: "EU spec premium" },
      { name: "AWD methane scope-3 premium", share: 0.18, direction: "up", note: "TerraVerde scope-3" },
      { name: "Typhoon track risk", share: 0.16, direction: "down", note: "JTWC monitor" },
      { name: "Cooperative aggregation", share: 0.14, direction: "up", note: "12-farm pooling" },
      { name: "Fertilizer price", share: 0.12, direction: "down", note: "Urea +6%" },
      { name: "Logistics (Cai Mep)", share: 0.14, direction: "flat", note: "Stable" },
    ], 0.13, 720),
  buildForecast("farm_cerrado", 22_000, "humped", 8_400,
    [
      { name: "Soy basis (Mato Grosso)", share: 0.28, direction: "up", note: "+$18/t over CBOT" },
      { name: "Asian soybean rust risk", share: 0.18, direction: "down", note: "Triazole pass scheduled" },
      { name: "Equipment lease cost", share: 0.10, direction: "down", note: "App_008 funded" },
      { name: "Carbon scope-3 (Origo)", share: 0.14, direction: "up", note: "+$22/t blend" },
      { name: "FX (BRL)", share: 0.16, direction: "flat", note: "Hedged 70%" },
      { name: "Logistics (Santarém)", share: 0.14, direction: "down", note: "Barge surcharge" },
    ], 0.12, 5_180),
  buildForecast("farm_kenya", 660, "rising", 240,
    [
      { name: "Recovery trajectory", share: 0.26, direction: "up", note: "+7 pts composite in 13mo" },
      { name: "Biochar amendment", share: 0.16, direction: "up", note: "Moisture retention +20%" },
      { name: "Drought risk mid-season", share: 0.16, direction: "down", note: "28d ETA · medium" },
      { name: "Buyer interest", share: 0.14, direction: "up", note: "2 CPGs in active discovery" },
      { name: "Maize basis (Nakuru)", share: 0.14, direction: "flat", note: "NCPB floor" },
      { name: "Mobile-money repayment uplift", share: 0.14, direction: "up", note: "M-Pesa premium" },
    ], 0.20, 86),
  buildForecast("farm_sahel", 280, "stressed", 110,
    [
      { name: "Critical drought trajectory", share: 0.34, direction: "down", note: "−68% rainfall anomaly" },
      { name: "Zaï pit retrofit upside", share: 0.20, direction: "up", note: "+40-120% historical lift" },
      { name: "Insurance payout (active)", share: 0.16, direction: "up", note: "$6.4k triggered" },
      { name: "TerraImpact grant pathway", share: 0.12, direction: "up", note: "Eligible · review" },
      { name: "Open-market price", share: 0.10, direction: "flat", note: "Maradi cohort" },
      { name: "Soil OM critical", share: 0.08, direction: "down", note: "1.4% · below threshold" },
    ], 0.28, 38),
];

export const verificationEvents: VerificationEvent[] = farms.flatMap((f, idx) => [
  {
    id: `v_${f.id}_001`, farmId: f.id, type: "satellite-pass",
    source: "Sentinel-2 L2A · tile T43QFA", occurredAt: ago(2 + idx),
    summary: "NDVI frame captured, 4% cloud cover. Pipeline auto-attached to ledger.",
    hash: `0x${(0xa1b2c3 + idx * 9001).toString(16)}…f3`,
  },
  {
    id: `v_${f.id}_002`, farmId: f.id, type: "sensor-anomaly",
    source: f.id + "_s_moist", occurredAt: ago(1 + idx),
    summary: "Soil moisture dropped 12% in 6h — automatic field-visit ticket raised.",
    hash: `0x${(0xb22c44 + idx * 7).toString(16)}…2a`,
  },
  {
    id: `v_${f.id}_003`, farmId: f.id, type: "auto-verification",
    source: "MRV Engine v3.2", occurredAt: ago(idx),
    summary: "Composite score recomputed. Provenance graph appended (12 inputs).",
    verifierId: "mrv_engine",
    hash: `0x${(0xc11d55 + idx * 11).toString(16)}…91`,
  },
]);
