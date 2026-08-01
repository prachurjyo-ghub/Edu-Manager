"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineBanknotes,
  HiOutlineTrash,
} from "react-icons/hi2";
import { toast } from "sonner";

import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/skeleton";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatCurrency, fullName } from "@/lib/utils";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function load(search = q) {
    setLoading(true);
    try {
      const res = await apiRequest(`/students${search ? `?q=${encodeURIComponent(search)}` : ""}`, {
        token: getToken(),
      });
      setStudents(res.data.students || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load("");
  }, []);

  async function handleDelete(id) {
    if (!confirm("Delete this student?")) return;
    try {
      await apiRequest(`/students/${id}`, { method: "DELETE", token: getToken() });
      toast.success("Student deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AdminShell title="Students">
      <PageHeader
        title="Student Directory"
        subtitle="Manage enrolled students."
        actionHref="/students/new"
        actionLabel="Add Student"
        actionIcon={HiOutlinePlus}
      >
        <div className="admin-search">
          <span className="material-symbols-outlined">search</span>
          <input
            type="text"
            placeholder="Search students..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load(q)}
          />
        </div>
      </PageHeader>

      <div className="teacher-list-table-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : (
          <table className="teacher-list-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Batch</th>
                <th>Phone</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "1.5rem" }}>
                    No students found
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s._id}>
                    <td>{s.studentId}</td>
                    <td>{fullName(s.firstName, s.lastName)}</td>
                    <td>{s.batchName || "—"}</td>
                    <td>{s.phone || "—"}</td>
                    <td>{formatCurrency(s.monthlyFee)}</td>
                    <td>
                      <Badge variant={s.status === "Active" ? "success" : "muted"}>{s.status}</Badge>
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/students/${s._id}`}>
                            <HiOutlineEye size={14} />
                            View
                          </Link>
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/students/${s._id}/edit`}>
                            <HiOutlinePencilSquare size={14} />
                            Edit
                          </Link>
                        </Button>
                        <Button asChild variant="secondary" size="sm">
                          <Link href={`/fees/${s._id}`}>
                            <HiOutlineBanknotes size={14} />
                            Fee
                          </Link>
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(s._id)}>
                          <HiOutlineTrash size={14} />
                        </Button>
                      </div>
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
