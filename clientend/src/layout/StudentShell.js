"use client";

import { useState } from "react";

import StudentHeader from "@/layout/StudentHeader";
import StudentSidebar from "@/layout/StudentSidebar";

export default function StudentShell({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="portal-shell">
      <StudentSidebar open={open} onClose={() => setOpen(false)} />
      <div className="portal-main">
        <StudentHeader onMenu={() => setOpen(true)} />
        {children}
      </div>
    </div>
  );
}
