import { apiClient } from "@/services/apiClient";
import type { PaginationMeta } from "./communicationService";
import type { StudentStatus } from "./studentService";

export type CreateExitType =
  | "Withdrawn"
  | "Discontinued"
  | "Transferred Out"
  | "Expelled";

export type ExitType = CreateExitType | "Graduated";

export const CREATE_EXIT_TYPES: CreateExitType[] = [
  "Withdrawn",
  "Discontinued",
  "Transferred Out",
  "Expelled",
];

export const ALL_EXIT_TYPES: ExitType[] = [
  "Withdrawn",
  "Discontinued",
  "Transferred Out",
  "Expelled",
  "Graduated",
];

export interface ExitRecord {
  id: number;
  exitType: ExitType;
  exitDate: string;
  reason: string;
  approvedBy: string | null;
  student: {
    id: number;
    admissionNo: string;
    fullName: string;
    status: StudentStatus;
    contactNumber: string | null;
  };
  guardian: {
    fullName: string;
    contactNumber: string;
  };
  outstandingFees: number;
}

export interface ListExitRecordsParams {
  q?: string;
  exitType?: ExitType;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}

export interface CreateExitRecordPayload {
  studentId: number;
  exitType: CreateExitType;
  reason: string;
  exitDate?: string;
}

interface RawResponse<T> {
  status: "success" | "error";
  message?: string;
  data: T;
  pagination?: PaginationMeta;
}

export async function listExitRecords(params?: ListExitRecordsParams): Promise<{
  data: ExitRecord[];
  pagination: PaginationMeta;
}> {
  const qs = new URLSearchParams();
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.exitType) qs.set("exitType", params.exitType);
  if (params?.fromDate) qs.set("fromDate", params.fromDate);
  if (params?.toDate) qs.set("toDate", params.toDate);
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";

  const res = await apiClient.get<RawResponse<ExitRecord[]>>(
    `/api/exit-records${suffix}`,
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

export async function createExitRecord(payload: CreateExitRecordPayload) {
  const res = await apiClient.post<RawResponse<ExitRecord>>(
    "/api/exit-records",
    payload,
  );
  return { data: res.data, message: res.message ?? "Exit record saved." };
}
