import { apiClient } from "@/services/apiClient";
import type { PaginationMeta } from "./communicationService";
import type {
  ChangeTimetableSlotPayload,
  ClassSessionRecord,
  CreateAssignmentPayload,
  CreateTimetableSlotPayload,
  GenerateClassSessionsPayload,
  ListAssignmentsParams,
  ListClassSessionsParams,
  ListTimetableParams,
  SubjectAssignment,
  TimetableSlot,
} from "./timetableTypes";

export * from "./timetableTypes";

interface RawResponse<T> {
  status: "success" | "error";
  message?: string;
  data: T;
  pagination?: PaginationMeta;
}

function buildQuery(entries: Record<string, string | number | boolean | undefined>): string {
  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(entries)) {
    if (val !== undefined && val !== "") qs.set(key, String(val));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

function fallbackPage(page?: number, limit?: number, total = 0): PaginationMeta {
  return { page: page ?? 1, limit: limit ?? 20, total, totalPages: 1 };
}

// ============================================================================
// Subject Assignments (/api/assignments)
// ============================================================================

export async function listAssignments(params?: ListAssignmentsParams) {
  const suffix = buildQuery({
    sessionId: params?.sessionId,
    staffId: params?.staffId,
    darjaId: params?.darjaId,
    courseId: params?.courseId,
    active: params?.active,
    page: params?.page,
    limit: params?.limit,
  });
  const res = await apiClient.get<RawResponse<SubjectAssignment[]>>(`/api/assignments${suffix}`);
  const data = res.data ?? [];
  return { data, pagination: res.pagination ?? fallbackPage(params?.page, params?.limit, data.length) };
}

export async function createAssignment(payload: CreateAssignmentPayload) {
  const res = await apiClient.post<RawResponse<SubjectAssignment>>("/api/assignments", payload);
  return { data: res.data, message: res.message ?? "Subject assigned." };
}

export async function endAssignment(id: number, payload?: { assignedTo?: string }) {
  const res = await apiClient.patch<RawResponse<SubjectAssignment>>(
    `/api/assignments/${id}/end`,
    payload ?? {},
  );
  return { data: res.data, message: res.message ?? "Assignment ended." };
}

// ============================================================================
// Weekly Timetable (/api/timetable)
// ============================================================================

export async function listTimetableSlots(params?: ListTimetableParams) {
  const suffix = buildQuery({
    sessionId: params?.sessionId,
    darjaId: params?.darjaId,
    staffId: params?.staffId,
    roomId: params?.roomId,
    dayOfWeek: params?.dayOfWeek,
    active: params?.active,
    page: params?.page,
    limit: params?.limit,
  });
  const res = await apiClient.get<RawResponse<TimetableSlot[]>>(`/api/timetable${suffix}`);
  const data = res.data ?? [];
  return { data, pagination: res.pagination ?? fallbackPage(params?.page, params?.limit, data.length) };
}

export async function createTimetableSlot(payload: CreateTimetableSlotPayload) {
  const res = await apiClient.post<RawResponse<TimetableSlot>>("/api/timetable", payload);
  return { data: res.data, message: res.message ?? "Timetable slot created." };
}

export async function changeTimetableSlot(id: number, payload: ChangeTimetableSlotPayload) {
  const res = await apiClient.patch<RawResponse<TimetableSlot>>(
    `/api/timetable/${id}/change`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Timetable slot updated." };
}

export async function deactivateTimetableSlot(id: number, payload?: { effectiveTo?: string }) {
  const res = await apiClient.patch<RawResponse<TimetableSlot>>(
    `/api/timetable/${id}/deactivate`,
    payload ?? {},
  );
  return { data: res.data, message: res.message ?? "Timetable slot deactivated." };
}

// ============================================================================
// Dated Class Sessions (/api/class-sessions)
// ============================================================================

export async function generateClassSessions(payload: GenerateClassSessionsPayload) {
  const res = await apiClient.post<
    RawResponse<{ created: number; fromDate: string; toDate: string }>
  >("/api/class-sessions/generate", payload);
  return { data: res.data, message: res.message ?? "Class sessions generated." };
}

export async function listClassSessions(params?: ListClassSessionsParams) {
  const suffix = buildQuery({
    fromDate: params?.fromDate,
    toDate: params?.toDate,
    darjaId: params?.darjaId,
    staffId: params?.staffId,
    status: params?.status,
    page: params?.page,
    limit: params?.limit,
  });
  const res = await apiClient.get<RawResponse<ClassSessionRecord[]>>(`/api/class-sessions${suffix}`);
  const data = res.data ?? [];
  return { data, pagination: res.pagination ?? fallbackPage(params?.page, params?.limit, data.length) };
}

export async function getClassSession(id: number): Promise<ClassSessionRecord> {
  const res = await apiClient.get<RawResponse<ClassSessionRecord>>(`/api/class-sessions/${id}`);
  return res.data;
}

export async function cancelClassSession(id: number) {
  const res = await apiClient.patch<RawResponse<ClassSessionRecord>>(
    `/api/class-sessions/${id}/cancel`,
  );
  return { data: res.data, message: res.message ?? "Class cancelled." };
}
