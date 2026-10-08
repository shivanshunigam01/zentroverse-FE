/** Legacy 1–10 score fields retained for historical evaluations. */
export const LEGACY_EVALUATION_SCORE_FIELDS = [
  "roleFit",
  "experienceFit",
  "communication",
  "industryExperience",
  "compensationFit",
  "joiningProbability",
] as const

export type LegacyEvaluationScoreField = (typeof LEGACY_EVALUATION_SCORE_FIELDS)[number]
export type EvaluationScores = Record<LegacyEvaluationScoreField, number>

/** @deprecated Prefer LEGACY_EVALUATION_SCORE_FIELDS */
export const EVALUATION_SCORE_FIELDS = LEGACY_EVALUATION_SCORE_FIELDS
export type EvaluationScoreField = LegacyEvaluationScoreField

export const EVALUATION_SCORE_LABELS: Record<EvaluationScoreField, string> = {
  roleFit: "Role fit",
  experienceFit: "Experience fit",
  communication: "Communication",
  industryExperience: "Industry experience",
  compensationFit: "Compensation fit",
  joiningProbability: "Joining probability",
}

export const EVALUATION_SCORECARD_MAX = {
  communication: 10,
  roleKnowledge: 20,
  relevantExperience: 20,
  achievementEvidence: 15,
  stability: 10,
  locationFit: 10,
  ctcFit: 5,
  joiningProbability: 10,
} as const

export const EVALUATION_SCORECARD_FIELDS = Object.keys(
  EVALUATION_SCORECARD_MAX
) as (keyof typeof EVALUATION_SCORECARD_MAX)[]

export type EvaluationScorecardField = (typeof EVALUATION_SCORECARD_FIELDS)[number]
export type EvaluationScorecard = Record<EvaluationScorecardField, number>

export const EVALUATION_SCORECARD_LABELS: Record<EvaluationScorecardField, string> = {
  communication: "Communication",
  roleKnowledge: "Role knowledge",
  relevantExperience: "Relevant experience",
  achievementEvidence: "Achievement evidence",
  stability: "Stability",
  locationFit: "Location / mobility fit",
  ctcFit: "CTC fit",
  joiningProbability: "Joining probability",
}

export const EVALUATION_SCORING_VERSIONS = ["LEGACY_6", "POINT_100"] as const
export type EvaluationScoringVersion = (typeof EVALUATION_SCORING_VERSIONS)[number]

export const EVALUATION_RECOMMENDATIONS = [
  "STRONG_RECOMMEND",
  "RECOMMEND",
  "HOLD",
  "REJECT",
  "STRONGLY_RECOMMENDED",
  "RECOMMENDED",
  "NOT_RECOMMENDED",
] as const

export type EvaluationRecommendation = (typeof EVALUATION_RECOMMENDATIONS)[number]

export const EVALUATION_RECOMMENDATION_LABELS: Record<EvaluationRecommendation, string> = {
  STRONG_RECOMMEND: "Strong recommend",
  RECOMMEND: "Recommend",
  HOLD: "Hold",
  REJECT: "Reject",
  STRONGLY_RECOMMENDED: "Strongly recommended",
  RECOMMENDED: "Recommended",
  NOT_RECOMMENDED: "Not recommended",
}

export const EVALUATION_SCORE_MIN = 0
export const EVALUATION_SCORE_MAX = 10
export const EVALUATION_TOTAL_MAX = 100

export function emptyScorecard(): EvaluationScorecard {
  return {
    communication: 0,
    roleKnowledge: 0,
    relevantExperience: 0,
    achievementEvidence: 0,
    stability: 0,
    locationFit: 0,
    ctcFit: 0,
    joiningProbability: 0,
  }
}

export function calculateScorecardTotal(scorecard: Partial<EvaluationScorecard> | null | undefined) {
  const total = EVALUATION_SCORECARD_FIELDS.reduce(
    (sum, field) => sum + Number(scorecard?.[field] ?? 0),
    0
  )
  return Math.min(EVALUATION_TOTAL_MAX, Math.round(total * 10) / 10)
}

export function calculateTotalScore(scores: Partial<EvaluationScores> | null | undefined) {
  const values = LEGACY_EVALUATION_SCORE_FIELDS.map((field) => Number(scores?.[field] ?? 0)).filter(
    (value) => Number.isFinite(value)
  )
  if (!values.length) return 0
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10
}

export function evaluationRecommendationTone(recommendation: EvaluationRecommendation) {
  if (recommendation === "STRONG_RECOMMEND" || recommendation === "STRONGLY_RECOMMENDED") {
    return "success" as const
  }
  if (recommendation === "RECOMMEND" || recommendation === "RECOMMENDED") {
    return "brand" as const
  }
  if (recommendation === "HOLD") return "warning" as const
  return "danger" as const
}
