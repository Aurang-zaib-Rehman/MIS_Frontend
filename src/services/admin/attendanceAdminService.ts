import { apiClient } from "@/services/apiClient";
import type { PaginationMeta } from "./communicationService";
import type { ClassSessionStatus } from "./timetableTypes";

export type AttendanceStatus = "Present" | "Late" | "Absent" | "Leave";

export const ATTENDANCE_STATUSES: AttendanceStatus[] = [
  "Present",
  "Late",
  "Absent",
  "Leave",
];

export interface StaffAttendanceCounts {
  Present: number;
  Late: number;
  Absent: number;
  Leave: number;
  notMarked: number;
}

export interface StaffAttendanceRow {
  staffId: number;
  fullName: string;
  designation: string;
  status: AttendanceStatus | null;
  checkIn: string | null;
  checkOut: string | null;
  markedBy: string | null;
}

export interface StaffAttendanceDayPayload {
  date: string;
  records: Array<{
    staffId: number;
    status: AttendanceStatus;
    checkIn?: string;
    checkOut?: string;
  }>;
}

export interface StaffAttendanceSummaryRow {
  staffId: number;
  fullName: string;
  designation: string;
  present: number;
  late: number;
  absent: number;
  leave: number;
  markedDays: number;
}

export interface ClassAttendanceHeader {
  id: number;
  date: string;
  status: ClassSessionStatus;
  startTime: string;
  endTime: string;
  darja: { id: number; name: string };
  subject: { id: number; title: string };
  editAllowedUntil: string | null;
  editWindowOpen: boolean;
}

export interface ClassRosterStudent {
  studentId: number;
  admissionNo: string;
  fullName: string;
  status: AttendanceStatus | null;
  isAutoConverted: boolean;
  originalStatus: AttendanceStatus | null;
  conversionReason: string | null;
  markedAt: string | null;
}

export interface SaveClassAttendanceResult {
  classId: number;
  saved: number;
  unchanged: number;
  autoConvertedToAbsent: Array<{ studentId: number; admissionNo: string }>;
}

interface StaffDayRaw {
  status: "success" | "error";
  date: string;
  counts: StaffAttendanceCounts;
  data: StaffAttendanceRow[];
}

interface StaffSummaryRaw {
  status: "success" | "error";
  month: string;
  data: StaffAttendanceSummaryRow[];
  pagination?: PaginationMeta;
}

interface RawResponse<T> {
  status: "success" | "error";
  message?: string;
  data: T;
}

export async function getStaffAttendanceDay(date?: string) {
  const qs = date ? `?date=${encodeURIComponent(date)}` : "";
  const res = await apiClient.get<StaffDayRaw>(`/api/staff-attendance${qs}`);
  return { date: res.date, counts: res.counts, data: res.data ?? [] };
}

export async function saveStaffAttendanceDay(payload: StaffAttendanceDayPayload) {
  const res = await apiClient.put<
    RawResponse<{ date: string; saved: number; newRecords: number; updatedRecords: number }>
  >("/api/staff-attendance/day", payload);
  return { data: res.data, message: res.message ?? "Staff attendance saved." };
}

export async function getStaffAttendanceSummary(params?: {
  month?: string;
  staffId?: number;
  page?: number;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.month) qs.set("month", params.month);
  if (params?.staffId) qs.set("staffId", String(params.staffId));
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";

  const res = await apiClient.get<StaffSummaryRaw>(`/api/staff-attendance/summary${suffix}`);
  const data = res.data ?? [];
  return {
    month: res.month,
    data,
    pagination: res.pagination ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      total: data.length,
      totalPages: 1,
    },
  };
}

export async function getClassSessionAttendance(classSessionId: number) {
  const res = await apiClient.get<
    RawResponse<{ class: ClassAttendanceHeader; students: ClassRosterStudent[] }>
  >(`/api/attendance/sessions/${classSessionId}`);
  return res.data;
}

export async function saveClassSessionAttendance(
  classSessionId: number,
  records: Array<{ studentId: number; status: AttendanceStatus }>,
) {
  const res = await apiClient.put<RawResponse<SaveClassAttendanceResult>>(
    `/api/attendance/sessions/${classSessionId}`,
    { records },
  );
  return { data: res.data, message: res.message ?? "Attendance saved." };
}

export async function setClassEditWindow(classSessionId: number, until: string | null) {
  const res = await apiClient.patch<RawResponse<ClassAttendanceHeader>>(
    `/api/attendance/sessions/${classSessionId}/edit-window`,
    { until },
  );
  return { data: res.data, message: res.message ?? "Edit window updated." };
}
