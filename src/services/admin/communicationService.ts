import { apiClient } from "@/services/apiClient";

export type AnnouncementAudience = "All" | "Students" | "Teachers";
export type CalendarEventType = "Holiday" | "Exam" | "Competition" | "Event" | "Other";

export const CALENDAR_EVENT_TYPES: CalendarEventType[] = [
  "Holiday",
  "Exam",
  "Competition",
  "Event",
  "Other",
];

export const EVENT_TYPE_BADGE_COLOR: Record<
  CalendarEventType,
  "success" | "error" | "warning" | "primary" | "light"
> = {
  Holiday: "success",
  Exam: "error",
  Competition: "warning",
  Event: "primary",
  Other: "light",
};

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  targetAudience: AnnouncementAudience;
  publishedAt: string;
  expiryDate: string | null;
  expired: boolean;
  createdBy: string | null;
}

export interface ListAnnouncementsParams {
  audience?: AnnouncementAudience;
  active?: boolean;
  page?: number;
  limit?: number;
}

export interface AnnouncementPayload {
  title: string;
  content: string;
  targetAudience?: AnnouncementAudience;
  expiryDate?: string | null;
}

export interface AcademicCalendarEvent {
  id: number;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string | null;
  eventType: CalendarEventType;
  session: { id: number; name: string } | null;
}

export interface ListCalendarEventsParams {
  month?: string;
  fromDate?: string;
  toDate?: string;
  type?: CalendarEventType;
  sessionId?: number;
}

export interface CreateCalendarEventPayload {
  title: string;
  startDate: string;
  endDate?: string | null;
  eventType?: CalendarEventType;
  description?: string | null;
  sessionId?: number | null;
}

interface RawResponse<T> {
  status: "success" | "error";
  message?: string;
  data: T;
  pagination?: PaginationMeta;
  fromDate?: string;
  toDate?: string;
}

export async function listAnnouncements(params?: ListAnnouncementsParams) {
  const qs = new URLSearchParams();
  if (params?.audience) qs.set("audience", params.audience);
  if (params?.active !== undefined) qs.set("active", String(params.active));
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<RawResponse<Announcement[]>>(`/api/announcements${suffix}`);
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

export async function createAnnouncement(payload: AnnouncementPayload) {
  const res = await apiClient.post<RawResponse<Announcement>>("/api/announcements", payload);
  return { data: res.data, message: res.message ?? "Announcement published." };
}

export async function updateAnnouncement(id: number, payload: Partial<AnnouncementPayload>) {
  const res = await apiClient.put<RawResponse<Announcement>>(`/api/announcements/${id}`, payload);
  return { data: res.data, message: res.message ?? "Announcement updated." };
}

export async function expireAnnouncement(id: number) {
  const res = await apiClient.patch<RawResponse<Announcement>>(`/api/announcements/${id}/expire`);
  return { data: res.data, message: res.message ?? "Announcement expired." };
}

export async function listCalendarEvents(params?: ListCalendarEventsParams) {
  const qs = new URLSearchParams();
  if (params?.month) qs.set("month", params.month);
  if (params?.fromDate) qs.set("fromDate", params.fromDate);
  if (params?.toDate) qs.set("toDate", params.toDate);
  if (params?.type) qs.set("type", params.type);
  if (params?.sessionId) qs.set("sessionId", String(params.sessionId));
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const res = await apiClient.get<RawResponse<AcademicCalendarEvent[]>>(`/api/calendar${suffix}`);
  return { fromDate: res.fromDate ?? "", toDate: res.toDate ?? "", data: res.data ?? [] };
}

export async function createCalendarEvent(payload: CreateCalendarEventPayload) {
  const res = await apiClient.post<RawResponse<AcademicCalendarEvent>>("/api/calendar", payload);
  return { data: res.data, message: res.message ?? "Event added." };
}

export async function updateCalendarEvent(id: number, payload: Partial<CreateCalendarEventPayload>) {
  const res = await apiClient.put<RawResponse<AcademicCalendarEvent>>(`/api/calendar/${id}`, payload);
  return { data: res.data, message: res.message ?? "Event updated." };
}

export async function deleteCalendarEvent(id: number) {
  const res = await apiClient.delete<RawResponse<null>>(`/api/calendar/${id}`);
  return { message: res.message ?? "Event deleted." };
}
