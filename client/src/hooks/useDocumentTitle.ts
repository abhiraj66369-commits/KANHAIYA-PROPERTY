import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ROUTE_TITLES: Record<string, string> = {
  "/": "Home — KANHAIYA Property Registration Portal",
  "/login": "Login — KANHAIYA Property Registration",
  "/register": "Register — KANHAIYA Property Registration",
  "/verify-otp": "Verify OTP — KANHAIYA Property Registration",
  "/oauth/callback": "Google Sign-In — KANHAIYA Property Registration",
  "/forgot-password": "Forgot Password — KANHAIYA Property Registration",
  "/dashboard": "Dashboard — KANHAIYA Property Registration",
  "/property-registration": "Property Registration — KANHAIYA",
  "/rate-calculator": "Rate & Stamp Duty Calculator — KANHAIYA",
  "/land-records": "Bihar Land Records (Bihar Bhumi) — KANHAIYA",
  "/e-services": "Bihar E-Services Hub — KANHAIYA",
  "/e-services/stamp-duty": "Stamp Duty Calculator — KANHAIYA",
  "/e-services/document-verification": "Document Image Verification — KANHAIYA",
  "/e-services/appointments": "Office Appointments — KANHAIYA",
  "/e-services/track-application": "Application & Response Tracker — KANHAIYA",
  "/e-services/certificates": "Download Certificates — KANHAIYA",
  "/e-services/mutation": "Dakhil-Kharij (Mutation) Guide — KANHAIYA",
  "/e-services/property-tax": "Bhu-Lagan Tax Payment — KANHAIYA",
  "/mutation-request": "Mutation (Dakhil-Kharij) — KANHAIYA",
  "/property-tax": "Bhu-Lagan Payment — KANHAIYA",
  "/property-info": "Property Registration Guide — KANHAIYA",
  "/applications": "My Applications — KANHAIYA",
  "/blog": "Property Blog & Guides — KANHAIYA",
  "/help/user-guide": "User Guide — KANHAIYA Help Center",
  "/help/faq": "FAQs — KANHAIYA Help Center",
  "/help/videos": "Video Tutorials — KANHAIYA Help Center",
  "/help/desk": "Helpdesk & Support — KANHAIYA",
  "/contact": "Contact Us — KANHAIYA Property Registration",
  "/profile": "My Profile — KANHAIYA",
  "/privacy": "Privacy Policy — KANHAIYA",
  "/terms": "Terms of Service — KANHAIYA",
  "/disclaimer": "Portal Disclaimer — KANHAIYA",
  "/accessibility": "Accessibility Statement — KANHAIYA",
  "/screen-reader": "Screen Reader Access — KANHAIYA",
  "/admin": "Admin Dashboard — KANHAIYA Admin Panel",
  "/admin/users": "User Management — KANHAIYA Admin Panel",
  "/admin/properties": "Property & Application Review — KANHAIYA Admin Panel",
  "/admin/documents": "Document Image Verification — KANHAIYA Admin Panel",
  "/admin/blog": "Blog Management — KANHAIYA Admin Panel",
  "/admin/land-records": "Land Records Logs — KANHAIYA Admin Panel",
  "/admin/ai-chat-logs": "AI Chat Logs — KANHAIYA Admin Panel",
  "/admin/audit-logs": "Audit Logs — KANHAIYA Admin Panel",
};

export function useRouteDocumentTitle(customTitle?: string) {
  const { pathname } = useLocation();

  useEffect(() => {
    if (customTitle) {
      document.title = customTitle;
      return;
    }
    const matched =
      ROUTE_TITLES[pathname] ??
      (pathname.startsWith("/blog/")
        ? "Article — KANHAIYA Blog"
        : pathname.startsWith("/applications/")
          ? "Application Response Tracker — KANHAIYA"
          : pathname.startsWith("/admin")
            ? "Admin Panel — KANHAIYA"
            : "KANHAIYA — Property Registration Portal");
    document.title = matched;
  }, [pathname, customTitle]);
}

