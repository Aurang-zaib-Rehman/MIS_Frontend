import React, { useState } from "react";
import { Link } from "react-router";
import { LockIcon, PencilIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { ApiErrorAlert } from "@/components/admin/common";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { useAuth } from "@/hooks/useAuth";
import { AuthService } from "@/services/authService";
import AdminPhotoModal from "./AdminPhotoModal";

const AdminProfileCard: React.FC = () => {
  const { currentUser, updateProfilePicture } = useAuth();
  const { data, loading, error, reload } = useAsyncQuery(
    () => AuthService.validateSession(),
    [],
  );
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const profile = currentUser ?? data;
  const avatarSrc =
    currentUser?.avatar || data?.avatar || "/images/user/muhtamim.jpeg";

  return (
    <div className="space-y-4">
      <ApiErrorAlert
        error={error}
        title="Unable to refresh account details"
        onRetry={reload}
      />

      {feedback && (
        <Alert variant="success" title="Updated" message={feedback} />
      )}

      <ComponentCard
        title="Administrator Account"
        desc="Authenticated MIS administrator details."
      >
        {loading && !profile ? (
          <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading account details...
          </p>
        ) : (
          profile && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-5 dark:border-gray-800">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full ring-2 ring-brand-500/20">
                    <img
                      src={avatarSrc}
                      alt={profile.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white/95">
                        {profile.name}
                      </h3>
                      <Badge color="primary" size="sm">
                        {profile.role}
                      </Badge>
                      <Badge color="success" size="sm">
                        Active
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                      {profile.email || "No email on file"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    startIcon={<PencilIcon className="h-4 w-4" />}
                    onClick={() => {
                      setFeedback(null);
                      setPhotoModalOpen(true);
                    }}
                  >
                    Edit Photo
                  </Button>
                  <Link
                    to="/change-password"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/[0.03]"
                  >
                    <LockIcon className="h-4 w-4" />
                    Change Password
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Username
                  </p>
                  <p className="mt-1 font-mono text-sm font-medium text-gray-900 dark:text-white/90">
                    {profile.username || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Email Address
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {profile.email || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Access Level
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    Full Administrative Portal Access
                  </p>
                </div>
              </div>
            </div>
          )
        )}
      </ComponentCard>

      <AdminPhotoModal
        isOpen={photoModalOpen}
        hasCustomPhoto={Boolean(profile?.profilePicture)}
        onClose={() => setPhotoModalOpen(false)}
        onSavePhoto={updateProfilePicture}
        onSaved={(msg) => {
          setFeedback(msg);
          reload();
        }}
      />
    </div>
  );
};

export default AdminProfileCard;
