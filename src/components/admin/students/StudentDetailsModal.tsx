import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import Badge from "@/components/ui/badge/Badge";
import Button from "@/components/ui/button/Button";
import Alert from "@/components/ui/alert/Alert";
import {
  STUDENT_STATUS_BADGE,
  TabSwitch,
  type OneTimeCredentialsData,
  type TabOption,
} from "@/components/admin/common";
import {
  changeStudentStatus,
  getApiErrorMessage,
  getStudent,
  type AcademicSession,
  type Course,
  type Darja,
  type StudentRecord,
} from "@/services/admin";
import StudentProfileTab from "./StudentProfileTab";
import StudentGuardianTab from "./StudentGuardianTab";
import StudentEnrollmentTab from "./StudentEnrollmentTab";
import StudentDocumentsTab from "./StudentDocumentsTab";
import StudentAccountExitTab from "./StudentAccountExitTab";

type DetailsTabKey = "profile" | "guardian" | "enrollment" | "documents" | "account";

const DETAILS_TABS: TabOption<DetailsTabKey>[] = [
  { key: "profile", label: "Profile" },
  { key: "guardian", label: "Guardian" },
  { key: "enrollment", label: "Darja Enrollment" },
  { key: "documents", label: "Documents" },
  { key: "account", label: "Account & Exit" },
];

interface StudentDetailsModalProps {
  student: StudentRecord;
  darjas: Darja[];
  sessions: AcademicSession[];
  courses: Course[];
  onClose: () => void;
  onDirectoryChanged: (message?: string) => void;
  onShowCredentials: (creds: OneTimeCredentialsData) => void;
}

const StudentDetailsModal: React.FC<StudentDetailsModalProps> = ({
  student: initialStudent,
  darjas,
  sessions,
  courses,
  onClose,
  onDirectoryChanged,
  onShowCredentials,
}) => {
  const [student, setStudent] = useState<StudentRecord>(initialStudent);
  const [activeTab, setActiveTab] = useState<DetailsTabKey>("profile");
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [isToggling, setIsToggling] = useState(false);

  const syncFromServer = async (msg: string) => {
    try {
      const fresh = await getStudent(student.id);
      setStudent(fresh);
      setBannerError(null);
      setBannerSuccess(msg);
      onDirectoryChanged();
    } catch (err: unknown) {
      setBannerError(getApiErrorMessage(err, "Failed to refresh student."));
    }
  };

  const handleToggleStatus = async () => {
    if (student.status !== "Active" && student.status !== "Suspended") return;
    const next = student.status === "Active" ? "Suspended" : "Active";
    setIsToggling(true);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      const res = await changeStudentStatus(student.id, next);
      setStudent(res.data);
      setBannerSuccess(res.message);
      onDirectoryChanged();
    } catch (err: unknown) {
      setBannerError(getApiErrorMessage(err, "Failed to update status."));
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      className="max-h-[92vh] max-w-3xl overflow-y-auto p-6 sm:p-8"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 pe-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-xl font-semibold text-gray-800 dark:text-white/90">
                {student.fullName}
              </h4>
              <Badge size="sm" color={STUDENT_STATUS_BADGE[student.status]}>
                {student.status}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              <span className="font-mono">{student.admissionNo}</span> /{" "}
              {student.department.name}
            </p>
          </div>

          {(student.status === "Active" || student.status === "Suspended") && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isToggling}
              onClick={handleToggleStatus}
              className="py-1.5! px-3! text-xs!"
            >
              {student.status === "Active" ? "Suspend" : "Reactivate"}
            </Button>
          )}
        </div>

        <TabSwitch
          tabs={DETAILS_TABS}
          activeKey={activeTab}
          onChange={(tab) => {
            setActiveTab(tab);
            setBannerError(null);
            setBannerSuccess(null);
          }}
          ariaLabel="Student detail sections"
          compact
        />

        {bannerError && <Alert variant="error" title="Error" message={bannerError} />}
        {bannerSuccess && <Alert variant="success" title="Updated" message={bannerSuccess} />}

        {activeTab === "profile" && (
          <StudentProfileTab
            student={student}
            onClose={onClose}
            onSaved={(updated, msg) => {
              setStudent(updated);
              setBannerSuccess(msg);
              onDirectoryChanged();
            }}
          />
        )}

        {activeTab === "guardian" && (
          <StudentGuardianTab
            key={`${student.id}-${student.guardian.id}-${student.guardian.occupation ?? ""}-${student.guardian.address ?? ""}`}
            student={student}
            onUpdated={(updated, msg) => {
              setStudent(updated);
              setBannerSuccess(msg);
              onDirectoryChanged();
            }}
          />
        )}

        {activeTab === "documents" && (
          <StudentDocumentsTab
            student={student}
            onUploaded={(msg) => setBannerSuccess(msg)}
          />
        )}

        {activeTab === "enrollment" && (
          <StudentEnrollmentTab
            student={student}
            darjas={darjas}
            sessions={sessions}
            courses={courses}
            onSuccess={(msg) => {
              setBannerSuccess(msg);
              onDirectoryChanged();
            }}
          />
        )}

        {activeTab === "account" && (
          <StudentAccountExitTab
            student={student}
            onRefreshStudent={syncFromServer}
            onShowCredentials={onShowCredentials}
          />
        )}
      </div>
    </Modal>
  );
};

export default StudentDetailsModal;
