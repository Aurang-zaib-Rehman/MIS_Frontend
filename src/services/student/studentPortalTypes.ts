import type {
  AttendanceStatus,
  ClassSessionStatus,
  CompetitionStatus,
  PaginationMeta,
  StudentStatus,
  VoucherStatus,
} from "@/services/admin";

export interface StudentDashboardClass {
  period: number;
  startTime: string | null;
  endTime: string | null;
  subject: string;
  teacher: string;
  room: string;
  classStatus: ClassSessionStatus | "Not created yet";
  myAttendance: AttendanceStatus | null;
}

export interface StudentDashboardNextDue {
  voucherNo: string;
  month: string;
  dueDate: string;
  outstanding: number;
  overdue: boolean;
}

export interface StudentDashboardLatestResult {
  examId: number;
  title: string;
  startDate: string;
  subjects: number;
  subjectsInExam: number;
  complete: boolean;
  obtained: number;
  total: number;
  percentage: number | null;
  allSubjectsPassed: boolean;
}

export interface StudentDashboardCompetition {
  id: number;
  title: string;
  date: string;
  status: CompetitionStatus;
  groupName: string | null;
}

export interface StudentDashboardAnnouncement {
  id: number;
  title: string;
  content: string;
  publishedAt: string;
  expiryDate: string | null;
}

export interface StudentDashboardEvent {
  id: number;
  title: string;
  eventType: string;
  startDate: string;
  endDate: string;
}

export interface StudentDashboardData {
  today: string;
  dayName: string;
  student: {
    admissionNo: string | null;
    fullName: string | null;
    status: StudentStatus | null;
  };
  enrollment: {
    darja: { id: number; name: string };
    session: { id: number; name: string };
  } | null;
  todayClasses: StudentDashboardClass[];
  attendance: {
    totalClasses: number;
    present: number;
    late: number;
    absent: number;
    leave: number;
    percent: number | null;
    thisMonthPercent: number | null;
  };
  fees: {
    totalOutstanding: number;
    unpaidVouchers: number;
    overdueVouchers: number;
    nextDue: StudentDashboardNextDue | null;
  };
  latestResult: StudentDashboardLatestResult | null;
  myCompetitions: StudentDashboardCompetition[];
  announcements: StudentDashboardAnnouncement[];
  upcomingEvents: StudentDashboardEvent[];
}

export interface StudentProfile {
  id: number;
  admissionNo: string;
  fullName: string;
  dateOfBirth: string | null;
  admissionDate: string | null;
  currentAddress: string | null;
  permanentAddress: string | null;
  cnicFormB: string | null;
  contactNumber: string | null;
  emergencyContact: string | null;
  status: StudentStatus;
  profilePicture: string | null;
  department: string;
  guardian: {
    fullName: string;
    relationship: string;
    contactNumber: string;
  } | null;
  currentEnrollment: {
    darja: { id: number; name: string };
    session: { id: number; name: string };
    enrollmentDate: string;
    promotionStatus: string;
  } | null;
}

export interface StudentSubjectItem {
  id: number;
  title: string;
  creditHours: number | null;
  teacher: string | null;
}

export interface StudentSubjectsResponse {
  darja: { id: number; name: string };
  session: { id: number; name: string };
  data: StudentSubjectItem[];
}

export interface StudentTimetableSlot {
  id: number;
  dayOfWeek: number;
  dayName: string;
  periodNumber: number;
  startTime: string | null;
  endTime: string | null;
  darja: { id: number; name: string };
  subject: { id: number; title: string };
  teacher: { id: number; fullName: string };
  room: { id: number; name: string };
}

export interface StudentTimetableResponse {
  darja: { id: number; name: string };
  session: { id: number; name: string };
  data: StudentTimetableSlot[];
}

export interface StudentAttendanceSummary {
  totalClasses: number;
  present: number;
  late: number;
  absent: number;
  leave: number;
  percentage: number | null;
}

export interface StudentAttendanceBySubject extends StudentAttendanceSummary {
  subject: { id: number; title: string };
}

export interface StudentAttendanceHistoryRow {
  classId: number;
  date: string;
  startTime: string | null;
  endTime: string | null;
  subject: { id: number; title: string };
  status: AttendanceStatus;
  changedBySystem: boolean;
  originalStatus: AttendanceStatus | null;
  reason: string | null;
}

export interface StudentAttendanceResponse {
  session: { id: number; name: string };
  data: {
    overall: StudentAttendanceSummary;
    bySubject: StudentAttendanceBySubject[];
    history: StudentAttendanceHistoryRow[];
    pagination: PaginationMeta;
  };
}

export interface StudentPublishedSubjectMark {
  subject: { id: number; title: string };
  marksObtained: number;
  totalMarks: number;
  grade: string | null;
  passed: boolean;
  publishedAt: string | null;
}

export interface StudentPublishedExamResult {
  examId: number;
  title: string;
  type: string;
  startDate: string;
  session: { id: number; name: string };
  darja: { id: number; name: string };
  subjects: StudentPublishedSubjectMark[];
  totalObtained: number;
  totalMarks: number;
  percentage: number | null;
  result: "Pass" | "Fail" | "Pending";
}

export interface StudentFeeVoucherItem {
  id: number;
  voucherNo: string;
  month: string;
  monthlyFee: number;
  discount: number;
  netPayable: number;
  paid: number;
  outstanding: number;
  dueDate: string;
  status: VoucherStatus;
  overdue: boolean;
}

export interface StudentFeePaymentItem {
  id: number;
  receiptNo: string;
  amount: number;
  date: string;
  method: string;
  referenceNo: string | null;
  voucherNo: string;
  month: string;
}

export interface StudentFeesResponse {
  totals: {
    totalOutstanding: number;
    overdueAmount: number;
    totalPaid: number;
  };
  vouchers: StudentFeeVoucherItem[];
  payments: StudentFeePaymentItem[];
}

export interface StudentCompetitionItem {
  competitionId: number;
  title: string;
  date: string;
  levelCategory: string | null;
  maxMarks: number;
  scoringPolicy: string;
  competitionStatus: CompetitionStatus;
  myStatus: string;
  groupName: string | null;
  participants: number;
  finalScore: number | null;
  position: number | null;
}

export interface StudentAnnouncementItem {
  id: number;
  title: string;
  content: string;
  targetAudience: "All" | "Students" | "Teachers";
  publishedAt: string;
  expiryDate: string | null;
}

export interface StudentAnnouncementsResponse {
  data: StudentAnnouncementItem[];
  pagination: PaginationMeta;
}
