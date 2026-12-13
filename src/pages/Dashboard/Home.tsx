import React, { useState } from "react";
import { CheckLineIcon, DollarLineIcon, GroupIcon, MultiUserIcon } from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import { ApiErrorAlert } from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  getAdminDashboard,
  getLocalYearMonth,
} from "@/services/admin";
import DashboardMetricCard from "@/components/admin/dashboard/DashboardMetricCard";
import DashboardFinanceCards from "@/components/admin/dashboard/DashboardFinanceCards";
import DashboardInsightsRow from "@/components/admin/dashboard/DashboardInsightsRow";

const Home: React.FC = () => {
  const [month, setMonth] = useState(() => getLocalYearMonth());

  const { data, loading, error, reload } = useAsyncQuery(
    () => getAdminDashboard(month || undefined),
    [month],
  );

  return (
    <>
      <PageMeta
        title="Admin Dashboard | Madrassa MIS"
        description="Live overview of students, staff, attendance, fees, payroll, and institutional finances."
      />

      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white/95">
              Admin Dashboard
            </h1>
            <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
              Live summary for {formatMonthLabel(data?.month ?? month)}
              {data?.today ? ` | Today: ${formatDisplayDate(data.today)}` : ""}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="dashboard-month" className="text-xs font-medium text-gray-500">
              Month
            </label>
            <input
              id="dashboard-month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
            />
          </div>
        </div>

        <ApiErrorAlert error={error} title="Dashboard Error" onRetry={reload} />

        {loading && !data ? (
          <div className="rounded-2xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-white/[0.03]">
            Loading live dashboard metrics...
          </div>
        ) : (
          data && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <DashboardMetricCard
                  title="Active Students"
                  value={String(data.students.active)}
                  subtitle={`${data.students.total} total | +${data.students.admittedInMonth} admitted this month`}
                  icon={<MultiUserIcon className="h-5 w-5" />}
                  badgeText={`${data.students.graduated} graduated`}
                  badgeColor="info"
                  to="/admin/students"
                />
                <DashboardMetricCard
                  title="Active Staff"
                  value={String(data.staff.active)}
                  subtitle={`${data.staff.total} total | ${data.staff.notActive} inactive`}
                  icon={<GroupIcon className="h-5 w-5" />}
                  badgeText="Staff"
                  badgeColor="primary"
                  to="/admin/staff"
                />
                <DashboardMetricCard
                  title="Today Attendance"
                  value={
                    data.todayStudentAttendance.presentPercent !== null
                      ? `${data.todayStudentAttendance.presentPercent}%`
                      : "N/A"
                  }
                  subtitle={`Staff today: ${
                    data.todayStaffAttendance.presentPercent !== null
                      ? `${data.todayStaffAttendance.presentPercent}%`
                      : "Not marked"
                  } (${data.todayStaffAttendance.notMarked} unmarked)`}
                  icon={<CheckLineIcon className="h-5 w-5" />}
                  badgeText={`${data.todayStudentAttendance.classes} classes`}
                  badgeColor="success"
                  to="/admin/attendance"
                />
                <DashboardMetricCard
                  title="Fund Balance"
                  value={formatCurrency(data.money.fundBalance)}
                  subtitle={`Month net: ${formatCurrency(data.money.month.net)}`}
                  icon={<DollarLineIcon className="h-5 w-5" />}
                  badgeText={data.money.month.net >= 0 ? "Surplus" : "Deficit"}
                  badgeColor={data.money.month.net >= 0 ? "success" : "error"}
                  to="/admin/finance"
                />
              </div>

              <DashboardFinanceCards data={data} />
              <DashboardInsightsRow data={data} />
            </>
          )
        )}
      </div>
    </>
  );
};

export default Home;
