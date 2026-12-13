import { ApiError, apiClient, getApiBaseUrl, getStoredToken } from "@/services/apiClient";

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
  percentage: number;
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
      subjects: string[];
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

function buildQuery(params: Record<string, string | number | undefined>): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      qs.set(key, String(value));
    }
  }
  return qs.toString();
}

export async function getStudentAttendanceReport(
  params: StudentAttendanceReportParams = {},
): Promise<StudentAttendanceReport> {
  const query = buildQuery({
    fromDate: params.fromDate,
    toDate: params.toDate,
    darjaId: params.darjaId,
    courseId: params.courseId,
  });
  const suffix = query ? `?${query}` : "";
  return apiClient.get<StudentAttendanceReport>(`/api/reports/student-attendance${suffix}`);
}

export async function getExamResultsReport(examId: number): Promise<ExamResultsReport> {
  return apiClient.get<ExamResultsReport>(`/api/reports/results?examId=${examId}`);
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

export async function getPayrollReport(month?: string): Promise<PayrollReport> {
  const query = buildQuery({ month });
  const suffix = query ? `?${query}` : "";
  return apiClient.get<PayrollReport>(`/api/reports/payroll${suffix}`);
}

export async function getDonationsReport(params?: {
  fromDate?: string;
  toDate?: string;
  donorId?: number;
  fundraisingId?: number;
}): Promise<DonationsReport> {
  const query = buildQuery({
    fromDate: params?.fromDate,
    toDate: params?.toDate,
    donorId: params?.donorId,
    fundraisingId: params?.fundraisingId,
  });
  const suffix = query ? `?${query}` : "";
  return apiClient.get<DonationsReport>(`/api/reports/donations${suffix}`);
}

export async function getExpensesReport(params?: {
  fromDate?: string;
  toDate?: string;
  categoryId?: number;
  fundedBy?: string;
}): Promise<ExpensesReport> {
  const query = buildQuery({
    fromDate: params?.fromDate,
    toDate: params?.toDate,
    categoryId: params?.categoryId,
    fundedBy: params?.fundedBy,
  });
  const suffix = query ? `?${query}` : "";
  return apiClient.get<ExpensesReport>(`/api/reports/expenses${suffix}`);
}

export async function downloadReportCsv(
  endpoint: string,
  queryParams: Record<string, string | number | undefined>,
  filename: string,
): Promise<void> {
  const query = buildQuery({ ...queryParams, format: "csv" });
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${getApiBaseUrl()}${cleanEndpoint}?${query}`;

  const headers = new Headers();
  const token = getStoredToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, { method: "GET", headers });
  if (!response.ok) {
    let message = `Failed to export CSV (status ${response.status}).`;
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      try {
        const body = (await response.json()) as { message?: string };
        if (body.message) message = body.message;
      } catch {
        // Fallback to default message
      }
    }
    throw new ApiError(response.status, message);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}
