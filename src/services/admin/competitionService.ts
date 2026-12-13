import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "./academicTypes";
import type { PaginationMeta } from "./communicationService";

export type CompetitionStatus = "Upcoming" | "Ongoing" | "Completed" | "Published";
export type ScoringPolicy = "Average" | "Sum" | "Highest";
export type JudgeRole = "Head" | "Panel";

export const COMPETITION_STATUSES: CompetitionStatus[] = [
  "Upcoming",
  "Ongoing",
  "Completed",
  "Published",
];
export const SCORING_POLICIES: ScoringPolicy[] = ["Average", "Sum", "Highest"];
export const JUDGE_ROLES: JudgeRole[] = ["Head", "Panel"];

export interface CompetitionRecord {
  id: number;
  title: string;
  date: string;
  levelCategory: string | null;
  maxMarks: number;
  scoringPolicy: ScoringPolicy;
  status: CompetitionStatus;
  criteriaTotal: number;
  judgesCount: number;
  participantsCount: number;
}

export interface CompetitionCriterion {
  id: number;
  criteriaName: string;
  maxMarks: number;
}

export interface CompetitionJudge {
  id: number;
  role: JudgeRole;
  assignedDate: string;
  staff: { id: number; fullName: string; designation: string };
}

export interface CompetitionParticipant {
  id: number;
  student: { id: number; admissionNo: string; fullName: string };
  groupName: string | null;
  status: string;
  finalScore: number | null;
  position: number | null;
  remarks: string | null;
}

export interface CompetitionDetail extends CompetitionRecord {
  criteria: CompetitionCriterion[];
  judges: CompetitionJudge[];
  participants: CompetitionParticipant[];
}

export interface CompetitionResultRow {
  participationId: number;
  student: { id: number; admissionNo: string; fullName: string };
  groupName: string | null;
  judgeTotals: Array<{ judge: string; role: JudgeRole; total: number }>;
  finalScore: number;
  position: number;
}

export interface CompetitionResultsData {
  id: number;
  title: string;
  status: CompetitionStatus;
  maxMarks: number;
  scoringPolicy: ScoringPolicy;
  published: boolean;
  results: CompetitionResultRow[];
}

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
