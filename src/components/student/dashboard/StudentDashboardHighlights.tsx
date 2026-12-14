import React from "react";
import { Link } from "react-router";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import { COMPETITION_STATUS_BADGE } from "@/components/admin/common";
import { formatCurrency, formatDisplayDate, formatMonthLabel } from "@/services/admin";
import type { StudentDashboardData } from "@/services/student";

interface StudentDashboardHighlightsProps {
  data: StudentDashboardData;
}

const StudentDashboardHighlights: React.FC<StudentDashboardHighlightsProps> = ({ data }) => {
  const { latestResult, fees, myCompetitions, announcements, upcomingEvents } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ComponentCard title="Latest Published Result">
          {!latestResult ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              No published examination results available yet.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-base font-semibold text-gray-900 dark:text-white/95">
                    {latestResult.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Exam Date: {formatDisplayDate(latestResult.startDate)} | Papers:{" "}
                    {latestResult.subjects}/{latestResult.subjectsInExam}
                  </p>
                </div>
                <Badge
                  color={
                    !latestResult.complete
                      ? "warning"
                      : latestResult.allSubjectsPassed
                        ? "success"
                        : "error"
                  }
                  size="sm"
                >
                  {!latestResult.complete
                    ? "Pending"
                    : latestResult.allSubjectsPassed
                      ? "Pass"
                      : "Fail"}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 dark:border-gray-800 dark:bg-gray-900/50">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Marks Obtained</p>
                  <p className="mt-0.5 text-base font-semibold text-gray-900 dark:text-white/90">
                    {latestResult.obtained} / {latestResult.total}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Percentage</p>
                  <p className="mt-0.5 text-base font-semibold text-gray-900 dark:text-white/90">
                    {latestResult.percentage !== null ? `${latestResult.percentage}%` : "-"}
                  </p>
                </div>
              </div>
              <Link
                to="/student/results"
                className="inline-block text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
              >
                View all exam results & result cards
              </Link>
            </div>
          )}
        </ComponentCard>

        <ComponentCard title="Fee Due & Active Competitions">
          <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 p-3.5 dark:border-gray-800">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Next Fee Voucher
                </p>
                {fees.nextDue ? (
                  <Badge color={fees.nextDue.overdue ? "error" : "warning"} size="sm">
                    {fees.nextDue.overdue ? "Overdue" : "Pending"}
                  </Badge>
                ) : (
                  <Badge color="success" size="sm">
                    All Clear
                  </Badge>
                )}
              </div>
              {fees.nextDue ? (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white/90">
                      {fees.nextDue.voucherNo} ({formatMonthLabel(fees.nextDue.month)})
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Due: {formatDisplayDate(fees.nextDue.dueDate)}
                    </p>
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white/95">
                    {formatCurrency(fees.nextDue.outstanding)}
                  </span>
                </div>
              ) : (
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                  No pending fee vouchers at this time.
                </p>
              )}
            </div>

            {myCompetitions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Upcoming / Ongoing Competitions
                </p>
                {myCompetitions.slice(0, 3).map((comp) => (
                  <div
                    key={comp.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs dark:border-gray-800"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white/90">{comp.title}</p>
                      <p className="text-gray-500 dark:text-gray-400">
                        {formatDisplayDate(comp.date)}
                        {comp.groupName ? ` | ${comp.groupName}` : ""}
                      </p>
                    </div>
                    <Badge color={COMPETITION_STATUS_BADGE[comp.status]} size="sm">
                      {comp.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ComponentCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ComponentCard title="Recent Announcements">
          {announcements.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">No active announcements.</p>
          ) : (
            <div className="space-y-3">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-gray-200 p-3.5 dark:border-gray-800"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white/90">
                      {item.title}
                    </p>
                    <span className="shrink-0 text-xs text-gray-500 dark:text-gray-400">
                      {formatDisplayDate(item.publishedAt)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-gray-600 dark:text-gray-300">
                    {item.content}
                  </p>
                </div>
              ))}
              <Link
                to="/student/announcements"
                className="inline-block text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
              >
                View all announcements
              </Link>
            </div>
          )}
        </ComponentCard>

        <ComponentCard title="Upcoming Academic Events">
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">No upcoming events.</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 p-3.5 dark:border-gray-800"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white/90">
                      {ev.title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {formatDisplayDate(ev.startDate)}
                      {ev.endDate && ev.endDate !== ev.startDate
                        ? ` to ${formatDisplayDate(ev.endDate)}`
                        : ""}
                    </p>
                  </div>
                  <Badge color="info" size="sm">
                    {ev.eventType}
                  </Badge>
                </div>
              ))}
              <Link
                to="/calendar"
                className="inline-block text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
              >
                Open Academic Calendar
              </Link>
            </div>
          )}
        </ComponentCard>
      </div>
    </div>
  );
};

export default StudentDashboardHighlights;
