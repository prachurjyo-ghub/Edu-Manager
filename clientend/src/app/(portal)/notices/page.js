"use client";

import { useEffect, useState } from "react";

import Container from "@/components/Container";
import { apiRequest } from "@/lib/api";
import { getToken } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils";

export default function NoticesPage() {
  const [notices, setNotices] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/student/notices", { token: getToken() })
      .then((res) => setNotices(res.data?.notices || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Container>
      <div className="mb-6 animate-rise">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold text-slate-900">
          Notices
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Announcements for everyone and your batch.
        </p>
      </div>

      {error ? (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">{error}</p>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="panel h-28 animate-pulse" />
          ))}
        </div>
      ) : notices.length === 0 ? (
        <div className="panel p-8 text-center text-slate-500">No notices yet.</div>
      ) : (
        <div className="space-y-3">
          {notices.map((notice, idx) => (
            <article
              key={notice._id}
              className="panel animate-rise p-5"
              style={{ animationDelay: `${idx * 40}ms` }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-slate-900">
                  {notice.title}
                </h3>
                <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800">
                  {notice.targetType === "batches" ? "Your batch" : "Everyone"}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {notice.body || "No details."}
              </p>
              <p className="mt-3 text-xs text-slate-400">{formatDate(notice.createdAt)}</p>
            </article>
          ))}
        </div>
      )}
    </Container>
  );
}
