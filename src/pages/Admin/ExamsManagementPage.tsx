import React, { useEffect, useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Alert from "@/components/ui/alert/Alert";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import {
  getApiErrorMessage,
  listDarjas,
  listSessions,
  listStaff,
  type AcademicSession,
  type Darja,
  type StaffMember,
} from "@/services/admin";
import ExamsListTab from "@/components/admin/exams/ExamsListTab";
import ResultsReviewTab from "@/components/admin/exams/ResultsReviewTab";

type ExamsTabKey = "exams" | "results";

const EXAM_TABS: TabOption<ExamsTabKey>[] = [
  { key: "exams", label: "Exams & Subjects" },
  { key: "results", label: "Marks Verification & Publishing" },
];

const ExamsManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ExamsTabKey>("exams");
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [darjas, setDarjas] = useState<Darja[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [defaultSessionId, setDefaultSessionId] = useState("");
  const [examsVersion, setExamsVersion] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadLookups = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const [sessionRows, darjaRows, staffRes] = await Promise.all([
          listSessions(),
          listDarjas(),
          listStaff({ status: "Active", limit: 100 }),
        ]);
        if (!active) return;
        setSessions(sessionRows);
        setDarjas(darjaRows);
        setStaffList(staffRes.data);
        const activeSession = sessionRows.find((s) => s.status === "Active");
        if (activeSession) setDefaultSessionId(String(activeSession.id));
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load reference data."));
      }
    };
    void loadLookups();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageMeta
        title="Exams & Results | Madrassa MIS"
        description="Manage examinations, subject papers, marks verification, and publishing."
      />
      <PageBreadcrumb pageTitle="Exams & Results" />

      <div className="space-y-6">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

        <TabSwitch
          tabs={EXAM_TABS}
          activeKey={activeTab}
          onChange={setActiveTab}
          ariaLabel="Examinations sections"
        />

        {activeTab === "exams" ? (
          <ExamsListTab
            sessions={sessions}
            darjas={darjas}
            staffList={staffList}
            defaultSessionId={defaultSessionId}
            onExamsChanged={() => setExamsVersion((v) => v + 1)}
          />
        ) : (
          <ResultsReviewTab examsVersion={examsVersion} />
        )}
      </div>
    </>
  );
};

export default ExamsManagementPage;
