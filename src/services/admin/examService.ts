import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "./academicTypes";
import type { PaginationMeta } from "./communicationService";
import type {
  AddExamSubjectPayload,
  CreateExamPayload,
  ExamDetail,
  ExamRecord,
  ExamResultsOverview,
  ExamStatus,
  ListExamsParams,
  PaginatedExamsResponse,
  PaperResultsSheet,
  UpdateExamPayload,
  UpdateExamSubjectPayload,
} from "./examTypes";

export * from "./examTypes";

interface PaginatedApiResponse<T> {
  status: string;
  data: T[];
  pagination: PaginationMeta;
}

export async function listExams(
  params: ListExamsParams = {},
): Promise<PaginatedExamsResponse> {
  const qs = new URLSearchParams();
  if (params.sessionId) qs.set("sessionId", String(params.sessionId));
  if (params.darjaId) qs.set("darjaId", String(params.darjaId));
  if (params.status) qs.set("status", params.status);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<PaginatedApiResponse<ExamRecord>>(`/api/exams${query}`);
  return {
    data: res.data ?? [],
    pagination: res.pagination ?? {
      page: 1,
      limit: 20,
      total: (res.data ?? []).length,
      totalPages: 1,
    },
  };
}

export async function getExam(id: number): Promise<ExamDetail> {
  const res = await apiClient.get<ApiResponse<ExamDetail>>(`/api/exams/${id}`);
  return res.data;
}

export async function createExam(payload: CreateExamPayload) {
  const res = await apiClient.post<ApiResponse<ExamDetail>>("/api/exams", payload);
  return { data: res.data, message: res.message ?? "Exam created." };
}

export async function updateExam(id: number, payload: UpdateExamPayload) {
  const res = await apiClient.put<ApiResponse<ExamDetail>>(`/api/exams/${id}`, payload);
  return { data: res.data, message: res.message ?? "Exam updated." };
}

export async function advanceExamStatus(id: number, status: Extract<ExamStatus, "Ongoing" | "Completed">) {
  const res = await apiClient.patch<ApiResponse<ExamDetail>>(`/api/exams/${id}/status`, { status });
  return { data: res.data, message: res.message ?? `Exam moved to ${status}.` };
}

export async function addExamSubject(examId: number, payload: AddExamSubjectPayload) {
  const res = await apiClient.post<ApiResponse<ExamDetail>>(
    `/api/exams/${examId}/subjects`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Subject added to exam." };
}

export async function updateExamSubject(
  examId: number,
  courseId: number,
  payload: UpdateExamSubjectPayload,
) {
  const res = await apiClient.put<ApiResponse<ExamDetail>>(
    `/api/exams/${examId}/subjects/${courseId}`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Exam subject updated." };
}

export async function removeExamSubject(examId: number, courseId: number) {
  const res = await apiClient.delete<ApiResponse<ExamDetail>>(
    `/api/exams/${examId}/subjects/${courseId}`,
  );
  return { data: res.data, message: res.message ?? "Subject removed from exam." };
}

export async function getExamResultsOverview(examId: number): Promise<ExamResultsOverview> {
  const res = await apiClient.get<ApiResponse<ExamResultsOverview>>(
    `/api/results/exams/${examId}`,
  );
  return res.data;
}

export async function getPaperResults(
  examId: number,
  courseId: number,
): Promise<PaperResultsSheet> {
  const res = await apiClient.get<ApiResponse<PaperResultsSheet>>(
    `/api/results/exams/${examId}/subjects/${courseId}`,
  );
  return res.data;
}

export async function verifyPaperResults(examId: number, courseId: number) {
  const res = await apiClient.post<ApiResponse<{ verifiedCount: number }>>(
    `/api/results/exams/${examId}/subjects/${courseId}/verify`,
  );
  return {
    data: res.data,
    message: res.message ?? "Paper verified.",
  };
}

export async function sendBackPaperResults(
  examId: number,
  courseId: number,
  reason: string,
) {
  const res = await apiClient.post<ApiResponse<{ returnedCount: number; reason: string }>>(
    `/api/results/exams/${examId}/subjects/${courseId}/send-back`,
    { reason },
  );
  return {
    data: res.data,
    message: res.message ?? "Paper sent back to teacher.",
  };
}

export async function publishPaperResults(examId: number, courseId: number) {
  const res = await apiClient.post<ApiResponse<{ publishedCount: number }>>(
    `/api/results/exams/${examId}/subjects/${courseId}/publish`,
  );
  return {
    data: res.data,
    message: res.message ?? "Paper results published.",
  };
}

export async function correctPublishedMark(
  examId: number,
  courseId: number,
  studentId: number,
  payload: { marksObtained: number; reason: string },
) {
  const res = await apiClient.patch<ApiResponse<{ studentId: number; marksObtained: number; grade: string }>>(
    `/api/results/exams/${examId}/subjects/${courseId}/students/${studentId}/correct`,
    payload,
  );
  return {
    data: res.data,
    message: res.message ?? "Published mark corrected.",
  };
}
