import React, { useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import MySubjectsTab from "@/components/teacher/academics/MySubjectsTab";
import MyTimetableTab from "@/components/teacher/academics/MyTimetableTab";

type AcademicsTab = "subjects" | "timetable";

const TABS: TabOption<AcademicsTab>[] = [
  { key: "subjects", label: "My Subjects" },
  { key: "timetable", label: "Weekly Timetable" },
];

const TeacherAcademicsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AcademicsTab>("subjects");

  return (
    <>
      <PageMeta
        title="My Subjects & Timetable | Madrassa MIS"
        description="View assigned subjects, student rosters, and weekly timetable."
      />
      <PageBreadcrumb pageTitle="My Subjects & Timetable" />

      <div className="space-y-6">
        <div className="print:hidden">
          <TabSwitch
            tabs={TABS}
            activeKey={activeTab}
            onChange={setActiveTab}
            ariaLabel="Teacher academics sections"
          />
        </div>

        {activeTab === "subjects" ? <MySubjectsTab /> : <MyTimetableTab />}
      </div>
    </>
  );
};

export default TeacherAcademicsPage;
