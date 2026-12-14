import React, { useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import StudentSubjectsTab from "@/components/student/academics/StudentSubjectsTab";
import StudentTimetableTab from "@/components/student/academics/StudentTimetableTab";

type StudentAcademicsTab = "subjects" | "timetable";

const TABS: TabOption<StudentAcademicsTab>[] = [
  { key: "subjects", label: "My Subjects" },
  { key: "timetable", label: "Weekly Timetable" },
];

const StudentAcademicsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<StudentAcademicsTab>("subjects");

  return (
    <>
      <PageMeta
        title="My Subjects & Timetable | Madrassa MIS"
        description="View enrolled subjects, assigned teachers, and weekly timetable."
      />
      <PageBreadcrumb pageTitle="My Subjects & Timetable" />

      <div className="space-y-6">
        <div className="print:hidden">
          <TabSwitch
            tabs={TABS}
            activeKey={activeTab}
            onChange={setActiveTab}
            ariaLabel="Student academics sections"
          />
        </div>

        {activeTab === "subjects" ? <StudentSubjectsTab /> : <StudentTimetableTab />}
      </div>
    </>
  );
};

export default StudentAcademicsPage;
