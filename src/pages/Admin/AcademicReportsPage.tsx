import React, { useEffect, useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Alert from "@/components/ui/alert/Alert";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import { getApiErrorMessage, listDarjas, type Darja } from "@/services/admin";
import AttendanceReportTab from "@/components/admin/reports/AttendanceReportTab";
import ExamResultsReportTab from "@/components/admin/reports/ExamResultsReportTab";

type ReportTabKey = "attendance" | "results";

const REPORT_TABS: TabOption<ReportTabKey>[] = [
  { key: "attendance", label: "Student Attendance Report" },
  { key: "results", label: "Exam Results & Result Cards" },
];

const AcademicReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ReportTabKey>("attendance");
  const [darjas, setDarjas] = useState<Darja[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadDarjas = async () => {
      await Promise.resolve();
      if (!active) return;
      try {
        const list = await listDarjas();
        if (active) setDarjas(list);
      } catch (err: unknown) {
        if (active) setErrorMsg(getApiErrorMessage(err, "Failed to load Darjas."));
      }
    };
    void loadDarjas();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageMeta
        title="Academic Reports | Madrassa MIS"
        description="Printable attendance summaries, exam result sheets, and student result cards."
      />
      <div className="print:hidden">
        <PageBreadcrumb pageTitle="Academic Reports" />
      </div>

      <div className="space-y-6">
        {errorMsg && <Alert variant="error" title="Error" message={errorMsg} />}

        <div className="print:hidden">
          <TabSwitch
            tabs={REPORT_TABS}
            activeKey={activeTab}
            onChange={setActiveTab}
            ariaLabel="Academic report types"
          />
        </div>

        {activeTab === "attendance" ? (
          <AttendanceReportTab darjas={darjas} />
        ) : (
          <ExamResultsReportTab />
        )}
      </div>
    </>
  );
};

export default AcademicReportsPage;
