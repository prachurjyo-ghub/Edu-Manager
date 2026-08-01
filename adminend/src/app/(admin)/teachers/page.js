"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HiOutlinePlus, HiOutlineTrash, HiOutlinePencilSquare } from "react-icons/hi2";
import { toast } from "sonner";

import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/skeleton";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function load(search = q) {
    setLoading(true);
    try {
      const res = await apiRequest(`/teachers${search ? `?q=${encodeURIComponent(search)}` : ""}`, {
        token: getToken(),
      });
      setTeachers(res.data.teachers || []);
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
    if (!confirm("Delete this teacher?")) return;
    try {
      await apiRequest(`/teachers/${id}`, { method: "DELETE", token: getToken() });
      toast.success("Teacher deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AdminShell title="Teachers">
      <PageHeader
        title="Teacher Directory"
        subtitle="Teachers are staff accounts with email/password login (admin-managed)."
        actionHref="/teachers/new"
        actionLabel="Add Teacher"
        actionIcon={HiOutlinePlus}
      >
        <div className="admin-search">
          <span className="material-symbols-outlined">search</span>
          <input
            type="text"
            placeholder="Search teachers..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load(q)}
          />
        </div>
      </PageHeader>

      <div className="teacher-list-table-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : (
          <table className="teacher-list-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email (login)</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teachers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "1.5rem" }}>
                    No teachers found
                  </td>
                </tr>
              ) : (
                teachers.map((t) => (
                  <tr key={t._id}>
                    <td>{t.teacherId}</td>
                    <td>{t.name}</td>
                    <td>{t.email || "—"}</td>
                    <td>{t.subject || "—"}</td>
                    <td>
                      <Badge variant={t.isActive !== false && t.status === "Active" ? "success" : "muted"}>
                        {t.isActive === false ? "Inactive" : t.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/teachers/${t._id}/edit`}>
                            <HiOutlinePencilSquare size={14} />
                            Edit
                          </Link>
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(t._id)}>
                          <HiOutlineTrash size={14} />
                          Delete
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
