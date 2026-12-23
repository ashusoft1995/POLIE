"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { missingPersonApi } from "@/lib/api-client";

interface MissingReport {
  id: number;
  caseNumber: string;
  missingPersonName: string;
  missingPersonAge: number;
  lastSeenLocation: string;
  lastSeenDate: string;
  circumstances?: string;
  status: string;
}

export default function PreventiveMissingPersonsPage() {
  const [reports, setReports] = useState<MissingReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await missingPersonApi.getAll() as MissingReport[];
      setReports(data);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load missing-person reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(refresh); }, [refresh]);

  async function review(report: MissingReport, status: "REVIEWED" | "REJECTED") {
    setBusyId(report.id);
    try {
      const updated = await missingPersonApi.updateStatus(report.id, status);
      setReports((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update report review.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">Missing-Person Report Review</h2>
          <p className="text-sm text-[var(--slate)]">Review citizen reports before the Police Head assigns a detective.</p>
        </div>
        <button type="button" onClick={() => void refresh()} aria-label="Refresh reports" className="rounded-xl border border-[var(--border)] p-2">
          <RefreshCw size={16} />
        </button>
      </header>
      {error && <p role="alert" className="card p-4 text-sm text-red-600">{error}</p>}
      {loading ? <div className="card p-8 text-center">Loading reports…</div> : reports.length === 0 ? (
        <div className="card p-8 text-center text-sm text-[var(--muted)]">No missing-person reports have been submitted.</div>
      ) : (
        <div className="grid gap-3">
          {reports.map((report) => (
            <article key={report.id} className="card space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[var(--navy)]">{report.missingPersonName}, age {report.missingPersonAge}</h3>
                  <p className="text-xs text-[var(--muted)]">{report.caseNumber} · Last seen {report.lastSeenLocation} on {report.lastSeenDate?.split("T")[0]}</p>
                </div>
                <span className="badge badge-blue">{report.status.replace(/_/g, " ")}</span>
              </div>
              {report.circumstances && <p className="text-sm text-[var(--slate)]">{report.circumstances}</p>}
              {report.status === "ACTIVE" && (
                <div className="flex gap-2">
                  <button disabled={busyId === report.id} onClick={() => void review(report, "REVIEWED")} className="btn-primary disabled:opacity-50">
                    Send to Police Head
                  </button>
                  <button disabled={busyId === report.id} onClick={() => void review(report, "REJECTED")} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 disabled:opacity-50">
                    Reject
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
