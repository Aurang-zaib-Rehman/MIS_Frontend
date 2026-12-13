import { apiClient } from "@/services/apiClient";
import type { PaginationMeta } from "./communicationService";

export type EnrollmentStatus = "Current" | "Completed" | "Transferred";

export interface EnrollmentRecord {
  id: number;
  student: { id: number; admissionNo: string; fullName: string };
  darja: { id: number; name: string; department: string };
  session: { id: number; name: string };
  enrollmentDate: string;
  promotionDate: string | null;
  status: EnrollmentStatus;
  promotionStatus: string | null;
  remarks: string | null;
}

export interface ListEnrollmentsParams {
  sessionId?: number;
  darjaId?: number;
  studentId?: number;
  status?: EnrollmentStatus;
  q?: string;
  page?: number;
  limit?: number;
}

export interface EnrollStudentPayload {
  studentId: number;
  darjaId: number;
  sessionId?: number;
  enrollmentDate?: string;
  remarks?: string | null;
}

export interface TransferEnrollmentPayload {
  darjaId: number;
  remarks?: string | null;
}

interface RawResponse<T> {
  status: "success" | "error";
  message?: string;
  data: T;
  pagination?: PaginationMeta;
}

export async function listEnrollments(params?: ListEnrollmentsParams): Promise<{
  data: EnrollmentRecord[];
  pagination: PaginationMeta;
}> {
  const qs = new URLSearchParams();
  if (params?.sessionId) qs.set("sessionId", String(params.sessionId));
  if (params?.darjaId) qs.set("darjaId", String(params.darjaId));
  if (params?.studentId) qs.set("studentId", String(params.studentId));
  if (params?.status) qs.set("status", params.status);
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";

  const res = await apiClient.get<RawResponse<EnrollmentRecord[]>>(
    `/api/enrollments${suffix}`,
  );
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

export async function enrollStudent(payload: EnrollStudentPayload) {
  const res = await apiClient.post<RawResponse<EnrollmentRecord>>(
    "/api/enrollments",
    payload,
  );
  return { data: res.data, message: res.message ?? "Student enrolled." };
}

export async function transferEnrollment(
  enrollmentId: number,
  payload: TransferEnrollmentPayload,
) {
  const res = await apiClient.patch<RawResponse<EnrollmentRecord>>(
    `/api/enrollments/${enrollmentId}/transfer`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Student transferred." };
}
