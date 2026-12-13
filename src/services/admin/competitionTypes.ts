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
