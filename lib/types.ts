export type Role = "farmer" | "buyer" | "mrv";

export type CropType =
  | "wheat"
  | "rice"
  | "maize"
  | "soybean"
  | "cotton"
  | "sugarcane"
  | "millet"
  | "pulses"
  | "vegetables"
  | "coffee";

export type Certification =
  | "organic"
  | "rainforest-alliance"
  | "fair-trade"
  | "regenerative-organic"
  | "global-gap"
  | "carbon-verified";

export type SensorType =
  | "soil-moisture"
  | "soil-ph"
  | "soil-temp"
  | "nitrogen"
  | "phosphorus"
  | "potassium"
  | "salinity"
  | "weather-station"
  | "leaf-wetness";

export type SensorStatus = "online" | "degraded" | "offline";

export type Severity = "info" | "low" | "medium" | "high" | "critical";

export type RecommendationCategory =
  | "nutrition"
  | "irrigation"
  | "pest-disease"
  | "rotation"
  | "soil-health"
  | "carbon"
  | "compliance";

export type RiskType =
  | "nutrient-depletion"
  | "drought"
  | "flood"
  | "disease"
  | "pest"
  | "heat-stress"
  | "yield-shortfall"
  | "contract-failure"
  | "soil-degradation";

export type ContractStatus =
  | "negotiating"
  | "active"
  | "at-risk"
  | "delivered"
  | "defaulted";

export type TargetKind =
  | "nitrogen-runoff-reduction"
  | "soil-health-score"
  | "water-efficiency"
  | "carbon-sequestration"
  | "yield-target"
  | "regenerative-threshold";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface FarmBoundary {
  /** Normalized 0..1 polygon for the prototype "map" — not a real CRS. */
  polygon: Array<[number, number]>;
}

export interface Farmer {
  id: string;
  name: string;
  phone: string;
  language: string;
  joinedAt: string;
  avatarSeed: string;
}

export interface Farm {
  id: string;
  name: string;
  farmerId: string;
  region: string;
  country: string;
  location: GeoPoint;
  boundary: FarmBoundary;
  acreage: number;
  crops: CropType[];
  certifications: Certification[];
  joinedAt: string;
  satelliteRefresh: string;
}

export interface ScoreCard {
  farmId: string;
  asOf: string;
  composite: number;
  soilHealth: number;
  waterEfficiency: number;
  consistency: number;
  cropQuality: number;
  fulfillment: number;
  sustainability: number;
  carbonReadiness: number;
  compliance: number;
  reportingReliability: number;
  /** 13 months of composite history, oldest first. */
  trend: number[];
  stars: 1 | 2 | 3 | 4 | 5;
  rank: number;
  rankOutOf: number;
}

export interface Sensor {
  id: string;
  farmId: string;
  type: SensorType;
  label: string;
  status: SensorStatus;
  batteryPct: number;
  lastReadingAt: string;
  value: number;
  unit: string;
  /** Optional 24-point hourly history. */
  history24h?: number[];
}

export interface SoilReading {
  farmId: string;
  takenAt: string;
  ph: number;
  nitrogenPpm: number;
  phosphorusPpm: number;
  potassiumPpm: number;
  moisturePct: number;
  salinityDsM: number;
  temperatureC: number;
  organicMatterPct: number;
}

export interface RemoteSensingFrame {
  farmId: string;
  capturedAt: string;
  source: "sentinel-2" | "landsat-9" | "planet" | "drone";
  ndvi: number;
  ndmi: number;
  lstC: number;
  cloudCoverPct: number;
}

export interface Recommendation {
  id: string;
  farmId: string;
  title: string;
  rationale: string;
  category: RecommendationCategory;
  severity: Severity;
  yieldUpliftPct: number;
  revenueImpactUsd: number;
  sustainabilityDelta: number;
  carbonDeltaTco2e: number;
  modelConfidence: number;
  generatedAt: string;
  windowDays: number;
  status: "new" | "accepted" | "applied" | "dismissed";
}

export interface RiskAlert {
  id: string;
  farmId: string;
  type: RiskType;
  severity: Severity;
  probability: number;
  etaDays: number;
  description: string;
  suggestedAction: string;
  modelConfidence: number;
  detectedAt: string;
  evidence: string[];
}

export interface Buyer {
  id: string;
  name: string;
  category: "CPG" | "Trader" | "Roaster" | "Mill" | "Retailer";
  regions: string[];
  procurementTons: number;
}

export interface ContractMilestone {
  label: string;
  dueAt: string;
  done: boolean;
}

export interface Contract {
  id: string;
  buyerId: string;
  farmId: string;
  crop: CropType;
  volumeTons: number;
  pricePerTonUsd: number;
  deliveryAt: string;
  status: ContractStatus;
  fulfillmentConfidence: number;
  milestones: ContractMilestone[];
}

export interface Target {
  id: string;
  scope: { type: "farm" | "buyer" | "contract"; id: string };
  kind: TargetKind;
  baseline: number;
  current: number;
  goal: number;
  unit: string;
  deadline: string;
  predictedAchievement: number;
}

export interface VerificationEvent {
  id: string;
  farmId: string;
  type:
    | "satellite-pass"
    | "sensor-anomaly"
    | "field-visit"
    | "auto-verification"
    | "buyer-spotcheck"
    | "manual-entry"
    | "drone-flight";
  source: string;
  occurredAt: string;
  summary: string;
  verifierId?: string;
  hash: string;
}

