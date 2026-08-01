"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { fullName } from "@/lib/utils";

export default function MarksInputPage() {
  const { id } = useParams();
  const router = useRouter();
  const [exam, setExam] = useState(null);
  const [rows, setRows] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiRequest(`/exams/${id}`, { token: getToken() })
      .then(async (examRes) => {
        const examDoc = examRes.data.exam;
        setExam(examDoc);
        const [studentsRes, resultsRes] = await Promise.all([
          apiRequest(`/students?batchId=${examDoc.batchId}`, { token: getToken() }),
          apiRequest(`/exams/${id}/results`, { token: getToken() }),
        ]);
        const students = studentsRes.data.students || [];
        const existing = resultsRes.data.result?.results || [];
        const map = new Map(existing.map((r) => [r.studentId, r]));
        setRows(
          students.map((s) => {
            const prev = map.get(s._id);
            return {
              studentId: s._id,
              studentName: fullName(s.firstName, s.lastName),
              marks: prev?.marks ?? "",
              remarks: prev?.remarks || "",
            };
          }),
        );
      })
      .catch((err) => toast.error(err.message));
  }, [id]);

  function updateRow(studentId, key, value) {
    setRows((prev) => prev.map((r) => (r.studentId === studentId ? { ...r, [key]: value } : r)));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await apiRequest(`/exams/${id}/results`, {
        method: "POST",
        body: {
          results: rows.map((r) => ({
            ...r,
            marks: Number(r.marks) || 0,
          })),
        },
        token: getToken(),
      });
      toast.success("Marks saved");
      router.push("/exams");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title="Enter Marks">
      <div className="teacher-list-title-row" style={{ marginBottom: "1rem" }}>
        <div>
          <h1 className="teacher-list-title">{exam?.name || "Enter Marks"}</h1>
          <p className="teacher-list-subtitle">
            {exam ? `${exam.batch || "—"} · Full ${exam.fullMarks} · Pass ${exam.passMarks}` : "Loading…"}
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Link href="/exams" className="add-teacher-btn-cancel">
            Back
          </Link>
          <button className="teacher-list-btn-add" type="button" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Marks"}
          </button>
        </div>
      </div>

      <div className="teacher-list-table-card">
        <table className="teacher-list-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Marks</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={3} style={{ textAlign: "center", padding: "1.5rem" }}>
                  No students found for this exam batch
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.studentId}>
                  <td>{r.studentName}</td>
                  <td>
                    <input
                      className="add-teacher-input"
                      type="number"
                      value={r.marks}
                      onChange={(e) => updateRow(r.studentId, "marks", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="add-teacher-input"
                      value={r.remarks}
                      onChange={(e) => updateRow(r.studentId, "remarks", e.target.value)}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
