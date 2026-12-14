import type {
  AttendanceStatus,
  ClassSessionStatus,
  CompetitionStatus,
  ExamStatus,
  ResultStatus,
} from "@/services/admin";

export interface TeacherClassItem {
  id: number;
  date: string;
  status: ClassSessionStatus;
  startTime: string | null;
  endTime: string | null;
  darja: { id: number; name: string };
  subject: { id: number; title: string };
  room: string;
  editWindowOpen: boolean;
}

export interface TeacherClassAttendanceStudent {
  studentId: number;
  admissionNo: string;
  fullName: string;
  status: AttendanceStatus | null;
  isAutoConverted: boolean;
  originalStatus: AttendanceStatus | null;
  conversionReason: string | null;
  markedAt: string | null;
}

export interface TeacherClassAttendanceSheet {
  class: {
    id: number;
    date: string;
    status: ClassSessionStatus;
    startTime: string | null;
    endTime: string | null;
    darja: { id: number; name: string };
    subject: { id: number; title: string };
    editAllowedUntil: string | null;
    editWindowOpen: boolean;
  };
  students: TeacherClassAttendanceStudent[];
}

export interface TeacherExamPaperSummary {
  examId: number;
  examTitle: string;
  examStatus: ExamStatus;
  darja: { id: number; name: string };
  subject: { id: number; title: string };
  examDate: string | null;
  totalMarks: number;
  passingMarks: number;
  students: number;
  marksEntered: number;
  draft: number;
  submitted: number;
}

export interface TeacherPaperStudentMark {
  studentId: number;
  admissionNo: string;
  fullName: string;
  marksObtained: number | null;
  grade: string | null;
  resultStatus: ResultStatus | null;
}

export interface TeacherPaperMarksSheet {
  paper: {
    examId: number;
    examTitle: string;
    examStatus: ExamStatus;
    darja: { id: number; name: string };
    subject: { id: number; title: string };
    examDate: string | null;
    totalMarks: number;
    passingMarks: number;
  };
  students: TeacherPaperStudentMark[];
}

export interface TeacherJudgingCompetition {
  id: number;
  title: string;
  date: string;
  levelCategory: string | null;
  maxMarks: number;
  status: CompetitionStatus;
  myRole: "Head" | "Panel";
  participants: number;
  markedByMe: number;
  remainingForMe: number;
}

export interface TeacherJudgingCriteria {
  id: number;
  criteriaName: string;
  maxMarks: number;
}

export interface TeacherJudgingMarkEntry {
  criteriaId: number;
  marksGiven: number;
  comments: string | null;
}

export interface TeacherJudgingParticipant {
  participationId: number;
  student: { id: number; admissionNo: string; fullName: string };
  groupName: string | null;
  marked: boolean;
  myTotal: number | null;
  marks: TeacherJudgingMarkEntry[];
}

export interface TeacherJudgingSheet {
  id: number;
  title: string;
  date: string;
  maxMarks: number;
  status: CompetitionStatus;
  myRole: "Head" | "Panel";
  criteria: TeacherJudgingCriteria[];
  participants: TeacherJudgingParticipant[];
}
