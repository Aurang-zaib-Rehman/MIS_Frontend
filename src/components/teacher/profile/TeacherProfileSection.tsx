import React from "react";
import { Link } from "react-router";
import { LockIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Badge from "@/components/ui/badge/Badge";
import { ApiErrorAlert, STAFF_STATUS_BADGE } from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { useAuth } from "@/hooks/useAuth";
import { formatDisplayDate } from "@/services/admin";
import { getTeacherProfile } from "@/services/teacher";

const TeacherProfileSection: React.FC = () => {
  const { currentUser } = useAuth();
  const { data, loading, error, reload } = useAsyncQuery(() => getTeacherProfile(), []);

  return (
    <div className="space-y-4">
      <ApiErrorAlert error={error} title="Unable to load profile" onRetry={reload} />

      <ComponentCard title="Staff Profile" desc="Contact administration for record updates.">
        {loading && !data ? (
          <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading profile...
          </p>
        ) : (
          data && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4 dark:border-gray-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white/95">
                      {data.fullName}
                    </h3>
                    <Badge color={STAFF_STATUS_BADGE[data.status]} size="sm">
                      {data.status}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                    {data.designation}
                    {currentUser?.email ? ` | ${currentUser.email}` : ""}
                  </p>
                </div>

                <Link
                  to="/change-password"
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/[0.03]"
                >
                  <LockIcon className="h-4 w-4" />
                  Change Password
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">CNIC</p>
                  <p className="mt-1 font-mono text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.cnic}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Contact Number</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.contactNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Hire Date</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {formatDisplayDate(data.hireDate)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Qualification</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.qualification || "-"}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Address</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.address || "-"}
                  </p>
                </div>
              </div>
            </div>
          )
        )}
      </ComponentCard>
    </div>
  );
};

export default TeacherProfileSection;
