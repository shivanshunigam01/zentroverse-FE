import type { ClientKycStatus, ClientOnboardingStatus, ClientStatus } from "@hr/constants/clients"

export type ClientContactPerson = {
  id: string
  name: string
  designation: string
  email: string
  phone: string
}

export type Client = {
  id: string
  organizationId: string
  companyName: string
  legalEntityName: string
  industry: string
  website: string
  GSTNumber: string
  PANNumber: string
  registeredAddress: string
  address: string
  city: string
  state: string
  country: string
  contactPersons: ClientContactPerson[]
  status: ClientStatus
  statusLabel: string
  onboardingStatus: ClientOnboardingStatus
  onboardingStatusLabel: string
  KYCStatus: ClientKycStatus
  KYCStatusLabel: string
  invoiceSubmissionProcess: string
  purchaseOrderRequired: boolean
  vendorCode: string
  paymentCycleDays: number
  authorizedSignatory: string
  escalationContact: string
  termsApproved: boolean
  termsApprovedAt: string
  notes: string
  createdBy: { id: string; name: string; email: string } | null
  createdAt: string
  updatedAt: string
}

export type ClientListQuery = {
  search?: string
  status?: ClientStatus
  onboardingStatus?: ClientOnboardingStatus
  KYCStatus?: ClientKycStatus
  page?: number
  limit?: number
}
