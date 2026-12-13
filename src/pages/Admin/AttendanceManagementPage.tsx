import React, { useCallback, useEffect, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import StaffAttendanceTab from "@/components/admin/attendance/StaffAttendanceTab";
import StudentClassAttendanceTab from "@/components/admin/attendance/StudentClassAttendanceTab";
import { getApiErrorMessage, listDarjas, type Darja } from "@/services/admin";

type AttendanceTabKey = "staff" | "students";

const TABS: TabOption<AttendanceTabKey>[] = [
  { key: "staff", label: "Staff Attendance" },
  { key: "students", label: "Student Class Attendance" },
];

const AttendanceManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AttendanceTabKey>("staff");
  const [darjas, setDarjas] = useState<Darja[]>([]);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listDarjas()
      .then((d) => active && setDarjas(d))
      .catch((err: unknown) => {
        if (active) setPageError(getApiErrorMessage(err, "Failed to load Darjas."));
      });
    return () => { active = false; };
  }, []);

  const handleSuccess = useCallback((msg: string) => {
    setPageError(null);
    setPageSuccess(msg);
  }, []);

  const handleError = useCallback((msg: string) => {
    setPageSuccess(null);
    setPageError(msg);
  }, []);

  return (
    <div>
      <PageMeta title="Attendance | Madrassa MIS" description="Manage staff and student attendance." />
      <PageBreadcrumb pageTitle="Attendance Management" />

      <div className="space-y-6">
        {pageError && <Alert variant="error" title="Error" message={pageError} />}
        {pageSuccess && <Alert variant="success" title="Success" message={pageSuccess} />}

        <ComponentCard title="Daily Attendance" desc="Mark staff attendance and manage student classes.">
          <TabSwitch
            tabs={TABS}
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              setPageError(null);
              setPageSuccess(null);
            }}
            ariaLabel="Attendance sections"
          />

          {activeTab === "staff" ? (
            <StaffAttendanceTab onSuccess={handleSuccess} onError={handleError} />
          ) : (
            <StudentClassAttendanceTab
              darjas={darjas}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          )}
        </ComponentCard>
      </div>
    </div>
  );
};

export default AttendanceManagementPage;
