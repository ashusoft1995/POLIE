"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { crimeReportApi } from "@/lib/api-client";

interface ReviewedCrimeReport {
  id: number;
  caseNumber: string;
  crimeType: string;
  incidentLocation: string;
  status: string;
  submittedAt: string;
}

export default function PreventiveForwardPage() {
  const [reports, setReports] = useState<ReviewedCrimeReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const all = await crimeReportApi.getAll() as ReviewedCrimeReport[];
      setReports(all.filter((report) => report.status === "UNDER_REVIEW"));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load reviewed crime reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(refresh); }, [refresh]);

  return (
    <section className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">Reports Sent to Police Head</h2>
          <p className="text-sm text-[var(--slate)]">Reviewed reports awaiting detective assignment by the Police Head.</p>
        </div>
        <button type="button" onClick={() => void refresh()} aria-label="Refresh reports" className="rounded-xl border border-[var(--border)] p-2">
          <RefreshCw size={16} />
        </button>
      </header>
      {error && <p role="alert" className="card p-4 text-sm text-red-600">{error}</p>}
      {loading ? <div className="card p-8 text-center">Loading reports…</div> : reports.length === 0 ? (
        <div className="card p-8 text-center text-sm text-[var(--muted)]">No reports are waiting for detective assignment.</div>
      ) : (
        <div className="card divide-y divide-[var(--border)]">
          {reports.map((report) => (
            <article key={report.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold text-[var(--navy)]">{report.crimeType} · {report.incidentLocation}</p>
                <p className="text-xs text-[var(--muted)]">{report.caseNumber} · Submitted {report.submittedAt?.split("T")[0] ?? "—"}</p>
              </div>
              <span className="badge badge-blue">Awaiting Head Assignment</span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
