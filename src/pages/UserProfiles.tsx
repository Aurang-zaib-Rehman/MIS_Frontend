import { Navigate } from "react-router";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import PageMeta from "@/components/common/PageMeta";
import AdminProfileCard from "@/components/admin/profile/AdminProfileCard";
import StudentProfileNoticesPage from "./Student/StudentProfileNoticesPage";
import TeacherProfileNoticesPage from "./Teacher/TeacherProfileNoticesPage";
import { useAuth } from "@/hooks/useAuth";

export default function UserProfiles() {
  const { currentUser } = useAuth();

  if (currentUser?.role === "STUDENT") {
    return <StudentProfileNoticesPage />;
  }

  if (currentUser?.role === "TEACHER") {
    return <TeacherProfileNoticesPage />;
  }

  if (currentUser?.role === "ADMIN") {
    return (
      <>
        <PageMeta
          title="Account Profile | Madrassa MIS"
          description="Authenticated administrator account profile for Madrassa MIS."
        />
        <PageBreadcrumb pageTitle="Account Profile" />
        <AdminProfileCard />
      </>
    );
  }

  return <Navigate to="/unauthorized" replace />;
}
