"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { UserX, FileText, Eye, X, RefreshCw, Plus, AlertTriangle, Search } from "lucide-react";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { crimeReportApi } from "@/lib/api-client";

/* ── Types ─────────────────────────────────────────────────── */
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
};

type FormState = {
  citizenNumber: string;
  crimeType: string;
  description: string;
  incidentLocation: string;
  incidentDate: string;
  suspectDescription: string;
  isUrgent: boolean;
};

type Errors = Partial<Record<keyof FormState, string>>;

const EMPTY: FormState = {
  citizenNumber: "",
  crimeType: "", description: "", incidentLocation: "",
  incidentDate: "", suspectDescription: "", isUrgent: false,
};

const CRIME_TYPES = [
  "Theft", "Assault", "Robbery", "Fraud", "Drug Offence",
  "Murder", "Kidnapping", "Burglary", "Cybercrime",
  "Domestic Violence", "Missing Person", "Other",
];

const STATUS_COLORS: Record<string, string> = {
  PENDING:        "badge-yellow",
  UNDER_REVIEW:   "badge-blue",
  ASSIGNED:       "badge-blue",
  INVESTIGATING:  "badge-blue",
  RESOLVED:       "badge-green",
  CLOSED:         "badge-gray",
  REJECTED:       "badge-red",
};

/* ── Validation ─────────────────────────────────────────────── */
function validate(f: FormState): Errors {
  const e: Errors = {};
  if (!f.crimeType)
    e.crimeType = "Select a crime type.";
  if (!f.description.trim() || f.description.trim().length < 10)
    e.description = "Description must be at least 10 characters.";
  if (!f.incidentLocation.trim())
    e.incidentLocation = "Incident location is required.";
  if (!f.incidentDate)
    e.incidentDate = "Incident date is required.";
  return e;
}

