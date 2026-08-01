"use client";

import { useEffect, useState } from "react";

import Container from "@/components/Container";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";

function StatusPill({ status }) {
  return <span className={`status-pill status-${status}`}>{status}</span>;
}

export default function AttendancePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/student/attendance", { token: getToken() })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary || {};

  return (
    <Container>
      <div className="mb-6 animate-rise">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
          Attendance
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Your marked days for the enrolled batch.
        </p>
      </div>

      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{error}</p>
      ) : null}

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        {[
          { label: "Rate", value: summary.rate != null ? `${summary.rate}%` : "—" },
          { label: "Present", value: summary.present ?? 0 },
          { label: "Late", value: summary.late ?? 0 },
          { label: "Absent", value: summary.absent ?? 0 },
        ].map((item) => (
          <div key={item.label} className="stat-tile">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{item.label}</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold">
              {loading ? "…" : item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-teal-50/80 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={2} className="px-4 py-8 text-center text-slate-500">
                    Loading…
                  </td>
                </tr>
              ) : (data?.records || []).length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-8 text-center text-slate-500">
                    No attendance records yet.
                  </td>
                </tr>
              ) : (
                data.records.map((row) => (
                  <tr key={row.date} className="border-t border-slate-100">
                    <td className="px-4 py-3 text-slate-800">{row.date}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={row.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Container>
  );
}
