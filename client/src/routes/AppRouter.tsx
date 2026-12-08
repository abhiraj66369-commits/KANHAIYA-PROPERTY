import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppShell } from "../components/layout/AppShell";
import { AdminShell } from "../components/layout/AdminShell";
import { ProtectedRoute } from "./ProtectedRoute";
import { AdminRoute } from "./AdminRoute";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { VerifyOtpPage } from "../pages/VerifyOtpPage";
import { GoogleCallbackPage } from "../pages/GoogleCallbackPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { PhasePlaceholder } from "../pages/PhasePlaceholder";
import { DashboardPage } from "../pages/DashboardPage";
import { RateCalculatorPage } from "../pages/RateCalculatorPage";
import { LandRecordsPage } from "../pages/LandRecordsPage";
import { PropertyRegistrationPage } from "../pages/PropertyRegistrationPage";
import { AdminDashboardPage } from "../pages/admin/AdminDashboardPage";
import { UserManagementPage } from "../pages/admin/UserManagementPage";
import { PropertyManagementPage } from "../pages/admin/PropertyManagementPage";
import { DocumentVerificationPage } from "../pages/admin/DocumentVerificationPage";
import { AuditLogsPage } from "../pages/admin/AuditLogsPage";
import { AiChatLogsPage } from "../pages/admin/AiChatLogsPage";
import { LandRecordsAdminPage } from "../pages/admin/LandRecordsAdminPage";
import { ApplicationDetailPage } from "../pages/ApplicationDetailPage";
import { BlogListPage } from "../pages/BlogListPage";
import { BlogDetailPage } from "../pages/BlogDetailPage";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage";
import { ProfilePage } from "../pages/ProfilePage";
import { ContactUsPage } from "../pages/ContactUsPage";
import { AdminBlogPage } from "../pages/admin/AdminBlogPage";

// Remaining placeholder: none left in this batch.
const p = (title: string, description: string, phase: string) => (
  <PhasePlaceholder title={title} description={description} phase={phase} />
);

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/verify-otp", element: <VerifyOtpPage /> },
      { path: "/oauth/callback", element: <GoogleCallbackPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
      { path: "/dashboard", element: <ProtectedRoute><DashboardPage /></ProtectedRoute> },
      { path: "/property-registration", element: <ProtectedRoute><PropertyRegistrationPage /></ProtectedRoute> },
      { path: "/rate-calculator", element: <RateCalculatorPage /> },
      { path: "/land-records", element: <LandRecordsPage /> },
      { path: "/e-services", element: p("E-Services", "Use My Applications on your Dashboard to track a specific application, pay fees, book appointments, and download certificates.", "now") },
      {
        path: "/applications/:id",
        element: <ProtectedRoute><ApplicationDetailPage /></ProtectedRoute>,
      },
      { path: "/blog", element: <BlogListPage /> },
      { path: "/blog/:slug", element: <BlogDetailPage /> },
      { path: "/contact", element: <ContactUsPage /> },
      { path: "/profile", element: <ProtectedRoute><ProfilePage /></ProtectedRoute> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <AdminRoute>
          <AdminShell />
        </AdminRoute>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: "users", element: <UserManagementPage /> },
      { path: "properties", element: <PropertyManagementPage /> },
      { path: "documents", element: <DocumentVerificationPage /> },
      { path: "blog", element: <AdminBlogPage /> },
      { path: "land-records", element: <LandRecordsAdminPage /> },
      { path: "ai-chat-logs", element: <AiChatLogsPage /> },
      { path: "audit-logs", element: <AuditLogsPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
