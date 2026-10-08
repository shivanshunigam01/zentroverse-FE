import { z } from "zod"

import { PAYMENT_METHODS, PAYMENT_STATUSES } from "@hr/constants/payments"

export const paymentFormSchema = z.object({
  invoiceId: z.string().min(1, "Select an invoice"),
  amount: z.coerce.number().gt(0, "Enter a payment amount"),
  paymentDate: z.string().min(1, "Enter the payment date"),
  paymentMethod: z.enum(PAYMENT_METHODS),
  transactionReference: z.string().max(120).optional(),
  status: z.enum(PAYMENT_STATUSES),
  remarks: z.string().max(4000).optional(),
})

export type PaymentFormValues = z.infer<typeof paymentFormSchema>
