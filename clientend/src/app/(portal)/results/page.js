"use client";

import { useEffect, useState } from "react";

import Container from "@/components/Container";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";

export default function ResultsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/student/results", { token: getToken() })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary || {};

  return (
    <Container>
      <div className="mb-6 animate-rise">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
          Exam results
        </h2>
        <p className="mt-1 text-sm text-slate-500">Marks, grades, and pass/fail status.</p>
      </div>

      {error ? (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{error}</p>
      ) : null}

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        {[
          { label: "Exams", value: summary.total ?? 0 },
          { label: "Passed", value: summary.passed ?? 0 },
          { label: "Failed", value: summary.failed ?? 0 },
          { label: "Avg marks", value: summary.averageMarks ?? "—" },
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
                <th className="px-4 py-3 font-semibold">Exam</th>
                <th className="px-4 py-3 font-semibold">Subject</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Marks</th>
                <th className="px-4 py-3 font-semibold">Grade</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Loading…
                  </td>
                </tr>
              ) : (data?.results || []).length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No results published yet.
                  </td>
                </tr>
              ) : (
                data.results.map((row) => (
                  <tr key={`${row.examId}-${row.savedAt}`} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium text-slate-800">{row.examName}</td>
                    <td className="px-4 py-3">{row.subject || "—"}</td>
                    <td className="px-4 py-3">{row.date || "—"}</td>
                    <td className="px-4 py-3">
                      {row.marks}/{row.fullMarks}
                    </td>
                    <td className="px-4 py-3">{row.grade}</td>
                    <td className="px-4 py-3">
                      <span className={`status-pill status-${row.status}`}>{row.status}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{row.remarks || "—"}</td>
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
