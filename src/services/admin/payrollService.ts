import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "./academicTypes";
import type { PaginationMeta } from "./communicationService";
import type { PaymentMethod } from "./feeTypes";

export type PayrollStatus = "Generated" | "Partially Paid" | "Paid" | "Cancelled";
export const PAYROLL_STATUSES: PayrollStatus[] = [
  "Generated",
  "Partially Paid",
  "Paid",
  "Cancelled",
];

export interface PayrollRecord {
  id: number;
  month: string;
  staff: { id: number; fullName: string; designation: string };
  basicSalary: number;
  bonus: number;
  deductions: number;
  advanceDeduction: number;
  netPayable: number;
  paid: number;
  remaining: number;
  status: PayrollStatus;
  generatedBy: string | null;
  generatedAt: string;
}

export interface SalaryPaymentItem {
  id: number;
  paymentRef: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  remarks: string | null;
  paidBy: string | null;
}

export interface PayrollDetail extends PayrollRecord {
  payments: SalaryPaymentItem[];
}

export interface GeneratePayrollPayload {
  month: string;
  staffId?: number;
  deductAbsences?: boolean;
}

export interface GeneratePayrollResult {
  month: string;
  created: Array<{
    payrollId: number;
    staffId: number;
    fullName: string;
    basicSalary: number;
    deductions: number;
  }>;
  skipped: Array<{ staffId: number; fullName: string; reason: string }>;
}

export interface AdjustPayrollPayload {
  bonus?: number;
  deductions?: number;
  advanceDeduction?: number;
  reason: string;
}

export interface PaySalaryPayload {
  amountPaid: number;
  method: PaymentMethod;
  paymentDate?: string;
  remarks?: string | null;
}

export async function generatePayroll(payload: GeneratePayrollPayload) {
  const res = await apiClient.post<ApiResponse<GeneratePayrollResult>>(
    "/api/payroll/generate",
    payload,
  );
  return { data: res.data, message: res.message ?? "Payroll generated." };
}

export async function listPayroll(params?: {
  month?: string;
  staffId?: number;
  status?: PayrollStatus;
  page?: number;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.month) qs.set("month", params.month);
  if (params?.staffId) qs.set("staffId", String(params.staffId));
  if (params?.status) qs.set("status", params.status);
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<{
    status: string;
    totals: { netPayable: number; paid: number; remaining: number };
    data: PayrollRecord[];
    pagination: PaginationMeta;
  }>(`/api/payroll${suffix}`);
  const data = res.data ?? [];
  return {
    totals: res.totals ?? { netPayable: 0, paid: 0, remaining: 0 },
    data,
    pagination: res.pagination ?? { page: 1, limit: 20, total: data.length, totalPages: 1 },
  };
}

export async function getPayrollDetail(id: number): Promise<PayrollDetail> {
  const res = await apiClient.get<ApiResponse<PayrollDetail>>(`/api/payroll/${id}`);
  return res.data;
}

export async function adjustPayroll(id: number, payload: AdjustPayrollPayload) {
  const res = await apiClient.patch<ApiResponse<PayrollRecord>>(
    `/api/payroll/${id}/adjust`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Payroll adjusted." };
}

export async function cancelPayroll(id: number, reason: string) {
  const res = await apiClient.patch<ApiResponse<PayrollRecord>>(
    `/api/payroll/${id}/cancel`,
    { reason },
  );
  return { data: res.data, message: res.message ?? "Payroll cancelled." };
}

export async function paySalary(id: number, payload: PaySalaryPayload) {
  const res = await apiClient.post<
    ApiResponse<{ payment: SalaryPaymentItem; payroll: PayrollRecord }>
  >(`/api/payroll/${id}/pay`, payload);
  return { data: res.data, message: res.message ?? "Salary payment recorded." };
}
