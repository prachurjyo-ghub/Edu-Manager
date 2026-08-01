"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";

export default function CreateExamPage() {
  const router = useRouter();
  const [batches, setBatches] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    batchId: "",
    batch: "",
    subject: "",
    date: "",
    startTime: "",
    endTime: "",
    fullMarks: 100,
    passMarks: 40,
    instructions: "",
  });

  useEffect(() => {
    apiRequest("/batches", { token: getToken() })
      .then((res) => setBatches(res.data.batches || []))
      .catch(() => {});
  }, []);

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function onBatchChange(batchId) {
    const batch = batches.find((b) => b._id === batchId);
    setForm((prev) => ({
      ...prev,
      batchId,
      batch: batch?.name || "",
      subject: batch?.subject || prev.subject,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Exam name is required");
      return;
    }
    setSaving(true);
    try {
      await apiRequest("/exams", {
        method: "POST",
        body: {
          ...form,
          fullMarks: Number(form.fullMarks) || 100,
          passMarks: Number(form.passMarks) || 40,
        },
        token: getToken(),
      });
      toast.success("Exam created");
      router.push("/exams");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title="Create Exam">
      <div className="add-teacher-main">
        <div className="add-teacher-content">
          <div className="add-teacher-title-row">
            <div>
              <h1 className="add-teacher-title">Schedule Exam</h1>
              <p className="add-teacher-subtitle">Create a new exam for a batch.</p>
            </div>
            <Link href="/exams" className="add-teacher-btn-cancel">
              Cancel
            </Link>
          </div>
          <form onSubmit={handleSubmit}>
            <section className="add-teacher-section">
              <div className="add-teacher-section-body">
                <div className="add-teacher-form-grid">
                  <div className="add-teacher-field">
                    <label>Exam Name</label>
                    <input
                      className="add-teacher-input"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      required
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Batch</label>
                    <select
                      className="add-teacher-select"
                      value={form.batchId}
                      onChange={(e) => onBatchChange(e.target.value)}
                    >
                      <option value="">Select batch</option>
                      {batches.map((b) => (
                        <option key={b._id} value={b._id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="add-teacher-field">
                    <label>Subject</label>
                    <input
                      className="add-teacher-input"
                      value={form.subject}
                      onChange={(e) => update("subject", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Date</label>
                    <input
                      className="add-teacher-input"
                      type="date"
                      value={form.date}
                      onChange={(e) => update("date", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Start Time</label>
                    <input
                      className="add-teacher-input"
                      type="time"
                      value={form.startTime}
                      onChange={(e) => update("startTime", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>End Time</label>
                    <input
                      className="add-teacher-input"
                      type="time"
                      value={form.endTime}
                      onChange={(e) => update("endTime", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Full Marks</label>
                    <input
                      className="add-teacher-input"
                      type="number"
                      value={form.fullMarks}
                      onChange={(e) => update("fullMarks", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Pass Marks</label>
                    <input
                      className="add-teacher-input"
                      type="number"
                      value={form.passMarks}
                      onChange={(e) => update("passMarks", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Instructions</label>
                    <input
                      className="add-teacher-input"
                      value={form.instructions}
                      onChange={(e) => update("instructions", e.target.value)}
                    />
                  </div>
                </div>
                <button className="add-teacher-btn-save" type="submit" disabled={saving} style={{ marginTop: "1rem" }}>
                  {saving ? "Saving..." : "Create Exam"}
                </button>
              </div>
            </section>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
