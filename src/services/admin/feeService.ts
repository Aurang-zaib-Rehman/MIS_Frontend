import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "./academicTypes";
import type { PaginationMeta } from "./communicationService";
import type {
  CreateFeePaymentPayload,
  CreateFeeStructurePayload,
  FeeCollectionReport,
  FeeDefaulterRow,
  FeeDueRow,
  FeePaymentRecord,
  FeeStructureRecord,
  FeeVoucherDetail,
  FeeVoucherRecord,
  GenerateVouchersPayload,
  GenerateVouchersResult,
  PaginatedFeeResult,
  PaymentMethod,
  VoucherStatus,
} from "./feeTypes";

export * from "./feeTypes";

function toQuery(params: Record<string, string | number | boolean | undefined>): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

const defaultPage = (count: number): PaginationMeta => ({
  page: 1,
  limit: 20,
  total: count,
  totalPages: 1,
});

export async function listFeeStructures(params?: {
  departmentId?: number;
  darjaId?: number;
  current?: boolean;
  page?: number;
  limit?: number;
}): Promise<PaginatedFeeResult<FeeStructureRecord>> {
  const res = await apiClient.get<{
    status: string;
    data: FeeStructureRecord[];
    pagination: PaginationMeta;
  }>(`/api/fee-structures${toQuery(params ?? {})}`);
  const data = res.data ?? [];
  return { data, pagination: res.pagination ?? defaultPage(data.length) };
}

export async function createFeeStructure(payload: CreateFeeStructurePayload) {
  const res = await apiClient.post<ApiResponse<FeeStructureRecord>>("/api/fee-structures", payload);
  return { data: res.data, message: res.message ?? "Fee structure created." };
}

export async function endFeeStructure(id: number, effectiveTo: string) {
  const res = await apiClient.patch<ApiResponse<FeeStructureRecord>>(
    `/api/fee-structures/${id}/end`,
    { effectiveTo },
  );
  return { data: res.data, message: res.message ?? "Fee structure ended." };
}

export async function generateFeeVouchers(payload: GenerateVouchersPayload) {
  const res = await apiClient.post<ApiResponse<GenerateVouchersResult>>(
    "/api/fee-vouchers/generate",
    payload,
  );
  return { data: res.data, message: res.message ?? "Vouchers generated." };
}

export async function listFeeVouchers(params?: {
  studentId?: number;
  month?: string;
  status?: VoucherStatus;
  darjaId?: number;
  overdue?: boolean;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedFeeResult<FeeVoucherRecord>> {
  const res = await apiClient.get<{
    status: string;
    data: FeeVoucherRecord[];
    pagination: PaginationMeta;
  }>(`/api/fee-vouchers${toQuery(params ?? {})}`);
  const data = res.data ?? [];
  return { data, pagination: res.pagination ?? defaultPage(data.length) };
}

export async function getFeeVoucher(id: number): Promise<FeeVoucherDetail> {
  const res = await apiClient.get<ApiResponse<FeeVoucherDetail>>(`/api/fee-vouchers/${id}`);
  return res.data;
}

export async function setVoucherDiscount(id: number, discountAmount: number, reason: string) {
  const res = await apiClient.patch<ApiResponse<FeeVoucherRecord>>(
    `/api/fee-vouchers/${id}/discount`,
    { discountAmount, reason },
  );
  return { data: res.data, message: res.message ?? "Discount updated." };
}

export async function cancelFeeVoucher(id: number, reason: string) {
  const res = await apiClient.patch<ApiResponse<FeeVoucherRecord>>(
    `/api/fee-vouchers/${id}/cancel`,
    { reason },
  );
  return { data: res.data, message: res.message ?? "Voucher cancelled." };
}

export async function createFeePayment(payload: CreateFeePaymentPayload) {
  const res = await apiClient.post<ApiResponse<FeePaymentRecord>>("/api/fee-payments", payload);
  return { data: res.data, message: res.message ?? "Payment recorded." };
}

export async function listFeePayments(params?: {
  studentId?: number;
  voucherId?: number;
  method?: PaymentMethod;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}): Promise<{ data: FeePaymentRecord[]; totalAmount: number; pagination: PaginationMeta }> {
  const res = await apiClient.get<{
    status: string;
    data: FeePaymentRecord[];
    totalAmount: number;
    pagination: PaginationMeta;
  }>(`/api/fee-payments${toQuery(params ?? {})}`);
  const data = res.data ?? [];
  return {
    data,
    totalAmount: res.totalAmount ?? 0,
    pagination: res.pagination ?? defaultPage(data.length),
  };
}

export async function getFeePayment(id: number): Promise<FeePaymentRecord> {
  const res = await apiClient.get<ApiResponse<FeePaymentRecord>>(`/api/fee-payments/${id}`);
  return res.data;
}

export async function getFeeDuesReport(params?: {
  month?: string;
  darjaId?: number;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get<{
    status: string;
    totals: { vouchers: number; outstanding: number };
    data: FeeDueRow[];
    pagination: PaginationMeta;
  }>(`/api/fee-reports/dues${toQuery(params ?? {})}`);
  const data = res.data ?? [];
  return {
    totals: res.totals ?? { vouchers: 0, outstanding: 0 },
    data,
    pagination: res.pagination ?? defaultPage(data.length),
  };
}

export async function getFeeDefaultersReport(params?: {
  darjaId?: number;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get<{
    status: string;
    totals: { students: number; overdueAmount: number };
    data: FeeDefaulterRow[];
    pagination: PaginationMeta;
  }>(`/api/fee-reports/defaulters${toQuery(params ?? {})}`);
  const data = res.data ?? [];
  return {
    totals: res.totals ?? { students: 0, overdueAmount: 0 },
    data,
    pagination: res.pagination ?? defaultPage(data.length),
  };
}

export async function getFeeCollectionReport(params?: {
  fromDate?: string;
  toDate?: string;
}): Promise<FeeCollectionReport> {
  const res = await apiClient.get<ApiResponse<FeeCollectionReport>>(
    `/api/fee-reports/collection${toQuery(params ?? {})}`,
  );
  return res.data;
}
