/**
 * Authentication and RBAC Type Definitions
 * Madrassa Management Information System (MIS)
 */

export type Role = "ADMIN" | "TEACHER" | "STUDENT";

export type Permission =
  // Admin Core Permissions
  | "manage:students"
  | "manage:admissions"
  | "manage:departments"
  | "manage:darjat"
  | "manage:courses"
  | "manage:classes"
  | "manage:timetables"
  | "manage:teachers"
  | "manage:teacher_attendance"
  | "manage:payroll"
  | "manage:examinations"
  | "manage:fees"
  | "manage:fee_challans"
  | "manage:expenses"
  | "manage:fundraising"
  | "manage:reports"
  | "manage:settings"
  | "manage:users"
  // Teacher Permissions
  | "view:assigned_courses"
  | "view:assigned_classes"
  | "view:teacher_timetable"
  | "view:own_teacher_attendance"
  | "mark:student_attendance"
  | "enter:student_marks"
  | "view:class_examination_results"
  // Student Permissions
  | "view:own_student_profile"
  | "view:own_darja"
  | "view:own_enrolled_courses"
  | "view:own_student_timetable"
  | "view:own_student_attendance"
  | "view:own_examination_marks"
  | "view:own_examination_results"
  | "view:own_fee_challans"
  | "view:own_outstanding_dues"
  // Common / Shared Permissions
  | "view:notifications"
  | "view:academic_calendar"
  | "access:dashboard";

/**
 * Teacher-specific assignment profile
 */
export interface TeacherProfileData {
  teacherId: string;
  designation: string;
  department: string;
  assignedClasses: string[];
  assignedCourses: string[];
}

/**
 * Student-specific enrollment profile
 */
export interface StudentProfileData {
  studentId: string;
  rollNo: string;
  darja: string;
  department: string;
  guardianName: string;
  admissionYear: number;
}

/**
 * Session data stored in client state (NEVER includes passwords)
 */
export interface AuthSession {
  userId: string;
  name: string;
  username: string;
  fullName?: string | null;
  email?: string;
  role: Role;
  staffId?: number | null;
  studentId?: number | null;
  mustChangePassword?: boolean;
  lastLoginAt?: string | null;
  profilePicture?: string | null;
  avatar: string | null;
  loginTimestamp: number;
  token?: string;
  phoneNumber?: string;
  address?: string;
  guardianName?: string;
  dateOfBirth?: string;
  // Role-specific identity attributes
  teacherProfile?: TeacherProfileData;
  studentProfile?: StudentProfileData;
}

/**
 * Credentials passed during sign-in (email + password)
 */
export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Live 38-Table Backend API Response Contracts
 * Matches Backend/src/controller/authcontroller.js:
 * - POST /api/auth/login           -> { status, message, token, user }
 * - GET  /api/auth/me              -> { status, user }
 * - POST /api/auth/change-password -> { status, message }
 */
export interface BackendUser {
  id?: number;
  userId?: number;
  username: string;
  email: string;
  role: string;
  fullName?: string | null;
  profilePicture?: string | null;
  staffId?: number | null;
  studentId?: number | null;
  mustChangePassword?: boolean;
  lastLoginAt?: string | null;
}

export interface BackendLoginResponse {
  status?: string;
  message: string;
  token: string;
  user: BackendUser;
}

export interface BackendMeResponse {
  status?: string;
  message?: string;
  user: BackendUser;
}

export interface BackendChangePasswordResponse {
  status: string;
  message: string;
}

/**
 * Authentication Context contract
 */
export interface AuthContextType {
  currentUser: AuthSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionVerificationFailed: boolean;
  login: (
    credentials: LoginCredentials,
  ) => Promise<{ success: boolean; error?: string; session?: AuthSession }>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ success: boolean; message?: string; error?: string }>;
  updateProfilePicture: (
    profilePicture: string | null,
  ) => Promise<{ success: boolean; message?: string; error?: string }>;
  refreshSession: () => Promise<AuthSession | null>;
  logout: () => Promise<void>;
  hasRole: (roles: Role | Role[]) => boolean;
  hasPermission: (permission: Permission) => boolean;
  getRoleDefaultPath: (role?: Role) => string;
}
