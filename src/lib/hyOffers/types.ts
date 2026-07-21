export type WhatsAppDeliveryStatus = "pending" | "queued" | "delivered" | "failed" | "read";

export type HyOfferCustomer = {
  id: string;
  customerName: string;
  mobileNo: string;
  dealerName: string;
  referralCode: string;
  referralLink: string;
  /** WhatsApp bulk-send status (stub until API) */
  deliveryStatus: WhatsAppDeliveryStatus;
  linkClicked: boolean;
  formSubmitted: boolean;
  clickedAt?: string;
  submittedAt?: string;
  lastMessageAt?: string;
  failureReason?: string;
};

export type ReferralSubmission = {
  id: string;
  /** Code of the person who shared the link */
  referrerCode: string;
  referrerName: string;
  referrerMobile: string;
  /** Friend who filled the form */
  friendName: string;
  friendMobile: string;
  friendEmail?: string;
  /** Offer amounts credited in this share */
  referrerOffer: number;
  friendOffer: number;
  createdAt: string;
};

export type BulkCampaignMeta = {
  startedAt?: string;
  completedAt?: string;
  total: number;
  queued: number;
  delivered: number;
  failed: number;
};
