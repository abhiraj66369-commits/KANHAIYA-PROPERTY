import { Outlet } from "react-router-dom";
import { Navbar } from "../navbar/Navbar";
import { Footer } from "../footer/Footer";
import { AIChatWidget } from "../common/AIChatWidget";
import { useRouteDocumentTitle } from "../../hooks/useDocumentTitle";

export function AppShell() {
  useRouteDocumentTitle();
  return (
    <div className="flex min-h-screen flex-col bg-surface-50">
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <AIChatWidget />
    </div>
  );
}
