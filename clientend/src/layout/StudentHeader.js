"use client";

import { HiOutlineLogout, HiOutlineMenuAlt2 } from "react-icons/hi";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/AuthProvider";
import { fullName } from "@/lib/utils";

export default function StudentHeader({ onMenu }) {
  const { user, logout } = useAuth();
  const name = fullName(user?.firstName, user?.lastName) || "Student";

  return (
    <header className="mb-6 flex items-center justify-between gap-3 animate-fade">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-teal-100 bg-white/80 text-teal-800 shadow-sm transition hover:bg-white md:hidden"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <HiOutlineMenuAlt2 className="h-5 w-5" />
        </button>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-teal-700/70">
            Welcome back
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {name}
          </h1>
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={logout}>
        <HiOutlineLogout className="h-4 w-4" />
        Sign out
      </Button>
    </header>
  );
}
