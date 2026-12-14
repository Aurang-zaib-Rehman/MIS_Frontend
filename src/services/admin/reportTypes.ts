export interface StudentAttendanceReportParams {
  fromDate?: string;
  toDate?: string;
  darjaId?: number;
  courseId?: number;
}

export interface StudentAttendanceReportRow {
  studentId: number;
  admissionNo: string;
  fullName: string;
  totalClasses: number;
  present: number;
  late: number;
  absent: number;
  leave: number;
  attendancePercent: number | null;
}

export interface StudentAttendanceReport {
  report: {
    title: string;
    fromDate: string;
    toDate: string;
    darjaId: number | null;
    courseId: number | null;
    generatedAt: string;
    generatedBy: string;
  };
  summary: {
    students: number;
    overallAttendancePercent: number | null;
  };
  data: StudentAttendanceReportRow[];
}

export interface ExamResultSubjectMark {
  subject: string;
  marksObtained: number | null;
  totalMarks: number;
  grade: string | null;
  passed: boolean | null;
}

export interface ExamResultsReportRow {
  studentId: number;
  admissionNo: string;
  fullName: string;
  subjects: ExamResultSubjectMark[];
  totalObtained: number;
  totalMarks: number;
  percentage: number | null;
  complete: boolean;
  result: "Pass" | "Fail" | "Incomplete";
  position: number | null;
}

export interface ExamResultsReport {
  report: {
    title: string;
    exam: {
      id: number;
      title: string;
      type: string;
      startDate: string;
      darja: string;
      session: string;
      subjects: number;
      subjectTitles?: string[];
    };
    generatedAt: string;
    generatedBy: string;
  };
  summary: {
    students: number;
    passed: number;
    failed: number;
    incomplete: number;
  };
  data: ExamResultsReportRow[];
}

export interface PayrollReportRow {
  payrollId: number;
  staffId: number;
  fullName: string;
  designation: string;
  basicSalary: number;
  bonus: number;
  deductions: number;
  advanceDeduction: number;
  netPayable: number;
  paid: number;
  remaining: number;
  status: string;
}

export interface PayrollReport {
  report: { title: string; month: string; generatedAt: string; generatedBy: string };
  summary: {
    salaries: number;
    cancelled: number;
    netPayable: number;
    paid: number;
    remaining: number;
  };
  data: PayrollReportRow[];
}

export interface DonationsReportRow {
  id: number;
  receiptNo: string;
  date: string;
  donor: string;
  campaign: string;
  amount: number;
  method: string;
  purpose: string | null;
}

export interface DonationsReport {
  report: {
    title: string;
    fromDate: string;
    toDate: string;
    generatedAt: string;
    generatedBy: string;
  };
  summary: { donations: number; totalAmount: number; byCampaign: Record<string, number> };
  data: DonationsReportRow[];
}

export interface ExpensesReportRow {
  id: number;
  date: string;
  category: string;
  details: string;
  amount: number;
  fundedBy: string;
}

export interface ExpensesReport {
  report: {
    title: string;
    fromDate: string;
    toDate: string;
    generatedAt: string;
    generatedBy: string;
  };
  summary: { expenses: number; totalAmount: number; byCategory: Record<string, number> };
  data: ExpensesReportRow[];
}
