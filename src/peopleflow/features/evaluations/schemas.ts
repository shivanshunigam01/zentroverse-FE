import { z } from "zod"

import {
  EVALUATION_RECOMMENDATIONS,
  EVALUATION_SCORE_MAX,
  EVALUATION_SCORE_MIN,
  EVALUATION_SCORECARD_MAX,
  EVALUATION_SCORING_VERSIONS,
} from "@hr/constants/evaluations"

const legacyScore = z.coerce.number().min(EVALUATION_SCORE_MIN).max(EVALUATION_SCORE_MAX)

export const evaluationFormSchema = z.object({
  candidateId: z.string().min(1, "Select a candidate"),
  mandateId: z.string().min(1, "Select a mandate"),
  recruiterId: z.string().optional(),
  scoringVersion: z.enum(EVALUATION_SCORING_VERSIONS),
  scores: z.object({
    roleFit: legacyScore,
    experienceFit: legacyScore,
    communication: legacyScore,
    industryExperience: legacyScore,
    compensationFit: legacyScore,
    joiningProbability: legacyScore,
  }),
  scorecard: z.object({
    communication: z.coerce.number().min(0).max(EVALUATION_SCORECARD_MAX.communication),
    roleKnowledge: z.coerce.number().min(0).max(EVALUATION_SCORECARD_MAX.roleKnowledge),
    relevantExperience: z.coerce.number().min(0).max(EVALUATION_SCORECARD_MAX.relevantExperience),
    achievementEvidence: z.coerce.number().min(0).max(EVALUATION_SCORECARD_MAX.achievementEvidence),
    stability: z.coerce.number().min(0).max(EVALUATION_SCORECARD_MAX.stability),
    locationFit: z.coerce.number().min(0).max(EVALUATION_SCORECARD_MAX.locationFit),
    ctcFit: z.coerce.number().min(0).max(EVALUATION_SCORECARD_MAX.ctcFit),
    joiningProbability: z.coerce.number().min(0).max(EVALUATION_SCORECARD_MAX.joiningProbability),
  }),
  recommendation: z.enum(EVALUATION_RECOMMENDATIONS),
  strengths: z.string().optional(),
  concerns: z.string().optional(),
  remarks: z.string().max(4000).optional(),
  evaluatedAt: z.string().optional(),
})

export type EvaluationFormValues = z.infer<typeof evaluationFormSchema>
