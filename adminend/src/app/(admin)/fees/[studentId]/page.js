"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { PageHeaderSkeleton } from "@/components/ui/skeleton";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatCurrency, fullName } from "@/lib/utils";

export default function CollectFeePage() {
  const { studentId } = useParams();
  const router = useRouter();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    month: "",
    monthKey: "",
    payable: "",
    paid: "",
    method: "Cash",
    paidBy: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const month = now.toLocaleString("en-US", { month: "long", year: "numeric" });
    setForm((prev) => ({ ...prev, month, monthKey }));

    if (!studentId) return;
    setLoading(true);
    apiRequest(`/students/${studentId}`, { token: getToken() })
      .then((res) => {
        const s = res.data.student;
        setStudent(s);
        setForm((prev) => ({
          ...prev,
          payable: s.monthlyFee || 0,
          paid: s.monthlyFee || 0,
        }));
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [studentId]);

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/fees", {
        method: "POST",
        body: {
          studentId,
          studentName: student ? fullName(student.firstName, student.lastName) : "",
          month: form.month,
          monthKey: form.monthKey,
          payable: Number(form.payable) || 0,
          paid: Number(form.paid) || 0,
          method: form.method,
          paidBy: form.paidBy,
          notes: form.notes,
        },
        token: getToken(),
      });
      toast.success("Fee collected");
      router.push("/payments");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell title="Collect Fee">
      {loading ? (
        <PageHeaderSkeleton />
      ) : (
        <PageHeader
          title="Collect Fee"
          subtitle={
            student
              ? `${fullName(student.firstName, student.lastName)} · ${formatCurrency(student.monthlyFee)}/mo`
              : "Student not found"
          }
        >
          <Button asChild variant="outline">
            <Link href="/fees">Back to Fees</Link>
          </Button>
        </PageHeader>
      )}

      <form onSubmit={handleSubmit}>
        <section className="add-teacher-section">
          <div className="add-teacher-section-body">
            <div className="add-teacher-form-grid">
              <div className="add-teacher-field">
                <label>Month</label>
                <input
                  className="add-teacher-input"
                  value={form.month}
                  onChange={(e) => update("month", e.target.value)}
                />
              </div>
              <div className="add-teacher-field">
                <label>Month Key (YYYY-MM)</label>
                <input
                  className="add-teacher-input"
                  value={form.monthKey}
                  onChange={(e) => update("monthKey", e.target.value)}
                />
              </div>
              <div className="add-teacher-field">
                <label>Payable</label>
                <input
                  className="add-teacher-input"
                  type="number"
                  value={form.payable}
                  onChange={(e) => update("payable", e.target.value)}
                />
              </div>
              <div className="add-teacher-field">
                <label>Paid Amount</label>
                <input
                  className="add-teacher-input"
                  type="number"
                  value={form.paid}
                  onChange={(e) => update("paid", e.target.value)}
                />
              </div>
              <div className="add-teacher-field">
                <label>Method</label>
                <select
                  className="add-teacher-select"
                  value={form.method}
                  onChange={(e) => update("method", e.target.value)}
                >
                  <option>Cash</option>
                  <option>bKash</option>
                  <option>Nagad</option>
                  <option>Bank</option>
                </select>
              </div>
              <div className="add-teacher-field">
                <label>Paid By</label>
                <input
                  className="add-teacher-input"
                  value={form.paidBy}
                  onChange={(e) => update("paidBy", e.target.value)}
                />
              </div>
              <div className="add-teacher-field">
                <label>Notes</label>
                <input
                  className="add-teacher-input"
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" disabled={saving || loading} className="mt-4">
              {saving ? "Saving..." : "Collect Payment"}
            </Button>
          </div>
        </section>
      </form>
    </AdminShell>
  );
}
