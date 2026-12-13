import { apiClient } from "@/services/apiClient";
import type { ApiResponse } from "./academicTypes";

export interface AdminDashboardData {
  today: string;
  month: string;
  students: {
    total: number;
    active: number;
    suspended: number;
    graduated: number;
    withdrawn: number;
    discontinued: number;
    admittedInMonth: number;
    leftInMonth: number;
  };
  staff: {
    total: number;
    active: number;
    notActive: number;
  };
  todayStudentAttendance: {
    classes: number;
    present: number;
    absent: number;
    late: number;
    leave: number;
    marked: number;
    presentPercent: number | null;
  };
  todayStaffAttendance: {
    present: number;
    absent: number;
    late: number;
    leave: number;
    notMarked: number;
    presentPercent: number | null;
  };
  fees: {
    vouchers: number;
    paidVouchers: number;
    billed: number;
    collected: number;
    outstanding: number;
    collectedPercent: number | null;
    overdue: {
      vouchers: number;
      students: number;
      amount: number;
    };
  };
  payroll: {
    count: number;
    netPayable: number;
    paid: number;
    remaining: number;
  };
  money: {
    month: {
      feePayments: number;
      donations: number;
      expenses: number;
      salaries: number;
      moneyIn: number;
      moneyOut: number;
      net: number;
    };
    fundBalance: number;
  };
  fundraising: {
    activeCampaigns: number;
    target: number;
    collected: number;
  };
  competitions: {
    upcoming: number;
    ongoing: number;
    waitingToPublish: number;
  };
  activeAnnouncements: number;
  upcomingEvents: Array<{
    id: number;
    title: string;
    eventType: string;
    startDate: string;
    endDate: string;
  }>;
}

export async function getAdminDashboard(month?: string): Promise<AdminDashboardData> {
  const query = month ? `?month=${encodeURIComponent(month)}` : "";
  const res = await apiClient.get<ApiResponse<AdminDashboardData>>(`/api/dashboard${query}`);
  return res.data;
}
