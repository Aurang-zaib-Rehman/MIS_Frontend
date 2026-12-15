import { Suspense, lazy } from "react";
import { Route, BrowserRouter as Router, Routes } from "react-router";
import { ScrollToTop } from "./components/common/ScrollToTop";
import PageLoader from "./components/common/PageLoader";
import AppLayout from "./layout/AppLayout";
import PublicLayout from "./layout/public/PublicLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Public Pages
import PublicHome from "./pages/Public/Home";
import About from "./pages/Public/About";
import Courses from "./pages/Public/Courses";
import Teachers from "./pages/Public/Teachers";
import Admission from "./pages/Public/Admission";
import Fundraising from "./pages/Public/Fundraising";
import Contact from "./pages/Public/Contact";

// Auth Pages
import SignIn from "./pages/AuthPages/SignIn";
import ChangePassword from "./pages/AuthPages/ChangePassword";
import Unauthorized from "./pages/OtherPage/Unauthorized";
import NotFound from "./pages/OtherPage/NotFound";

// Lazy-loaded Dashboard & Admin Portal Pages
const DashboardHome = lazy(() => import("./pages/Dashboard/Home"));
const AcademicSessionsPage = lazy(() => import("./pages/Admin/AcademicSessionsPage"));
const AcademicsPage = lazy(() => import("./pages/Admin/AcademicsPage"));
const RoomsPage = lazy(() => import("./pages/Admin/RoomsPage"));
const AnnouncementsPage = lazy(() => import("./pages/Admin/AnnouncementsPage"));
const StaffManagementPage = lazy(() => import("./pages/Admin/StaffManagementPage"));
const StudentsManagementPage = lazy(() => import("./pages/Admin/StudentsManagementPage"));
const TimetableManagementPage = lazy(() => import("./pages/Admin/TimetableManagementPage"));
const AttendanceManagementPage = lazy(() => import("./pages/Admin/AttendanceManagementPage"));
const ExamsManagementPage = lazy(() => import("./pages/Admin/ExamsManagementPage"));
const PromotionsPage = lazy(() => import("./pages/Admin/PromotionsPage"));
const AcademicReportsPage = lazy(() => import("./pages/Admin/AcademicReportsPage"));
const FeesManagementPage = lazy(() => import("./pages/Admin/FeesManagementPage"));
const PayrollManagementPage = lazy(() => import("./pages/Admin/PayrollManagementPage"));
const FinanceManagementPage = lazy(() => import("./pages/Admin/FinanceManagementPage"));
const CompetitionsPage = lazy(() => import("./pages/Admin/CompetitionsPage"));
const Calendar = lazy(() => import("./pages/Calendar"));
const UserProfiles = lazy(() => import("./pages/UserProfiles"));

// Lazy-loaded Student & Teacher Portal Pages
const StudentDashboardPage = lazy(() => import("./pages/Student/StudentDashboardPage"));
const StudentAcademicsPage = lazy(() => import("./pages/Student/StudentAcademicsPage"));
const StudentAttendancePage = lazy(() => import("./pages/Student/StudentAttendancePage"));
const StudentResultsPage = lazy(() => import("./pages/Student/StudentResultsPage"));
const StudentFeesPage = lazy(() => import("./pages/Student/StudentFeesPage"));
const StudentCompetitionsPage = lazy(() => import("./pages/Student/StudentCompetitionsPage"));
const StudentProfileNoticesPage = lazy(
  () => import("./pages/Student/StudentProfileNoticesPage"),
);
const TeacherDashboardPage = lazy(() => import("./pages/Teacher/TeacherDashboardPage"));
const TeacherAcademicsPage = lazy(() => import("./pages/Teacher/TeacherAcademicsPage"));
const TeacherAttendancePage = lazy(() => import("./pages/Teacher/TeacherAttendancePage"));
const TeacherMarksPage = lazy(() => import("./pages/Teacher/TeacherMarksPage"));
const TeacherJudgingPage = lazy(() => import("./pages/Teacher/TeacherJudgingPage"));
const TeacherHrPage = lazy(() => import("./pages/Teacher/TeacherHrPage"));
const TeacherProfileNoticesPage = lazy(
  () => import("./pages/Teacher/TeacherProfileNoticesPage"),
);

function AdminRoute({ element }: { element: React.ReactNode }) {
  return <ProtectedRoute requiredRoles={["ADMIN"]}>{element}</ProtectedRoute>;
}

