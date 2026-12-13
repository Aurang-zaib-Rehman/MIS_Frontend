import { apiClient } from "@/services/apiClient";
import type { PaginationMeta } from "./communicationService";

export type StaffStatus = "Active" | "Inactive" | "Resigned" | "Terminated";
export const STAFF_STATUSES: StaffStatus[] = ["Active", "Inactive", "Resigned", "Terminated"];

export interface LinkedAccountSummary {
  userId: number;
  username: string;
  email: string;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
}

export interface CreatedAccountSummary {
  userId: number;
  username: string;
  email: string;
  role: string;
  mustChangePassword: boolean;
  tempPassword?: string;
}

export interface StaffMember {
  id: number;
  fullName: string;
  cnic: string;
  contactNumber: string;
  designation: string;
  basicSalary: number;
  hireDate: string;
  qualification: string | null;
  address: string | null;
  status: StaffStatus;
  account?: LinkedAccountSummary | null;
}

export interface ListStaffParams {
  q?: string;
  status?: StaffStatus;
  designation?: string;
  page?: number;
  limit?: number;
}

export interface CreateStaffPayload {
  fullName: string;
  cnic: string;
  contactNumber: string;
  designation: string;
  basicSalary?: number;
  hireDate: string;
  qualification?: string | null;
  address?: string | null;
  createAccount?: boolean;
  email?: string;
  username?: string;
  password?: string;
}

export type UpdateStaffPayload = Partial<
  Omit<CreateStaffPayload, "createAccount" | "email" | "username" | "password">
>;

export interface CreateAccountPayload {
  email: string;
  username?: string;
  password?: string;
}

interface RawResponse<T> {
  status: "success" | "error";
  message?: string;
  data: T;
  pagination?: PaginationMeta;
}

export async function listStaff(params?: ListStaffParams) {
  const qs = new URLSearchParams();
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.status) qs.set("status", params.status);
  if (params?.designation?.trim()) qs.set("designation", params.designation.trim());
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";

  const res = await apiClient.get<RawResponse<StaffMember[]>>(`/api/staff${suffix}`);
  return {
    data: res.data ?? [],
    pagination: res.pagination ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      total: (res.data ?? []).length,
      totalPages: 1,
    },
  };
}

export async function getStaff(id: number): Promise<StaffMember> {
  const res = await apiClient.get<RawResponse<StaffMember>>(`/api/staff/${id}`);
  return res.data;
}

export async function createStaff(payload: CreateStaffPayload) {
  const res = await apiClient.post<
    RawResponse<{ staff: StaffMember; account: CreatedAccountSummary | null }>
  >("/api/staff", payload);
  return {
    staff: res.data.staff,
    account: res.data.account ?? null,
    message: res.message ?? "Staff member created.",
  };
}

export async function updateStaff(id: number, payload: UpdateStaffPayload) {
  const res = await apiClient.put<RawResponse<StaffMember>>(`/api/staff/${id}`, payload);
  return { data: res.data, message: res.message ?? "Staff member updated." };
}

export async function changeStaffStatus(id: number, status: StaffStatus) {
  const res = await apiClient.patch<RawResponse<StaffMember>>(`/api/staff/${id}/status`, { status });
  return { data: res.data, message: res.message ?? "Staff status updated." };
}

export async function createStaffAccount(id: number, payload: CreateAccountPayload) {
  const res = await apiClient.post<RawResponse<{ account: CreatedAccountSummary }>>(
    `/api/staff/${id}/account`,
    payload,
  );
  return { account: res.data.account, message: res.message ?? "Login account created." };
}
