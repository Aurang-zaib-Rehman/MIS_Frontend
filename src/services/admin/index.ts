import { ApiError } from "@/services/apiClient";

export * from "./academicService";
export * from "./communicationService";
export * from "./staffService";
export * from "./studentService";
export * from "./enrollmentService";
export * from "./exitRecordService";
export * from "./userAccessService";
export * from "./timetableService";
export * from "./attendanceAdminService";
export * from "./examService";
export * from "./promotionService";
export * from "./reportService";
export * from "./feeService";
export * from "./payrollService";
export * from "./financeService";
export * from "./competitionService";
export * from "./dashboardService";

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (error instanceof ApiError) {
    if (error.errors && error.errors.length > 0) {
      return error.errors.join(". ");
    }
    return error.message || fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function getLocalIsoDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getLocalYearMonth(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function toIsoDateOnly(value?: string | null): string {
  if (!value) return "";
  return value.slice(0, 10);
}

export function formatDisplayDate(value?: string | null): string {
  if (!value) return "-";
  const iso = toIsoDateOnly(value);
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return value;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export function formatCurrency(amount: number | null | undefined): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return "Rs. 0";
  return `Rs. ${new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 2,
  }).format(num)}`;
}

export function formatMonthLabel(monthValue?: string | null): string {
  if (!monthValue) return "-";
  const ym = monthValue.slice(0, 7);
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return monthValue;
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}
