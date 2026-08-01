"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const EMPTY = {
  name: "",
  subject: "",
  teacherId: "",
  teacher: "",
  room: "",
  days: [],
  startTime: "",
  endTime: "",
  maxStudents: "",
  monthlyFee: "",
  status: "Active",
};

export default function BatchFormPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;
  const isEdit = Boolean(id);
  const [form, setForm] = useState(EMPTY);
  const [teachers, setTeachers] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest("/teachers", { token: getToken() })
      .then((res) => setTeachers(res.data.teachers || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/batches/${id}`, { token: getToken() })
      .then((res) => {
        const b = res.data.batch;
        setForm({
          name: b.name || "",
          subject: b.subject || "",
          teacherId: b.teacherId || "",
          teacher: b.teacher || "",
          room: b.room || "",
          days: b.days || [],
          startTime: b.startTime || "",
          endTime: b.endTime || "",
          maxStudents: b.maxStudents ?? "",
          monthlyFee: b.monthlyFee ?? "",
          status: b.status || "Active",
        });
      })
      .catch((err) => toast.error(err.message));
  }, [id, isEdit]);

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleDay(day) {
    setForm((prev) => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter((d) => d !== day) : [...prev.days, day],
    }));
  }

  function onTeacherChange(teacherId) {
    const teacher = teachers.find((t) => t._id === teacherId);
    setForm((prev) => ({
      ...prev,
      teacherId,
      teacher: teacher?.name || "",
    }));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Batch name is required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        maxStudents: Number(form.maxStudents) || 0,
        monthlyFee: Number(form.monthlyFee) || 0,
      };
      if (isEdit) {
        await apiRequest(`/batches/${id}`, { method: "PATCH", body: payload, token: getToken() });
        toast.success("Batch updated");
      } else {
        await apiRequest("/batches", { method: "POST", body: payload, token: getToken() });
        toast.success("Batch created");
      }
      router.push("/batches");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title={isEdit ? "Edit Batch" : "Create New Batch"}>
      <div className="add-batch-main">
        <div className="add-batch-content">
          <div className="add-batch-form-card">
            <div className="add-batch-form-header">
              <h3>Batch Configuration</h3>
              <p>Fill in the details to establish a new academic batch.</p>
            </div>
            <form className="add-batch-form-body" onSubmit={handleSave}>
              <div className="add-batch-section">
                <div className="add-batch-section-header">
                  <span className="add-batch-section-number">1</span>
                  <h4>Batch Information</h4>
                </div>
                <div className="add-batch-form-grid">
                  <div className="add-batch-field">
                    <label>Batch Name</label>
                    <input
                      className="add-batch-input"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      required
                    />
                  </div>
                  <div className="add-batch-field">
                    <label>Subject/Course</label>
                    <input
                      className="add-batch-input"
                      value={form.subject}
                      onChange={(e) => update("subject", e.target.value)}
                    />
                  </div>
                  <div className="add-batch-field">
                    <label>Assigned Teacher</label>
                    <select
                      className="add-batch-select"
                      value={form.teacherId}
                      onChange={(e) => onTeacherChange(e.target.value)}
                    >
                      <option value="">Select teacher</option>
                      {teachers.map((t) => (
                        <option key={t._id} value={t._id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="add-batch-field">
                    <label>Room Number</label>
                    <input
                      className="add-batch-input"
                      value={form.room}
                      onChange={(e) => update("room", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="add-batch-section">
                <div className="add-batch-section-header">
                  <span className="add-batch-section-number">2</span>
                  <h4>Schedule & Timing</h4>
                </div>
                <label className="add-batch-days-label">Days of the Week</label>
                <div className="add-batch-days-row">
                  {DAYS.map((day) => (
                    <label key={day} className="add-batch-day-option">
                      <input
                        type="checkbox"
                        checked={form.days.includes(day)}
                        onChange={() => toggleDay(day)}
                      />
                      <span className="add-batch-day-label">{day}</span>
                    </label>
                  ))}
                </div>
                <div className="add-batch-form-grid" style={{ marginTop: "1rem" }}>
                  <div className="add-batch-field">
                    <label>Start Time</label>
                    <input
                      className="add-batch-input"
                      type="time"
                      value={form.startTime}
                      onChange={(e) => update("startTime", e.target.value)}
                    />
                  </div>
                  <div className="add-batch-field">
                    <label>End Time</label>
                    <input
                      className="add-batch-input"
                      type="time"
                      value={form.endTime}
                      onChange={(e) => update("endTime", e.target.value)}
                    />
                  </div>
                  <div className="add-batch-field">
                    <label>Max Students</label>
                    <input
                      className="add-batch-input"
                      type="number"
                      value={form.maxStudents}
                      onChange={(e) => update("maxStudents", e.target.value)}
                    />
                  </div>
                  <div className="add-batch-field">
                    <label>Monthly Fee</label>
                    <input
                      className="add-batch-input"
                      type="number"
                      value={form.monthlyFee}
                      onChange={(e) => update("monthlyFee", e.target.value)}
                    />
                  </div>
                  <div className="add-batch-field">
                    <label>Status</label>
                    <select
                      className="add-batch-select"
                      value={form.status}
                      onChange={(e) => update("status", e.target.value)}
                    >
                      <option>Active</option>
                      <option>Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button asChild variant="outline">
                  <Link href="/batches">Cancel</Link>
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Batch"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
