import React from "react";
import { useLocation, useNavigate } from "react-router";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import StudentProfileSection from "@/components/student/profile/StudentProfileSection";
import StudentAnnouncementsSection from "@/components/student/profile/StudentAnnouncementsSection";

type StudentProfileTab = "profile" | "announcements";

const TABS: TabOption<StudentProfileTab>[] = [
  { key: "profile", label: "My Profile" },
  { key: "announcements", label: "Announcements" },
];

const StudentProfileNoticesPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab: StudentProfileTab =
    location.pathname === "/student/announcements" ? "announcements" : "profile";

  const handleTabChange = (tab: StudentProfileTab) => {
    navigate(tab === "announcements" ? "/student/announcements" : "/student/profile");
  };

  return (
    <>
      <PageMeta
        title={
          activeTab === "announcements"
            ? "Student Announcements | Madrassa MIS"
            : "Student Profile | Madrassa MIS"
        }
        description="View your student record, guardian details, and active announcements."
      />
      <PageBreadcrumb
        pageTitle={activeTab === "announcements" ? "Announcements" : "Profile & Notices"}
      />

      <div className="space-y-6">
        <TabSwitch
          tabs={TABS}
          activeKey={activeTab}
          onChange={handleTabChange}
          ariaLabel="Student profile and announcements"
        />

        {activeTab === "announcements" ? (
          <StudentAnnouncementsSection />
        ) : (
          <StudentProfileSection />
        )}
      </div>
    </>
  );
};

export default StudentProfileNoticesPage;
