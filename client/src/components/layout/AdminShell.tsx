import { Outlet } from "react-router-dom";
import { AdminSidebar } from "../sidebar/AdminSidebar";
import { AIChatWidget } from "../common/AIChatWidget";

export function AdminShell() {
  return (
    <div className="flex min-h-screen bg-surface-50">
      <AdminSidebar />
      <div className="flex-1 overflow-y-auto pt-16 lg:pt-0">
        <Outlet />
      </div>
      <AIChatWidget />
    </div>
  );
}
