import React from "react";
import { useLocation, useNavigate } from "react-router";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import { TabSwitch, type TabOption } from "@/components/admin/common";
import TeacherProfileSection from "@/components/teacher/profile/TeacherProfileSection";
import TeacherAnnouncementsSection from "@/components/teacher/profile/TeacherAnnouncementsSection";

type ProfileNoticesTab = "profile" | "announcements";

const TABS: TabOption<ProfileNoticesTab>[] = [
  { key: "profile", label: "My Profile" },
  { key: "announcements", label: "Announcements" },
];

const TeacherProfileNoticesPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const activeTab: ProfileNoticesTab =
    location.pathname === "/teacher/announcements" ? "announcements" : "profile";

  const handleTabChange = (tab: ProfileNoticesTab) => {
    navigate(tab === "announcements" ? "/teacher/announcements" : "/teacher/profile");
  };

  return (
    <>
      <PageMeta
        title={
          activeTab === "announcements"
            ? "Teacher Announcements | Madrassa MIS"
            : "Teacher Profile | Madrassa MIS"
        }
        description="View your staff profile and active faculty announcements."
      />
      <PageBreadcrumb
        pageTitle={activeTab === "announcements" ? "Announcements" : "Profile & Notices"}
      />

      <div className="space-y-6">
        <TabSwitch
          tabs={TABS}
          activeKey={activeTab}
          onChange={handleTabChange}
          ariaLabel="Teacher profile and announcements"
        />

        {activeTab === "announcements" ? (
          <TeacherAnnouncementsSection />
        ) : (
          <TeacherProfileSection />
        )}
      </div>
    </>
  );
};

export default TeacherProfileNoticesPage;
