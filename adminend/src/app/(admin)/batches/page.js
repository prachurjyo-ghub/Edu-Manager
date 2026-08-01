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
import { formatCurrency } from "@/lib/utils";

export default function BatchesPage() {
  const [batches, setBatches] = useState([]);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  async function load(nextStatus = status) {
    setLoading(true);
    try {
      const query = nextStatus !== "all" ? `?status=${encodeURIComponent(nextStatus)}` : "";
      const res = await apiRequest(`/batches${query}`, { token: getToken() });
      setBatches(res.data.batches || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load("all");
  }, []);

  async function handleDelete(id) {
    if (!confirm("Delete this batch?")) return;
    try {
      await apiRequest(`/batches/${id}`, { method: "DELETE", token: getToken() });
      toast.success("Batch deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <AdminShell title="Batches">
      <PageHeader
        title="Batch Management"
        subtitle="Create and manage coaching batches."
        actionHref="/batches/new"
        actionLabel="New Batch"
        actionIcon={HiOutlinePlus}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {["all", "Active", "Inactive"].map((s) => (
          <Button
            key={s}
            type="button"
            size="sm"
            variant={status === s ? "default" : "outline"}
            onClick={() => {
              setStatus(s);
              load(s);
            }}
          >
            {s === "all" ? "All" : s}
          </Button>
        ))}
      </div>

      <div className="teacher-list-table-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} cols={7} />
        ) : (
          <table className="teacher-list-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Subject</th>
                <th>Teacher</th>
                <th>Schedule</th>
                <th>Fee</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {batches.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "1.5rem" }}>
                    No batches found
                  </td>
                </tr>
              ) : (
                batches.map((b) => (
                  <tr key={b._id}>
                    <td>{b.name}</td>
                    <td>{b.subject || "—"}</td>
                    <td>{b.teacher || "—"}</td>
                    <td>
                      {(b.days || []).join(", ") || "—"}{" "}
                      {b.startTime ? `· ${b.startTime}-${b.endTime}` : ""}
                    </td>
                    <td>{formatCurrency(b.monthlyFee)}</td>
                    <td>
                      <Badge variant={b.status === "Active" ? "success" : "muted"}>{b.status}</Badge>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/batches/${b._id}/edit`}>
                            <HiOutlinePencilSquare size={14} />
                            Edit
                          </Link>
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(b._id)}>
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
