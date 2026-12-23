"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { FileText, Download, TrendingUp, AlertTriangle, RefreshCw, Eye, X, Search, CheckCircle2, XCircle } from "lucide-react";
import { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { crimeReportApi } from "@/lib/api-client";
import CitizenEvidenceGallery, { type CitizenEvidenceImage } from "@/components/forms/CitizenEvidenceGallery";

const STATUS_COLORS: Record<string, string> = {
  PENDING:        "badge-yellow",
  UNDER_REVIEW:   "badge-blue",
  ASSIGNED:       "badge-blue",
  INVESTIGATING:  "badge-blue",
  PENDING_COURT:  "badge-pink",
  RESOLVED:       "badge-green",
  CLOSED:         "badge-gray",
  REJECTED:       "badge-red",
};

type Report = {
  id: number;
  caseNumber: string;
  citizenNumber?: string | null;
  crimeType: string;
  description: string;
  incidentLocation: string;
  incidentDate: string;
  suspectDescription?: string;
  status: string;
  submittedAt: string;
  isUrgent: boolean;
  officerNotes?: string;
  evidenceImages?: CitizenEvidenceImage[];
};

export default function PreventiveReportsPage() {
  const [reports, setReports]   = useState<Report[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewItem, setViewItem] = useState<Report | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [toasts, setToasts]     = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage["type"], message: string) =>
    setToasts(t => [...t, { id: `${Date.now()}-${Math.random()}`, type, message }]), []);
  const removeToast = useCallback((id: string) =>
    setToasts(t => t.filter(x => x.id !== id)), []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await crimeReportApi.getAll();
      setReports(data as Report[]);
    } catch {
      addToast("error", "Failed to load crime reports from server.");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { void Promise.resolve().then(fetchReports); }, [fetchReports]);

  async function reviewReport(report: Report, status: "UNDER_REVIEW" | "REJECTED") {
    setSavingId(report.id);
    try {
      const updated = await crimeReportApi.updateStatus(report.id, status, reviewNotes);
      setReports((items) => items.map((item) => item.id === updated.id ? updated : item));
      setViewItem(updated);
      setReviewNotes("");
      addToast("success", status === "UNDER_REVIEW"
        ? "Report reviewed and sent to the Police Head for detective assignment."
        : "Report rejected.");
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not update report review.");
    } finally {
      setSavingId(null);
    }
  }

  function handleDownload(rep: Report) {
    const rows = [
      ["Ref #", "Citizen ID", "Crime Type", "Location", "Date", "Status", "Urgent"],
      [rep.caseNumber, rep.citizenNumber ?? "Unlinked", rep.crimeType,
        rep.incidentLocation, rep.incidentDate?.split("T")[0] ?? "", rep.status, rep.isUrgent ? "Yes" : "No"],
    ];
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `crime_report_${rep.caseNumber ?? rep.id}_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    addToast("success", `${rep.crimeType} report downloaded.`);
  }

  const counts = {
    total:   reports.length,
    pending: reports.filter(r => r.status === "PENDING").length,
    urgent:  reports.filter(r => r.isUrgent).length,
  };
  const filteredReports = reports.filter((report) => {
    const query = search.trim().toLowerCase();
    return (!query || [
      report.caseNumber,
      report.citizenNumber ?? "",
      report.crimeType,
      report.incidentLocation,
      report.description,
    ].some((value) => value.toLowerCase().includes(query))) &&
      (statusFilter === "All" || report.status === statusFilter);
  });

  return (
    <>
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Crime Reports</h2>
            <p className="text-sm text-[var(--slate)]">Real-time crime reports submitted by citizens.</p>
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={fetchReports} disabled={loading}
            className="p-2 rounded-xl border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors">
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </motion.button>
        </div>

        <StaggerParent className="preventive-kpis grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Total Reports",    value: counts.total,   icon: FileText },
            { label: "Pending Review",   value: counts.pending, icon: AlertTriangle },
            { label: "Urgent Reports",   value: counts.urgent,  icon: TrendingUp },
          ].map(s => (
            <StaggerChild key={s.label}>
              <motion.div whileHover={{ y: -3 }} className="card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[var(--slate)] uppercase tracking-wide mb-1">{s.label}</p>
                    <p className="text-3xl font-extrabold text-[var(--navy)]">{s.value}</p>
                  </div>
                  <s.icon size={22} className="text-[var(--green)]" />
                </div>
              </motion.div>
            </StaggerChild>
          ))}
        </StaggerParent>

        <div className="card flex flex-col gap-2 p-3 sm:flex-row">
          <label className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-3">
            <Search size={14} className="shrink-0 text-[var(--muted)]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reference, citizen ID, type, or location…"
              aria-label="Search crime reports"
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--navy)] outline-none placeholder:text-[var(--muted)]"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear crime report search">
                <X size={14} className="text-[var(--muted)]" />
              </button>
            )}
          </label>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter crime reports by status"
            className="input min-h-10 text-sm sm:w-auto"
          >
            <option value="All">All statuses</option>
            {Object.keys(STATUS_COLORS).map((status) => (
              <option key={status} value={status}>{status.replace(/_/g, " ")}</option>
            ))}
          </select>
        </div>
        <p className="px-1 text-xs text-[var(--muted)]" aria-live="polite">
          Showing {filteredReports.length} of {reports.length} reports
        </p>

        {loading ? (
          <div className="card p-12 text-center text-[var(--muted)] text-sm">Loading reports…</div>
        ) : filteredReports.length === 0 ? (
          <div className="card p-12 text-center">
            <FileText size={32} className="mx-auto mb-2 text-[var(--muted)]" />
            <p className="text-sm text-[var(--slate)]">
              {reports.length === 0 ? "No crime reports submitted yet." : "No reports match your filters."}
            </p>
          </div>
        ) : (
          <StaggerParent className="space-y-3">
            {filteredReports.map(rep => (
              <StaggerChild key={rep.id}>
                <motion.div whileHover={{ x: 2 }} className="card p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        rep.isUrgent ? "bg-red-100 dark:bg-red-900/20" : "bg-[var(--green-light)]"
                      }`}>
                        <FileText size={18} className={rep.isUrgent ? "text-red-500" : "text-[var(--green)]"} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-[var(--navy)] truncate">{rep.crimeType}</h4>
                          {rep.isUrgent && (
                            <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">
                              URGENT
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--slate)]">
                          {rep.incidentLocation} · Submitted: {rep.submittedAt?.split("T")[0] ?? "—"}
                        </p>
                        <p className="text-xs text-[var(--muted)] mt-0.5">Citizen ID: {rep.citizenNumber ?? "Unlinked"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap justify-start sm:justify-end">
                      <span className={`badge ${STATUS_COLORS[rep.status] ?? "badge-gray"} text-[11px]`}>
                        {rep.status.replace(/_/g, " ")}
                      </span>
                      <span className="text-xs text-[var(--muted)] font-mono">{rep.caseNumber}</span>
                      <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setViewItem(rep)}
                        className="flex min-h-10 items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--slate)] hover:border-[var(--green)] hover:text-[var(--green)] transition-colors">
                        <Eye size={13} /> View
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => handleDownload(rep)}
                        className="flex min-h-10 items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--slate)] hover:border-[var(--green)] hover:text-[var(--green)] transition-colors">
                        <Download size={13} /> Download
                      </motion.button>
                      {rep.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => { setViewItem(rep); setReviewNotes(""); }}
                          className="flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--green)] px-3 py-2 text-xs font-semibold text-white"
                        >
                          Review
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              </StaggerChild>
            ))}
          </StaggerParent>
        )}
      </div>

      {/* Detail modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setViewItem(null)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="relative w-[calc(100%-1rem)] max-w-md rounded-2xl bg-[var(--card-bg)] p-4 shadow-2xl z-10 max-h-[calc(100dvh-2rem)] overflow-y-auto sm:p-6"
            role="dialog" aria-modal="true" aria-labelledby="preventive-report-title">
            <button type="button" onClick={() => setViewItem(null)} aria-label="Close crime report details" className="absolute top-4 right-4 text-[var(--muted)] hover:text-[var(--navy)]">
              <X size={18} />
            </button>
            <div className="flex items-center gap-2 mb-2">
              <span className={`badge ${STATUS_COLORS[viewItem.status] ?? "badge-gray"} text-[11px]`}>
                {viewItem.status.replace(/_/g, " ")}
              </span>
              {viewItem.isUrgent && (
                <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">URGENT</span>
              )}
            </div>
            <h3 id="preventive-report-title" className="text-base font-bold text-[var(--navy)]">{viewItem.crimeType}</h3>
            <p className="text-xs font-mono text-[var(--green)] mt-0.5 mb-4">{viewItem.caseNumber}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm mb-3">
              {[
                ["Citizen ID", viewItem.citizenNumber ?? "Unlinked"],
                ["Location",  viewItem.incidentLocation],
                ["Incident Date", viewItem.incidentDate?.split("T")[0] ?? "—"],
                ["Submitted", viewItem.submittedAt?.split("T")[0] ?? "—"],
              ].map(([l, v]) => (
                <div key={l} className="bg-[var(--surface2)] rounded-xl p-3">
                  <p className="text-xs text-[var(--muted)] mb-0.5">{l}</p>
                  <p className="font-medium text-[var(--navy)] text-xs">{v}</p>
                </div>
              ))}
            </div>
            <div className="bg-[var(--surface2)] rounded-xl p-3 mb-2">
              <p className="text-xs text-[var(--muted)] mb-1">Description</p>
              <p className="text-xs text-[var(--charcoal)] leading-relaxed">{viewItem.description}</p>
            </div>
            {viewItem.suspectDescription && (
              <div className="bg-[var(--surface2)] rounded-xl p-3">
                <p className="text-xs text-[var(--muted)] mb-1">Suspect Description</p>
                <p className="text-xs text-[var(--charcoal)] leading-relaxed">{viewItem.suspectDescription}</p>
              </div>
            )}
            <CitizenEvidenceGallery images={viewItem.evidenceImages} />
            {viewItem.status === "PENDING" && (
              <div className="mt-3 space-y-2">
                <label className="block text-xs font-semibold text-[var(--slate)]">
                  Review notes for the Police Head
                  <textarea
                    value={reviewNotes}
                    onChange={(event) => setReviewNotes(event.target.value)}
                    className="input mt-1 w-full"
                    rows={3}
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={savingId === viewItem.id}
                    onClick={() => void reviewReport(viewItem, "UNDER_REVIEW")}
                    className="btn-primary flex-1 disabled:opacity-50"
                  >
                    <CheckCircle2 size={14} /> Send to Police Head
                  </button>
                  <button
                    type="button"
                    disabled={savingId === viewItem.id || !reviewNotes.trim()}
                    onClick={() => void reviewReport(viewItem, "REJECTED")}
                    className="flex-1 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
                  >
                    <XCircle size={14} /> Reject
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
