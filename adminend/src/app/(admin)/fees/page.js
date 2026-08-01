"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HiOutlineBanknotes } from "react-icons/hi2";
import { toast } from "sonner";

import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/skeleton";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatCurrency } from "@/lib/utils";

export default function FeesPage() {
  const [dueList, setDueList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest("/fees/summary", { token: getToken() })
      .then((res) => setDueList(res.data.dueList || []))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="Fees">
      <PageHeader
        title="Fees Due"
        subtitle="Outstanding monthly fees by student."
        actionHref="/payments"
        actionLabel="View Payments"
        actionIcon={HiOutlineBanknotes}
      />

      <div className="teacher-list-table-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : (
          <table className="teacher-list-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Month</th>
                <th>Payable</th>
                <th>Paid</th>
                <th>Due</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {dueList.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "1.5rem" }}>
                    No dues right now
                  </td>
                </tr>
              ) : (
                dueList.map((row) => (
                  <tr key={`${row.studentId}-${row.monthKey}`}>
                    <td>
                      {row.studentName}
                      <div className="text-xs text-slate-400">{row.batchName}</div>
                    </td>
                    <td>{row.month}</td>
                    <td>{formatCurrency(row.payable)}</td>
                    <td>{formatCurrency(row.paid)}</td>
                    <td>{formatCurrency(row.due)}</td>
                    <td>
                      <Badge variant={row.status === "Partial" ? "warning" : "destructive"}>
                        {row.status}
                      </Badge>
                    </td>
                    <td>
                      <Button asChild size="sm">
                        <Link href={`/fees/${row.studentId}`}>Collect</Link>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}
