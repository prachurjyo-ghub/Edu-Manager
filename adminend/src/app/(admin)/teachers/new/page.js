"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  PERMISSION_KEYS,
  PERMISSION_LABELS,
  TEACHER_DEFAULTS,
} from "@/lib/permissions";

const EMPTY = {
  name: "",
  dob: "",
  gender: "",
  phone: "",
  email: "",
  password: "",
  confirmPassword: "",
  address: "",
  subject: "",
  qualification: "",
  experience: "",
  joinDate: "",
  salary: "",
  username: "",
  status: "Active",
  isActive: true,
  permissions: { ...TEACHER_DEFAULTS },
};

export default function TeacherFormPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const id = params?.id;
  const isEdit = Boolean(id);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.kind === "teacher") {
      toast.error("Only admin can manage staff accounts");
      router.replace("/dashboard");
    }
  }, [user, router]);

  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/teachers/${id}`, { token: getToken() })
      .then((res) => {
        const t = res.data.teacher;
        setForm({
          name: t.name || "",
          dob: t.dob || "",
          gender: t.gender || "",
          phone: t.phone || "",
          email: t.email || "",
          password: "",
          confirmPassword: "",
          address: t.address || "",
          subject: t.subject || "",
          qualification: t.qualification || "",
          experience: t.experience || "",
          joinDate: t.joinDate || "",
          salary: t.salary ?? "",
          username: t.username || "",
          status: t.status || "Active",
          isActive: t.isActive !== false,
          permissions: { ...TEACHER_DEFAULTS, ...(t.permissions || {}) },
        });
      })
      .catch((err) => toast.error(err.message));
  }, [id, isEdit]);

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!form.email.trim()) {
      toast.error("Email is required for staff login");
      return;
    }
    if (!isEdit && form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (form.password && form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (isEdit && form.password && form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        dob: form.dob,
        gender: form.gender,
        phone: form.phone,
        email: form.email,
        address: form.address,
        subject: form.subject,
        qualification: form.qualification,
        experience: form.experience,
        joinDate: form.joinDate,
        salary: Number(form.salary) || 0,
        username: form.username,
        status: form.status,
        isActive: form.status === "Active",
        permissions: form.permissions,
      };
      if (form.password) payload.password = form.password;

      if (isEdit) {
        await apiRequest(`/teachers/${id}`, {
          method: "PATCH",
          body: payload,
          token: getToken(),
        });
        toast.success("Teacher updated");
      } else {
        await apiRequest("/teachers", {
          method: "POST",
          body: payload,
          token: getToken(),
        });
        toast.success("Teacher created");
      }
      router.push("/teachers");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title={isEdit ? "Edit Teacher" : "Add Teacher"}>
      <div className="add-teacher-main">
        <div className="add-teacher-content">
          <div className="add-teacher-title-row">
            <div>
              <h1 className="add-teacher-title">{isEdit ? "Edit Teacher" : "Add Teacher"}</h1>
              <p className="add-teacher-subtitle">
                Teachers are staff accounts with email/password login, managed by admin.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/teachers">Cancel</Link>
            </Button>
          </div>
          <form onSubmit={handleSave}>
            <section className="add-teacher-section">
              <div className="add-teacher-section-header">
                <h2>Account Access</h2>
              </div>
              <div className="add-teacher-section-body">
                <div className="add-teacher-form-grid">
                  <div className="add-teacher-field">
                    <label>Email (login)</label>
                    <input
                      className="add-teacher-input"
                      type="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      required
                      placeholder="teacher@school.com"
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>{isEdit ? "New password (optional)" : "Password"}</label>
                    <input
                      className="add-teacher-input"
                      type="password"
                      value={form.password}
                      onChange={(e) => update("password", e.target.value)}
                      required={!isEdit}
                      minLength={isEdit && !form.password ? undefined : 6}
                      placeholder={isEdit ? "Leave blank to keep current" : "Min 6 characters"}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>{isEdit ? "Confirm new password" : "Confirm password"}</label>
                    <input
                      className="add-teacher-input"
                      type="password"
                      value={form.confirmPassword}
                      onChange={(e) => update("confirmPassword", e.target.value)}
                      required={!isEdit || !!form.password}
                      minLength={isEdit && !form.password ? undefined : 6}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Account status</label>
                    <select
                      className="add-teacher-select"
                      value={form.status}
                      onChange={(e) => update("status", e.target.value)}
                    >
                      <option>Active</option>
                      <option>Inactive</option>
                    </select>
                  </div>
                </div>
              </div>
            </section>

            <section className="add-teacher-section">
              <div className="add-teacher-section-header">
                <h2>Personal Information</h2>
              </div>
              <div className="add-teacher-section-body">
                <div className="add-teacher-form-grid">
                  <div className="add-teacher-field">
                    <label>Full Name</label>
                    <input
                      className="add-teacher-input"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      required
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Date of Birth</label>
                    <input
                      className="add-teacher-input"
                      type="date"
                      value={form.dob}
                      onChange={(e) => update("dob", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Gender</label>
                    <select
                      className="add-teacher-select"
                      value={form.gender}
                      onChange={(e) => update("gender", e.target.value)}
                    >
                      <option value="">Select Gender</option>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="add-teacher-field">
                    <label>Phone Number</label>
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
                </div>
              </div>
            </section>

            <section className="add-teacher-section">
              <div className="add-teacher-section-header">
                <h2>Professional Details</h2>
              </div>
              <div className="add-teacher-section-body">
                <div className="add-teacher-form-grid">
                  <div className="add-teacher-field">
                    <label>Subject</label>
                    <input
                      className="add-teacher-input"
                      value={form.subject}
                      onChange={(e) => update("subject", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Qualification</label>
                    <input
                      className="add-teacher-input"
                      value={form.qualification}
                      onChange={(e) => update("qualification", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Experience</label>
                    <input
                      className="add-teacher-input"
                      value={form.experience}
                      onChange={(e) => update("experience", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Join Date</label>
                    <input
                      className="add-teacher-input"
                      type="date"
                      value={form.joinDate}
                      onChange={(e) => update("joinDate", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Salary</label>
                    <input
                      className="add-teacher-input"
                      type="number"
                      value={form.salary}
                      onChange={(e) => update("salary", e.target.value)}
                    />
                  </div>
                  <div className="add-teacher-field">
                    <label>Username</label>
                    <input
                      className="add-teacher-input"
                      value={form.username}
                      onChange={(e) => update("username", e.target.value)}
                      placeholder="Optional display username"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="add-teacher-section">
              <div className="add-teacher-section-header">
                <h2>Portal Permissions</h2>
              </div>
              <div className="add-teacher-section-body">
                <p className="mb-4 text-sm text-slate-500">
                  Choose which sections this teacher can access after login. Teachers never get Teachers/admin management.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {PERMISSION_KEYS.map((key) => (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 transition hover:border-[#0052cc]/40"
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-[#0052cc]"
                        checked={!!form.permissions?.[key]}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            permissions: {
                              ...prev.permissions,
                              [key]: e.target.checked,
                            },
                          }))
                        }
                      />
                      {PERMISSION_LABELS[key]}
                    </label>
                  ))}
                </div>
              </div>
            </section>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-6">
              <Button asChild variant="outline">
                <Link href="/teachers">Cancel</Link>
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Teacher"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
