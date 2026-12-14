import { apiClient } from "@/services/apiClient";
import type {
  TeacherAnnouncementsResponse,
  TeacherDashboardData,
  TeacherOwnAttendanceResponse,
  TeacherProfile,
  TeacherSalaryResponse,
  TeacherSubjectsResponse,
  TeacherSubjectStudentsResponse,
  TeacherTimetableResponse,
} from "./teacherPortalTypes";

function qsSession(sessionId?: number): string {
  return sessionId ? `?sessionId=${encodeURIComponent(String(sessionId))}` : "";
}

export async function getTeacherDashboard(): Promise<TeacherDashboardData> {
  const res = await apiClient.get<{ status: string; data: TeacherDashboardData }>(
    "/api/portal/teacher/dashboard",
  );
  return res.data;
}

export async function getTeacherProfile(): Promise<TeacherProfile> {
  const res = await apiClient.get<{ status: string; data: TeacherProfile }>(
    "/api/portal/teacher/profile",
  );
  return res.data;
}

export async function getTeacherSubjects(
  sessionId?: number,
): Promise<TeacherSubjectsResponse> {
  const res = await apiClient.get<{ status: string } & TeacherSubjectsResponse>(
    `/api/portal/teacher/subjects${qsSession(sessionId)}`,
  );
  return { session: res.session, data: res.data ?? [] };
}

export async function getTeacherTimetable(
  sessionId?: number,
): Promise<TeacherTimetableResponse> {
  const res = await apiClient.get<{ status: string } & TeacherTimetableResponse>(
    `/api/portal/teacher/timetable${qsSession(sessionId)}`,
  );
  return { session: res.session, data: res.data ?? [] };
}

export async function getTeacherSubjectStudents(
  courseId: number,
  sessionId?: number,
): Promise<TeacherSubjectStudentsResponse> {
  const res = await apiClient.get<{ status: string } & TeacherSubjectStudentsResponse>(
    `/api/portal/teacher/subjects/${courseId}/students${qsSession(sessionId)}`,
  );
  return {
    session: res.session,
    subject: res.subject,
    darja: res.darja,
    data: res.data ?? [],
  };
}

export async function getTeacherOwnAttendance(
  month?: string,
): Promise<TeacherOwnAttendanceResponse> {
  const qs = month ? `?month=${encodeURIComponent(month)}` : "";
  const res = await apiClient.get<{ status: string } & TeacherOwnAttendanceResponse>(
    `/api/portal/teacher/attendance${qs}`,
  );
  return {
    month: res.month,
    counts: res.counts ?? { present: 0, late: 0, absent: 0, leave: 0 },
    data: res.data ?? [],
  };
}

export async function getTeacherSalary(): Promise<TeacherSalaryResponse> {
  const res = await apiClient.get<{ status: string; data: TeacherSalaryResponse }>(
    "/api/portal/teacher/salary",
  );
  return res.data;
}

export async function getTeacherAnnouncements(params?: {
  page?: number;
  limit?: number;
}): Promise<TeacherAnnouncementsResponse> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const query = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<{ status: string } & TeacherAnnouncementsResponse>(
    `/api/portal/teacher/announcements${query}`,
  );
  return {
    data: res.data ?? [],
    pagination: res.pagination ?? { page: 1, limit: 20, total: 0, totalPages: 1 },
  };
}
