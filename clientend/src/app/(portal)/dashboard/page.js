"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  HiOutlineBell,
  HiOutlineCalendar,
  HiOutlineCash,
  HiOutlineClipboardList,
} from "react-icons/hi";

import Container from "@/components/Container";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatCurrency, formatDate } from "@/lib/utils";

function StatusPill({ status }) {
  const key = String(status || "").replace(/\s/g, "");
  return <span className={`status-pill status-${key}`}>{status}</span>;
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/student/dashboard", { token: getToken() })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Container>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-tile h-28 animate-pulse bg-white/60" />
          ))}
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{error}</p>
      </Container>
    );
  }

  const stats = data?.stats || {};
  const batch = data?.batch;

  return (
    <Container>
      <div className="space-y-6">
        <section className="panel animate-rise overflow-hidden p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-teal-700">Today at a glance</p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
                {batch?.name || "Your coaching hub"}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-500">
                {batch?.subject
                  ? `${batch.subject}${batch.teacher ? ` · ${batch.teacher}` : ""}`
                  : "Track attendance, fees, exam results, and notices from your center."}
              </p>
            </div>
            {batch?.days?.length ? (
              <div className="rounded-2xl bg-teal-50 px-4 py-3 text-sm text-teal-900">
                <p className="font-semibold">{batch.days.join(", ")}</p>
                <p className="text-teal-700/80">
                  {batch.startTime || "—"} – {batch.endTime || "—"}
                  {batch.room ? ` · ${batch.room}` : ""}
                </p>
              </div>
            ) : null}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Attendance",
              value: stats.attendanceRate != null ? `${stats.attendanceRate}%` : "—",
              hint: `${stats.present || 0} present · ${stats.absent || 0} absent`,
              icon: HiOutlineCalendar,
              href: "/attendance",
            },
            {
              label: "Due this month",
              value: formatCurrency(stats.currentMonthDue),
              hint: stats.currentMonth || "This month",
              icon: HiOutlineCash,
              href: "/fees",
            },
            {
              label: "Exams recorded",
              value: stats.examsTaken ?? 0,
              hint: "View marks & grades",
              icon: HiOutlineClipboardList,
              href: "/results",
            },
            {
              label: "Notices",
              value: stats.noticesCount ?? 0,
              hint: "Latest from admin",
              icon: HiOutlineBell,
              href: "/notices",
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="stat-tile group block transition duration-200 hover:-translate-y-1 hover:border-teal-300"
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">{item.label}</span>
                  <Icon className="h-5 w-5 text-teal-700 transition group-hover:scale-110" />
                </div>
                <p className="font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{item.hint}</p>
              </Link>
            );
          })}
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="panel p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Recent attendance</h3>
              <Link href="/attendance" className="text-sm font-medium text-teal-700 hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-2">
              {(data?.recentAttendance || []).length === 0 ? (
                <p className="text-sm text-slate-500">No attendance marked yet.</p>
              ) : (
                data.recentAttendance.map((row) => (
                  <div
                    key={row.date}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5"
                  >
                    <span className="text-sm text-slate-700">{row.date}</span>
                    <StatusPill status={row.status} />
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Latest results</h3>
              <Link href="/results" className="text-sm font-medium text-teal-700 hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-2">
              {(data?.recentResults || []).length === 0 ? (
                <p className="text-sm text-slate-500">No exam results yet.</p>
              ) : (
                data.recentResults.map((row) => (
                  <div
                    key={`${row.examId}-${row.savedAt}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">{row.examName}</p>
                      <p className="text-xs text-slate-500">
                        {row.subject} · {row.marks}/{row.fullMarks}
                      </p>
                    </div>
                    <StatusPill status={row.status} />
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Notices</h3>
            <Link href="/notices" className="text-sm font-medium text-teal-700 hover:underline">
              All notices
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {(data?.recentNotices || []).length === 0 ? (
              <p className="text-sm text-slate-500">No notices for your batch.</p>
            ) : (
              data.recentNotices.map((notice) => (
                <article key={notice._id} className="rounded-xl border border-teal-50 bg-teal-50/40 p-4">
                  <h4 className="font-semibold text-slate-900">{notice.title}</h4>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{notice.body}</p>
                  <p className="mt-2 text-xs text-slate-400">{formatDate(notice.createdAt)}</p>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </Container>
  );
}
