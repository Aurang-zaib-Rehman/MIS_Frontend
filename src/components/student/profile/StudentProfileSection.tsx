import React, { useState } from "react";
import { Link } from "react-router";
import { LockIcon, PencilIcon } from "@/icons";
import ComponentCard from "@/components/common/ComponentCard";
import UserAvatar from "@/components/common/UserAvatar";
import Alert from "@/components/ui/alert/Alert";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import { ApiErrorAlert, STUDENT_STATUS_BADGE } from "@/components/admin/common";
import AdminPhotoModal from "@/components/admin/profile/AdminPhotoModal";
import { useAsyncQuery } from "@/hooks/useAsyncQuery";
import { useAuth } from "@/hooks/useAuth";
import { formatDisplayDate } from "@/services/admin";
import { getStudentProfile } from "@/services/student";

const StudentProfileSection: React.FC = () => {
  const { currentUser, updateProfilePicture } = useAuth();
  const { data, loading, error, reload } = useAsyncQuery(() => getStudentProfile(), []);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const avatarSrc = currentUser?.profilePicture ?? data?.profilePicture ?? null;

  return (
    <div className="space-y-6">
      <ApiErrorAlert error={error} title="Unable to load profile" onRetry={reload} />

      {feedback && (
        <Alert variant="success" title="Updated" message={feedback} />
      )}

      <ComponentCard
        title="Student Profile"
        desc="Upload a profile photo or contact administration for record updates."
      >
        {loading && !data ? (
          <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Loading profile...
          </p>
        ) : (
          data && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4 dark:border-gray-800">
                <div className="flex items-center gap-4">
                  <UserAvatar src={avatarSrc} name={data.fullName} size="lg" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white/95">
                        {data.fullName}
                      </h3>
                      <Badge color={STUDENT_STATUS_BADGE[data.status]} size="sm">
                        {data.status}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                      Admission No: {data.admissionNo}
                      {currentUser?.email ? ` | ${currentUser.email}` : ""}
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
                    {avatarSrc ? "Edit Photo" : "Upload Photo"}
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

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Department</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.department}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Current Darja</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.currentEnrollment?.darja.name ?? "Not enrolled"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Session / Status</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.currentEnrollment
                      ? `${data.currentEnrollment.session.name} (${data.currentEnrollment.promotionStatus})`
                      : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">CNIC / Form-B</p>
                  <p className="mt-1 font-mono text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.cnicFormB || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Date of Birth</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {formatDisplayDate(data.dateOfBirth)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Admission Date</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {formatDisplayDate(data.admissionDate)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Contact Number</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.contactNumber || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Emergency Contact</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.emergencyContact || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Current Address</p>
                  <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                    {data.currentAddress || data.permanentAddress || "-"}
                  </p>
                </div>
              </div>

              {data.guardian && (
                <div className="border-t border-gray-100 pt-5 dark:border-gray-800">
                  <h4 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white/90">
                    Guardian Information
                  </h4>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Guardian Name</p>
                      <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                        {data.guardian.fullName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Relationship</p>
                      <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                        {data.guardian.relationship}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Guardian Contact</p>
                      <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white/90">
                        {data.guardian.contactNumber}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        )}
      </ComponentCard>

      <AdminPhotoModal
        isOpen={photoModalOpen}
        hasCustomPhoto={Boolean(avatarSrc)}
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

export default StudentProfileSection;
