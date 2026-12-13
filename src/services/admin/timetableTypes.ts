export const DAY_OF_WEEK_OPTIONS = [
  { value: "1", label: "Monday" },
  { value: "2", label: "Tuesday" },
  { value: "3", label: "Wednesday" },
  { value: "4", label: "Thursday" },
  { value: "5", label: "Friday" },
  { value: "6", label: "Saturday" },
  { value: "7", label: "Sunday" },
];

export type ClassSessionStatus = "Scheduled" | "Held" | "Cancelled";

export const CLASS_SESSION_STATUSES: ClassSessionStatus[] = [
  "Scheduled",
  "Held",
  "Cancelled",
];

export interface SubjectAssignment {
  id: number;
  teacher: { id: number; fullName: string };
  subject: { id: number; title: string };
  darja: { id: number; name: string };
  session: { id: number; name: string };
  assignedFrom: string;
  assignedTo: string | null;
  isActive: boolean;
}

export interface ListAssignmentsParams {
  sessionId?: number;
  staffId?: number;
  darjaId?: number;
  courseId?: number;
  active?: boolean;
  page?: number;
  limit?: number;
}

export interface CreateAssignmentPayload {
  staffId: number;
  courseId: number;
  sessionId?: number;
  assignedFrom?: string;
}

export interface TimetableSlot {
  id: number;
  session: { id: number; name: string };
  darja: { id: number; name: string };
  subject: { id: number; title: string };
  teacher: { id: number; fullName: string };
  room: { id: number; name: string };
  dayOfWeek: number;
  dayName: string;
  periodNumber: number;
  startTime: string;
  endTime: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  isActive: boolean;
}

export interface ListTimetableParams {
  sessionId?: number;
  darjaId?: number;
  staffId?: number;
  roomId?: number;
  dayOfWeek?: number;
  active?: boolean;
  page?: number;
  limit?: number;
}

export interface CreateTimetableSlotPayload {
  courseId: number;
  roomId: number;
  dayOfWeek: number;
  periodNumber: number;
  startTime: string;
  endTime: string;
  sessionId?: number;
  effectiveFrom?: string;
}

export interface ChangeTimetableSlotPayload {
  roomId?: number;
  dayOfWeek?: number;
  periodNumber?: number;
  startTime?: string;
  endTime?: string;
}

export interface ClassSessionRecord {
  id: number;
  date: string;
  dayName: string;
  status: ClassSessionStatus;
  periodNumber: number;
  startTime: string;
  endTime: string;
  actualStart: string | null;
  actualEnd: string | null;
  editAllowedUntil: string | null;
  timetableId: number;
  darja: { id: number; name: string };
  subject: { id: number; title: string };
  teacher: { id: number; fullName: string };
  room: { id: number; name: string };
}

export interface GenerateClassSessionsPayload {
  fromDate: string;
  toDate: string;
  darjaId?: number;
  sessionId?: number;
}

export interface ListClassSessionsParams {
  fromDate?: string;
  toDate?: string;
  darjaId?: number;
  staffId?: number;
  status?: ClassSessionStatus;
  page?: number;
  limit?: number;
}
