import type { ScoreCard } from "./types";

export const SCORING_WEIGHTS = {
  soilHealth: 0.16,
  waterEfficiency: 0.12,
  consistency: 0.10,
  cropQuality: 0.12,
  fulfillment: 0.14,
  sustainability: 0.12,
  carbonReadiness: 0.10,
  compliance: 0.08,
  reportingReliability: 0.06,
} as const;

export function computeComposite(s: Omit<ScoreCard, "composite" | "trend" | "stars" | "rank" | "rankOutOf" | "asOf" | "farmId">) {
  const w = SCORING_WEIGHTS;
  return Math.round(
    s.soilHealth * w.soilHealth +
      s.waterEfficiency * w.waterEfficiency +
      s.consistency * w.consistency +
      s.cropQuality * w.cropQuality +
      s.fulfillment * w.fulfillment +
      s.sustainability * w.sustainability +
      s.carbonReadiness * w.carbonReadiness +
      s.compliance * w.compliance +
      s.reportingReliability * w.reportingReliability,
  );
}

export function bandFor(score: number): { band: "excellent" | "strong" | "fair" | "watch" | "critical"; tone: string; bg: string } {
  if (score >= 85) return { band: "excellent", tone: "text-emerald-700 dark:text-emerald-300", bg: "bg-emerald-500/15 border-emerald-500/40" };
  if (score >= 75) return { band: "strong", tone: "text-lime-700 dark:text-lime-300", bg: "bg-lime-500/15 border-lime-500/40" };
  if (score >= 60) return { band: "fair", tone: "text-amber-700 dark:text-amber-300", bg: "bg-amber-500/15 border-amber-500/40" };
  if (score >= 45) return { band: "watch", tone: "text-orange-700 dark:text-orange-300", bg: "bg-orange-500/15 border-orange-500/40" };
  return { band: "critical", tone: "text-red-700 dark:text-red-300", bg: "bg-red-500/15 border-red-500/40" };
}

export function severityClasses(severity: "info" | "low" | "medium" | "high" | "critical") {
  switch (severity) {
    case "critical": return "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/40";
    case "high": return "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/40";
    case "medium": return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40";
    case "low": return "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40";
    case "info":
    default: return "bg-muted text-muted-foreground border-border";
  }
}

/**
 * Anti-gaming guardrails used by the scoring service. Exposed for documentation
 * and for the "Methodology" panel in the UI.
 */
export const ANTI_GAMING_RULES = [
  {
    name: "Multi-source corroboration",
    description: "Every farmer-entered metric must be corroborated by either satellite imagery, IoT sensor, or third-party audit before it influences the composite.",
  },
  {
    name: "Temporal smoothing",
    description: "Score increments are capped at +6 points per 30-day window absent verified intervention.",
  },
  {
    name: "Outlier detection",
    description: "Sensor readings diverging >3σ from regional cohort are quarantined for manual review.",
  },
  {
    name: "Provenance graph",
    description: "Every score input is hash-anchored. Tampering invalidates downstream score and triggers re-audit.",
  },
  {
    name: "Cohort normalization",
    description: "Scores are computed relative to crop+region cohort to neutralize regional advantages.",
  },
];
