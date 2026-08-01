"use client";

import AdminHeader from "@/layout/AdminHeader";
import AdminSidebar from "@/layout/AdminSidebar";
import { SidebarProvider } from "@/layout/SidebarContext";

function AdminShellContent({ children, title }) {
  return (
    <div className="admin-page">
      <div className="admin-layout">
        <AdminSidebar />
        <main className="admin-main">
          <AdminHeader title={title} />
          <div className="admin-content">{children}</div>
          <footer className="add-student-footer">
            © 2026 EduManage System. All rights reserved. <br />
            Developed by Golam Azizul Hakim
          </footer>
        </main>
      </div>
    </div>
  );
}

export default function AdminShell({ children, title = "Dashboard" }) {
  return (
    <SidebarProvider>
      <AdminShellContent title={title}>{children}</AdminShellContent>
    </SidebarProvider>
  );
}
