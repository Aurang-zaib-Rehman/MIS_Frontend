import { apiClient } from "@/services/apiClient";
import type { AttendanceStatus } from "@/services/admin";
import type {
  TeacherClassAttendanceSheet,
  TeacherClassItem,
  TeacherExamPaperSummary,
  TeacherJudgingCompetition,
  TeacherJudgingMarkEntry,
  TeacherJudgingSheet,
  TeacherPaperMarksSheet,
} from "./teacherWorkflowTypes";

// ---------------- Class Attendance (/api/attendance) ----------------

export async function getMyClasses(params?: {
  fromDate?: string;
  toDate?: string;
}): Promise<TeacherClassItem[]> {
  const qs = new URLSearchParams();
  if (params?.fromDate) qs.set("fromDate", params.fromDate);
  if (params?.toDate) qs.set("toDate", params.toDate);
  const query = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<{ status: string; data: TeacherClassItem[] }>(
    `/api/attendance/my-classes${query}`,
  );
  return res.data ?? [];
}

export async function getClassAttendanceSheet(
  classSessionId: number,
): Promise<TeacherClassAttendanceSheet> {
  const res = await apiClient.get<{ status: string; data: TeacherClassAttendanceSheet }>(
    `/api/attendance/sessions/${classSessionId}`,
  );
  return res.data;
}

export async function submitClassAttendance(
  classSessionId: number,
  records: Array<{ studentId: number; status: AttendanceStatus }>,
): Promise<{
  message: string;
  data: {
    classId: number;
    saved: number;
    unchanged: number;
    autoConvertedToAbsent: Array<{ studentId: number; admissionNo: string }>;
  };
}> {
  const res = await apiClient.put<{
    status: string;
    message?: string;
    data: {
      classId: number;
      saved: number;
      unchanged: number;
      autoConvertedToAbsent: Array<{ studentId: number; admissionNo: string }>;
    };
  }>(`/api/attendance/sessions/${classSessionId}`, { records });
  return {
    message: res.message ?? "Attendance saved.",
    data: res.data,
  };
}

// ---------------- Exam Marks (/api/marks) ----------------

export async function getMyExamPapers(): Promise<TeacherExamPaperSummary[]> {
  const res = await apiClient.get<{ status: string; data: TeacherExamPaperSummary[] }>(
    "/api/marks/my-exams",
  );
  return res.data ?? [];
}

export async function getPaperMarksSheet(
  examId: number,
  courseId: number,
): Promise<TeacherPaperMarksSheet> {
  const res = await apiClient.get<{ status: string; data: TeacherPaperMarksSheet }>(
    `/api/marks/exams/${examId}/subjects/${courseId}`,
  );
  return res.data;
}

export async function saveDraftMarks(
  examId: number,
  courseId: number,
  records: Array<{ studentId: number; marksObtained: number }>,
): Promise<{
  message: string;
  data: { saved: number; unchanged: number; marksEntered: number; students: number };
}> {
  const res = await apiClient.put<{
    status: string;
    message?: string;
    data: { saved: number; unchanged: number; marksEntered: number; students: number };
  }>(`/api/marks/exams/${examId}/subjects/${courseId}`, { records });
  return {
    message: res.message ?? "Marks saved as draft.",
    data: res.data,
  };
}

export async function submitFinalMarks(
  examId: number,
  courseId: number,
): Promise<{ message: string; data: { submitted: number } }> {
  const res = await apiClient.post<{
    status: string;
    message?: string;
    data: { submitted: number };
  }>(`/api/marks/exams/${examId}/subjects/${courseId}/submit`, {});
  return {
    message: res.message ?? "Marks submitted to admin.",
    data: res.data,
  };
}

// ---------------- Competition Judging (/api/judging) ----------------

export async function getMyJudgingCompetitions(): Promise<TeacherJudgingCompetition[]> {
  const res = await apiClient.get<{ status: string; data: TeacherJudgingCompetition[] }>(
    "/api/judging/my-competitions",
  );
  return res.data ?? [];
}

export async function getJudgingSheet(
  competitionId: number,
): Promise<TeacherJudgingSheet> {
  const res = await apiClient.get<{ status: string; data: TeacherJudgingSheet }>(
    `/api/judging/competitions/${competitionId}`,
  );
  return res.data;
}

export async function saveParticipantJudgingMarks(
  competitionId: number,
  participationId: number,
  marks: Array<{ criteriaId: number; marksGiven: number; comments?: string }>,
): Promise<{
  message: string;
  data: { participationId: number; total: number; marks: TeacherJudgingMarkEntry[] };
}> {
  const res = await apiClient.put<{
    status: string;
    message?: string;
    data: { participationId: number; total: number; marks: TeacherJudgingMarkEntry[] };
  }>(`/api/judging/competitions/${competitionId}/participants/${participationId}`, {
    marks,
  });
  return {
    message: res.message ?? "Judging marks saved.",
    data: res.data,
  };
}
