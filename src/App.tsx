import { Route, BrowserRouter as Router, Routes } from "react-router";
import { ScrollToTop } from "./components/common/ScrollToTop";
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

// Dashboard & Internal Pages
import DashboardHome from "./pages/Dashboard/Home";
import AdminAttendancePage from "./pages/Admin/AdminAttendancePage";
import AcademicSessionsPage from "./pages/Admin/AcademicSessionsPage";
import AcademicsPage from "./pages/Admin/AcademicsPage";
import RoomsPage from "./pages/Admin/RoomsPage";
import AnnouncementsPage from "./pages/Admin/AnnouncementsPage";
import StaffManagementPage from "./pages/Admin/StaffManagementPage";
import StudentsManagementPage from "./pages/Admin/StudentsManagementPage";
import TimetableManagementPage from "./pages/Admin/TimetableManagementPage";
import AttendanceManagementPage from "./pages/Admin/AttendanceManagementPage";
import ExamsManagementPage from "./pages/Admin/ExamsManagementPage";
import PromotionsPage from "./pages/Admin/PromotionsPage";
import AcademicReportsPage from "./pages/Admin/AcademicReportsPage";
import FeesManagementPage from "./pages/Admin/FeesManagementPage";
import PayrollManagementPage from "./pages/Admin/PayrollManagementPage";
import FinanceManagementPage from "./pages/Admin/FinanceManagementPage";
import CompetitionsPage from "./pages/Admin/CompetitionsPage";
import UserProfiles from "./pages/UserProfiles";
import Calendar from "./pages/Calendar";
import FormElements from "./pages/Forms/FormElements";
import BasicTables from "./pages/Tables/BasicTables";
import Blank from "./pages/OtherPage/Blank";
import NotFound from "./pages/OtherPage/NotFound";

// Charts
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";

// Student Portal Pages
import StudentDashboard from "./pages/Student/StudentDashboard";
import StudentProfilePage from "./pages/Student/StudentProfilePage";
import StudentResults from "./pages/Student/StudentResults";
import StudentFeeRecord from "./pages/Student/StudentFeeRecord";
import StudentAttendance from "./pages/Student/StudentAttendance";

// Teacher Portal Pages
import TeacherDashboard from "./pages/Teacher/TeacherDashboard";
import TeacherAttendancePage from "./pages/Teacher/TeacherAttendancePage";
import TeacherResultsPage from "./pages/Teacher/TeacherResultsPage";

// UI Elements
import Alerts from "./pages/UiElements/Alerts";
import Avatars from "./pages/UiElements/Avatars";
import Badges from "./pages/UiElements/Badges";
import Buttons from "./pages/UiElements/Buttons";
import Images from "./pages/UiElements/Images";

export default function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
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
            <Route path="/dashboard" element={<DashboardHome />} />
            <Route path="/attendance" element={<AdminAttendancePage />} />

            {/* Admin Portal — Phase 1 Modules (ADMIN only) */}
            <Route
              path="/admin/sessions"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <AcademicSessionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/academics"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <AcademicsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/rooms"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <RoomsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/announcements"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <AnnouncementsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Portal — Phase 2 Modules (ADMIN only) */}
            <Route
              path="/admin/staff"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <StaffManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/students"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <StudentsManagementPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Portal — Phase 3 Modules (ADMIN only) */}
            <Route
              path="/admin/timetable"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <TimetableManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/attendance"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <AttendanceManagementPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Portal - Phase 4 Modules (ADMIN only) */}
            <Route
              path="/admin/exams"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <ExamsManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/promotions"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <PromotionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <AcademicReportsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Portal - Phase 5 Modules (ADMIN only) */}
            <Route
              path="/admin/fees"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <FeesManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/payroll"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <PayrollManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/finance"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <FinanceManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/competitions"
              element={
                <ProtectedRoute requiredRoles={["ADMIN"]}>
                  <CompetitionsPage />
                </ProtectedRoute>
              }
            />

            {/* Student Portal Routes */}
            <Route path="/student/profile" element={<StudentProfilePage />} />
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/results" element={<StudentResults />} />
            <Route path="/student/fees" element={<StudentFeeRecord />} />
            <Route path="/student/attendance" element={<StudentAttendance />} />

            {/* Teacher Portal Routes */}
            <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            <Route path="/teacher/attendance" element={<TeacherAttendancePage />} />
            <Route path="/teacher/results" element={<TeacherResultsPage />} />

            {/* Other Pages */}
            <Route path="/profile" element={<UserProfiles />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/blank" element={<Blank />} />

            {/* Forms */}
            <Route path="/form-elements" element={<FormElements />} />

            {/* Tables */}
            <Route path="/basic-tables" element={<BasicTables />} />

            {/* UI Elements */}
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/avatars" element={<Avatars />} />
            <Route path="/badge" element={<Badges />} />
            <Route path="/buttons" element={<Buttons />} />
            <Route path="/images" element={<Images />} />

            {/* Charts */}
            <Route path="/line-chart" element={<LineChart />} />
            <Route path="/bar-chart" element={<BarChart />} />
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

          {/* Access Control Forbidden Page */}
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
