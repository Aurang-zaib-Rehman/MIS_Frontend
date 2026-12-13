export interface ApiResponse<T> {
  status: "success" | "error";
  message?: string;
  data: T;
}

export interface Department {
  id: number;
  name: string;
  description: string | null;
}

export interface CreateDepartmentPayload {
  departmentName: string;
  description?: string | null;
}

export interface UpdateDepartmentPayload {
  departmentName?: string;
  description?: string | null;
}

export type SessionStatus = "Active" | "Closed";

export interface AcademicSession {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: SessionStatus;
}

export interface CreateSessionPayload {
  sessionName: string;
  startDate: string;
  endDate: string;
}

export interface Darja {
  id: number;
  departmentId: number;
  departmentName: string;
  name: string;
  levelOrder: number;
}

export interface CreateDarjaPayload {
  departmentId: number;
  darjaName: string;
  levelOrder: number;
}

export interface UpdateDarjaPayload {
  darjaName?: string;
  levelOrder?: number;
}

export type CourseStatus = "Active" | "Inactive";

export interface Course {
  id: number;
  darjaId: number;
  darjaName: string;
  subjectTitle: string;
  creditHours: number | null;
  status: CourseStatus;
}

export interface ListCoursesParams {
  darjaId?: number;
  status?: CourseStatus;
}

export interface CreateCoursePayload {
  darjaId: number;
  subjectTitle: string;
  creditHours?: number | null;
}

export interface UpdateCoursePayload {
  subjectTitle?: string;
  creditHours?: number | null;
}

export interface Room {
  id: number;
  name: string;
  capacity: number | null;
  building: string | null;
}

export interface CreateRoomPayload {
  roomName: string;
  capacity?: number | null;
  building?: string | null;
}

export interface UpdateRoomPayload {
  roomName?: string;
  capacity?: number | null;
  building?: string | null;
}