export interface MarketplaceFilter {
  crop?: CropType;
  region?: string;
  minScore?: number;
  certifications?: Certification[];
  carbonReady?: boolean;
}

/* ── Financing layer ───────────────────────────────────────────────── */

export type LoanProduct =
  | "input-credit"
  | "term-loan"
  | "procurement-backed"
  | "regenerative-linked"
  | "equipment-lease";

export type LoanStatus =
  | "draft"
  | "submitted"
  | "ai-underwritten"
  | "approved"
  | "funded"
  | "servicing"
  | "at-risk"
  | "restructured"
  | "closed"
  | "defaulted"
  | "rejected";

export interface Lender {
  id: string;
  name: string;
  type: "Bank" | "MFI" | "Cooperative" | "Embedded-Fintech" | "Impact-Fund";
  aumUsd: number;
  defaultRatePct: number;
  regions: string[];
}

export interface LoanApplication {
  id: string;
  farmId: string;
  lenderId: string;
  product: LoanProduct;
  amountUsd: number;
  tenorMonths: number;
  rateAprPct: number;
  status: LoanStatus;
  submittedAt: string;
  decisionAt?: string;
  /** AI underwriting outputs */
  aiCreditScore: number;
  pdPct: number;            // probability of default %
  lgdPct: number;           // loss given default %
  expectedYieldUsd: number; // lender expected yield
  /** Multi-factor decomposition that drives the credit score */
  factors: Array<{ name: string; weight: number; contribution: number; signal: string }>;
  collateral: { type: "procurement-contract" | "equipment" | "land" | "warehouse-receipt" | "none"; valueUsd: number; description: string }[];
  decisionReasons?: string[];
}

export interface LoanServicing {
  id: string;
  applicationId: string;
  farmId: string;
  lenderId: string;
  outstandingUsd: number;
  nextPaymentUsd: number;
  nextPaymentAt: string;
  daysPastDue: number;
  earlyWarningScore: number; // 0-100, higher = riskier
  warnings: string[];
}

/* ── Insurance layer ───────────────────────────────────────────────── */

export type InsuranceCarrier = {
  id: string;
  name: string;
  reinsurerRating: "AAA" | "AA+" | "AA" | "A+" | "A";
  premiumPoolUsd: number;
};

export type ParametricPeril =
  | "drought"
  | "flood"
  | "heat-stress"
  | "frost"
  | "excess-rain"
  | "yield-collapse"
  | "pest-outbreak"
  | "wind";

export type PolicyStatus = "binding" | "active" | "trigger-pending" | "triggered" | "paid-out" | "expired" | "lapsed";

export interface ParametricTrigger {
  peril: ParametricPeril;
  metric: string;       // e.g., "10-day cumulative rainfall mm"
  operator: "<" | ">" | "<=" | ">=" | "between";
  threshold: number;
  windowDays: number;
  payoutUsd: number;
  dataSource: string;   // e.g., "CHIRPS", "SMAP", "Sentinel-3 LST"
}

export interface InsurancePolicy {
  id: string;
  farmId: string;
  carrierId: string;
  coverage: ParametricPeril[];
  sumInsuredUsd: number;
  premiumUsd: number;
  startAt: string;
  endAt: string;
  status: PolicyStatus;
  triggers: ParametricTrigger[];
  liveSignal?: { metric: string; current: number; threshold: number; pctOfThreshold: number }[];
}

export type ClaimStatus = "monitoring" | "trigger-pending" | "verified" | "paid" | "disputed";

export interface ClaimEvent {
  id: string;
  policyId: string;
  farmId: string;
  peril: ParametricPeril;
  triggeredAt: string;
  metricValue: number;
  threshold: number;
  status: ClaimStatus;
  payoutUsd: number;
  evidence: string[];
  /** Hours from trigger to payout — central KPI for parametric insurance */
  cycleTimeHours?: number;
}

/* ── Revenue prediction ────────────────────────────────────────────── */

export type ScenarioName = "best" | "expected" | "worst" | "stress";

export interface RevenueForecast {
  farmId: string;
  asOf: string;
  horizonMonths: number;
  monthlyLabels: string[];
  /** Each scenario carries one revenue trajectory in USD per ha */
  scenarios: Record<ScenarioName, number[]>;
  inputCostsUsd: number[];
  netMarginUsd: number[];
  drivers: Array<{ name: string; share: number; direction: "up" | "down" | "flat"; note: string }>;
  priceVolatilityPct: number;
  expectedYieldTons: number;
  expectedRevenueUsd: number;
}

/* ── Digital twin scenario simulator ───────────────────────────────── */

export interface TwinInputs {
  irrigationPct: number;          // 0-150% of baseline
  nitrogenPct: number;            // 0-150% of baseline
  coverCrop: boolean;
  noTill: boolean;
  plantingShiftDays: number;      // -14 .. +14
  rainfallAnomalyPct: number;     // -40 .. +40
  heatStressC: number;            // -5 .. +8
  marketPriceShockPct: number;    // -25 .. +25
}

export interface TwinOutputs {
  yieldTPerHa: number;
  revenueUsdPerHa: number;
  inputCostUsdPerHa: number;
  netMarginUsdPerHa: number;
  waterUseM3PerHa: number;
  carbonDeltaTco2ePerHa: number;
  riskScore: number;              // 0-100, higher = riskier
  scoreDelta: number;             // composite score delta vs baseline
  fulfillmentConfidence: number;  // 0..1
  warnings: string[];
}
