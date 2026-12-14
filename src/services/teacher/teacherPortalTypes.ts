import type {
  AttendanceStatus,
  ClassSessionStatus,
  ExamStatus,
  PaginationMeta,
  PayrollStatus,
  StaffStatus,
} from "@/services/admin";

export interface TeacherDashboardClass {
  timetableId: number;
  period: number;
  startTime: string | null;
  endTime: string | null;
  darja: string;
  subject: string;
  room: string;
  classSessionId: number | null;
  classStatus: ClassSessionStatus | "Not created yet";
  students: number;
  attendanceMarked: number;
  attendanceTaken: boolean;
}

export interface TeacherDashboardMarksTodo {
  examId: number;
  examTitle: string;
  examStatus: ExamStatus;
  examDate: string | null;
  darja: string;
  subject: { id: number; title: string };
  students: number;
  marksEntered: number;
  draft: number;
  submitted: number;
  notEntered: number;
}

export interface TeacherDashboardCompetition {
  id: number;
  title: string;
  date: string;
  myRole: "Head" | "Panel";
  remainingForMe: number;
}

export interface TeacherDashboardAnnouncement {
  id: number;
  title: string;
  content: string;
  publishedAt: string;
  expiryDate: string | null;
}

export interface TeacherDashboardEvent {
  id: number;
  title: string;
  eventType: string;
  startDate: string;
  endDate: string;
}

export interface TeacherDashboardData {
  today: string;
  dayName: string;
  session: { id: number; name: string } | null;
  teacher: { fullName: string | null; designation: string | null };
  todayClasses: TeacherDashboardClass[];
  classesNeedingAttendance: number;
  marksToDo: TeacherDashboardMarksTodo[];
  myAttendanceToday: {
    status: AttendanceStatus | "Not marked yet";
    checkIn?: string | null;
    checkOut?: string | null;
  };
  myAttendanceThisMonth: {
    present: number;
    late: number;
    absent: number;
    leave: number;
  };
  latestSalary: {
    month: string;
    netPayable: number;
    paid: number;
    remaining: number;
    status: PayrollStatus;
  } | null;
  competitionsToJudge: TeacherDashboardCompetition[];
  announcements: TeacherDashboardAnnouncement[];
  upcomingEvents: TeacherDashboardEvent[];
}

export interface TeacherProfile {
  id: number;
  fullName: string;
  cnic: string;
  contactNumber: string;
  designation: string;
  hireDate: string;
  qualification: string | null;
  address: string | null;
  profilePicture: string | null;
  status: StaffStatus;
}

export interface TeacherAssignedSubject {
  assignmentId: number;
  subject: { id: number; title: string };
  darja: { id: number; name: string };
  assignedFrom: string;
  studentCount: number;
}

export interface TeacherSubjectsResponse {
  session: { id: number; name: string };
  data: TeacherAssignedSubject[];
}

export interface TeacherTimetableSlot {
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

export interface TeacherTimetableResponse {
  session: { id: number; name: string };
  data: TeacherTimetableSlot[];
}

export interface TeacherSubjectStudentRow {
  studentId: number;
  admissionNo: string;
  fullName: string;
  contactNumber: string | null;
  attendance: {
    totalClasses: number;
    present: number;
    late: number;
    absent: number;
    leave: number;
    percentage: number | null;
  };
}

export interface TeacherSubjectStudentsResponse {
  session: { id: number; name: string };
  subject: { id: number; title: string };
  darja: { id: number; name: string };
  data: TeacherSubjectStudentRow[];
}

export interface TeacherOwnAttendanceDay {
  date: string;
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
}

export interface TeacherOwnAttendanceResponse {
  month: string;
  counts: { present: number; late: number; absent: number; leave: number };
  data: TeacherOwnAttendanceDay[];
}

export interface TeacherSalaryRow {
  id: number;
  month: string;
  basicSalary: number;
  bonus: number;
  deductions: number;
  advanceDeduction: number;
  netPayable: number;
  paid: number;
  remaining: number;
  status: PayrollStatus;
}

export interface TeacherSalaryPaymentRow {
  payrollId: number;
  paymentRef: string;
  amount: number;
  date: string;
  method: string;
}

export interface TeacherSalaryResponse {
  totals: { totalPaid: number; remaining: number };
  salaries: TeacherSalaryRow[];
  payments: TeacherSalaryPaymentRow[];
}

export interface TeacherAnnouncementItem {
  id: number;
  title: string;
  content: string;
  targetAudience: "All" | "Students" | "Teachers";
  publishedAt: string;
  expiryDate: string | null;
}

export interface TeacherAnnouncementsResponse {
  data: TeacherAnnouncementItem[];
  pagination: PaginationMeta;
}
