import { z } from "zod"

import { JOINING_STATUSES, OFFER_STATUSES } from "@hr/constants/offers"

export const offerFormSchema = z.object({
  submissionId: z.string().min(1, "Select a submission"),
  selectedDate: z.string().optional(),
  offeredDesignation: z.string().trim().min(1, "Enter the offered designation").max(160),
  offeredCTC: z.coerce.number().min(0, "Enter offered CTC"),
  offerDate: z.string().optional(),
  offerStatus: z.enum(OFFER_STATUSES),
  expectedJoiningDate: z.string().optional(),
  actualJoiningDate: z.string().optional(),
  joiningStatus: z.enum(JOINING_STATUSES),
  remarks: z.string().max(4000).optional(),
})

export type OfferFormValues = z.infer<typeof offerFormSchema>
