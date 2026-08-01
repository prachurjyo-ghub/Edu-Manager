"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HiOutlinePlus } from "react-icons/hi2";
import { toast } from "sonner";

import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/skeleton";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatCurrency } from "@/lib/utils";

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiRequest("/fees/summary", { token: getToken() }),
      apiRequest("/students?status=Active", { token: getToken() }),
    ])
      .then(([feesRes, studentsRes]) => {
        setPayments(feesRes.data.payments || []);
        setStudents(studentsRes.data.students || []);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="Payments">
      <PageHeader
        title="Payments"
        subtitle="Collected fee payments and quick collection."
      >
        {students[0] ? (
          <Button asChild>
            <Link href={`/fees/${students[0]._id}`}>
              <HiOutlinePlus size={16} />
              Collect Payment
            </Link>
          </Button>
        ) : (
          <Button asChild variant="outline">
            <Link href="/students">Add a student first</Link>
          </Button>
        )}
      </PageHeader>

      {!loading && students.length > 0 ? (
        <div className="mb-4 flex flex-wrap gap-2">
          {students.slice(0, 8).map((s) => (
            <Button key={s._id} asChild variant="outline" size="sm">
              <Link href={`/fees/${s._id}`}>
                Collect · {s.firstName}
              </Link>
            </Button>
          ))}
        </div>
      ) : null}

      <div className="teacher-list-table-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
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
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "1.5rem" }}>
                    No payments recorded yet
                  </td>
                </tr>
              ) : (
                payments.map((f) => (
                  <tr key={f._id}>
                    <td>{f.studentName}</td>
                    <td>{f.month || f.monthKey}</td>
                    <td>{formatCurrency(f.payable)}</td>
                    <td>{formatCurrency(f.paid)}</td>
                    <td>{formatCurrency(f.due)}</td>
                    <td>
                      <Badge variant={f.status === "Paid" ? "success" : "warning"}>{f.status}</Badge>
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
