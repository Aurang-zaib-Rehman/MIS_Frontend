import { ApiError, apiClient, getApiBaseUrl, getStoredToken } from "@/services/apiClient";
import type {
  DonationsReport,
  ExamResultsReport,
  ExpensesReport,
  PayrollReport,
  StudentAttendanceReport,
  StudentAttendanceReportParams,
} from "./reportTypes";

export * from "./reportTypes";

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
  return apiClient.get<StudentAttendanceReport>(
    `/api/reports/student-attendance${query ? `?${query}` : ""}`,
  );
}

export async function getExamResultsReport(examId: number): Promise<ExamResultsReport> {
  return apiClient.get<ExamResultsReport>(`/api/reports/results?examId=${examId}`);
}

export async function getPayrollReport(month?: string): Promise<PayrollReport> {
  const query = buildQuery({ month });
  return apiClient.get<PayrollReport>(`/api/reports/payroll${query ? `?${query}` : ""}`);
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
  return apiClient.get<DonationsReport>(`/api/reports/donations${query ? `?${query}` : ""}`);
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
  return apiClient.get<ExpensesReport>(`/api/reports/expenses${query ? `?${query}` : ""}`);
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
  if (token) headers.set("Authorization", `Bearer ${token}`);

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
