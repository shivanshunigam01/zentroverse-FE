import type { HyOfferCustomer } from "./types";
import type { BranchCode } from "./branches";
import { BRANCHES } from "./branches";

type SeedRow = {
  branch: BranchCode;
  customerName: string;
  mobileNo: string;
  seq: string;
};

const SEED_ROWS: SeedRow[] = [
  // Brite Bajaj (BR)
  { branch: "BR", customerName: "Manmohan Jha", mobileNo: "9771495587", seq: "0001" },
  { branch: "BR", customerName: "Shivanshu Nigam", mobileNo: "8602549521", seq: "0002" },
  { branch: "BR", customerName: "Amit Singh", mobileNo: "9876543210", seq: "0003" },
  { branch: "BR", customerName: "Priya Sharma", mobileNo: "9123456780", seq: "0004" },
  // Tirhut (TR)
  { branch: "TR", customerName: "Ravi Kumar", mobileNo: "9988776655", seq: "0001" },
  { branch: "TR", customerName: "Sneha Patel", mobileNo: "9012345678", seq: "0002" },
  { branch: "TR", customerName: "Vikash Yadav", mobileNo: "9765432109", seq: "0003" },
  { branch: "TR", customerName: "Anjali Sinha", mobileNo: "9654321098", seq: "0004" },
  // HY Bajaj (HY)
  { branch: "HY", customerName: "Mohit Agarwal", mobileNo: "9543210987", seq: "0001" },
  { branch: "HY", customerName: "Kavita Rao", mobileNo: "9432109876", seq: "0002" },
  { branch: "HY", customerName: "Deepak Joshi", mobileNo: "9321098765", seq: "0003" },
  { branch: "HY", customerName: "Pooja Mehta", mobileNo: "9210987654", seq: "0004" },
];

function buildCode(branch: BranchCode, seq: string) {
  return `N160-${branch}-072026-${seq}`;
}

function buildPath(branch: BranchCode, code: string) {
  return `/pulsar/${branch}/${code}`;
}

export const DEMO_REFERRAL_CUSTOMERS: HyOfferCustomer[] = SEED_ROWS.map((row) => {
  const referralCode = buildCode(row.branch, row.seq);
  return {
    id: `demo_${row.branch}_${row.seq}`,
    customerName: row.customerName,
    mobileNo: row.mobileNo,
    dealerName: BRANCHES[row.branch].name,
    referralCode,
    referralLink: buildPath(row.branch, referralCode),
    deliveryStatus: "pending" as const,
    linkClicked: false,
    formSubmitted: false,
  };
});

export const DEMO_REFERRAL_PATHS = DEMO_REFERRAL_CUSTOMERS.map((c) => c.referralLink);

export function demoCustomersByBranch(branch: BranchCode): HyOfferCustomer[] {
  return DEMO_REFERRAL_CUSTOMERS.filter((c) => c.referralCode.includes(`-${branch}-`));
}
