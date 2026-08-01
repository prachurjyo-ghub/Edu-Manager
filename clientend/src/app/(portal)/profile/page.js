"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import Container from "@/components/Container";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/AuthProvider";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatCurrency, formatDate, fullName } from "@/lib/utils";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest("/student/profile", { token: getToken() })
      .then((res) => setProfile(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handlePassword(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/student/change-password", {
        method: "POST",
        token: getToken(),
        body: { currentPassword, newPassword },
      });
      toast.success("Password updated");
      setCurrentPassword("");
      setNewPassword("");
      await refreshUser();
    } catch (err) {
      toast.error(err.message || "Could not update password");
    } finally {
      setSaving(false);
    }
  }

  const student = profile?.student || user;
  const batch = profile?.batch;
  const name = fullName(student?.firstName, student?.lastName);

  return (
    <Container>
      <div className="mb-6 animate-rise">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
          Profile
        </h2>
        <p className="mt-1 text-sm text-slate-500">Your details and portal password.</p>
      </div>

      {error ? (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{error}</p>
      ) : null}

      {loading ? (
        <div className="panel h-64 animate-pulse" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-5">
          <section className="panel space-y-4 p-5 lg:col-span-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-teal-700">Student</p>
              <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold">
                {name}
              </h3>
              <p className="text-sm text-slate-500">{student?.studentId}</p>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2">
              {[
                ["Email", student?.email || "—"],
                ["Phone", student?.phone || "—"],
                ["Grade", student?.grade || "—"],
                ["Status", student?.status || "—"],
                ["Admission", student?.admissionDate || "—"],
                ["Monthly fee", formatCurrency(student?.monthlyFee)],
                ["Guardian", student?.guardianName || "—"],
                ["Guardian email", student?.guardianEmail || "—"],
                ["Address", student?.address || "—"],
                ["Joined portal", formatDate(student?.createdAt)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 px-3 py-2.5">
                  <dt className="text-xs font-medium text-slate-500">{label}</dt>
                  <dd className="mt-0.5 text-sm font-medium text-slate-800">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="space-y-4 lg:col-span-2">
            <section className="panel p-5">
              <h3 className="font-semibold text-slate-900">Batch</h3>
              {batch ? (
                <div className="mt-3 space-y-2 text-sm text-slate-600">
                  <p className="text-lg font-semibold text-slate-900">{batch.name}</p>
                  <p>{batch.subject || "Subject not set"}</p>
                  <p>Teacher: {batch.teacher || "—"}</p>
                  <p>Room: {batch.room || "—"}</p>
                  <p>
                    {(batch.days || []).join(", ") || "Days TBA"} · {batch.startTime || "—"} –{" "}
                    {batch.endTime || "—"}
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  {student?.batchName || "Not assigned to a batch yet."}
                </p>
              )}
            </section>

            <section className="panel p-5">
              <h3 className="font-semibold text-slate-900">Change password</h3>
              <form className="mt-3 space-y-3" onSubmit={handlePassword}>
                <input
                  className="login-input"
                  type="password"
                  placeholder="Current password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <input
                  className="login-input"
                  type="password"
                  placeholder="New password (min 8)"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <Button type="submit" className="w-full" disabled={saving}>
                  {saving ? "Updating…" : "Update password"}
                </Button>
              </form>
            </section>
          </div>
        </div>
      )}
    </Container>
  );
}
