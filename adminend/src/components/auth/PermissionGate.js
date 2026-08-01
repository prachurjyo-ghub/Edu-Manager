"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { useAuth } from "@/components/auth/AuthProvider";
import { hasPermission } from "@/lib/permissions";

const ROUTE_PERMISSIONS = [
  { prefix: "/dashboard", permission: "dashboard" },
  { prefix: "/students", permission: "students" },
  { prefix: "/batches", permission: "batches" },
  { prefix: "/attendance", permission: "attendance" },
  { prefix: "/payments", permission: "payments" },
  { prefix: "/fees/", permission: "payments" }, // collect fee pages
  { prefix: "/fees", permission: "fees" },
  { prefix: "/exams", permission: "exams" },
  { prefix: "/notices", permission: "notices" },
  { prefix: "/teachers", permission: null, adminOnly: true },
];

function permissionForPath(pathname) {
  const match = ROUTE_PERMISSIONS.find((item) => {
    if (item.prefix.endsWith("/")) {
      return pathname.startsWith(item.prefix);
    }
    return pathname === item.prefix || pathname.startsWith(`${item.prefix}/`);
  });
  return match || null;
}

export default function PermissionGate({ children }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading || !user) return;

    const rule = permissionForPath(pathname);
    if (!rule) return;

    if (rule.adminOnly && user.kind === "teacher") {
      toast.error("Only admin can access this page");
      router.replace("/dashboard");
      return;
    }

    if (rule.permission && !hasPermission(user, rule.permission)) {
      toast.error("You do not have access to this section");
      const fallback = hasPermission(user, "dashboard") ? "/dashboard" : "/";
      router.replace(fallback);
    }
  }, [loading, user, pathname, router]);

  return children;
}
