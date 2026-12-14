import React from "react";
import {
  CalenderIcon,
  CheckLineIcon,
  DocsIcon,
  ShootingStarIcon,
  TimeIcon,
  UserMoneyIcon,
} from "@/icons";
import PageMeta from "@/components/common/PageMeta";
import Badge from "@/components/ui/badge/Badge";
import { ApiErrorAlert, PAYROLL_STATUS_BADGE } from "@/components/admin/common";
import DashboardMetricCard from "@/components/admin/dashboard/DashboardMetricCard";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { formatCurrency, formatDisplayDate, formatMonthLabel } from "@/services/admin";
import { getTeacherDashboard } from "@/services/teacher";
import TeacherTodayClassesCard from "@/components/teacher/dashboard/TeacherTodayClassesCard";
import TeacherMarksTodoCard from "@/components/teacher/dashboard/TeacherMarksTodoCard";
import TeacherNoticesAndEventsRow from "@/components/teacher/dashboard/TeacherNoticesAndEventsRow";

const TeacherDashboardPage: React.FC = () => {
  const { data, loading, error, reload } = useAsyncQuery(() => getTeacherDashboard(), []);

  const monthAtt = data?.myAttendanceThisMonth;
  const totalMarkedDays = monthAtt
    ? monthAtt.present + monthAtt.late + monthAtt.absent + monthAtt.leave
    : 0;

  return (
    <>
      <PageMeta
        title="Teacher Dashboard | Madrassa MIS"
        description="Daily classes, attendance, exam marks, judging, and HR summary."
      />

      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white/95">
              {data?.teacher.fullName ? `Welcome, ${data.teacher.fullName}` : "Teacher Dashboard"}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {data
                ? `${data.teacher.designation ?? "Teacher"} | ${data.dayName}, ${formatDisplayDate(data.today)}`
                : "Daily teaching overview"}
            </p>
          </div>
          {data?.session && (
            <Badge color="primary" size="md">
              Session: {data.session.name}
            </Badge>
          )}
        </div>

        <ApiErrorAlert error={error} title="Unable to load dashboard" onRetry={reload} />

        {loading && !data ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-36 animate-pulse rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
              />
            ))}
          </div>
        ) : (
          data && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <DashboardMetricCard
                  title="Today's Classes"
                  value={String(data.todayClasses.length)}
                  subtitle={`${data.dayName} timetable periods`}
                  icon={<CalenderIcon className="h-5 w-5" />}
                  to="/teacher/academics"
                />
                <DashboardMetricCard
                  title="Classes Needing Attendance"
                  value={String(data.classesNeedingAttendance)}
                  subtitle="Pending student attendance today"
                  icon={<CheckLineIcon className="h-5 w-5" />}
                  badgeText={data.classesNeedingAttendance > 0 ? "Action Needed" : "Complete"}
                  badgeColor={data.classesNeedingAttendance > 0 ? "warning" : "success"}
                  to="/teacher/attendance"
                />
                <DashboardMetricCard
                  title="Pending Marks Papers"
                  value={String(data.marksToDo.length)}
                  subtitle="Exam papers with draft or missing marks"
                  icon={<DocsIcon className="h-5 w-5" />}
                  badgeText={data.marksToDo.length > 0 ? "Open" : "Done"}
                  badgeColor={data.marksToDo.length > 0 ? "warning" : "success"}
                  to="/teacher/marks"
                />
                <DashboardMetricCard
                  title="My Attendance This Month"
                  value={
                    monthAtt
                      ? `${monthAtt.present + monthAtt.late}/${totalMarkedDays}`
                      : "0/0"
                  }
                  subtitle={
                    monthAtt
                      ? `Today: ${data.myAttendanceToday.status} | Absent: ${monthAtt.absent}, Leave: ${monthAtt.leave}`
                      : "Monthly attendance summary"
                  }
                  icon={<TimeIcon className="h-5 w-5" />}
                  to="/teacher/hr"
                />
                <DashboardMetricCard
                  title="Latest Salary"
                  value={
                    data.latestSalary ? formatCurrency(data.latestSalary.netPayable) : "No record"
                  }
                  subtitle={
                    data.latestSalary
                      ? `${formatMonthLabel(data.latestSalary.month)} | Paid: ${formatCurrency(data.latestSalary.paid)}`
                      : "No generated payroll yet"
                  }
                  icon={<UserMoneyIcon className="h-5 w-5" />}
                  badgeText={data.latestSalary?.status}
                  badgeColor={
                    data.latestSalary ? PAYROLL_STATUS_BADGE[data.latestSalary.status] : "light"
                  }
                  to="/teacher/hr"
                />
                <DashboardMetricCard
                  title="Competitions to Judge"
                  value={String(data.competitionsToJudge.length)}
                  subtitle="Ongoing competitions assigned to you"
                  icon={<ShootingStarIcon className="h-5 w-5" />}
                  to="/teacher/judging"
                />
              </div>

              <TeacherTodayClassesCard
                classes={data.todayClasses}
                dayName={data.dayName}
                isLoading={loading}
              />

              <TeacherMarksTodoCard items={data.marksToDo} isLoading={loading} />

              <TeacherNoticesAndEventsRow
                announcements={data.announcements}
                upcomingEvents={data.upcomingEvents}
                competitionsToJudge={data.competitionsToJudge}
              />
            </>
          )
        )}
      </div>
    </>
  );
};

export default TeacherDashboardPage;
