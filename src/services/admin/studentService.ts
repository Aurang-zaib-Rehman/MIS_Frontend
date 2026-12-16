import { apiClient } from "@/services/apiClient";
import type { PaginationMeta } from "./communicationService";
import type {
  CreateAccountPayload,
  CreatedAccountSummary,
  LinkedAccountSummary,
} from "./staffService";

export type StudentStatus =
  | "Active"
  | "Suspended"
  | "Graduated"
  | "Withdrawn"
  | "Discontinued";

export const STUDENT_STATUSES: StudentStatus[] = [
  "Active",
  "Suspended",
  "Graduated",
  "Withdrawn",
  "Discontinued",
];

export interface StudentGuardianSummary {
  id: number;
  cnic: string;
  fullName: string;
  relationship: string;
  contactNumber: string;
  occupation: string | null;
  address: string | null;
}

export interface StudentCurrentEnrollmentSummary {
  id: number;
  darjaId: number;
  darjaName: string;
  sessionId: number;
  sessionName: string;
  enrollmentDate: string;
}

export interface StudentDocumentRecord {
  id: number;
  studentId: number;
  documentType: string;
  fileDataUrl: string;
  uploadedBy: number | null;
  uploadedAt: string;
}

export interface UploadStudentDocumentPayload {
  documentType?: string;
  fileDataUrl: string;
}

export interface StudentRecord {
  id: number;
  admissionNo: string;
  fullName: string;
  dateOfBirth: string;
  admissionDate: string;
  currentAddress: string;
  permanentAddress: string | null;
  monthlyFee: number;
  cnicFormB: string | null;
  contactNumber: string | null;
  emergencyContact: string | null;
  status: StudentStatus;
  profilePicture: string | null;
  department: { id: number; name: string };
  currentEnrollment?: StudentCurrentEnrollmentSummary | null;
  guardian: StudentGuardianSummary;
  account: LinkedAccountSummary | null;
}

export interface ListStudentsParams {
  q?: string;
  status?: StudentStatus;
  departmentId?: number;
  page?: number;
  limit?: number;
}

export interface CreateStudentDetailsPayload {
  admissionNo: string;
  fullName: string;
  dateOfBirth: string;
  admissionDate: string;
  currentAddress: string;
  permanentAddress?: string | null;
  monthlyFee?: number;
  cnicFormB?: string | null;
  contactNumber?: string | null;
  emergencyContact?: string | null;
  departmentId: number;
}

export interface GuardianInputPayload {
  guardianCnic: string;
  fullName: string;
  relationship: string;
  contactNumber: string;
  occupation?: string | null;
  address?: string | null;
}

export interface CreateStudentPayload {
  student: CreateStudentDetailsPayload;
  guardian: GuardianInputPayload;
  darjaId?: number;
  sessionId?: number;
  previousCertificate?: UploadStudentDocumentPayload | null;
  createAccount?: boolean;
  email?: string;
  username?: string;
  password?: string;
}

export interface UpdateStudentPayload {
  fullName?: string;
  dateOfBirth?: string;
  admissionDate?: string;
  currentAddress?: string;
  permanentAddress?: string | null;
  monthlyFee?: number;
  cnicFormB?: string | null;
  contactNumber?: string | null;
  emergencyContact?: string | null;
}

export interface UpdateGuardianPayload {
  fullName?: string;
  relationship?: string;
  contactNumber?: string;
  occupation?: string | null;
  address?: string | null;
}

interface RawResponse<T> {
  status: "success" | "error";
  message?: string;
  data: T;
  pagination?: PaginationMeta;
}

export async function listStudents(params?: ListStudentsParams): Promise<{
  data: StudentRecord[];
  pagination: PaginationMeta;
}> {
  const qs = new URLSearchParams();
  if (params?.q?.trim()) qs.set("q", params.q.trim());
  if (params?.status) qs.set("status", params.status);
  if (params?.departmentId) qs.set("departmentId", String(params.departmentId));
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<RawResponse<StudentRecord[]>>(`/api/students${suffix}`);
  return {
    data: res.data ?? [],
    pagination: res.pagination ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      total: (res.data ?? []).length,
      totalPages: 1,
    },
  };
}

export async function getStudent(id: number): Promise<StudentRecord> {
  const res = await apiClient.get<RawResponse<StudentRecord>>(`/api/students/${id}`);
  return res.data;
}

export async function createStudent(payload: CreateStudentPayload) {
  const res = await apiClient.post<
    RawResponse<{ student: StudentRecord; guardianReused: boolean; account: CreatedAccountSummary | null }>
  >("/api/students", payload);
  return {
    student: res.data.student,
    guardianReused: Boolean(res.data.guardianReused),
    account: res.data.account ?? null,
    message: res.message ?? "Student admitted.",
  };
}

export async function updateStudent(id: number, payload: UpdateStudentPayload) {
  const res = await apiClient.put<RawResponse<StudentRecord>>(`/api/students/${id}`, payload);
  return { data: res.data, message: res.message ?? "Student updated." };
}

export async function changeStudentStatus(id: number, status: "Active" | "Suspended") {
  const res = await apiClient.patch<RawResponse<StudentRecord>>(`/api/students/${id}/status`, { status });
  return { data: res.data, message: res.message ?? `Student is now ${status}.` };
}

export async function createStudentAccount(id: number, payload: CreateAccountPayload) {
  const res = await apiClient.post<RawResponse<{ account: CreatedAccountSummary }>>(`/api/students/${id}/account`, payload);
  return { account: res.data.account, message: res.message ?? "Student login created." };
}

export async function updateStudentGuardian(id: number, payload: UpdateGuardianPayload) {
  const res = await apiClient.put<RawResponse<{ student: StudentRecord; otherStudentsAffected: number }>>(
    `/api/students/${id}/guardian`,
    payload,
  );
  return {
    student: res.data.student,
    otherStudentsAffected: res.data.otherStudentsAffected ?? 0,
    message: res.message ?? "Guardian updated.",
  };
}

export async function changeStudentGuardian(id: number, guardian: GuardianInputPayload) {
  const res = await apiClient.post<RawResponse<{ student: StudentRecord; guardianReused: boolean }>>(
    `/api/students/${id}/change-guardian`,
    { guardian },
  );
  return {
    student: res.data.student,
    guardianReused: Boolean(res.data.guardianReused),
    message: res.message ?? "Guardian updated.",
  };
}

export async function listStudentDocuments(id: number): Promise<StudentDocumentRecord[]> {
  const res = await apiClient.get<RawResponse<StudentDocumentRecord[]>>(
    `/api/students/${id}/documents`,
  );
  return res.data ?? [];
}

export async function uploadStudentDocument(
  id: number,
  payload: UploadStudentDocumentPayload,
) {
  const res = await apiClient.post<RawResponse<StudentDocumentRecord>>(
    `/api/students/${id}/documents`,
    payload,
  );
  return {
    data: res.data,
    message: res.message ?? "Document uploaded.",
  };
}
