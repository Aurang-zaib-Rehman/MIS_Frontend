import React, { useState } from "react";
import { BellAltIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import {
  ApiErrorAlert,
  AUDIENCE_BADGE,
  EmptyState,
  PaginationBar,
} from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { formatDisplayDate } from "@/services/admin";
import { getStudentAnnouncements } from "@/services/student";

const StudentAnnouncementsSection: React.FC = () => {
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useAsyncQuery(
    () => getStudentAnnouncements({ page, limit: 10 }),
    [page],
  );

  const rows = data?.data ?? [];

  return (
    <div className="space-y-4">
      <ApiErrorAlert error={error} title="Unable to load announcements" onRetry={reload} />

      <ComponentCard title="Student & Institutional Notices">
        {loading && !data ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading announcements...
          </p>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<BellAltIcon className="h-7 w-7 text-gray-400" />}
            title="No active announcements"
            description="New announcements from administration will appear here."
          />
        ) : (
          <div className="space-y-4">
            {rows.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-gray-200 p-4 dark:border-gray-800"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-semibold text-gray-900 dark:text-white/95">
                      {item.title}
                    </h4>
                    <Badge color={AUDIENCE_BADGE[item.targetAudience]} size="sm">
                      {item.targetAudience}
                    </Badge>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Published {formatDisplayDate(item.publishedAt)}
                    {item.expiryDate ? ` | Expires ${formatDisplayDate(item.expiryDate)}` : ""}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm text-gray-700 dark:text-gray-300">
                  {item.content}
                </p>
              </article>
            ))}

            {data?.pagination && (
              <PaginationBar
                pagination={data.pagination}
                onPageChange={setPage}
                itemLabel="notices"
              />
            )}
          </div>
        )}
      </ComponentCard>
    </div>
  );
};

export default StudentAnnouncementsSection;
