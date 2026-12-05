// @ts-nocheck
import { ToastContainer } from "react-toastify";
import { BrowserRouter } from "react-router-dom";
import { Routes } from "react-router-dom";
import { Route } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import * as React from "react";
import axios from "axios";
import { PrivacyPage } from "./pages/PrivacyPage";
import { DeleteAccountPage } from "./pages/DeleteAccountPage";
import { ChangePasswordPage } from "./pages/ChangePasswordPage";
import { CalendarRoute, ProtectedRoute } from "./pages/CalendarRoute";
import { ConfigurationPage } from "./pages/ConfigurationPage";
import { ConfigurationLayout } from "./pages/ConfigurationLayout";
import { ConfigurationIndexPage } from "./pages/ConfigurationIndexPage";
import { ClassFeesPage } from "./pages/ClassFeesPage";
import { GradingScalePage } from "./pages/GradingScalePage";
import { FinishPage } from "./pages/FinishPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { SetPasswordPage } from "./pages/SetPasswordPage";
import { SuccessPage } from "./pages/SuccessPage";
import { SystemAdminLayout } from "./pages/SystemAdminLayout";
import { SystemAdminDashboardHomePage } from "./pages/SystemAdminDashboardHomePage";
import { SystemAdminDashboardSchoolsPage } from "./pages/SystemAdminDashboardSchoolsPage";
import { SystemAdminDashboardModulesByDataPage } from "./pages/SystemAdminDashboardModulesByDataPage";
import { SystemAdminDashboardUsersPage } from "./pages/SystemAdminDashboardUsersPage";
import { SystemAdminDashboardDemoRequestsPage } from "./pages/SystemAdminDashboardDemoRequestsPage";
import { SystemAdminDashboardSettingsPage } from "./pages/SystemAdminDashboardSettingsPage";
import { AdminDashboardLayout, RequirePermission } from "./pages/AdminDashboardLayout";
import { AdminDashboardHomePage } from "./pages/AdminDashboardHomePage";
import { AdminDashboardSubjectAllocationPage } from "./pages/AdminDashboardSubjectAllocationPage";
import { AdminDashboardSubjectAllocationManagePage } from "./pages/AdminDashboardSubjectAllocationManagePage";
import { AdminDashboardSubjectAllocationClassesPage } from "./pages/AdminDashboardSubjectAllocationClassesPage";
import { AdminDashboardAcademicPage } from "./pages/AdminDashboardAcademicPage";
import { AdminDashboardAcademicExamTypesPage } from "./pages/AdminDashboardAcademicExamTypesPage";
import { AdminDashboardAcademicExamsPage } from "./pages/AdminDashboardAcademicExamsPage";
import { AdminDashboardAcademicExamsByIdMarksPage } from "./pages/AdminDashboardAcademicExamsByIdMarksPage";
import { AdminDashboardAcademicResultsPage } from "./pages/AdminDashboardAcademicResultsPage";
import { AdminDashboardSubjectAllocationTeachersPage } from "./pages/AdminDashboardSubjectAllocationTeachersPage";
import { AdminDashboardUsersPage } from "./pages/AdminDashboardUsersPage";
import { AdminDashboardStudentPage } from "./pages/AdminDashboardStudentPage";
import { AdminDashboardParentPage } from "./pages/AdminDashboardParentPage";
import { AdminDashboardTeacherPage } from "./pages/AdminDashboardTeacherPage";
import { AdminDashboardFinancesPage } from "./pages/AdminDashboardFinancesPage";
import { AdminDashboardRecordFeesPage } from "./pages/AdminDashboardRecordFeesPage";
import { AdminDashboardClassesPage } from "./pages/AdminDashboardClassesPage";
import { AdminDashboardClassLevelDetailsPage } from "./pages/AdminDashboardClassLevelDetailsPage";
import { AdminDashboardAttendancePage } from "./pages/AdminDashboardAttendancePage";
import { AdminDashboardCreateorEditPage } from "./pages/AdminDashboardCreateorEditPage";
import { AdminDashboardSettingsPage } from "./pages/AdminDashboardSettingsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ChatPage } from "./pages/ChatPage";
import { AnnouncementsPage } from "./pages/AnnouncementsPage";
import { ParentDashboardLayout } from "./pages/ParentDashboardLayout";
import { ParentDashboardHomePage } from "./pages/ParentDashboardHomePage";
import { ParentDashboardFeesPage } from "./pages/ParentDashboardFeesPage";
import { ParentDashboardReportsPage } from "./pages/ParentDashboardReportsPage";
import { ParentDashboardAttendancePage } from "./pages/ParentDashboardAttendancePage";
import { ParentDashboardCalendarPage } from "./pages/ParentDashboardCalendarPage";

