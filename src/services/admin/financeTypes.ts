import type { PaymentMethod } from "./feeTypes";

export type DonorType = "Individual" | "Organization" | "Anonymous";
export const DONOR_TYPES: DonorType[] = ["Individual", "Organization", "Anonymous"];

export type CampaignStatus = "Planned" | "Active" | "Completed" | "Cancelled";
export const CAMPAIGN_STATUSES: CampaignStatus[] = [
  "Planned",
  "Active",
  "Completed",
  "Cancelled",
];

export type ExpenseFundingSource =
  | "Donation"
  | "Fundraising"
  | "Fee Collection"
  | "Other";

export const EXPENSE_FUNDING_SOURCES: ExpenseFundingSource[] = [
  "Donation",
  "Fundraising",
  "Fee Collection",
  "Other",
];

export interface DonorRecord {
  id: number;
  donorName: string;
  donorType: DonorType;
  contact: string | null;
  address: string | null;
  totalDonated: number;
  donationsCount: number;
}

export interface CampaignRecord {
  id: number;
  campaignTitle: string;
  description: string | null;
  targetAmount: number;
  startDate: string;
  endDate: string | null;
  status: CampaignStatus;
  collected: number;
  percentCollected: number;
  donationsCount: number;
  spent: number;
  balance: number;
}

export interface DonationRecord {
  id: number;
  receiptNo: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  purpose: string | null;
  donor: { id: number; name: string; type: DonorType };
  campaign: { id: number; title: string } | null;
  receivedBy: string | null;
}

export interface ExpenseCategoryRecord {
  id: number;
  categoryName: string;
  description: string | null;
  expensesCount: number;
  totalSpent: number;
}

export interface ExpenseRecord {
  id: number;
  date: string;
  amount: number;
  details: string;
  category: { id: number; name: string };
  fundedBy: ExpenseFundingSource;
  donation: { id: number; receiptNo: string } | null;
  campaign: { id: number; title: string } | null;
  recordedBy: string | null;
}

export interface FinanceSummaryReport {
  fromDate: string;
  toDate: string;
  income: { feeCollection: number; donations: number; total: number };
  outgoing: { salaries: number; expenses: number; total: number };
  net: number;
  expensesByCategory: Array<{ category: string; expenses: number; amount: number }>;
  expensesByFundingSource: Array<{ fundedBy: string; expenses: number; amount: number }>;
}

export interface MonthlyFinanceReport {
  year: number;
  totals: { moneyIn: number; moneyOut: number; net: number };
  data: Array<{ month: string; moneyIn: number; moneyOut: number; net: number }>;
}
