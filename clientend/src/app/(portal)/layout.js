"use client";

import { AuthProvider } from "@/components/auth/AuthProvider";
import StudentShell from "@/layout/StudentShell";

export default function PortalLayout({ children }) {
  return (
    <AuthProvider>
      <StudentShell>{children}</StudentShell>
    </AuthProvider>
  );
}