export function App() {
  return <><ToastContainer position="top-right" autoClose={3e3} hideProgressBar={false} newestOnTop={true} closeOnClick={true} pauseOnFocusLoss={true} draggable={true} pauseOnHover={true} /><BrowserRouter><AuthInterceptor /><Routes><Route path="/privacy" element={<PrivacyPage />} /><Route path="/delete-account" element={<DeleteAccountPage />} /><Route path="/change-password" element={<ChangePasswordPage />} /><Route path="/configuration" element={<ProtectedRoute><ConfigurationPage /></ProtectedRoute>}><Route element={<ConfigurationLayout />}><Route index={true} element={<ConfigurationIndexPage />} /><Route path="class-fees" element={<ClassFeesPage />} /><Route path="grading-scale" element={<GradingScalePage />} /><Route path="finish" element={<FinishPage />} /></Route></Route><Route path="/" element={<LandingPage />} /><Route path="/login" element={<LoginPage />} /><Route path="/set-password" element={<ProtectedRoute><SetPasswordPage /></ProtectedRoute>} /><Route path="/admin-login" element={<Navigate to="/login" replace={true} />} /><Route path="*" element={<Navigate to="/" replace={true} />} /><Route path="/success" element={<SuccessPage />} /><Route path="/system-admin-dashboard" element={<ProtectedRoute><SystemAdminLayout /></ProtectedRoute>}><Route path="/system-admin-dashboard" element={<SystemAdminDashboardHomePage />} /><Route path="/system-admin-dashboard/schools" element={<SystemAdminDashboardSchoolsPage />} /><Route path="/system-admin-dashboard/modules/:data" element={<SystemAdminDashboardModulesByDataPage />} /><Route path="/system-admin-dashboard/users" element={<SystemAdminDashboardUsersPage />} /><Route path="/system-admin-dashboard/demo-requests" element={<SystemAdminDashboardDemoRequestsPage />} /><Route path="/system-admin-dashboard/settings" element={<SystemAdminDashboardSettingsPage />} /></Route><Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboardLayout /></ProtectedRoute>}><Route path="/admin-dashboard" element={<AdminDashboardHomePage />} /><Route path="/admin-dashboard/subject-allocation" element={<RequirePermission need="see_subjects"><AdminDashboardSubjectAllocationPage /></RequirePermission>} /><Route path="/admin-dashboard/subject-allocation/manage" element={<RequirePermission need="manage_subjects"><AdminDashboardSubjectAllocationManagePage /></RequirePermission>} /><Route path="/admin-dashboard/subject-allocation/classes" element={<RequirePermission need="manage_subjects"><AdminDashboardSubjectAllocationClassesPage /></RequirePermission>} /><Route path="/admin-dashboard/academic" element={<RequirePermission need="see_academic"><AdminDashboardAcademicPage /></RequirePermission>} /><Route path="/admin-dashboard/academic/calendar" element={<Navigate to="/admin-dashboard/calendar" replace={true} />} /><Route path="/admin-dashboard/academic/exam-types" element={<RequirePermission need="edit_academic"><AdminDashboardAcademicExamTypesPage /></RequirePermission>} /><Route path="/admin-dashboard/academic/exams" element={<RequirePermission need="see_academic"><AdminDashboardAcademicExamsPage /></RequirePermission>} /><Route path="/admin-dashboard/academic/exams/:id/marks" element={<RequirePermission need="see_academic"><AdminDashboardAcademicExamsByIdMarksPage /></RequirePermission>} /><Route path="/admin-dashboard/academic/results" element={<RequirePermission need="see_academic"><AdminDashboardAcademicResultsPage /></RequirePermission>} /><Route path="/admin-dashboard/subject-allocation/teachers" element={<RequirePermission need="edit_allocations"><AdminDashboardSubjectAllocationTeachersPage /></RequirePermission>} /><Route path="/admin-dashboard/users" element={<RequirePermission need="see_users"><AdminDashboardUsersPage /></RequirePermission>} /><Route path="/admin-dashboard/student" element={<RequirePermission need="edit_users"><AdminDashboardStudentPage /></RequirePermission>} /><Route path="/admin-dashboard/parent" element={<RequirePermission need="edit_users"><AdminDashboardParentPage /></RequirePermission>} /><Route path="/admin-dashboard/teacher" element={<RequirePermission need="edit_users"><AdminDashboardTeacherPage /></RequirePermission>} /><Route path="/admin-dashboard/finances" element={<RequirePermission need="see_finance"><AdminDashboardFinancesPage /></RequirePermission>} /><Route path="/admin-dashboard/record-fees" element={<RequirePermission need="see_finance"><AdminDashboardRecordFeesPage /></RequirePermission>} /><Route path="/admin-dashboard/classes" element={<RequirePermission need="see_classes"><AdminDashboardClassesPage /></RequirePermission>} /><Route path="/admin-dashboard/class-level-details" element={<RequirePermission need="see_classes"><AdminDashboardClassLevelDetailsPage /></RequirePermission>} /><Route path="/admin-dashboard/attendance" element={<RequirePermission need="see_academic"><AdminDashboardAttendancePage /></RequirePermission>} /><Route path="/admin-dashboard/calendar" element={<RequirePermission need="see_academic"><CalendarRoute /></RequirePermission>} /><Route path="/admin-dashboard/createorEdit" element={<RequirePermission need="edit_calendar"><AdminDashboardCreateorEditPage /></RequirePermission>} /><Route path="/admin-dashboard/settings" element={<RequirePermission need="see_settings"><AdminDashboardSettingsPage /></RequirePermission>} /><Route path="/admin-dashboard/profile" element={<ProfilePage />} /><Route path="/admin-dashboard/chat" element={<ChatPage />} /><Route path="/admin-dashboard/announcements" element={<AnnouncementsPage />} /></Route><Route path="/parent-dashboard" element={<ProtectedRoute><ParentDashboardLayout /></ProtectedRoute>}><Route path="/parent-dashboard" element={<ParentDashboardHomePage />} /><Route path="/parent-dashboard/fees" element={<ParentDashboardFeesPage />} /><Route path="/parent-dashboard/reports" element={<ParentDashboardReportsPage />} /><Route path="/parent-dashboard/attendance" element={<ParentDashboardAttendancePage />} /><Route path="/parent-dashboard/calendar" element={<ParentDashboardCalendarPage />} /><Route path="/parent-dashboard/profile" element={<ProfilePage />} /><Route path="/parent-dashboard/chat" element={<ChatPage />} /><Route path="/parent-dashboard/announcements" element={<AnnouncementsPage />} /></Route><Route path="/teacher-dashboard" element={<Navigate to="/admin-dashboard" replace={true} />} /></Routes></BrowserRouter></>;
}

export function AuthInterceptor() {
  const a = useNavigate();
  React.useEffect(() => {
    const n = axios.interceptors.response.use(r => r, r => {
      const o = r.config?.url || "";
      const c = o.includes("/api/auth/login") || o.includes("/api/auth/change-password") || o.includes("/api/public/");
      if (r.response && r.response.status === 401 && !c) {
        localStorage.removeItem("user");
        localStorage.removeItem("admin");
        localStorage.removeItem("token");
        localStorage.removeItem("mustChangePassword");
        a("/login", {
          replace: true
        });
      }
      return Promise.reject(r);
    });
    return () => axios.interceptors.response.eject(n);
  }, [a]);
  return null;
}
