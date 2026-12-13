import type {
  AnnouncementAudience,
  AttendanceStatus,
  ClassSessionStatus,
  ExamStatus,
  ExitType,
  ResultStatus,
  StaffStatus,
  StudentStatus,
} from "@/services/admin";

export type BadgeColorToken =
  | "primary"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "light"
  | "dark";

export const STAFF_STATUS_BADGE: Record<StaffStatus, BadgeColorToken> = {
  Active: "success",
  Inactive: "warning",
  Resigned: "light",
  Terminated: "error",
};

export const STUDENT_STATUS_BADGE: Record<StudentStatus, BadgeColorToken> = {
  Active: "success",
  Suspended: "warning",
  Graduated: "info",
  Withdrawn: "light",
  Discontinued: "error",
};

export const EXIT_TYPE_BADGE: Record<ExitType, BadgeColorToken> = {
  Graduated: "info",
  Withdrawn: "light",
  "Transferred Out": "warning",
  Discontinued: "warning",
  Expelled: "error",
};

export const AUDIENCE_BADGE: Record<AnnouncementAudience, BadgeColorToken> = {
  All: "primary",
  Students: "info",
  Teachers: "warning",
};

export const CLASS_SESSION_BADGE: Record<ClassSessionStatus, BadgeColorToken> = {
  Scheduled: "info",
  Held: "success",
  Cancelled: "error",
};

export const ATTENDANCE_STATUS_BADGE: Record<AttendanceStatus, BadgeColorToken> = {
  Present: "success",
  Late: "warning",
  Absent: "error",
  Leave: "info",
};

export const EXAM_STATUS_BADGE: Record<ExamStatus, BadgeColorToken> = {
  Scheduled: "info",
  Ongoing: "warning",
  Completed: "success",
};

export const RESULT_STATUS_BADGE: Record<ResultStatus, BadgeColorToken> = {
  Draft: "light",
  Submitted: "warning",
  Verified: "info",
  Published: "success",
};
