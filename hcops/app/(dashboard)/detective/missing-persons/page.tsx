"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Save } from "lucide-react";
import { missingPersonApi } from "@/lib/api-client";
import CitizenEvidenceGallery, { type CitizenEvidenceImage } from "@/components/forms/CitizenEvidenceGallery";

const REPORT_STATUSES = ["ACTIVE", "UNDER_INVESTIGATION", "FOUND_SAFE", "FOUND_DECEASED", "CLOSED"];

interface MissingPersonReport {
  id: number;
  status: string;
  caseNumber: string;
  missingPersonName: string;
  missingPersonAge?: number;
  lastSeenLocation?: string;
  physicalDescription?: string;
  circumstances?: string;
  evidenceImages?: CitizenEvidenceImage[];
}

export default function DetectiveMissingPersonsPage() {
  const [reports, setReports] = useState<MissingPersonReport[]>([]);
  const [statuses, setStatuses] = useState<Record<number, string>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      const user = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
      if (!user.id) throw new Error("Your detective account could not be identified.");
      const data = await missingPersonApi.getByOfficer(Number(user.id));
      setReports(data);
      setStatuses(Object.fromEntries(data.map((report: MissingPersonReport) => [report.id, report.status])));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load assigned missing-person reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(fetchReports); }, [fetchReports]);

  async function saveReport(report: MissingPersonReport) {
    setSavingId(report.id);
    setError("");
    setMessage("");
    try {
      const updated = await missingPersonApi.updateStatus(
        report.id,
        statuses[report.id] ?? report.status,
        notes[report.id],
      );
      setReports((items) => items.map((item) => item.id === updated.id ? updated : item));
      setNotes((items) => ({ ...items, [report.id]: "" }));
      setMessage(`Updated ${updated.caseNumber}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update the report.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">Assigned Missing-Person Reports</h2>
          <p className="mt-1 text-sm text-[var(--slate)]">Update investigation progress for reports assigned to you.</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            void fetchReports();
          }}
          disabled={loading}
          aria-label="Refresh assigned missing-person reports"
          className="rounded-xl border border-[var(--border)] p-2 text-[var(--slate)] hover:bg-[var(--surface2)] disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {error && <p role="alert" className="card p-4 text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="card p-4 text-sm text-green-700">{message}</p>}

      {loading ? (
        <p className="card p-10 text-center text-sm text-[var(--muted)]">Loading assigned reports…</p>
      ) : reports.length === 0 ? (
        <p className="card p-10 text-center text-sm text-[var(--muted)]">No missing-person reports are assigned to you.</p>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <article key={report.id} className="card space-y-4 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-[var(--navy)]">{report.missingPersonName}</h3>
                  <p className="mt-1 text-xs text-[var(--slate)]">
                    {report.caseNumber} · Age {report.missingPersonAge} · Last seen {report.lastSeenLocation}
                  </p>
                  <p className="mt-2 text-sm text-[var(--charcoal)]">{report.physicalDescription}</p>
                  {report.circumstances && <p className="mt-2 text-sm text-[var(--slate)]">{report.circumstances}</p>}
                  <div className="mt-3"><CitizenEvidenceGallery images={report.evidenceImages} /></div>
                </div>
                <span className="badge badge-blue">{report.status.replace(/_/g, " ")}</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
                <label className="text-xs font-semibold text-[var(--slate)]">
                  Update status
                  <select
                    value={statuses[report.id] ?? report.status}
                    onChange={(event) => setStatuses((items) => ({ ...items, [report.id]: event.target.value }))}
                    className="input mt-1 w-full"
                  >
                    {REPORT_STATUSES.map((status) => (
                      <option key={status} value={status}>{status.replace(/_/g, " ")}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-[var(--slate)]">
                  Investigation note (optional)
                  <input
                    value={notes[report.id] ?? ""}
                    onChange={(event) => setNotes((items) => ({ ...items, [report.id]: event.target.value }))}
                    className="input mt-1 w-full"
                    maxLength={1000}
                  />
                </label>
                <button
                  onClick={() => void saveReport(report)}
                  disabled={savingId === report.id}
                  className="btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Save size={14} /> {savingId === report.id ? "Saving…" : "Save update"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
