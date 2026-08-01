"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";

const EMPTY = {
  firstName: "",
  lastName: "",
  guardianName: "",
  guardianEmail: "",
  phone: "",
  address: "",
  grade: "",
  admissionDate: "",
  batchId: "",
  batchName: "",
  monthlyFee: "",
  email: "",
  loginEnabled: false,
  password: "",
  status: "Active",
};

export default function StudentFormPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;
  const isEdit = Boolean(id);
  const [form, setForm] = useState(EMPTY);
  const [batches, setBatches] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest("/batches", { token: getToken() })
      .then((res) => setBatches(res.data.batches || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/students/${id}`, { token: getToken() })
      .then((res) => {
        const s = res.data.student;
        setForm({
          firstName: s.firstName || "",
          lastName: s.lastName || "",
          guardianName: s.guardianName || "",
          guardianEmail: s.guardianEmail || s.email || "",
          phone: s.phone || "",
          address: s.address || "",
          grade: s.grade || "",
          admissionDate: s.admissionDate || "",
          batchId: s.batchId || "",
          batchName: s.batchName || "",
          monthlyFee: s.monthlyFee ?? "",
          email: s.email || "",
          loginEnabled: Boolean(s.loginEnabled),
          password: "",
          status: s.status || "Active",
        });
      })
      .catch((err) => toast.error(err.message));
  }, [id, isEdit]);

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function onBatchChange(batchId) {
    const batch = batches.find((b) => b._id === batchId);
    setForm((prev) => ({
      ...prev,
      batchId,
      batchName: batch?.name || "",
      monthlyFee: batch?.monthlyFee ?? prev.monthlyFee,
    }));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.firstName.trim()) {
      toast.error("First name is required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        monthlyFee: Number(form.monthlyFee) || 0,
      };
      if (!payload.password) delete payload.password;
      if (isEdit) {
        await apiRequest(`/students/${id}`, { method: "PATCH", body: payload, token: getToken() });
        toast.success("Student updated");
      } else {
        await apiRequest("/students", { method: "POST", body: payload, token: getToken() });
        toast.success("Student created");
      }
      router.push("/students");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title={isEdit ? "Edit Student" : "Add Student"}>
      <div className="add-teacher-main">
        <div className="add-teacher-content">
          <div className="add-teacher-title-row">
            <div>
              <h1 className="add-teacher-title">{isEdit ? "Edit Student" : "Add New Student"}</h1>
              <p className="add-teacher-subtitle">Enroll or update a student profile.</p>
            </div>
            <div className="add-teacher-actions-top flex gap-2">
              <Button asChild variant="outline">
                <Link href="/students">Cancel</Link>
              </Button>
              <Button type="button" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Student"}
              </Button>
            </div>
          </div>
          <form onSubmit={handleSave}>
            <section className="add-teacher-section">
              <div className="add-teacher-section-header">
                <h2>Student Information</h2>
              </div>
              <div className="add-teacher-section-body">
                <div className="add-teacher-form-grid">
                  <div className="add-teacher-field">
                    <label>First Name</label>
                    <input
                      className="add-teacher-input"
                      value={form.firstName}
                      onChange={(e) => update("firstName", e.target.value)}
                      required
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Last Name</label>
                    <input
                      className="add-teacher-input"
                      value={form.lastName}
                      onChange={(e) => update("lastName", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Guardian Name</label>
                    <input
                      className="add-teacher-input"
                      value={form.guardianName}
                      onChange={(e) => update("guardianName", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Guardian Email</label>
                    <input
                      className="add-teacher-input"
                      type="email"
                      value={form.guardianEmail}
                      onChange={(e) => update("guardianEmail", e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Phone</label>
                    <input
                      className="add-teacher-input"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Address</label>
                    <input
                      className="add-teacher-input"
                      value={form.address}
                      onChange={(e) => update("address", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Grade / Class</label>
                    <input
                      className="add-teacher-input"
                      value={form.grade}
                      onChange={(e) => update("grade", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Admission Date</label>
                    <input
                      className="add-teacher-input"
                      type="date"
                      value={form.admissionDate}
                      onChange={(e) => update("admissionDate", e.target.value)}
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
                    <label>Monthly Fee</label>
                    <input
                      className="add-teacher-input"
                      type="number"
                      value={form.monthlyFee}
                      onChange={(e) => update("monthlyFee", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Portal Email</label>
                    <input
                      className="add-teacher-input"
                      type="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Portal Password {isEdit ? "(leave blank to keep)" : ""}</label>
                    <input
                      className="add-teacher-input"
                      type="password"
                      value={form.password}
                      onChange={(e) => update("password", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Status</label>
                    <select
                      className="add-teacher-select"
                      value={form.status}
                      onChange={(e) => update("status", e.target.value)}
                    >
                      <option>Active</option>
                      <option>Inactive</option>
                    </select>
                  </div>
                  <div className="add-teacher-field">
                    <label>
                      <input
                        type="checkbox"
                        checked={form.loginEnabled}
                        onChange={(e) => update("loginEnabled", e.target.checked)}
                      />{" "}
                      Enable portal login
                    </label>
                  </div>
                </div>
              </div>
            </section>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
