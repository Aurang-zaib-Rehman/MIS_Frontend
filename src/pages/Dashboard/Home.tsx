import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  BellAltIcon,
  CalenderIcon,
  CheckLineIcon,
  DollarLineIcon,
  GroupIcon,
  MultiUserIcon,
  ShootingStarIcon,
} from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import {
  formatCurrency,
  formatDisplayDate,
  formatMonthLabel,
  getAdminDashboard,
  getApiErrorMessage,
  type AdminDashboardData,
} from "@/services/admin";
import DashboardMetricCard from "@/components/admin/dashboard/DashboardMetricCard";

const Home: React.FC = () => {
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await getAdminDashboard(month || undefined);
        if (active) setData(res);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load dashboard metrics."));
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [month]);

  const feePct = Math.min(100, Math.max(0, data?.fees.collectedPercent ?? 0));
  const campPct =
    data && data.fundraising.target > 0
      ? Math.min(100, Math.round((data.fundraising.collected / data.fundraising.target) * 100))
      : 0;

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

        {errorMsg && <Alert variant="error" title="Dashboard Error" message={errorMsg} />}

        {isLoading && !data ? (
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

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <ComponentCard title="Monthly Fee Collection">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">
                        {data.fees.paidVouchers} of {data.fees.vouchers} vouchers paid
                      </span>
                      <span className="font-semibold text-brand-600 dark:text-brand-400">
                        {data.fees.collectedPercent !== null ? `${data.fees.collectedPercent}%` : "0%"}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${feePct}%` }} />
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-gray-500">Billed</p>
                        <p className="font-semibold">{formatCurrency(data.fees.billed)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Collected</p>
                        <p className="font-semibold text-success-600">{formatCurrency(data.fees.collected)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Outstanding</p>
                        <p className="font-semibold text-warning-600">{formatCurrency(data.fees.outstanding)}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-error-200 bg-error-50/50 px-3.5 py-2.5 text-xs dark:border-error-500/30 dark:bg-error-500/10">
                      <span className="text-error-700 dark:text-error-300">
                        Overdue: {data.fees.overdue.vouchers} vouchers ({data.fees.overdue.students} students) |{" "}
                        {formatCurrency(data.fees.overdue.amount)}
                      </span>
                      <Link to="/admin/fees" className="font-semibold text-brand-600 hover:underline">
                        Open Fees
                      </Link>
                    </div>
                  </div>
                </ComponentCard>

                <ComponentCard title="Monthly Payroll & Cashflow">
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-gray-500">Payroll Net ({data.payroll.count})</p>
                        <p className="font-semibold">{formatCurrency(data.payroll.netPayable)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Salaries Paid</p>
                        <p className="font-semibold text-success-600">{formatCurrency(data.payroll.paid)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Remaining</p>
                        <p className="font-semibold text-warning-600">{formatCurrency(data.payroll.remaining)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-sm dark:border-gray-800 dark:bg-gray-900/50">
                      <div>
                        <p className="text-xs text-gray-500">Month Money In</p>
                        <p className="font-semibold text-success-600">
                          {formatCurrency(data.money.month.moneyIn)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Fees {formatCurrency(data.money.month.feePayments)} | Donations{" "}
                          {formatCurrency(data.money.month.donations)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Month Money Out</p>
                        <p className="font-semibold text-error-600">
                          {formatCurrency(data.money.month.moneyOut)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Salaries {formatCurrency(data.money.month.salaries)} | Expenses{" "}
                          {formatCurrency(data.money.month.expenses)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-4 text-xs font-semibold">
                      <Link to="/admin/payroll" className="text-brand-600 hover:underline">
                        Open Payroll
                      </Link>
                      <Link to="/admin/finance" className="text-brand-600 hover:underline">
                        Open Finance
                      </Link>
                    </div>
                  </div>
                </ComponentCard>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <ComponentCard title="Active Fundraising">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">
                        {data.fundraising.activeCampaigns} active campaign(s)
                      </span>
                      <span className="font-semibold">{campPct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                      <div className="h-full rounded-full bg-success-500" style={{ width: `${campPct}%` }} />
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {formatCurrency(data.fundraising.collected)} of{" "}
                      {formatCurrency(data.fundraising.target)}
                    </p>
                  </div>
                </ComponentCard>

                <ComponentCard title="Competitions & Notices">
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <ShootingStarIcon className="h-4 w-4" /> Competitions
                      </span>
                      <div className="flex gap-1.5">
                        <Badge color="info" size="sm">
                          {data.competitions.upcoming} up
                        </Badge>
                        <Badge color="warning" size="sm">
                          {data.competitions.ongoing} live
                        </Badge>
                        <Badge color="primary" size="sm">
                          {data.competitions.waitingToPublish} to publish
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <BellAltIcon className="h-4 w-4" /> Active Announcements
                      </span>
                      <Badge color="success" size="sm">
                        {data.activeAnnouncements}
                      </Badge>
                    </div>
                    <div className="flex justify-end gap-4 pt-1 text-xs font-semibold">
                      <Link to="/admin/competitions" className="text-brand-600 hover:underline">
                        Competitions
                      </Link>
                      <Link to="/admin/announcements" className="text-brand-600 hover:underline">
                        Announcements
                      </Link>
                    </div>
                  </div>
                </ComponentCard>

                <ComponentCard title="Upcoming Calendar Events">
                  {data.upcomingEvents.length === 0 ? (
                    <p className="text-sm text-gray-500">No upcoming events scheduled.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {data.upcomingEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between gap-2 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-gray-800 dark:text-white/90">
                              {ev.title}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatDisplayDate(ev.startDate)}
                            </p>
                          </div>
                          <Badge color="light" size="sm">
                            {ev.eventType}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-3 flex justify-end">
                    <Link
                      to="/calendar"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                    >
                      <CalenderIcon className="h-3.5 w-3.5" /> View Calendar
                    </Link>
                  </div>
                </ComponentCard>
              </div>
            </>
          )
        )}
      </div>
    </>
  );
};

export default Home;
