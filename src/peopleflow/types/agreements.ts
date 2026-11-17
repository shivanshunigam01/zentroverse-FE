import type {
  AgreementFeeType,
  AgreementStatus,
} from "@hr/constants/agreements"

export type AgreementClientRef = {
  id: string
  companyName: string
  status: string
  industry: string
}

export type AgreementCommercialTerms = {
  recruitmentFee: number
  feeType: AgreementFeeType
  feeTypeLabel: string
  paymentTermsDays: number
  gstRatePercent: number
  gstSplitMode: string
  gstSplitModeLabel?: string
}

export type AgreementSignedDocument = {
  fileUrl: string
  fileName: string
} | null

export type AgreementSignature = {
  name: string
  title: string
  email: string
  typedName: string
  consentConfirmed: boolean
  signedAt: string
}

export type ClientAgreement = {
  id: string
  organizationId: string
  clientId: string
  client: AgreementClientRef | null
  agreementNumber: string
  effectiveDate: string
  expiryDate: string
  signedDate: string
  commercialTerms: AgreementCommercialTerms
  ownershipPeriodMonths: number
  duplicateNotificationDays: number
  replacementPeriodDays: number
  status: AgreementStatus
  storedStatus: AgreementStatus
  statusLabel: string
  signedDocument: AgreementSignedDocument
  agreementText: string
  additionalTerms: string
  clientSignature: AgreementSignature | null
  agencySignature: { signer: { id: string; name: string; email: string; role: string } | null; signedAt: string; authorityConfirmed: boolean } | null
  createdBy: { id: string; name: string; email: string; role: string } | null
  createdAt: string
  updatedAt: string
}

export type AgreementListQuery = {
  search?: string
  status?: AgreementStatus
  clientId?: string
  page?: number
  limit?: number
}
