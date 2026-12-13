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
