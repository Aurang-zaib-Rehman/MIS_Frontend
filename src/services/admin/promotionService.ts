import { apiClient } from "@/services/apiClient";

export type PromotionAction = "Promote" | "Retain" | "Graduate";
export type AnnualExamOutcome = "Pass" | "Fail" | "Pending";

export interface PromotionCandidate {
  studentId: number;
  admissionNo: string;
  fullName: string;
  studentStatus: string;
  attendance: {
    totalClasses: number;
    percentage: number | null;
  };
  annualExam: {
    examTitle: string;
    result: AnnualExamOutcome;
  } | null;
  suggestion: PromotionAction | null;
}

export interface PromotionCandidatesResponse {
  darja: { id: number; name: string };
  session: { id: number; name: string };
  nextDarja: { id: number; name: string } | null;
  data: PromotionCandidate[];
}

export interface ApplyPromotionDecision {
  studentId: number;
  action: PromotionAction;
}

export interface ApplyPromotionsPayload {
  sessionId: number;
  darjaId: number;
  targetSessionId?: number;
  promotionDate?: string;
  decisions: ApplyPromotionDecision[];
}

export interface ApplyPromotionsSummary {
  promoted: number;
  retained: number;
  graduated: number;
}

interface RawCandidatesResponse extends PromotionCandidatesResponse {
  status: string;
}

interface RawApplyResponse {
  status: string;
  message?: string;
  data?: ApplyPromotionsSummary & {
    students?: unknown[];
  };
}

export async function getPromotionCandidates(params: {
  darjaId: number;
  sessionId?: number;
}): Promise<PromotionCandidatesResponse> {
  const qs = new URLSearchParams({ darjaId: String(params.darjaId) });
  if (params.sessionId) qs.set("sessionId", String(params.sessionId));
  const res = await apiClient.get<RawCandidatesResponse>(
    `/api/promotions/candidates?${qs.toString()}`,
  );
  return {
    darja: res.darja,
    session: res.session,
    nextDarja: res.nextDarja ?? null,
    data: res.data ?? [],
  };
}

export async function applyPromotions(payload: ApplyPromotionsPayload) {
  const res = await apiClient.post<RawApplyResponse>("/api/promotions/apply", payload);
  const summary: ApplyPromotionsSummary = {
    promoted: res.data?.promoted ?? 0,
    retained: res.data?.retained ?? 0,
    graduated: res.data?.graduated ?? 0,
  };
  return {
    summary,
    message: res.message ?? "Promotion decisions applied.",
  };
}
