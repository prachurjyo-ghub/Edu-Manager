"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatCurrency, fullName } from "@/lib/utils";

export default function StudentProfilePage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [fees, setFees] = useState([]);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      apiRequest(`/students/${id}`, { token: getToken() }),
      apiRequest(`/fees?studentId=${id}`, { token: getToken() }),
    ])
      .then(([studentRes, feesRes]) => {
        setStudent(studentRes.data.student);
        setFees(feesRes.data.fees || []);
      })
      .catch((err) => toast.error(err.message));
  }, [id]);

  if (!student) {
    return (
      <AdminShell title="Student Profile">
        <p>Loading…</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell title="Student Profile">
      <div className="teacher-list-title-row" style={{ marginBottom: "1.5rem" }}>
        <div>
          <h1 className="teacher-list-title">{fullName(student.firstName, student.lastName)}</h1>
          <p className="teacher-list-subtitle">
            {student.studentId} · {student.batchName || "No batch"} · {student.status}
          </p>
        </div>
        <div className="teacher-list-actions">
          <Link href={`/students/${id}/edit`} className="teacher-list-btn-add" style={{ textDecoration: "none" }}>
            Edit
          </Link>
          <Link href={`/fees/${id}`} className="add-teacher-btn-cancel" style={{ textDecoration: "none" }}>
            Collect Fee
          </Link>
        </div>
      </div>

      <div className="admin-stats-grid" style={{ marginBottom: "1.5rem" }}>
        <div className="admin-stat-card">
          <p className="admin-stat-label">Phone</p>
          <h3 className="admin-stat-value" style={{ fontSize: "1.1rem" }}>
            {student.phone || "—"}
          </h3>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-label">Guardian</p>
          <h3 className="admin-stat-value" style={{ fontSize: "1.1rem" }}>
            {student.guardianName || "—"}
          </h3>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-label">Monthly Fee</p>
          <h3 className="admin-stat-value" style={{ fontSize: "1.1rem" }}>
            {formatCurrency(student.monthlyFee)}
          </h3>
        </div>
        <div className="admin-stat-card">
          <p className="admin-stat-label">Grade</p>
          <h3 className="admin-stat-value" style={{ fontSize: "1.1rem" }}>
            {student.grade || "—"}
          </h3>
        </div>
      </div>

      <div className="teacher-list-table-card">
        <div className="admin-table-header">
          <h4>Fee History</h4>
        </div>
        <table className="teacher-list-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Payable</th>
              <th>Paid</th>
              <th>Due</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {fees.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "1.5rem" }}>
                  No fee payments yet
                </td>
              </tr>
            ) : (
              fees.map((f) => (
                <tr key={f._id}>
                  <td>{f.month || f.monthKey}</td>
                  <td>{formatCurrency(f.payable)}</td>
                  <td>{formatCurrency(f.paid)}</td>
                  <td>{formatCurrency(f.due)}</td>
                  <td>{f.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