/* ── Component ──────────────────────────────────────────────── */
export default function PreventiveRegisterPage() {
  const [reports, setReports]     = useState<Report[]>([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [open, setOpen]           = useState(false);
  const [form, setForm]           = useState<FormState>({ ...EMPTY });
  const [errors, setErrors]       = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [viewItem, setViewItem]   = useState<Report | null>(null);
  const [toasts, setToasts]       = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage["type"], message: string) =>
    setToasts(t => [...t, { id: `${Date.now()}-${Math.random()}`, type, message }]), []);
  const removeToast = useCallback((id: string) =>
    setToasts(t => t.filter(x => x.id !== id)), []);

  /* Fetch existing crime reports */
  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const data = await crimeReportApi.getAll();
      setReports(data as Report[]);
    } catch {
      addToast("error", "Failed to load existing reports.");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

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

  function setField(field: keyof FormState, value: string | boolean) {
    setForm(f => ({ ...f, [field]: value }));
    if (errors[field as keyof Errors]) {
      setErrors(e => { const c = { ...e }; delete c[field as keyof Errors]; return c; });
    }
  }

  /* Submit to real API */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      addToast("error", "Please fix the highlighted fields.");
      return;
    }
    setSubmitting(true);
    try {
      await crimeReportApi.submit({
        citizenNumber:      form.citizenNumber.trim() || null,
        crimeType:          form.crimeType,
        description:        form.description.trim(),
        incidentLocation:   form.incidentLocation.trim(),
        incidentDate:       form.incidentDate ? `${form.incidentDate}T00:00:00` : new Date().toISOString(),
        suspectDescription: form.suspectDescription.trim() || null,
        isUrgent:           form.isUrgent,
      });
      addToast("success", `Crime report for "${form.crimeType}" submitted successfully.`);
      setOpen(false);
      setForm({ ...EMPTY });
      setErrors({});
      await fetchReports();
    } catch (err: any) {
      addToast("error", err?.message ?? "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  /* ── UI ───────────────────────────────────────────────────── */
  return (
    <>
      <div className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Crime Report Registration</h2>
            <p className="text-sm text-[var(--slate)] mt-0.5">
              File and track crime reports in the system.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchReports}
              className="p-2 rounded-xl border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => { setForm({ ...EMPTY }); setErrors({}); setOpen(true); }}
              className="btn-primary"
            >
              <Plus size={15} /> File Crime Report
            </motion.button>
          </div>
        </div>

        {/* Summary */}
        <div className="preventive-kpis grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Reports",  value: reports.length },
            { label: "Pending Review", value: reports.filter(r => r.status === "PENDING").length },
            { label: "Investigating",  value: reports.filter(r => ["ASSIGNED","INVESTIGATING","UNDER_REVIEW"].includes(r.status)).length },
            { label: "Urgent",         value: reports.filter(r => r.isUrgent).length },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="card p-4">
              <p className="text-2xl font-extrabold text-[var(--navy)] tabular-nums">{s.value}</p>
              <p className="text-xs text-[var(--slate)] mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="card flex flex-col gap-2 p-3 sm:flex-row">
          <label className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-3">
            <Search size={14} className="shrink-0 text-[var(--muted)]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reference, citizen ID, type, or location…"
              aria-label="Search registered crime reports"
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--navy)] outline-none placeholder:text-[var(--muted)]"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear report search">
                <X size={14} className="text-[var(--muted)]" />
              </button>
            )}
          </label>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter reports by status"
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

        {/* Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="responsive-data-table w-full text-sm">
              <thead>
                <tr className="bg-[var(--surface2)] border-b border-[var(--border)]">
                  {["Ref #", "Reporter", "Crime Type", "Location", "Date Filed", "Urgent", "Status", ""].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-[var(--slate)] uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-[var(--muted)] text-sm">Loading reports…</td>
                  </tr>
                ) : filteredReports.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12">
                      <FileText size={32} className="mx-auto mb-2 text-[var(--muted)]" />
                      <p className="text-sm text-[var(--slate)]">
                        {reports.length === 0 ? "No crime reports yet. File the first one." : "No reports match your filters."}
                      </p>
                    </td>
                  </tr>
                ) : filteredReports.map(r => (
                  <tr key={r.id} className="responsive-data-row hover:bg-[var(--surface2)] transition-colors">
                    <td data-label="Reference" className="px-4 py-3 font-mono text-xs text-[var(--green)] font-medium">{r.caseNumber}</td>
                    <td data-label="Reporter" className="px-4 py-3">
                      <p className="text-xs text-[var(--muted)]">Citizen ID</p>
                      <p className="font-semibold text-[var(--navy)]">{r.citizenNumber ?? "Unlinked"}</p>
                    </td>
                    <td data-label="Crime type" className="px-4 py-3 text-red-600 font-medium">{r.crimeType}</td>
                    <td data-label="Location" className="px-4 py-3 text-[var(--charcoal)] max-w-[160px]">
                      <span className="truncate block">{r.incidentLocation}</span>
                    </td>
                    <td data-label="Date filed" className="px-4 py-3 text-[var(--slate)] whitespace-nowrap">
                      {r.submittedAt?.split("T")[0] ?? "—"}
                    </td>
                    <td data-label="Urgent" className="px-4 py-3">
                      {r.isUrgent ? (
                        <span className="flex items-center gap-1 text-xs font-bold text-red-600">
                          <AlertTriangle size={11} /> Yes
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--muted)]">No</span>
                      )}
                    </td>
                    <td data-label="Status" className="px-4 py-3">
                      <span className={`badge ${STATUS_COLORS[r.status] ?? "badge-gray"}`}>
                        {r.status?.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td data-label="Actions" className="px-4 py-3">
                      <button
                        onClick={() => setViewItem(r)}
                        className="action-btn action-btn-view"
                        title="View"
                        aria-label={`View report ${r.caseNumber}`}
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── New Report Modal ─────────────────────────────────── */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="relative w-[calc(100%-1rem)] max-w-lg rounded-2xl bg-[var(--card-bg)] p-4 shadow-2xl z-10 max-h-[calc(100dvh-2rem)] overflow-y-auto sm:p-6"
            role="dialog" aria-modal="true" aria-labelledby="preventive-register-title"
          >
            <button type="button" onClick={() => setOpen(false)} aria-label="Close crime report form" className="absolute top-4 right-4 text-[var(--muted)] hover:text-[var(--navy)]">
              <X size={18} />
            </button>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-orange-100 flex items-center justify-center">
                <UserX size={16} className="text-orange-600" />
              </div>
              <h3 id="preventive-register-title" className="text-base font-bold text-[var(--navy)]">File Crime Report</h3>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Reporter info */}
              <p className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-widest border-b border-[var(--border)] pb-1">
                Citizen Reference
              </p>
              <div>
                <label className="block text-xs font-semibold text-[var(--charcoal)] mb-1">
                  Citizen account ID (optional)
                </label>
                <input type="text" value={form.citizenNumber} onChange={e => setField("citizenNumber", e.target.value)}
                  placeholder="Example: 0001" maxLength={20} className="input w-full text-sm" />
              </div>

              {/* Crime info */}
              <p className="text-[10px] font-bold text-[var(--muted)] uppercase tracking-widest border-b border-[var(--border)] pb-1 pt-1">
                Crime Details
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--charcoal)] mb-1">
                    Crime Type <span className="text-red-500">*</span>
                  </label>
                  <select value={form.crimeType} onChange={e => setField("crimeType", e.target.value)}
                    className={`input w-full text-sm ${errors.crimeType ? "border-red-400" : ""}`}>
                    <option value="">Select…</option>
                    {CRIME_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                  {errors.crimeType && <p className="text-xs text-red-500 mt-0.5">{errors.crimeType}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--charcoal)] mb-1">
                    Incident Date <span className="text-red-500">*</span>
                  </label>
                  <input type="date" value={form.incidentDate} onChange={e => setField("incidentDate", e.target.value)}
                    className={`input w-full text-sm ${errors.incidentDate ? "border-red-400" : ""}`} />
                  {errors.incidentDate && <p className="text-xs text-red-500 mt-0.5">{errors.incidentDate}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--charcoal)] mb-1">
                    Incident Location <span className="text-red-500">*</span>
                  </label>
                  <input type="text" value={form.incidentLocation} onChange={e => setField("incidentLocation", e.target.value)}
                    placeholder="Street / area" className={`input w-full text-sm ${errors.incidentLocation ? "border-red-400" : ""}`} />
                  {errors.incidentLocation && <p className="text-xs text-red-500 mt-0.5">{errors.incidentLocation}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--charcoal)] mb-1">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea rows={3} value={form.description} onChange={e => setField("description", e.target.value)}
                    placeholder="Describe what happened…"
                    className={`input w-full text-sm resize-none ${errors.description ? "border-red-400" : ""}`} />
                  {errors.description && <p className="text-xs text-red-500 mt-0.5">{errors.description}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--charcoal)] mb-1">Suspect Description</label>
                  <textarea rows={2} value={form.suspectDescription} onChange={e => setField("suspectDescription", e.target.value)}
                    placeholder="Physical description, clothing, vehicle…" className="input w-full text-sm resize-none" />
                </div>
                <div className="sm:col-span-2 flex items-center gap-2">
                  <input type="checkbox" id="isUrgent" checked={form.isUrgent}
                    onChange={e => setField("isUrgent", e.target.checked)}
                    className="w-4 h-4 accent-red-500 cursor-pointer" />
                  <label htmlFor="isUrgent" className="text-sm font-semibold text-red-600 cursor-pointer">
                    Mark as Urgent
                  </label>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:gap-3">
                <button type="button" onClick={() => setOpen(false)}
                  className="flex-1 min-h-11 px-4 rounded-xl border border-[var(--border)] text-[var(--slate)] text-sm font-semibold hover:bg-[var(--surface2)] transition-colors"
                  disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" disabled={submitting}
                  className="flex-1 min-h-11 px-4 rounded-xl bg-[var(--green)] hover:bg-[var(--green-dark)] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60">
                  {submitting ? (
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                  ) : <FileText size={15} />}
                  {submitting ? "Submitting…" : "Submit Report"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ── View detail modal ────────────────────────────────── */}
      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setViewItem(null)} />
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="relative w-[calc(100%-1rem)] max-w-sm rounded-2xl bg-[var(--card-bg)] p-4 shadow-2xl z-10 max-h-[calc(100dvh-2rem)] overflow-y-auto sm:p-5"
            role="dialog" aria-modal="true" aria-labelledby="registered-report-title">
            <button type="button" onClick={() => setViewItem(null)} aria-label="Close report details" className="absolute top-3 right-3 text-[var(--muted)] hover:text-[var(--navy)]">
              <X size={16} />
            </button>
            <div className="flex items-center gap-2 mb-3">
              <span className={`badge ${STATUS_COLORS[viewItem.status] ?? "badge-gray"} text-[11px]`}>
                {viewItem.status?.replace(/_/g, " ")}
              </span>
              {viewItem.isUrgent && (
                <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">URGENT</span>
              )}
            </div>
            <h4 id="registered-report-title" className="font-bold text-[var(--navy)]">{viewItem.crimeType}</h4>
            <p className="text-xs font-mono text-[var(--green)] mt-0.5 mb-4">{viewItem.caseNumber}</p>
            <div className="space-y-2">
              {[
                ["Citizen ID", viewItem.citizenNumber ?? "Unlinked"],
                ["Location",  viewItem.incidentLocation],
                ["Incident Date", viewItem.incidentDate?.split("T")[0] ?? "—"],
                ["Filed On",  viewItem.submittedAt?.split("T")[0] ?? "—"],
              ].map(([l, v]) => (
                <div key={l} className="flex justify-between bg-[var(--surface2)] rounded-xl px-3 py-2">
                  <span className="text-[var(--muted)] text-xs">{l}</span>
                  <span className="font-semibold text-[var(--navy)] text-xs">{v}</span>
                </div>
              ))}
              <div className="bg-[var(--surface2)] rounded-xl px-3 py-2">
                <p className="text-[var(--muted)] text-xs mb-1">Description</p>
                <p className="text-[var(--charcoal)] text-xs leading-relaxed">{viewItem.description}</p>
              </div>
              {viewItem.suspectDescription && (
                <div className="bg-[var(--surface2)] rounded-xl px-3 py-2">
                  <p className="text-[var(--muted)] text-xs mb-1">Suspect</p>
                  <p className="text-[var(--charcoal)] text-xs leading-relaxed">{viewItem.suspectDescription}</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
