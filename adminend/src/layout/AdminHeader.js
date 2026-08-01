"use client";

import Image from "next/image";
import { HiOutlineBars3, HiOutlineBell } from "react-icons/hi2";

import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/layout/SidebarContext";

export default function AdminHeader({ title }) {
  const { user } = useAuth();
  const { toggle } = useSidebar();

  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <Button
          className="admin-mobile-menu-btn"
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Open menu"
          onClick={toggle}
        >
          <HiOutlineBars3 size={22} />
        </Button>
        <h2>{title}</h2>
      </div>
      <div className="admin-header-right">
        <Button className="admin-notification-btn" type="button" variant="ghost" size="icon">
          <HiOutlineBell size={20} />
          <span className="admin-notification-dot" />
        </Button>
        <div className="admin-header-divider" />
        <div className="admin-user">
          <div className="admin-user-info">
            <p className="admin-user-name">{user?.name || "Admin"}</p>
            <p className="admin-user-role">
              {user?.kind === "teacher" ? "Teacher" : "Administrator"}
            </p>
          </div>
          <div className="admin-avatar">
            <Image src="/mentor_6854607.png" alt="Admin" width={40} height={40} />
          </div>
        </div>
      </div>
    </header>
  );
}
