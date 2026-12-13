import { ApiError, apiClient } from "@/services/apiClient";
import type {
  AcademicSession,
  ApiResponse,
  Course,
  CourseStatus,
  CreateCoursePayload,
  CreateDarjaPayload,
  CreateDepartmentPayload,
  CreateRoomPayload,
  CreateSessionPayload,
  Darja,
  Department,
  ListCoursesParams,
  Room,
  UpdateCoursePayload,
  UpdateDarjaPayload,
  UpdateDepartmentPayload,
  UpdateRoomPayload,
} from "./academicTypes";

export * from "./academicTypes";

export async function listDepartments(): Promise<Department[]> {
  const res = await apiClient.get<ApiResponse<Department[]>>("/api/departments");
  return res.data ?? [];
}

export async function createDepartment(payload: CreateDepartmentPayload) {
  const res = await apiClient.post<ApiResponse<Department>>("/api/departments", payload);
  return { data: res.data, message: res.message ?? "Department created." };
}

export async function updateDepartment(id: number, payload: UpdateDepartmentPayload) {
  const res = await apiClient.put<ApiResponse<Department>>(`/api/departments/${id}`, payload);
  return { data: res.data, message: res.message ?? "Department updated." };
}

export async function listSessions(): Promise<AcademicSession[]> {
  const res = await apiClient.get<ApiResponse<AcademicSession[]>>("/api/sessions");
  return res.data ?? [];
}

export async function getActiveSession(): Promise<AcademicSession | null> {
  try {
    const res = await apiClient.get<ApiResponse<AcademicSession>>("/api/sessions/active");
    return res.data ?? null;
  } catch (err: unknown) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export async function createSession(payload: CreateSessionPayload) {
  const res = await apiClient.post<ApiResponse<AcademicSession>>("/api/sessions", payload);
  return { data: res.data, message: res.message ?? "Academic session created." };
}

export async function activateSession(id: number) {
  const res = await apiClient.patch<ApiResponse<AcademicSession>>(`/api/sessions/${id}/activate`);
  return { data: res.data, message: res.message ?? "Session is now Active." };
}

export async function closeSession(id: number) {
  const res = await apiClient.patch<ApiResponse<AcademicSession>>(`/api/sessions/${id}/close`);
  return { data: res.data, message: res.message ?? "Session closed." };
}

export async function listDarjas(departmentId?: number): Promise<Darja[]> {
  const qs = departmentId ? `?departmentId=${departmentId}` : "";
  const res = await apiClient.get<ApiResponse<Darja[]>>(`/api/darjas${qs}`);
  return res.data ?? [];
}

export async function createDarja(payload: CreateDarjaPayload) {
  const res = await apiClient.post<ApiResponse<Darja>>("/api/darjas", payload);
  return { data: res.data, message: res.message ?? "Darja created." };
}

export async function updateDarja(id: number, payload: UpdateDarjaPayload) {
  const res = await apiClient.put<ApiResponse<Darja>>(`/api/darjas/${id}`, payload);
  return { data: res.data, message: res.message ?? "Darja updated." };
}

export async function listCourses(params?: ListCoursesParams): Promise<Course[]> {
  const qs = new URLSearchParams();
  if (params?.darjaId) qs.set("darjaId", String(params.darjaId));
  if (params?.status) qs.set("status", params.status);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<ApiResponse<Course[]>>(`/api/courses${suffix}`);
  return res.data ?? [];
}

export async function createCourse(payload: CreateCoursePayload) {
  const res = await apiClient.post<ApiResponse<Course>>("/api/courses", payload);
  return { data: res.data, message: res.message ?? "Subject created." };
}

export async function updateCourse(id: number, payload: UpdateCoursePayload) {
  const res = await apiClient.put<ApiResponse<Course>>(`/api/courses/${id}`, payload);
  return { data: res.data, message: res.message ?? "Subject updated." };
}

export async function setCourseStatus(id: number, status: CourseStatus) {
  const res = await apiClient.patch<ApiResponse<Course>>(`/api/courses/${id}/status`, { status });
  return { data: res.data, message: res.message ?? `Subject is now ${status}.` };
}

export async function listRooms(): Promise<Room[]> {
  const res = await apiClient.get<ApiResponse<Room[]>>("/api/rooms");
  return res.data ?? [];
}

export async function createRoom(payload: CreateRoomPayload) {
  const res = await apiClient.post<ApiResponse<Room>>("/api/rooms", payload);
  return { data: res.data, message: res.message ?? "Room created." };
}

export async function updateRoom(id: number, payload: UpdateRoomPayload) {
  const res = await apiClient.put<ApiResponse<Room>>(`/api/rooms/${id}`, payload);
  return { data: res.data, message: res.message ?? "Room updated." };
}
