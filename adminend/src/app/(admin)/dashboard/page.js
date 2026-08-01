"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  HiOutlineClipboardDocumentCheck,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineUserPlus,
  HiOutlineCalendarDays,
  HiOutlineCreditCard,
  HiOutlineRectangleStack,
  HiOutlineBell,
} from "react-icons/hi2";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatsSkeleton, TableSkeleton } from "@/components/ui/skeleton";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatCurrency, fullName } from "@/lib/utils";

const QUICK = [
  { href: "/students/new", label: "Add Student", icon: HiOutlineUserPlus, primary: true },
  { href: "/attendance", label: "Attendance", icon: HiOutlineCalendarDays },
  { href: "/payments", label: "Payments", icon: HiOutlineCreditCard },
  { href: "/batches/new", label: "New Batch", icon: HiOutlineRectangleStack },
  { href: "/notices", label: "Post Notice", icon: HiOutlineBell },
  { href: "/exams", label: "Exams", icon: HiOutlineClipboardDocumentCheck },
];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/dashboard", { token: getToken() })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};

  return (
    <AdminShell title="Dashboard">
      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      {loading ? (
        <StatsSkeleton />
      ) : (
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div className="admin-stat-header">
              <div className="admin-stat-icon primary">
                <HiOutlineUserPlus size={22} />
              </div>
              <Badge variant="success">Live</Badge>
            </div>
            <p className="admin-stat-label">Total Students</p>
            <h3 className="admin-stat-value">{stats.students ?? 0}</h3>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-header">
              <div className="admin-stat-icon purple">
                <HiOutlineRectangleStack size={22} />
              </div>
              <Badge variant="muted">Active</Badge>
            </div>
            <p className="admin-stat-label">Active Batches</p>
            <h3 className="admin-stat-value">{stats.activeBatches ?? 0}</h3>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-header">
              <div className="admin-stat-icon amber">
                <HiOutlineCalendarDays size={22} />
              </div>
              <Badge variant="success">Live</Badge>
            </div>
            <p className="admin-stat-label">Today&apos;s Attendance</p>
            <h3 className="admin-stat-value">{stats.attendanceToday ?? 0}%</h3>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-header">
              <div className="admin-stat-icon red">
                <HiOutlineCreditCard size={22} />
              </div>
              <Badge variant="destructive">Pending</Badge>
            </div>
            <p className="admin-stat-label">Fees Due</p>
            <h3 className="admin-stat-value">{formatCurrency(stats.feesDue ?? 0)}</h3>
          </div>
        </div>
      )}

      <section className="mt-8">
        <h4 className="admin-section-title">Quick Actions</h4>
        <div className="admin-actions-grid">
          {QUICK.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-action-btn ${item.primary ? "primary" : "secondary"}`}
                style={{ textDecoration: "none", color: item.primary ? undefined : "inherit" }}
              >
                <Icon size={22} />
                <span className="admin-action-label">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="admin-content-grid mt-8">
        <div className="admin-table-card">
          <div className="admin-table-header">
            <h4>Recently Enrolled Students</h4>
            <Link className="admin-table-link" href="/students">
              View All
            </Link>
          </div>
          {loading ? (
            <TableSkeleton rows={4} cols={4} />
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Batch</th>
                    <th>Date Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recentStudents || []).length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center", padding: "1.5rem", color: "var(--slate-400)" }}>
                        No students yet
                      </td>
                    </tr>
                  ) : (
                    data.recentStudents.map((s) => (
                      <tr key={s._id}>
                        <td>{fullName(s.firstName, s.lastName)}</td>
                        <td>{s.batchName || "—"}</td>
                        <td>{s.admissionDate || s.createdAt?.slice?.(0, 10) || "—"}</td>
                        <td>
                          <Badge variant="success">{s.status || "Active"}</Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="admin-exams-card">
          <div className="admin-exams-header">
            <h4>Upcoming Exams</h4>
          </div>
          <div className="admin-exams-list">
            {loading ? (
              <TableSkeleton rows={3} cols={1} />
            ) : (data?.upcomingExams || []).length === 0 ? (
              <p style={{ color: "var(--slate-400)", fontSize: "0.875rem" }}>No upcoming exams</p>
            ) : (
              data.upcomingExams.map((exam) => (
                <div key={exam._id} className="mb-3">
                  <strong>{exam.name}</strong>
                  <div className="text-sm text-slate-500">
                    {exam.batch || "—"} · {exam.date || "TBD"}
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="admin-exams-footer">
            <Button asChild variant="outline">
              <Link href="/exams">View Exam Schedule</Link>
            </Button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
