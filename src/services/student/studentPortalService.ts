import { apiClient } from "@/services/apiClient";
import type {
  StudentAnnouncementsResponse,
  StudentAttendanceResponse,
  StudentCompetitionItem,
  StudentDashboardData,
  StudentFeesResponse,
  StudentProfile,
  StudentPublishedExamResult,
  StudentSubjectsResponse,
  StudentTimetableResponse,
} from "./studentPortalTypes";

export async function getStudentDashboard(): Promise<StudentDashboardData> {
  const res = await apiClient.get<{ status: string; data: StudentDashboardData }>(
    "/api/portal/student/dashboard",
  );
  return res.data;
}

export async function getStudentProfile(): Promise<StudentProfile> {
  const res = await apiClient.get<{ status: string; data: StudentProfile }>(
    "/api/portal/student/profile",
  );
  return res.data;
}

export async function getStudentSubjects(
  sessionId?: number,
): Promise<StudentSubjectsResponse> {
  const qs = sessionId ? `?sessionId=${encodeURIComponent(String(sessionId))}` : "";
  const res = await apiClient.get<{ status: string } & StudentSubjectsResponse>(
    `/api/portal/student/subjects${qs}`,
  );
  return {
    darja: res.darja,
    session: res.session,
    data: res.data ?? [],
  };
}

export async function getStudentTimetable(
  sessionId?: number,
): Promise<StudentTimetableResponse> {
  const qs = sessionId ? `?sessionId=${encodeURIComponent(String(sessionId))}` : "";
  const res = await apiClient.get<{ status: string } & StudentTimetableResponse>(
    `/api/portal/student/timetable${qs}`,
  );
  return {
    darja: res.darja,
    session: res.session,
    data: res.data ?? [],
  };
}

export async function getStudentAttendance(params?: {
  sessionId?: number;
  courseId?: number;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}): Promise<StudentAttendanceResponse> {
  const qs = new URLSearchParams();
  if (params?.sessionId) qs.set("sessionId", String(params.sessionId));
  if (params?.courseId) qs.set("courseId", String(params.courseId));
  if (params?.fromDate) qs.set("fromDate", params.fromDate);
  if (params?.toDate) qs.set("toDate", params.toDate);
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const query = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<{ status: string } & StudentAttendanceResponse>(
    `/api/portal/student/attendance${query}`,
  );
  return {
    session: res.session,
    data: res.data,
  };
}

export async function getStudentResults(
  sessionId?: number,
): Promise<StudentPublishedExamResult[]> {
  const qs = sessionId ? `?sessionId=${encodeURIComponent(String(sessionId))}` : "";
  const res = await apiClient.get<{
    status: string;
    data: StudentPublishedExamResult[];
  }>(`/api/portal/student/results${qs}`);
  return res.data ?? [];
}

export async function getStudentFees(): Promise<StudentFeesResponse> {
  const res = await apiClient.get<{ status: string; data: StudentFeesResponse }>(
    "/api/portal/student/fees",
  );
  return res.data;
}

export async function getStudentCompetitions(): Promise<StudentCompetitionItem[]> {
  const res = await apiClient.get<{
    status: string;
    data: StudentCompetitionItem[];
  }>("/api/portal/student/competitions");
  return res.data ?? [];
}

export async function getStudentAnnouncements(params?: {
  page?: number;
  limit?: number;
}): Promise<StudentAnnouncementsResponse> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const query = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<{ status: string } & StudentAnnouncementsResponse>(
    `/api/portal/student/announcements${query}`,
  );
  return {
    data: res.data ?? [],
    pagination: res.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 1 },
  };
}
