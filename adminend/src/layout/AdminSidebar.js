"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HiOutlineAcademicCap,
  HiOutlineBell,
  HiOutlineCalendarDays,
  HiOutlineClipboardDocumentCheck,
  HiOutlineCog6Tooth,
  HiOutlineBanknotes,
  HiOutlineHome,
  HiOutlineArrowRightOnRectangle,
  HiOutlineRectangleStack,
  HiOutlineUserGroup,
  HiOutlineUsers,
  HiOutlineCreditCard,
} from "react-icons/hi2";

import { useAuth } from "@/components/auth/AuthProvider";
import { useSidebar } from "@/layout/SidebarContext";
import { hasPermission } from "@/lib/permissions";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: HiOutlineHome, permission: "dashboard" },
  { href: "/students", label: "Students", icon: HiOutlineUsers, permission: "students" },
  { href: "/batches", label: "Batches", icon: HiOutlineRectangleStack, permission: "batches" },
  { href: "/attendance", label: "Attendance", icon: HiOutlineCalendarDays, permission: "attendance" },
  { href: "/payments", label: "Payments", icon: HiOutlineCreditCard, permission: "payments" },
  { href: "/fees", label: "Fees", icon: HiOutlineBanknotes, permission: "fees" },
  { href: "/exams", label: "Exams", icon: HiOutlineClipboardDocumentCheck, permission: "exams" },
  { href: "/teachers", label: "Teachers", icon: HiOutlineUserGroup, adminOnly: true },
  { href: "/notices", label: "Notices", icon: HiOutlineBell, permission: "notices" },
];

function isActive(pathname, href) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { open, close } = useSidebar();
  const isAdmin = user?.kind !== "teacher";

  const visibleNav = NAV.filter((item) => {
    if (item.adminOnly) return isAdmin;
    if (!item.permission) return true;
    return hasPermission(user, item.permission);
  });

  return (
    <>
      <aside className={cn("admin-sidebar", open && "open")}>
        <div className="admin-sidebar-header">
          <Link
            href="/dashboard"
            className="admin-sidebar-logo"
            style={{ textDecoration: "none", color: "white" }}
            onClick={close}
          >
            <HiOutlineAcademicCap size={22} />
          </Link>
          <Link href="/dashboard" style={{ textDecoration: "none", color: "inherit" }} onClick={close}>
            <h1 className="admin-sidebar-title">EduManage</h1>
            <p className="admin-sidebar-subtitle">{isAdmin ? "Admin Portal" : "Teacher Portal"}</p>
          </Link>
        </div>
        <nav className="admin-nav">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn("admin-nav-item", active && "active")}
                onClick={close}
              >
                <Icon size={20} className="shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="admin-sidebar-footer">
          {isAdmin ? (
            <a className="admin-nav-item" href="#">
              <HiOutlineCog6Tooth size={20} />
              <span>Settings</span>
            </a>
          ) : null}
          <button
            type="button"
            className="admin-nav-item"
            onClick={logout}
            style={{
              width: "100%",
              background: "none",
              border: "none",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <HiOutlineArrowRightOnRectangle size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <div
        className="admin-mobile-overlay"
        aria-hidden={!open}
        onClick={close}
        style={{ display: open ? "block" : undefined }}
      />
    </>
  );
}
