"use client";

import { useEffect, useState } from "react";

import Container from "@/components/Container";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function FeesPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/student/fees", { token: getToken() })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary || {};

  return (
    <Container>
      <div className="mb-6 animate-rise">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
          Fees & payments
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Monthly fee status and payment history.
        </p>
      </div>

      {error ? (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{error}</p>
      ) : null}

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Monthly fee", value: formatCurrency(summary.monthlyFee) },
          { label: `Due · ${summary.currentMonth || "This month"}`, value: formatCurrency(summary.dueThisMonth) },
          { label: "Paid this month", value: formatCurrency(summary.paidThisMonth) },
          { label: "Total paid", value: formatCurrency(summary.totalPaid) },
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
                <th className="px-4 py-3 font-semibold">Month</th>
                <th className="px-4 py-3 font-semibold">Payable</th>
                <th className="px-4 py-3 font-semibold">Paid</th>
                <th className="px-4 py-3 font-semibold">Due</th>
                <th className="px-4 py-3 font-semibold">Method</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Loading…
                  </td>
                </tr>
              ) : (data?.payments || []).length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No payments recorded yet.
                  </td>
                </tr>
              ) : (
                data.payments.map((row) => (
                  <tr key={row._id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{row.month || "—"}</td>
                    <td className="px-4 py-3">{formatCurrency(row.payable)}</td>
                    <td className="px-4 py-3">{formatCurrency(row.paid)}</td>
                    <td className="px-4 py-3">{formatCurrency(row.due)}</td>
                    <td className="px-4 py-3">{row.method || "—"}</td>
                    <td className="px-4 py-3">{formatDate(row.paidAt)}</td>
                    <td className="px-4 py-3">
                      <span className={`status-pill status-${row.status}`}>{row.status}</span>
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
