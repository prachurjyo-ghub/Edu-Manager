"use client";

import { useEffect, useMemo, useState } from "react";
import {
  HiOutlineBellAlert,
  HiOutlineCheck,
  HiOutlineClock,
  HiOutlineXMark,
} from "react-icons/hi2";
import { toast } from "sonner";

import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/skeleton";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { fullName } from "@/lib/utils";

const STATUSES = [
  { key: "present", label: "Present", icon: HiOutlineCheck, variant: "success" },
  { key: "late", label: "Late", icon: HiOutlineClock, variant: "secondary" },
  { key: "absent", label: "Absent", icon: HiOutlineXMark, variant: "destructive" },
];

export default function AttendancePage() {
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [batchId, setBatchId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest("/batches?status=Active", { token: getToken() })
      .then((res) => setBatches(res.data.batches || []))
      .catch((err) => toast.error(err.message));
  }, []);

  useEffect(() => {
    if (!batchId) {
      setStudents([]);
      setRecords([]);
      return;
    }

    setLoading(true);
    Promise.all([
      apiRequest(`/students?batchId=${batchId}&status=Active`, { token: getToken() }),
      apiRequest(`/attendance?batchId=${batchId}&date=${date}`, { token: getToken() }),
    ])
      .then(([studentsRes, attendanceRes]) => {
        const list = studentsRes.data.students || [];
        setStudents(list);
        const existing = attendanceRes.data.attendance?.records || [];
        const map = new Map(existing.map((r) => [r.studentId, r]));
        setRecords(
          list.map((s) => {
            const prev = map.get(s._id) || map.get(String(s._id));
            return {
              studentId: s._id,
              studentName: fullName(s.firstName, s.lastName),
              status: prev?.status || "absent",
            };
          }),
        );
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [batchId, date]);

  const counts = useMemo(() => {
    return records.reduce(
      (acc, r) => {
        acc[r.status] = (acc[r.status] || 0) + 1;
        return acc;
      },
      { present: 0, late: 0, absent: 0 },
    );
  }, [records]);

  const selectedBatchName = batches.find((b) => b._id === batchId)?.name || "";

  function setStatus(studentId, status) {
    setRecords((prev) => prev.map((r) => (r.studentId === studentId ? { ...r, status } : r)));
  }

  async function handleSave() {
    if (!batchId) {
      toast.error("Select a batch first");
      return;
    }
    setSaving(true);
    try {
      await apiRequest("/attendance", {
        method: "POST",
        body: { batchId, date, records },
        token: getToken(),
      });
      toast.success("Attendance saved");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleNotifyGuardians() {
    if (!batchId) {
      toast.error("Select a batch first");
      return;
    }
    if (counts.absent === 0) {
      toast.error("No absent students to notify");
      return;
    }
    toast.message("Guardian email notifications will be added later");
  }

  return (
    <AdminShell title="Attendance">
      <PageHeader
        title="Mark Attendance"
        subtitle={
          batchId
            ? `${selectedBatchName} · Present ${counts.present} · Late ${counts.late} · Absent ${counts.absent}`
            : "Select a batch to mark attendance"
        }
      >
        <Button
          variant="outline"
          onClick={handleNotifyGuardians}
          disabled={!batchId || counts.absent === 0}
        >
          <HiOutlineBellAlert size={16} />
          Notify Guardians ({counts.absent})
        </Button>
        <Button onClick={handleSave} disabled={saving || !batchId}>
          {saving ? "Saving..." : "Save Attendance"}
        </Button>
      </PageHeader>

      <div className="add-batch-form-grid mb-4">
        <div className="add-batch-field">
          <label>Batch</label>
          <select className="add-batch-select" value={batchId} onChange={(e) => setBatchId(e.target.value)}>
            <option value="">Select batch</option>
            {batches.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div className="add-batch-field">
          <label>Date</label>
          <input className="add-batch-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      <div className="teacher-list-table-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={2} />
        ) : (
          <table className="teacher-list-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {!batchId ? (
                <tr>
                  <td colSpan={2} style={{ textAlign: "center", padding: "1.5rem" }}>
                    Select a batch to mark attendance
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={2} style={{ textAlign: "center", padding: "1.5rem" }}>
                    No students in this batch
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.studentId}>
                    <td>{r.studentName}</td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        {STATUSES.map((status) => {
                          const Icon = status.icon;
                          const active = r.status === status.key;
                          return (
                            <Button
                              key={status.key}
                              type="button"
                              size="sm"
                              variant={active ? status.variant : "outline"}
                              onClick={() => setStatus(r.studentId, status.key)}
                            >
                              <Icon size={14} />
                              {status.label}
                            </Button>
                          );
                        })}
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
