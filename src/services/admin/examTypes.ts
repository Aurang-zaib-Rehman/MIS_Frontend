import type { PaginationMeta } from "./communicationService";

export type ExamType = "Term" | "Annual";
export type ExamStatus = "Scheduled" | "Ongoing" | "Completed";
export type ResultStatus = "Draft" | "Submitted" | "Verified" | "Published";

export const EXAM_TYPES: ExamType[] = ["Term", "Annual"];
export const EXAM_STATUSES: ExamStatus[] = ["Scheduled", "Ongoing", "Completed"];

export interface ExamRecord {
  id: number;
  title: string;
  type: ExamType;
  startDate: string;
  endDate: string;
  status: ExamStatus;
  session: { id: number; name: string };
  darja: { id: number; name: string };
  subjectCount?: number;
}

export interface ExamSubjectRecord {
  id: number;
  subject: { id: number; title: string };
  teacher: { id: number; fullName: string };
  examDate: string | null;
  totalMarks: number;
  passingMarks: number;
  resultCount: number;
}

export interface ExamDetail extends ExamRecord {
  subjects: ExamSubjectRecord[];
}

export interface ListExamsParams {
  sessionId?: number;
  darjaId?: number;
  status?: ExamStatus;
  page?: number;
  limit?: number;
}

export interface PaginatedExamsResponse {
  data: ExamRecord[];
  pagination: PaginationMeta;
}

export interface CreateExamPayload {
  examTitle: string;
  darjaId: number;
  examType: ExamType;
  startDate: string;
  endDate: string;
  sessionId?: number;
}

export interface UpdateExamPayload {
  examTitle?: string;
  examType?: ExamType;
  startDate?: string;
  endDate?: string;
}

export interface AddExamSubjectPayload {
  courseId: number;
  totalMarks: number;
  passingMarks?: number;
  examDate?: string | null;
  staffId?: number;
}

export interface UpdateExamSubjectPayload {
  totalMarks?: number;
  passingMarks?: number;
  examDate?: string | null;
  staffId?: number;
}

export interface ExamPaperSummary {
  subject: { id: number; title: string };
  teacher: { id: number; fullName: string };
  totalMarks: number;
  passingMarks: number;
  marksEntered: number;
  draft: number;
  submitted: number;
  verified: number;
  published: number;
}

export interface ExamResultsOverview {
  exam: {
    id: number;
    title: string;
    status: ExamStatus;
    darja: string;
  };
  papers: ExamPaperSummary[];
}

export interface PaperStudentResult {
  studentId: number;
  admissionNo: string;
  fullName: string;
  marksObtained: number;
  grade: string | null;
  resultStatus: ResultStatus;
  submittedAt: string | null;
  verifiedAt: string | null;
  publishedAt: string | null;
}

export interface PaperResultsSheet {
  paper: {
    examTitle: string;
    subject: string;
    teacher: string;
    totalMarks: number;
    passingMarks: number;
  };
  results: PaperStudentResult[];
}

export type ExamSummary = ExamRecord;

export interface PaperStatusMoveResult {
  count: number;
  status: ResultStatus;
}

export interface CorrectMarkResult {
  studentId: number;
  from: { marksObtained: number; grade: string | null };
  to: { marksObtained: number; grade: string | null };
}
