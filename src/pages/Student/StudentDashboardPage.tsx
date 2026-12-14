import React from "react";
import {
  CalenderIcon,
  CheckLineIcon,
  DocsIcon,
  DollarLineIcon,
  ShootingStarIcon,
} from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import Badge from "@/components/ui/badge/Badge";
import { ApiErrorAlert } from "@/components/admin/common";
import DashboardMetricCard from "@/components/admin/dashboard/DashboardMetricCard";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { formatCurrency, formatDisplayDate } from "@/services/admin";
import { getStudentDashboard } from "@/services/student";
import StudentTodayClassesCard from "@/components/student/dashboard/StudentTodayClassesCard";
import StudentDashboardHighlights from "@/components/student/dashboard/StudentDashboardHighlights";

const StudentDashboardPage: React.FC = () => {
  const { data, loading, error, reload } = useAsyncQuery(() => getStudentDashboard(), []);

  return (
    <>
      <PageMeta
        title="Student Dashboard | Madrassa MIS"
        description="Daily classes, attendance, fee status, published results, and announcements."
      />

      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white/95">
              {data?.student.fullName ? `Welcome, ${data.student.fullName}` : "Student Dashboard"}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {data
                ? `${data.student.admissionNo ?? "Student"} | ${data.dayName}, ${formatDisplayDate(data.today)}`
                : "Personal academic summary"}
            </p>
          </div>
          {data?.enrollment && (
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="info" size="md">
                {data.enrollment.darja.name}
              </Badge>
              <Badge color="primary" size="md">
                {data.enrollment.session.name}
              </Badge>
            </div>
          )}
        </div>

        <ApiErrorAlert error={error} title="Unable to load dashboard" onRetry={reload} />

        {loading && !data ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="h-36 animate-pulse rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
              />
            ))}
          </div>
        ) : (
          data && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <DashboardMetricCard
                  title="Today's Classes"
                  value={String(data.todayClasses.length)}
                  subtitle={`${data.dayName} schedule`}
                  icon={<CalenderIcon className="h-5 w-5" />}
                  to="/student/academics"
                />
                <DashboardMetricCard
                  title="Overall Attendance"
                  value={
                    data.attendance.percent !== null ? `${data.attendance.percent}%` : "-"
                  }
                  subtitle={`${data.attendance.present + data.attendance.late}/${data.attendance.totalClasses} classes attended`}
                  icon={<CheckLineIcon className="h-5 w-5" />}
                  badgeText={
                    data.attendance.thisMonthPercent !== null
                      ? `${data.attendance.thisMonthPercent}% this mo`
                      : undefined
                  }
                  badgeColor={
                    data.attendance.percent !== null && data.attendance.percent >= 75
                      ? "success"
                      : "warning"
                  }
                  to="/student/attendance"
                />
                <DashboardMetricCard
                  title="Pending Fee Dues"
                  value={formatCurrency(data.fees.totalOutstanding)}
                  subtitle={`${data.fees.unpaidVouchers} unpaid | ${data.fees.overdueVouchers} overdue`}
                  icon={<DollarLineIcon className="h-5 w-5" />}
                  badgeText={data.fees.overdueVouchers > 0 ? "Overdue" : "Status"}
                  badgeColor={
                    data.fees.overdueVouchers > 0
                      ? "error"
                      : data.fees.totalOutstanding > 0
                        ? "warning"
                        : "success"
                  }
                  to="/student/fees"
                />
                <DashboardMetricCard
                  title="Latest Published Exam"
                  value={
                    data.latestResult?.percentage !== null && data.latestResult
                      ? `${data.latestResult.percentage}%`
                      : "No result"
                  }
                  subtitle={
                    data.latestResult
                      ? `${data.latestResult.title}`
                      : "Results appear once published"
                  }
                  icon={<DocsIcon className="h-5 w-5" />}
                  to="/student/results"
                />
                <DashboardMetricCard
                  title="Competitions"
                  value={String(data.myCompetitions.length)}
                  subtitle="Upcoming & ongoing entries"
                  icon={<ShootingStarIcon className="h-5 w-5" />}
                  to="/student/competitions"
                />
              </div>

              <StudentTodayClassesCard
                classes={data.todayClasses}
                dayName={data.dayName}
                isLoading={loading}
              />

              <StudentDashboardHighlights data={data} />
            </>
          )
        )}
      </div>
    </>
  );
};

export default StudentDashboardPage;