function TeacherRoute({ element }: { element: React.ReactNode }) {
  return <ProtectedRoute requiredRoles={["TEACHER"]}>{element}</ProtectedRoute>;
}

function StudentRoute({ element }: { element: React.ReactNode }) {
  return <ProtectedRoute requiredRoles={["STUDENT"]}>{element}</ProtectedRoute>;
}

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Website Layout (Accessible without login) */}
          <Route element={<PublicLayout />}>
            <Route index path="/" element={<PublicHome />} />
            <Route path="/about" element={<About />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/teachers" element={<Teachers />} />
            <Route path="/admission" element={<Admission />} />
            <Route path="/admissions" element={<Admission />} />
            <Route path="/fundraising" element={<Fundraising />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* Authenticated Dashboard Layout (Protected by RBAC Route Guard) */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<AdminRoute element={<DashboardHome />} />} />

            {/* Admin Portal Phases 1-5 (ADMIN only) */}
            <Route path="/admin/sessions" element={<AdminRoute element={<AcademicSessionsPage />} />} />
            <Route path="/admin/academics" element={<AdminRoute element={<AcademicsPage />} />} />
            <Route path="/admin/rooms" element={<AdminRoute element={<RoomsPage />} />} />
            <Route path="/admin/announcements" element={<AdminRoute element={<AnnouncementsPage />} />} />
            <Route path="/admin/staff" element={<AdminRoute element={<StaffManagementPage />} />} />
            <Route path="/admin/students" element={<AdminRoute element={<StudentsManagementPage />} />} />
            <Route path="/admin/timetable" element={<AdminRoute element={<TimetableManagementPage />} />} />
            <Route path="/admin/attendance" element={<AdminRoute element={<AttendanceManagementPage />} />} />
            <Route path="/admin/exams" element={<AdminRoute element={<ExamsManagementPage />} />} />
            <Route path="/admin/promotions" element={<AdminRoute element={<PromotionsPage />} />} />
            <Route path="/admin/reports" element={<AdminRoute element={<AcademicReportsPage />} />} />
            <Route path="/admin/fees" element={<AdminRoute element={<FeesManagementPage />} />} />
            <Route path="/admin/payroll" element={<AdminRoute element={<PayrollManagementPage />} />} />
            <Route path="/admin/finance" element={<AdminRoute element={<FinanceManagementPage />} />} />
            <Route path="/admin/competitions" element={<AdminRoute element={<CompetitionsPage />} />} />

            {/* Student Portal Routes (STUDENT only) */}
            <Route path="/student/dashboard" element={<StudentRoute element={<StudentDashboardPage />} />} />
            <Route path="/student/academics" element={<StudentRoute element={<StudentAcademicsPage />} />} />
            <Route path="/student/attendance" element={<StudentRoute element={<StudentAttendancePage />} />} />
            <Route path="/student/results" element={<StudentRoute element={<StudentResultsPage />} />} />
            <Route path="/student/fees" element={<StudentRoute element={<StudentFeesPage />} />} />
            <Route path="/student/competitions" element={<StudentRoute element={<StudentCompetitionsPage />} />} />
            <Route path="/student/profile" element={<StudentRoute element={<StudentProfileNoticesPage />} />} />
            <Route path="/student/announcements" element={<StudentRoute element={<StudentProfileNoticesPage />} />} />

            {/* Teacher Portal Routes (TEACHER only) */}
            <Route path="/teacher/dashboard" element={<TeacherRoute element={<TeacherDashboardPage />} />} />
            <Route path="/teacher/academics" element={<TeacherRoute element={<TeacherAcademicsPage />} />} />
            <Route path="/teacher/attendance" element={<TeacherRoute element={<TeacherAttendancePage />} />} />
            <Route path="/teacher/marks" element={<TeacherRoute element={<TeacherMarksPage />} />} />
            <Route path="/teacher/judging" element={<TeacherRoute element={<TeacherJudgingPage />} />} />
            <Route path="/teacher/hr" element={<TeacherRoute element={<TeacherHrPage />} />} />
            <Route path="/teacher/profile" element={<TeacherRoute element={<TeacherProfileNoticesPage />} />} />
            <Route path="/teacher/announcements" element={<TeacherRoute element={<TeacherProfileNoticesPage />} />} />

            {/* Shared Routes */}
            <Route path="/profile" element={<UserProfiles />} />
            <Route path="/calendar" element={<Calendar />} />
          </Route>

          {/* Auth Layout Pages */}
          <Route path="/signin" element={<SignIn />} />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            }
          />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
