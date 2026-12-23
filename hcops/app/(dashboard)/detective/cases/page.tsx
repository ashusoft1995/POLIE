"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Eye, FileText, Clock, AlertTriangle, CheckCircle2, XCircle, MapPin, RefreshCw, X } from "lucide-react";
import { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import { useToast } from "@/lib/hooks/useToast";
import ToastContainer from "@/components/ui/toast";
import { casesApi, criminalRecordsApi } from "@/lib/api-client";

const STATUS_COLORS: Record<string, string> = {
  OPEN: "badge-yellow",
  "UNDER_INVESTIGATION": "badge-blue",
  "PENDING_CLOSURE_REVIEW": "badge-pink",
  "PENDING_COURT": "badge-pink",
  "CLOSED_SOLVED": "badge-green",
  "CLOSED_UNSOLVED": "badge-gray",
  Open: "badge-yellow",
  "Under Investigation": "badge-blue",
  "Pending Closure": "badge-pink",
  Closed: "badge-green",
};

const PRIORITY_COLORS: Record<string, string> = {
  HIGH: "text-red-500",
  MEDIUM: "text-yellow-600",
  LOW: "text-green-600",
  High: "text-red-500",
  Medium: "text-yellow-600",
  Low: "text-green-600",
};

interface DetectiveCaseRecord {
  id: number;
  status: string;
}

export default function DetectiveCasesPage() {
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [viewCase, setViewCase] = useState<any | null>(null);
  const [statusDraft, setStatusDraft] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [suspectName, setSuspectName] = useState("");
  const [suspectAliases, setSuspectAliases] = useState("");
  const [savingCriminal, setSavingCriminal] = useState(false);
  const { toasts, addToast, removeToast } = useToast();

  const fetchCases = useCallback(async () => {
    setLoading(true);
    try {
      const user = JSON.parse(sessionStorage.getItem("hcops_user") || "{}");
      const data = (user.id ? await casesApi.getByDetective(user.id) : await casesApi.getAll()) as DetectiveCaseRecord[];
      setCases(data);
      const openId = new URLSearchParams(window.location.search).get("open");
      const requestedCase = data.find((item) => String(item.id) === openId);
      if (requestedCase) {
        setViewCase(requestedCase);
        setStatusDraft(requestedCase.status);
      }
      setLoadError("");
    } catch (error) {
      setCases([]);
      setLoadError(error instanceof Error ? error.message : "Could not load cases from the server.");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    void Promise.resolve().then(fetchCases);
  }, [fetchCases]);

  async function saveCaseStatus() {
    if (!viewCase || !statusDraft) return;
    setSavingStatus(true);
    try {
      const updated = await casesApi.updateStatus(viewCase.id, statusDraft);
      setCases((items) => items.map((item) => item.id === updated.id ? updated : item));
      setViewCase(updated);
      addToast("Case status updated.", "success");
    } catch (error) {
      addToast(error instanceof Error ? error.message : "Could not update case status.", "error");
    } finally {
      setSavingStatus(false);
    }
  }

  async function registerCriminal() {
    if (!viewCase || !suspectName.trim()) return;
    setSavingCriminal(true);
    try {
      await criminalRecordsApi.create({
        fullName: suspectName.trim(),
        aliases: suspectAliases.trim() || null,
        offence: viewCase.caseType || viewCase.crimeType || "OTHER",
        caseNumber: viewCase.caseNumber,
        status: "UNDER_INVESTIGATION",
        lastKnownAddress: viewCase.location || null,
        notes: `Registered from detective case ${viewCase.caseNumber}.`,
      });
      setSuspectName("");
      setSuspectAliases("");
      addToast("Suspect registered in the criminal records database.", "success");
    } catch (error) {
      addToast(error instanceof Error ? error.message : "Could not register the suspect.", "error");
    } finally {
      setSavingCriminal(false);
    }
  }

  const filtered = cases.filter((c) => {
    const q = search.trim().toLowerCase();
    const title = (c.title || "").toLowerCase();
    const num = (c.caseNumber || c.trackingId || "").toLowerCase();
    const location = (c.location || "").toLowerCase();
    const type = (c.caseType || c.crimeType || "").toLowerCase();
    return (
      (!q || title.includes(q) || num.includes(q) || location.includes(q) || type.includes(q)) &&
      (statusFilter === "All" || String(c.status || "").toUpperCase().replace(/ /g, "_") === statusFilter) &&
      (priorityFilter === "All" || String(c.priority || "").toUpperCase() === priorityFilter)
    );
  });
  const hasFilters = Boolean(search || statusFilter !== "All" || priorityFilter !== "All");

  const statsByStatus = {
    total: cases.length,
    investigating: cases.filter(
      (c) => c.status === "UNDER_INVESTIGATION" || c.status === "Under Investigation"
    ).length,
    pending: cases.filter((c) => c.status === "PENDING_CLOSURE_REVIEW" || c.status === "Pending Closure")
      .length,
    closed: cases.filter((c) => c.status === "CLOSED_SOLVED" || c.status === "Closed").length,
  };

  return (
    <>
      {loadError && <div role="alert" className="card p-4 text-sm text-red-600">{loadError}</div>}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">My Assigned Cases</h2>
            <p className="text-sm text-[var(--slate)]">View and manage your investigation cases.</p>
          </div>
          <button
            type="button"
            onClick={fetchCases}
            aria-label="Refresh cases"
            title="Refresh cases"
            className="p-2 rounded-xl border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
          >
            <RefreshCw size={15} />
          </button>
        </div>

        <StaggerParent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total", value: statsByStatus.total, icon: FileText, color: "blue" },
            {
              label: "Investigating",
              value: statsByStatus.investigating,
              icon: Clock,
              color: "yellow",
            },
            {
              label: "Pending",
              value: statsByStatus.pending,
              icon: AlertTriangle,
              color: "pink",
            },
            {
              label: "Closed",
              value: statsByStatus.closed,
              icon: CheckCircle2,
              color: "green",
            },
          ].map((s) => (
            <StaggerChild key={s.label}>
              <motion.div whileHover={{ y: -4 }} className="card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[var(--slate)] uppercase tracking-wide mb-1">
                      {s.label}
                    </p>
                    <p className="text-3xl font-extrabold text-[var(--navy)]">{s.value}</p>
                  </div>
                  <s.icon size={24} className={`text-${s.color}-600`} />
                </div>
              </motion.div>
            </StaggerChild>
          ))}
        </StaggerParent>

        <div className="card p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(180px,220px)_minmax(150px,180px)_auto]">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="search"
                aria-label="Search cases"
                placeholder="Search title, case ID, type, or location…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-9 w-full text-sm"
              />
            </div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input min-w-0 text-sm"
            >
              <option value="All">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="UNDER_INVESTIGATION">Under Investigation</option>
              <option value="PENDING_EVIDENCE">Pending Evidence</option>
              <option value="PENDING_COURT">Pending Court</option>
              <option value="PENDING_CLOSURE_REVIEW">Pending Closure</option>
              <option value="CLOSED_SOLVED">Closed Solved</option>
              <option value="CLOSED_UNSOLVED">Closed Unsolved</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="input min-w-0 text-sm"
            >
              <option value="All">All Priorities</option>
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={() => { setSearch(""); setStatusFilter("All"); setPriorityFilter("All"); }}
                className="min-h-11 rounded-xl border border-[var(--border)] px-3 text-sm font-semibold text-[var(--slate)] hover:bg-[var(--surface2)]"
              >
                Clear filters
              </button>
            )}
          </div>
          <p className="mt-3 text-xs text-[var(--slate)]" aria-live="polite">
            Showing <span className="font-semibold text-[var(--navy)]">{filtered.length}</span> of {cases.length} assigned cases
          </p>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="responsive-data-table w-full text-sm">
              <thead className="bg-[var(--surface2)] border-b-2 border-[var(--border)]">
                <tr>
                  {["Case ID", "Title", "Type", "Status", "Priority", "Date", "Actions"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-5 py-3 text-left text-xs font-bold text-[var(--slate)] uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-[var(--muted)] text-sm">
                      Loading cases…
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <XCircle size={32} className="mx-auto mb-2 text-[var(--muted)]" />
                      <p className="text-sm text-[var(--slate)]">No cases match your filters.</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((c, idx) => (
                    <motion.tr
                      key={c.id || c.trackingId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ backgroundColor: "var(--surface2)" }}
                      className="responsive-data-row transition-colors"
                    >
                      <td data-label="Case ID" className="px-5 py-4 text-sm font-mono font-semibold text-[var(--navy)]">
                        {c.caseNumber || c.trackingId}
                      </td>
                      <td data-label="Title / Location" className="px-5 py-4">
                        <p className="text-sm font-semibold text-[var(--navy)] mb-0.5">
                          {c.title}
                        </p>
                        <p className="text-xs text-[var(--slate)] flex items-center gap-1">
                          <MapPin size={11} />
                          {c.location || "—"}
                        </p>
                      </td>
                      <td data-label="Type" className="px-5 py-4 text-sm text-[var(--charcoal)]">
                        {c.caseType || c.crimeType}
                      </td>
                      <td data-label="Status" className="px-5 py-4">
                        <span className={`badge ${STATUS_COLORS[c.status] || "badge-gray"}`}>
                          {c.status}
                        </span>
                      </td>
                      <td data-label="Priority" className="px-5 py-4">
                        <span
                          className={`text-xs font-bold uppercase ${PRIORITY_COLORS[c.priority] || "text-[var(--slate)]"
                            }`}
                        >
                          {c.priority}
                        </span>
                      </td>
                      <td data-label="Date" className="px-5 py-4 text-sm text-[var(--slate)]">
                        {(c.createdAt || c.reportedDate || "").split("T")[0]}
                      </td>
                      <td data-label="Actions" className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { setViewCase(c); setStatusDraft(c.status); }}
                            className="action-btn action-btn-view"
                          >
                            <Eye size={16} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {viewCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setViewCase(null)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-[var(--card-bg)] rounded-2xl shadow-2xl w-full max-w-lg p-4 sm:p-6 z-10 max-h-[calc(100dvh-2rem)] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detective-case-title"
          >
            <button
              type="button"
              onClick={() => setViewCase(null)}
              aria-label="Close case details"
              className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface2)] hover:text-[var(--navy)] transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[var(--blue-light)] flex items-center justify-center shrink-0">
                <FileText size={18} className="text-[var(--blue)]" />
              </div>
              <div className="flex-1 pr-6">
                <h3 id="detective-case-title" className="text-base font-bold text-[var(--navy)]">{viewCase.title}</h3>
                <p className="text-xs font-mono text-[var(--green)] mt-0.5">
                  {viewCase.caseNumber || viewCase.trackingId}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
              {[
                ["Type", viewCase.caseType || viewCase.crimeType],
                ["Status", viewCase.status],
                ["Priority", viewCase.priority],
                ["Location", viewCase.location || "—"],
                [
                  "Date",
                  (viewCase.createdAt || viewCase.reportedDate || "").split("T")[0],
                ],
                [
                  "Detective",
                  viewCase.assignedDetective?.fullName ||
                  viewCase.assignedDetective ||
                  "Me",
                ],
              ].map(([l, v]) => (
                <div key={l} className="bg-[var(--surface2)] rounded-xl p-3">
                  <p className="text-xs text-[var(--muted)] mb-0.5 uppercase font-semibold">
                    {l}
                  </p>
                  <p className="font-medium text-[var(--navy)] text-xs">{String(v)}</p>
                </div>
              ))}
            </div>

            {viewCase.description && (
              <div className="bg-[var(--surface2)] rounded-xl p-4 border-l-4 border-l-[var(--blue)]">
                <p className="text-xs text-[var(--muted)] mb-2 uppercase font-semibold">
                  Description
                </p>
                <p className="text-xs text-[var(--charcoal)] leading-relaxed">
                  {viewCase.description}
                </p>
              </div>
            )}
            {viewCase.investigationNotes && (
              <div className="mt-3 rounded-xl border-l-4 border-l-[var(--yellow)] bg-[var(--surface2)] p-4">
                <p className="mb-2 text-xs font-semibold uppercase text-[var(--muted)]">Police review notes</p>
                <p className="text-xs leading-relaxed text-[var(--charcoal)]">{viewCase.investigationNotes}</p>
              </div>
            )}

            {viewCase.status !== "CLOSED_SOLVED" && viewCase.status !== "CLOSED_UNSOLVED" && (
              <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-4">
                <h4 className="text-sm font-bold text-[var(--navy)]">Register a person in the criminal database</h4>
                <label className="block text-xs font-semibold text-[var(--slate)]">
                  Suspect full name
                  <input value={suspectName} onChange={(event) => setSuspectName(event.target.value)} className="input mt-1 w-full" />
                </label>
                <label className="block text-xs font-semibold text-[var(--slate)]">
                  Aliases (optional)
                  <input value={suspectAliases} onChange={(event) => setSuspectAliases(event.target.value)} className="input mt-1 w-full" />
                </label>
                <button
                  type="button"
                  onClick={() => void registerCriminal()}
                  disabled={savingCriminal || !suspectName.trim()}
                  className="btn-primary disabled:opacity-50"
                >
                  {savingCriminal ? "Registering…" : "Register criminal"}
                </button>
              </div>
            )}

            {viewCase.status !== "PENDING_CLOSURE_REVIEW"
              && viewCase.status !== "PENDING_COURT"
              && viewCase.status !== "CLOSED_SOLVED"
              && viewCase.status !== "CLOSED_UNSOLVED" && (
              <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-end">
                <label className="flex-1 text-xs font-semibold text-[var(--slate)]">
                  Investigation status
                  <select
                    value={statusDraft}
                    onChange={(event) => setStatusDraft(event.target.value)}
                    className="input mt-1 w-full"
                  >
                    <option value="OPEN">Open</option>
                    <option value="UNDER_INVESTIGATION">Under investigation</option>
                    <option value="PENDING_EVIDENCE">Pending evidence</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>
                </label>
                <button
                  onClick={() => void saveCaseStatus()}
                  disabled={savingStatus || statusDraft === viewCase.status}
                  className="btn-primary disabled:opacity-50"
                >
                  {savingStatus ? "Saving…" : "Update status"}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
