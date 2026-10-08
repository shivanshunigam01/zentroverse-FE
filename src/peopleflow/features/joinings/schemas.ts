import { z } from "zod"

import { JOINING_CONFIRMATION_STATUSES } from "@hr/constants/joinings"

export const joiningFormSchema = z.object({
  offerId: z.string().min(1, "Select an offer"),
  joiningDate: z.string().min(1, "Enter the joining date"),
  status: z.enum(JOINING_CONFIRMATION_STATUSES),
  confirmedBy: z.string().optional(),
  confirmationDate: z.string().optional(),
  remarks: z.string().max(4000).optional(),
})

export type JoiningFormValues = z.infer<typeof joiningFormSchema>
