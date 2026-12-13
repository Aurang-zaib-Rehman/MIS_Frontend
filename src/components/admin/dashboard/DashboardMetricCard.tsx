import React from "react";
import { Link } from "react-router";
import Badge from "@/components/ui/badge/Badge";
import type { BadgeColorToken } from "@/components/admin/common";

interface DashboardMetricCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  badgeText?: string;
  badgeColor?: BadgeColorToken;
  to?: string;
}

const DashboardMetricCard: React.FC<DashboardMetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  badgeText,
  badgeColor = "light",
  to,
}) => {
  const inner = (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-brand-300 dark:border-gray-800 dark:bg-white/[0.03] dark:hover:border-brand-700">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-white/90">
          {icon}
        </div>
        {badgeText && (
          <Badge color={badgeColor} size="sm">
            {badgeText}
          </Badge>
        )}
      </div>
      <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{title}</p>
      <h4 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white/95">{value}</h4>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>
    </div>
  );

  return to ? <Link to={to}>{inner}</Link> : inner;
};

export default DashboardMetricCard;
