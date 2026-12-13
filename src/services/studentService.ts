/**
 * Student Academic & Profile Service
 * Madrassa Management Information System (MIS)
 *
 * Connected to the 38-table Express backend Student Portal API:
 * - GET /api/portal/student/profile
 * - PUT /api/portal/student/profile (restricted personal fields once implemented on backend)
 */

import apiClient, { getStoredUser } from "./apiClient";

export interface StudentAcademicRecord {
  isAssigned: boolean;
  studentId: string | null;
  rollNo: string | null;
  department: string | null;
  darja: string | null;
  sessionName?: string | null;
  promotionStatus?: string | null;
  monthlyFee: number | null;
  admissionDate: string | null;
  cnicFormB: string | null;
}

export interface StudentProfileData {
  userId: number;
  username: string;
  email: string;
  fullName: string;
  phoneNumber: string | null;
  emergencyContact?: string | null;
  dateOfBirth: string | null;
  address: string | null;
  permanentAddress?: string | null;
  guardianName: string | null;
  guardianRelationship?: string | null;
  guardianContact?: string | null;
  profilePicture?: string | null;
  status?: string | null;
  role: string;
  createdAt?: string;
  academic: StudentAcademicRecord;
}

export interface UpdateStudentProfilePayload {
  fullName?: string;
  phoneNumber?: string;
  contactNumber?: string;
  emergencyContact?: string;
  dateOfBirth?: string;
  address?: string;
  currentAddress?: string;
  guardianName?: string;
  profilePicture?: string;
}

interface BackendStudentPortalProfile {
  id: number;
  admissionNo: string;
  fullName: string;
  dateOfBirth: string | null;
  admissionDate: string | null;
  currentAddress: string | null;
  permanentAddress: string | null;
  cnicFormB: string | null;
  contactNumber: string | null;
  emergencyContact: string | null;
  status: string;
  profilePicture: string | null;
  department: string;
  guardian: {
    fullName: string;
    relationship: string;
    contactNumber: string;
  } | null;
  currentEnrollment: {
    darja: { id: number; name: string };
    session: { id: number; name: string };
    enrollmentDate: string;
    promotionStatus: string;
  } | null;
}

interface BackendPortalProfileResponse {
  status: string;
  data: BackendStudentPortalProfile;
}

function mapPortalProfile(
  raw: BackendStudentPortalProfile,
): StudentProfileData {
  const cached = getStoredUser();
  const username = cached?.username || raw.admissionNo.toLowerCase();

  return {
    userId: Number(cached?.userId ?? raw.id),
    username,
    email: username.includes("@")
      ? username
      : `${username}@madrassa.edu.pk`,
    fullName: raw.fullName,
    phoneNumber: raw.contactNumber ?? null,
    emergencyContact: raw.emergencyContact ?? null,
    dateOfBirth: raw.dateOfBirth ?? null,
    address: raw.currentAddress ?? raw.permanentAddress ?? null,
    permanentAddress: raw.permanentAddress ?? null,
    guardianName: raw.guardian?.fullName ?? null,
    guardianRelationship: raw.guardian?.relationship ?? null,
    guardianContact: raw.guardian?.contactNumber ?? null,
    profilePicture: raw.profilePicture ?? null,
    status: raw.status ?? null,
    role: "STUDENT",
    academic: {
      isAssigned: Boolean(raw.id),
      studentId: String(raw.id),
      rollNo: raw.admissionNo,
      department: raw.department ?? null,
      darja: raw.currentEnrollment?.darja?.name ?? null,
      sessionName: raw.currentEnrollment?.session?.name ?? null,
      promotionStatus: raw.currentEnrollment?.promotionStatus ?? null,
      monthlyFee: null,
      admissionDate: raw.admissionDate ?? null,
      cnicFormB: raw.cnicFormB ?? null,
    },
  };
}

export class StudentService {
  /**
   * Fetches the authenticated student's live database profile from GET /api/portal/student/profile
   */
  public static async getProfile(): Promise<StudentProfileData> {
    const response = await apiClient.get<BackendPortalProfileResponse>(
      "/api/portal/student/profile",
    );
    return mapPortalProfile(response.data);
  }

  /**
   * Updates permitted personal student fields via PUT /api/portal/student/profile
   * (Only contactNumber, currentAddress, emergencyContact, profilePicture are permitted by policy)
   */
  public static async updateProfile(
    payload: UpdateStudentProfilePayload,
  ): Promise<StudentProfileData> {
    const sanitizedBody = {
      contactNumber: payload.contactNumber ?? payload.phoneNumber,
      currentAddress: payload.currentAddress ?? payload.address,
      emergencyContact: payload.emergencyContact,
      profilePicture: payload.profilePicture,
    };

    const response = await apiClient.put<BackendPortalProfileResponse>(
      "/api/portal/student/profile",
      sanitizedBody,
    );
    return mapPortalProfile(response.data);
  }
}

export default StudentService;
