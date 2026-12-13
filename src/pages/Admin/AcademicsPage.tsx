import React, { useCallback, useEffect, useState } from "react";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import ComponentCard from "@/components/common/ComponentCard";
import Alert from "@/components/ui/alert/Alert";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import DepartmentsTab from "@/components/admin/academics/DepartmentsTab";
import DarjasTab from "@/components/admin/academics/DarjasTab";
import CoursesTab from "@/components/admin/academics/CoursesTab";
import {
  getApiErrorMessage,
  listDarjas,
  listDepartments,
  type Darja,
  type Department,
} from "@/services/admin";

type AcademicsTabKey = "departments" | "darjas" | "courses";

const TABS: TabOption<AcademicsTabKey>[] = [
  { key: "departments", label: "Departments" },
  { key: "darjas", label: "Darjas / Classes" },
  { key: "courses", label: "Courses / Subjects" },
];

const AcademicsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AcademicsTabKey>("departments");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [darjas, setDarjas] = useState<Darja[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);
  const [pageError, setPageError] = useState<string | null>(null);
  const [pageSuccess, setPageSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([listDepartments(), listDarjas()])
      .then(([deptList, darjaList]) => {
        if (active) {
          setDepartments(deptList);
          setDarjas(darjaList);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setPageError(getApiErrorMessage(err, "Failed to load academics."));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  const triggerRefresh = useCallback(() => setRefreshTick((t) => t + 1), []);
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
      <PageMeta title="Academics | Madrassa MIS" description="Manage departments, Darjas, and subjects." />
      <PageBreadcrumb pageTitle="Academics" />

      <div className="space-y-6">
        {pageError && <Alert variant="error" title="Error" message={pageError} />}
        {pageSuccess && <Alert variant="success" title="Success" message={pageSuccess} />}

        <ComponentCard title="Academic Structure" desc="Manage departments, Darjas, and subjects.">
          <TabSwitch
            tabs={TABS}
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              setPageSuccess(null);
            }}
            ariaLabel="Academic sections"
          />

          {activeTab === "departments" && (
            <DepartmentsTab
              departments={departments}
              isLoading={isLoading}
              onRefresh={triggerRefresh}
              onSuccess={handleSuccess}
            />
          )}

          {activeTab === "darjas" && (
            <DarjasTab
              departments={departments}
              darjas={darjas}
              isLoading={isLoading}
              onRefresh={triggerRefresh}
              onSuccess={handleSuccess}
            />
          )}

          {activeTab === "courses" && (
            <CoursesTab
              departments={departments}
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

export default AcademicsPage;
