import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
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
import { AdminEnquiriesCmsPage } from "../pages/admin/AdminEnquiriesCmsPage";
import {
  AppointmentsHubPage,
  BiharServiceGuidePage,
  CertificatesHubPage,
  DocumentVerificationStatusPage,
  EServicesHubPage,
  TrackApplicationPage,
} from "../pages/EServicesPages";
import {
  FaqPage,
  HelpdeskPage,
  LegalInfoPage,
  UserGuidePage,
  VideoTutorialsPage,
} from "../pages/HelpPages";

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
      { path: "/e-services", element: <EServicesHubPage /> },
      { path: "/e-services/stamp-duty", element: <RateCalculatorPage /> },
      { path: "/e-services/document-verification", element: <DocumentVerificationStatusPage /> },
      { path: "/e-services/appointments", element: <AppointmentsHubPage /> },
      { path: "/e-services/track-application", element: <TrackApplicationPage /> },
      { path: "/e-services/certificates", element: <CertificatesHubPage /> },
      { path: "/e-services/mutation", element: <BiharServiceGuidePage mode="mutation" /> },
      { path: "/e-services/property-tax", element: <BiharServiceGuidePage mode="tax" /> },
      { path: "/mutation-request", element: <BiharServiceGuidePage mode="mutation" /> },
      { path: "/property-tax", element: <BiharServiceGuidePage mode="tax" /> },
      { path: "/property-info", element: <BiharServiceGuidePage mode="info" /> },
      { path: "/applications", element: <ProtectedRoute><TrackApplicationPage /></ProtectedRoute> },
      {
        path: "/applications/:id",
        element: <ProtectedRoute><ApplicationDetailPage /></ProtectedRoute>,
      },
      { path: "/blog", element: <BlogListPage /> },
      { path: "/blog/:slug", element: <BlogDetailPage /> },
      { path: "/help/user-guide", element: <UserGuidePage /> },
      { path: "/help/faq", element: <FaqPage /> },
      { path: "/help/videos", element: <VideoTutorialsPage /> },
      { path: "/help/desk", element: <HelpdeskPage /> },
      { path: "/help/contact", element: <Navigate to="/contact" replace /> },
      { path: "/contact", element: <ContactUsPage /> },
      { path: "/profile", element: <ProtectedRoute><ProfilePage /></ProtectedRoute> },
      {
        path: "/privacy",
        element: (
          <LegalInfoPage
            title="Privacy Policy"
            summary="KANHAIYA collects citizen registration details and property document images strictly for property verification and registry workflows. Uploaded images are securely stored on Cloudinary and personal records on PostgreSQL."
          />
        ),
      },
      {
        path: "/terms",
        element: (
          <LegalInfoPage
            title="Terms of Service"
            summary="By using KANHAIYA Property Registration Portal, applicants confirm that all submitted property information and uploaded document images are authentic and accurate."
          />
        ),
      },
      {
        path: "/disclaimer",
        element: (
          <LegalInfoPage
            title="Portal Disclaimer"
            summary="KANHAIYA provides digital property workflow assistance and direct reference links to official Bihar Bhumi Government portals. Final statutory revenue records are governed by the Department of Revenue & Land Reforms, Government of Bihar."
          />
        ),
      },
      {
        path: "/accessibility",
        element: (
          <LegalInfoPage
            title="Accessibility Statement"
            summary="KANHAIYA is committed to accessible digital public services with keyboard navigation, clear contrast, and mobile-friendly layouts across all devices."
          />
        ),
      },
      {
        path: "/screen-reader",
        element: (
          <LegalInfoPage
            title="Screen Reader Access"
            summary="All interactive pages, navigation menus, and forms include semantic landmarks and descriptive ARIA labels for screen reader compatibility."
          />
        ),
      },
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
      { path: "enquiries", element: <AdminEnquiriesCmsPage /> },
      { path: "land-records", element: <LandRecordsAdminPage /> },
      { path: "ai-chat-logs", element: <AiChatLogsPage /> },
      { path: "audit-logs", element: <AuditLogsPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
