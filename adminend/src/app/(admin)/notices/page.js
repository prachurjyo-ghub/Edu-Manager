"use client";

import { useEffect, useState } from "react";
import { HiOutlinePaperAirplane, HiOutlineTrash } from "react-icons/hi2";
import { toast } from "sonner";

import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableSkeleton } from "@/components/ui/skeleton";
import AdminShell from "@/layout/AdminShell";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";

export default function NoticesPage() {
  const [notices, setNotices] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: "",
    body: "",
    targetType: "all",
    targetBatchIds: [],
  });
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [noticesRes, batchesRes] = await Promise.all([
        apiRequest("/notices", { token: getToken() }),
        apiRequest("/batches", { token: getToken() }),
      ]);
      setNotices(noticesRes.data.notices || []);
      setBatches(batchesRes.data.batches || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function toggleBatch(id) {
    setForm((prev) => ({
      ...prev,
      targetBatchIds: prev.targetBatchIds.includes(id)
        ? prev.targetBatchIds.filter((x) => x !== id)
        : [...prev.targetBatchIds, id],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setSaving(true);
    try {
      await apiRequest("/notices", {
        method: "POST",
        body: form,
        token: getToken(),
      });
      toast.success("Notice posted");
      setForm({ title: "", body: "", targetType: "all", targetBatchIds: [] });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this notice?")) return;
    try {
      await apiRequest(`/notices/${id}`, { method: "DELETE", token: getToken() });
      toast.success("Notice deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AdminShell title="Notices">
      <PageHeader
        title="Notices"
        subtitle="Post announcements for all students or selected batches."
      />

      <form onSubmit={handleSubmit} className="mb-8">
        <section className="add-teacher-section">
          <div className="add-teacher-section-body">
            <div className="add-teacher-form-grid">
              <div className="add-teacher-field">
                <label>Title</label>
                <input
                  className="add-teacher-input"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>
              <div className="add-teacher-field">
                <label>Audience</label>
                <select
                  className="add-teacher-select"
                  value={form.targetType}
                  onChange={(e) => setForm((p) => ({ ...p, targetType: e.target.value }))}
                >
                  <option value="all">All students</option>
                  <option value="batches">Selected batches</option>
                </select>
              </div>
              <div className="add-teacher-field" style={{ gridColumn: "1 / -1" }}>
                <label>Body</label>
                <textarea
                  className="add-teacher-input"
                  rows={4}
                  value={form.body}
                  onChange={(e) => setForm((p) => ({ ...p, body: e.target.value }))}
                />
              </div>
            </div>
            {form.targetType === "batches" ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {batches.map((b) => (
                  <Button
                    key={b._id}
                    type="button"
                    size="sm"
                    variant={form.targetBatchIds.includes(b._id) ? "default" : "outline"}
                    onClick={() => toggleBatch(b._id)}
                  >
                    {b.name}
                  </Button>
                ))}
              </div>
            ) : null}
            <Button type="submit" disabled={saving} className="mt-4">
              <HiOutlinePaperAirplane size={16} />
              {saving ? "Posting..." : "Post Notice"}
            </Button>
          </div>
        </section>
      </form>

      <div className="teacher-list-table-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={4} cols={4} />
        ) : (
          <table className="teacher-list-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Audience</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {notices.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "1.5rem" }}>
                    No notices yet
                  </td>
                </tr>
              ) : (
                notices.map((n) => (
                  <tr key={n._id}>
                    <td>
                      <strong>{n.title}</strong>
                      <div className="text-sm text-slate-500">{n.body}</div>
                    </td>
                    <td>
                      <Badge variant="secondary">
                        {n.targetType === "all" ? "All" : `${n.targetBatchIds?.length || 0} batches`}
                      </Badge>
                    </td>
                    <td>{n.createdAt ? new Date(n.createdAt).toLocaleString() : "—"}</td>
                    <td>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(n._id)}>
                        <HiOutlineTrash size={14} />
                        Delete
                      </Button>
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
