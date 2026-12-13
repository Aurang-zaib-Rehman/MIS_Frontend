import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "./academicTypes";
import type { PaginationMeta } from "./communicationService";
import type {
  CompetitionCriterion,
  CompetitionDetail,
  CompetitionJudge,
  CompetitionParticipant,
  CompetitionRecord,
  CompetitionResultsData,
  CompetitionStatus,
  JudgeRole,
  ScoringPolicy,
} from "./competitionTypes";

export * from "./competitionTypes";

export async function listCompetitions(params?: {
  status?: CompetitionStatus;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}) {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.fromDate) qs.set("fromDate", params.fromDate);
  if (params?.toDate) qs.set("toDate", params.toDate);
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<{
    status: string;
    data: CompetitionRecord[];
    pagination: PaginationMeta;
  }>(`/api/competitions${suffix}`);
  const data = res.data ?? [];
  return {
    data,
    pagination: res.pagination ?? { page: 1, limit: 20, total: data.length, totalPages: 1 },
  };
}

export async function getCompetition(id: number): Promise<CompetitionDetail> {
  const res = await apiClient.get<ApiResponse<CompetitionDetail>>(`/api/competitions/${id}`);
  return res.data;
}

export async function createCompetition(payload: {
  title: string;
  competitionDate: string;
  maxMarks: number;
  scoringPolicy?: ScoringPolicy;
  levelCategory?: string | null;
}) {
  const res = await apiClient.post<ApiResponse<CompetitionRecord>>("/api/competitions", payload);
  return { data: res.data, message: res.message ?? "Competition created." };
}

export async function updateCompetition(
  id: number,
  payload: {
    title?: string;
    competitionDate?: string;
    maxMarks?: number;
    scoringPolicy?: ScoringPolicy;
    levelCategory?: string | null;
  },
) {
  const res = await apiClient.put<ApiResponse<CompetitionRecord>>(
    `/api/competitions/${id}`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Competition updated." };
}

export async function addCriterion(
  competitionId: number,
  payload: { criteriaName: string; maxMarks: number },
) {
  const res = await apiClient.post<ApiResponse<CompetitionCriterion>>(
    `/api/competitions/${competitionId}/criteria`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Criterion added." };
}

export async function updateCriterion(
  competitionId: number,
  criteriaId: number,
  payload: { criteriaName?: string; maxMarks?: number },
) {
  const res = await apiClient.put<ApiResponse<CompetitionCriterion>>(
    `/api/competitions/${competitionId}/criteria/${criteriaId}`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Criterion updated." };
}

export async function removeCriterion(competitionId: number, criteriaId: number) {
  const res = await apiClient.delete<{ status: string; message?: string }>(
    `/api/competitions/${competitionId}/criteria/${criteriaId}`,
  );
  return { message: res.message ?? "Criterion removed." };
}

export async function addJudge(
  competitionId: number,
  payload: { staffId: number; role?: JudgeRole },
) {
  const res = await apiClient.post<ApiResponse<CompetitionJudge>>(
    `/api/competitions/${competitionId}/judges`,
    payload,
  );
  return { data: res.data, message: res.message ?? "Judge added." };
}

export async function removeJudge(competitionId: number, judgeId: number) {
  const res = await apiClient.delete<{ status: string; message?: string }>(
    `/api/competitions/${competitionId}/judges/${judgeId}`,
  );
  return { message: res.message ?? "Judge removed." };
}

export async function addParticipants(
  competitionId: number,
  payload: { studentIds: number[]; groupName?: string | null },
) {
  const res = await apiClient.post<ApiResponse<CompetitionParticipant[]>>(
    `/api/competitions/${competitionId}/participants`,
    payload,
  );
  return { data: res.data ?? [], message: res.message ?? "Participants added." };
}

export async function withdrawParticipant(
  competitionId: number,
  participationId: number,
  reason: string,
) {
  const res = await apiClient.patch<ApiResponse<CompetitionParticipant>>(
    `/api/competitions/${competitionId}/participants/${participationId}/withdraw`,
    { reason },
  );
  return { data: res.data, message: res.message ?? "Participant withdrawn." };
}

export async function startCompetition(id: number) {
  const res = await apiClient.patch<ApiResponse<CompetitionRecord>>(
    `/api/competitions/${id}/start`,
  );
  return { data: res.data, message: res.message ?? "Competition started." };
}

export async function completeCompetition(id: number) {
  const res = await apiClient.patch<{ status: string; message?: string }>(
    `/api/competitions/${id}/complete`,
  );
  return { message: res.message ?? "Competition completed." };
}

export async function reopenCompetition(id: number, reason: string) {
  const res = await apiClient.patch<{ status: string; message?: string }>(
    `/api/competitions/${id}/reopen`,
    { reason },
  );
  return { message: res.message ?? "Competition reopened." };
}

export async function getCompetitionResults(id: number): Promise<CompetitionResultsData> {
  const res = await apiClient.get<ApiResponse<CompetitionResultsData>>(
    `/api/competitions/${id}/results`,
  );
  return res.data;
}

export async function publishCompetition(id: number) {
  const res = await apiClient.patch<{ status: string; message?: string }>(
    `/api/competitions/${id}/publish`,
  );
  return { message: res.message ?? "Competition results published." };
}
