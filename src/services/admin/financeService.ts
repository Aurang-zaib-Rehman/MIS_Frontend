import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "./academicTypes";
import type { PaginationMeta } from "./communicationService";
import type { PaymentMethod } from "./feeTypes";
import type {
  CampaignRecord,
  CampaignStatus,
  DonationRecord,
  DonorRecord,
  DonorType,
  ExpenseCategoryRecord,
  ExpenseFundingSource,
  ExpenseRecord,
  FinanceSummaryReport,
  MonthlyFinanceReport,
} from "./financeTypes";

export * from "./financeTypes";

function toQuery(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

const fallbackPage = (n: number): PaginationMeta => ({
  page: 1,
  limit: 20,
  total: n,
  totalPages: 1,
});

export async function listDonors(params?: {
  q?: string;
  type?: DonorType;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get<{
    status: string;
    data: DonorRecord[];
    pagination: PaginationMeta;
  }>(`/api/donors${toQuery(params ?? {})}`);
  const data = res.data ?? [];
  return { data, pagination: res.pagination ?? fallbackPage(data.length) };
}

export async function getDonor(id: number) {
  const res = await apiClient.get<ApiResponse<DonorRecord>>(`/api/donors/${id}`);
  return res.data;
}

export async function createDonor(payload: {
  donorName: string;
  donorType?: DonorType;
  contact?: string | null;
  address?: string | null;
}) {
  const res = await apiClient.post<ApiResponse<DonorRecord>>("/api/donors", payload);
  return { data: res.data, message: res.message ?? "Donor created." };
}

export async function updateDonor(
  id: number,
  payload: {
    donorName?: string;
    donorType?: DonorType;
    contact?: string | null;
    address?: string | null;
  },
) {
  const res = await apiClient.put<ApiResponse<DonorRecord>>(`/api/donors/${id}`, payload);
  return { data: res.data, message: res.message ?? "Donor updated." };
}

export async function listCampaigns(params?: {
  status?: CampaignStatus;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get<{
    status: string;
    data: CampaignRecord[];
    pagination: PaginationMeta;
  }>(`/api/fundraising${toQuery(params ?? {})}`);
  const data = res.data ?? [];
  return { data, pagination: res.pagination ?? fallbackPage(data.length) };
}

export async function getCampaign(id: number) {
  const res = await apiClient.get<ApiResponse<CampaignRecord>>(`/api/fundraising/${id}`);
  return res.data;
}

export async function createCampaign(payload: {
  campaignTitle: string;
  targetAmount: number;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
}) {
  const res = await apiClient.post<ApiResponse<CampaignRecord>>("/api/fundraising", payload);
  return { data: res.data, message: res.message ?? "Campaign created." };
}

export async function updateCampaign(
  id: number,
  payload: {
    campaignTitle?: string;
    targetAmount?: number;
    startDate?: string;
    endDate?: string | null;
    description?: string | null;
  },
) {
  const res = await apiClient.put<ApiResponse<CampaignRecord>>(`/api/fundraising/${id}`, payload);
  return { data: res.data, message: res.message ?? "Campaign updated." };
}

export async function changeCampaignStatus(
  id: number,
  status: CampaignStatus,
  reason?: string,
) {
  const res = await apiClient.patch<ApiResponse<CampaignRecord>>(
    `/api/fundraising/${id}/status`,
    reason ? { status, reason } : { status },
  );
  return { data: res.data, message: res.message ?? `Campaign moved to ${status}.` };
}

export async function listDonations(params?: {
  donorId?: number;
  fundraisingId?: number;
  method?: PaymentMethod;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get<{
    status: string;
    data: DonationRecord[];
    totalAmount: number;
    pagination: PaginationMeta;
  }>(`/api/donations${toQuery(params ?? {})}`);
  const data = res.data ?? [];
  return {
    data,
    totalAmount: res.totalAmount ?? 0,
    pagination: res.pagination ?? fallbackPage(data.length),
  };
}

export async function getDonation(id: number) {
  const res = await apiClient.get<ApiResponse<DonationRecord>>(`/api/donations/${id}`);
  return res.data;
}

export async function createDonation(payload: {
  donorId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  donationDate?: string;
  fundraisingId?: number | null;
  purpose?: string | null;
}) {
  const res = await apiClient.post<ApiResponse<DonationRecord>>("/api/donations", payload);
  return { data: res.data, message: res.message ?? "Donation recorded." };
}

export async function listExpenseCategories(): Promise<ExpenseCategoryRecord[]> {
  const res = await apiClient.get<ApiResponse<ExpenseCategoryRecord[]>>("/api/expenses/categories");
  return res.data ?? [];
}

export async function createExpenseCategory(payload: {
  categoryName: string;
  description?: string | null;
}) {
  const res = await apiClient.post<ApiResponse<ExpenseCategoryRecord>>(
    "/api/expenses/categories",
    payload,
  );
  return { data: res.data, message: res.message ?? "Category created." };
}

export async function updateExpenseCategory(
  id: number,
  payload: { categoryName?: string; description?: string | null },
) {
  const res = await apiClient.put<ApiResponse<ExpenseCategoryRecord>>(
    `/api/expenses/categories/${id}`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Category updated." };
}

export async function listExpenses(params?: {
  categoryId?: number;
  fundedBy?: ExpenseFundingSource;
  fundraisingId?: number;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get<{
    status: string;
    data: ExpenseRecord[];
    totalAmount: number;
    pagination: PaginationMeta;
  }>(`/api/expenses${toQuery(params ?? {})}`);
  const data = res.data ?? [];
  return {
    data,
    totalAmount: res.totalAmount ?? 0,
    pagination: res.pagination ?? fallbackPage(data.length),
  };
}

export async function getExpense(id: number) {
  const res = await apiClient.get<ApiResponse<ExpenseRecord>>(`/api/expenses/${id}`);
  return res.data;
}

export async function createExpense(payload: {
  categoryId: number;
  amount: number;
  fundedBy: ExpenseFundingSource;
  details: string;
  expenseDate?: string;
  donationId?: number | null;
  fundraisingId?: number | null;
}) {
  const res = await apiClient.post<ApiResponse<ExpenseRecord>>("/api/expenses", payload);
  return { data: res.data, message: res.message ?? "Expense recorded." };
}

export async function getFinanceSummary(params?: {
  fromDate?: string;
  toDate?: string;
}): Promise<FinanceSummaryReport> {
  const res = await apiClient.get<ApiResponse<FinanceSummaryReport>>(
    `/api/finance-reports/summary${toQuery(params ?? {})}`,
  );
  return res.data;
}

export async function getMonthlyFinanceReport(year?: number): Promise<MonthlyFinanceReport> {
  return apiClient.get<MonthlyFinanceReport>(
    `/api/finance-reports/monthly${toQuery({ year })}`,
  );
}
