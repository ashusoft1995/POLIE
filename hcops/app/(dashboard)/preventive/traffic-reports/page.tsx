"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Send } from "lucide-react";
import { trafficApi } from "@/lib/api-client";

interface TrafficReport {
  id: number;
  reportNumber: string;
  incidentType: string;
  location: string;
  incidentDate: string;
  description: string;
  status: string;
}

export default function PreventiveTrafficReportsPage() {
  const [reports, setReports] = useState<TrafficReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setReports(await trafficApi.getAll() as TrafficReport[]);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load citizen traffic reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(refresh); }, [refresh]);

  async function forward(report: TrafficReport) {
    setBusyId(report.id);
    try {
      const updated = await trafficApi.updateStatus(report.id, "UNDER_REVIEW") as TrafficReport;
      setReports((current) => current.map((item) => item.id === updated.id ? updated : item));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not forward the traffic report.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">Traffic Report Review</h2>
          <p className="text-sm text-[var(--slate)]">Review new citizen reports and forward them to the Police Head.</p>
        </div>
        <button type="button" onClick={() => void refresh()} aria-label="Refresh traffic reports" className="rounded-xl border border-[var(--border)] p-2">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </header>
      {error && <p role="alert" className="card p-4 text-sm text-red-600">{error}</p>}
      {loading ? <div className="card p-8 text-center">Loading traffic reports…</div> : reports.length === 0 ? (
        <div className="card p-8 text-center text-sm text-[var(--muted)]">No citizen traffic reports have been submitted.</div>
      ) : reports.map((report) => (
        <article key={report.id} className="card space-y-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-[var(--navy)]">{report.incidentType} · {report.location}</h3>
              <p className="text-xs text-[var(--muted)]">{report.reportNumber} · {report.incidentDate?.split("T")[0] ?? "—"}</p>
            </div>
            <span className="badge badge-blue">{report.status.replace(/_/g, " ")}</span>
          </div>
          <p className="text-sm text-[var(--slate)]">{report.description}</p>
          {report.status === "PENDING" && (
            <button type="button" disabled={busyId === report.id} onClick={() => void forward(report)} className="btn-primary inline-flex items-center gap-2 disabled:opacity-50">
              <Send size={14} /> Send to Police Head
            </button>
          )}
        </article>
      ))}
    </section>
  );
}
