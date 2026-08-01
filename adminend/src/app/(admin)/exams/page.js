"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import { toast } from "sonner";

import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/skeleton";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";

export default function ExamsPage() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest("/exams", { token: getToken() });
      setExams(res.data.exams || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id) {
    if (!confirm("Delete this exam?")) return;
    try {
      await apiRequest(`/exams/${id}`, { method: "DELETE", token: getToken() });
      toast.success("Exam deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AdminShell title="Exams">
      <PageHeader
        title="Exam Schedule"
        subtitle="Create exams and enter marks."
        actionHref="/exams/new"
        actionLabel="Create Exam"
        actionIcon={HiOutlinePlus}
      />

      <div className="teacher-list-table-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : (
          <table className="teacher-list-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Batch</th>
                <th>Subject</th>
                <th>Date</th>
                <th>Marks</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "1.5rem" }}>
                    No exams yet
                  </td>
                </tr>
              ) : (
                exams.map((exam) => (
                  <tr key={exam._id}>
                    <td>{exam.name}</td>
                    <td>{exam.batch || "—"}</td>
                    <td>{exam.subject || "—"}</td>
                    <td>{exam.date || "—"}</td>
                    <td>
                      {exam.fullMarks}/{exam.passMarks}
                    </td>
                    <td>
                      <Badge variant={exam.status === "Completed" ? "success" : "default"}>
                        {exam.status}
                      </Badge>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/exams/${exam._id}/marks`}>
                            <HiOutlinePencilSquare size={14} />
                            Marks
                          </Link>
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(exam._id)}>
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
