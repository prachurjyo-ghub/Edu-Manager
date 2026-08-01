"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HiOutlineAcademicCap,
  HiOutlineBell,
  HiOutlineCalendar,
  HiOutlineCash,
  HiOutlineClipboardList,
  HiOutlineHome,
  HiOutlineUserCircle,
  HiOutlineX,
} from "react-icons/hi";

import { useAuth } from "@/components/auth/AuthProvider";
import { fullName } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Home", icon: HiOutlineHome },
  { href: "/attendance", label: "Attendance", icon: HiOutlineCalendar },
  { href: "/fees", label: "Fees", icon: HiOutlineCash },
  { href: "/results", label: "Results", icon: HiOutlineClipboardList },
  { href: "/notices", label: "Notices", icon: HiOutlineBell },
  { href: "/profile", label: "Profile", icon: HiOutlineUserCircle },
];

export default function StudentSidebar({ open, onClose }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const name = fullName(user?.firstName, user?.lastName) || user?.name || "Student";

  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-[2px] transition-opacity md:hidden"
          onClick={onClose}
        />
      ) : null}

      <aside className={`portal-sidebar ${open ? "is-open" : ""}`}>
        <div className="flex items-start justify-between gap-2 px-2">
          <div>
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
              <HiOutlineAcademicCap className="h-6 w-6" />
            </div>
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
              EduManage
            </p>
            <p className="mt-1 text-xs text-teal-100/80">Student portal</p>
          </div>
          <button
            type="button"
            className="rounded-lg p-1 text-white/80 hover:bg-white/10 md:hidden"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <HiOutlineX className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`portal-nav-link ${active ? "is-active" : ""}`}
                onClick={onClose}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="rounded-2xl bg-white/10 p-3 text-sm">
          <p className="font-semibold text-white">{name}</p>
          <p className="mt-0.5 truncate text-teal-100/80">{user?.studentId}</p>
          <p className="mt-1 truncate text-xs text-teal-100/70">{user?.batchName || "No batch"}</p>
        </div>
      </aside>
    </>
  );
}
