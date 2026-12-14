import React from "react";
import { Link } from "react-router";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import { formatDisplayDate } from "@/services/admin";
import type {
  TeacherDashboardAnnouncement,
  TeacherDashboardCompetition,
  TeacherDashboardEvent,
} from "@/services/teacher";

interface TeacherNoticesAndEventsRowProps {
  announcements: TeacherDashboardAnnouncement[];
  upcomingEvents: TeacherDashboardEvent[];
  competitionsToJudge: TeacherDashboardCompetition[];
}

const TeacherNoticesAndEventsRow: React.FC<TeacherNoticesAndEventsRowProps> = ({
  announcements,
  upcomingEvents,
  competitionsToJudge,
}) => {
  return (
    <div className="space-y-6">
      {competitionsToJudge.length > 0 && (
        <ComponentCard title="Competitions Assigned for Judging">
          <div className="space-y-2.5">
            {competitionsToJudge.map((comp) => (
              <div
                key={comp.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 p-3 dark:border-gray-800"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white/90">
                    {comp.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDisplayDate(comp.date)} | Role: {comp.myRole} | Remaining:{" "}
                    {comp.remainingForMe}
                  </p>
                </div>
                <Link
                  to={`/teacher/judging?competitionId=${comp.id}`}
                  className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                >
                  Open Judging Sheet
                </Link>
              </div>
            ))}
          </div>
        </ComponentCard>
      )}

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
                to="/teacher/announcements"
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

export default TeacherNoticesAndEventsRow;
