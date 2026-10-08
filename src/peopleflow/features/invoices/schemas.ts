import { z } from "zod"

import { INVOICE_STATUSES } from "@hr/constants/invoices"

export const GST_SPLIT_MODES = ["CGST_SGST", "IGST", "NONE"] as const
export type GstSplitMode = (typeof GST_SPLIT_MODES)[number]

export const invoiceFormSchema = z
  .object({
    clientId: z.string().optional(),
    joiningId: z.string().optional(),
    invoiceDate: z.string().min(1, "Enter the invoice date"),
    dueDate: z.string().optional(),
    professionalFee: z.coerce.number().min(0, "Enter the professional fee"),
    gstRatePercent: z.coerce.number().min(0).max(100),
    gstSplitMode: z.enum(GST_SPLIT_MODES),
    amount: z.coerce.number().min(0).optional(),
    status: z.enum(INVOICE_STATUSES),
    remarks: z.string().max(4000).optional(),
  })
  .superRefine((value, ctx) => {
    if (!value.clientId && !value.joiningId) {
      ctx.addIssue({
        code: "custom",
        path: ["clientId"],
        message: "Select a client or a joining",
      })
    }
  })

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>
