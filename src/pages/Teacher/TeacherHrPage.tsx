import React, { useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import TeacherOwnAttendanceTab from "@/components/teacher/hr/TeacherOwnAttendanceTab";
import TeacherSalaryTab from "@/components/teacher/hr/TeacherSalaryTab";

type HrTab = "attendance" | "salary";

const TABS: TabOption<HrTab>[] = [
  { key: "attendance", label: "My Attendance" },
  { key: "salary", label: "Salary & Receipts" },
];

const TeacherHrPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HrTab>("attendance");

  return (
    <>
      <PageMeta
        title="My Attendance & Salary | Madrassa MIS"
        description="View personal staff attendance logs and printable salary slips."
      />
      <PageBreadcrumb pageTitle="My Attendance & Salary" />

      <div className="space-y-6">
        <div className="print:hidden">
          <TabSwitch
            tabs={TABS}
            activeKey={activeTab}
            onChange={setActiveTab}
            ariaLabel="Teacher HR sections"
          />
        </div>

        {activeTab === "attendance" ? <TeacherOwnAttendanceTab /> : <TeacherSalaryTab />}
      </div>
    </>
  );
};

export default TeacherHrPage;
