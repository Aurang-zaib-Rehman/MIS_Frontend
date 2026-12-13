import React from "react";
import { Link } from "react-router";
import { BellAltIcon, CalenderIcon, ShootingStarIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import {
  formatCurrency,
  formatDisplayDate,
  type AdminDashboardData,
} from "@/services/admin";

interface DashboardInsightsRowProps {
  data: AdminDashboardData;
}

const DashboardInsightsRow: React.FC<DashboardInsightsRowProps> = ({ data }) => {
  const campPct =
    data.fundraising.target > 0
      ? Math.min(100, Math.round((data.fundraising.collected / data.fundraising.target) * 100))
      : 0;

  return (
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
              <div key={ev.id} className="flex items-center justify-between gap-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-800 dark:text-white/90">
                    {ev.title}
                  </p>
                  <p className="text-xs text-gray-500">{formatDisplayDate(ev.startDate)}</p>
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
  );
};

export default DashboardInsightsRow;
