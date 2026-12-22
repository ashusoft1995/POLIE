"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Car, TrendingUp, Download, FileText, RefreshCw, AlertTriangle } from "lucide-react";
import { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { employeeApi, trafficApi } from "@/lib/api-client";
import CitizenEvidenceGallery, { type CitizenEvidenceImage } from "@/components/forms/CitizenEvidenceGallery";

type TrafficReport = {
  id: number;
  reportNumber: string;
  incidentType: string;
  location: string;
  incidentDate: string;
  submittedAt: string;
  injuredCount: number;
  fatalitiesCount: number;
  status: string;
  citizenNumber?: string | null;
  description?: string;
  officerNotes?: string;
  assignedOfficer?: { id: number; fullName?: string; username?: string } | null;
  evidenceImages?: CitizenEvidenceImage[];
};

type TrafficOfficer = {
  id: number;
  fullName?: string;
  username?: string;
  enabled?: boolean;
};

export default function TrafficReportsPage() {
  const [reports, setReports]   = useState<TrafficReport[]>([]);
  const [officers, setOfficers] = useState<TrafficOfficer[]>([]);
  const [officerId, setOfficerId] = useState<number | null>(null);
  const [loading, setLoading]   = useState(true);
  const [loadError, setLoadError] = useState("");
  const [assignedOnly, setAssignedOnly] = useState(false);
  const [statusDrafts, setStatusDrafts] = useState<Record<number, string>>({});
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [toasts, setToasts]     = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage["type"], message: string) =>
    setToasts(t => [...t, { id: `${Date.now()}-${Math.random()}`, type, message }]), []);
  const removeToast = useCallback((id: string) =>
    setToasts(t => t.filter(x => x.id !== id)), []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const sessionUser = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
      const id = sessionUser.id ? Number(sessionUser.id) : null;
      setOfficerId(id);
      const reportsRequest = assignedOnly
        ? id
          ? trafficApi.getByOfficer(id)
          : Promise.reject(new Error("Your traffic officer account could not be identified."))
        : trafficApi.getAll();
      const [reportsResult, officersResult] = await Promise.allSettled([
        reportsRequest,
        employeeApi.getByRole("TRAFFIC"),
      ]);
      if (reportsResult.status === "fulfilled") {
        const data = reportsResult.value as TrafficReport[];
        setReports(data);
        setStatusDrafts(Object.fromEntries(data.map((report) => [report.id, report.status])));
      } else {
        setReports([]);
        setLoadError(reportsResult.reason instanceof Error
          ? reportsResult.reason.message
          : "Failed to load traffic reports.");
      }
      if (officersResult.status === "fulfilled") {
        setOfficers((officersResult.value as TrafficOfficer[]).filter((officer) => officer.enabled !== false));
      } else {
        setOfficers([]);
        addToast("error", "Could not load active traffic officers for assignment.");
      }
    } catch (error) {
      setReports([]);
      setLoadError(error instanceof Error ? error.message : "Failed to load traffic reports.");
    } finally {
      setLoading(false);
    }
  }, [addToast, assignedOnly]);

  useEffect(() => { void Promise.resolve().then(fetchReports); }, [fetchReports]);

  async function assignOfficer(report: TrafficReport, assignedOfficerId: string) {
    if (!assignedOfficerId) return;
    try {
      const updated = await trafficApi.assign(report.id, Number(assignedOfficerId)) as TrafficReport;
      setReports((items) => items.flatMap((item) => {
        if (item.id !== updated.id) return [item];
        if (assignedOnly && updated.assignedOfficer?.id !== officerId) return [];
        return [updated];
      }));
      setStatusDrafts((items) => ({ ...items, [updated.id]: updated.status }));
      addToast("success", `${updated.reportNumber} assigned to the traffic officer.`);
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not assign the traffic report.");
    }
  }

  async function updateReportStatus(report: TrafficReport) {
    try {
      const updated = await trafficApi.updateStatus(
        report.id,
        statusDrafts[report.id] ?? report.status,
        notes[report.id],
      ) as TrafficReport;
      setReports((items) => items.map((item) => item.id === updated.id ? updated : item));
      setNotes((items) => ({ ...items, [report.id]: "" }));
      addToast("success", `${updated.reportNumber} status updated.`);
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not update the traffic report.");
    }
  }

  function handleDownload(rep: TrafficReport) {
    const csv = [
      ["Ref #","Type","Location","Date","Injuries","Fatalities","Status","Citizen ID"],
      [rep.reportNumber, rep.incidentType, rep.location,
       rep.incidentDate?.split("T")[0] ?? "",
       rep.injuredCount, rep.fatalitiesCount, rep.status, rep.citizenNumber ?? "Unlinked"],
    ].map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `traffic_report_${rep.reportNumber}_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    addToast("success", `${rep.reportNumber} downloaded.`);
  }

  const stats = {
    total:      reports.length,
    open:       reports.filter((report) => !["RESOLVED", "CLOSED"].includes(report.status)).length,
    injuries:   reports.reduce((s, r) => s + (r.injuredCount ?? 0), 0),
    fatalities: reports.reduce((s, r) => s + (r.fatalitiesCount ?? 0), 0),
  };

  return (
    <>
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Traffic Reports</h2>
            <p className="text-sm text-[var(--slate)]">Real traffic incident reports from the database.</p>
          </div>
          <div className="flex w-full sm:w-auto items-center gap-2">
            <button
              onClick={() => setAssignedOnly((value) => !value)}
              aria-pressed={assignedOnly}
              className="min-h-11 flex-1 sm:flex-none rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--slate)] hover:bg-[var(--surface2)]"
            >
              {assignedOnly ? "Show all reports" : "My assignments"}
            </button>
            <button onClick={fetchReports}
              aria-label="Refresh traffic reports"
              className="min-h-11 min-w-11 flex items-center justify-center rounded-xl border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors">
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
        {loadError && <p role="alert" className="card p-4 text-sm text-red-600">{loadError}</p>}

        <StaggerParent className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Total Reports", value: stats.total,      icon: FileText,       color: "text-blue-600"    },
            { label: "Open Incidents",value: stats.open,       icon: Car,            color: "text-[var(--green)]" },
            { label: "Total Injuries",value: stats.injuries,   icon: TrendingUp,     color: "text-amber-600"   },
            { label: "Fatalities",    value: stats.fatalities, icon: AlertTriangle,  color: "text-red-600"     },
          ].map(s => (
            <StaggerChild key={s.label}>
              <motion.div whileHover={{ y: -3 }} className="card p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[var(--slate)] uppercase tracking-wide mb-1">{s.label}</p>
                    <p className={`text-2xl sm:text-3xl font-extrabold ${s.color}`}>{s.value}</p>
                  </div>
                  <s.icon size={22} className={s.color} />
                </div>
              </motion.div>
            </StaggerChild>
          ))}
        </StaggerParent>

        {loading ? (
          <div className="card p-12 text-center text-[var(--muted)] text-sm">Loading reports…</div>
        ) : reports.length === 0 ? (
          <div className="card p-12 text-center">
            <Car size={32} className="mx-auto mb-2 text-[var(--muted)]" />
            <p className="text-sm text-[var(--slate)]">{assignedOnly ? "No reports are assigned to you yet." : "No traffic reports yet."}</p>
          </div>
        ) : (
          <StaggerParent className="space-y-3">
            {reports.map(rep => (
              <StaggerChild key={rep.id}>
                <motion.div whileHover={{ x: 3 }} className="card p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        rep.fatalitiesCount > 0 ? "bg-red-50 text-red-600" :
                        rep.injuredCount > 0    ? "bg-amber-50 text-amber-600" :
                                                  "bg-[var(--green-light)] text-[var(--green)]"
                      }`}>
                        <Car size={18} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[var(--navy)] truncate">{rep.incidentType}</h4>
                        <p className="text-xs text-[var(--slate)] break-words">
                          {rep.location} · {rep.incidentDate?.split("T")[0] ?? "—"}
                        </p>
                        <p className="text-xs text-[var(--muted)] mt-0.5 font-mono break-all">{rep.reportNumber}</p>
                        {rep.description && <p className="mt-1 text-xs text-[var(--slate)] line-clamp-3">{rep.description}</p>}
                        <div className="mt-2"><CitizenEvidenceGallery images={rep.evidenceImages} /></div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 flex-wrap justify-start sm:justify-end">
                      <span className="badge badge-blue">{rep.status?.replace(/_/g, " ") ?? "Unknown"}</span>
                      {rep.fatalitiesCount > 0 && (
                        <span className="badge badge-red">{rep.fatalitiesCount} fatal</span>
                      )}
                      {rep.injuredCount > 0 && (
                        <span className="badge badge-yellow">{rep.injuredCount} injured</span>
                      )}
                      <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => handleDownload(rep)}
                        aria-label={`Download ${rep.reportNumber}`}
                        className="min-h-10 flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--slate)] hover:border-[var(--green)] hover:text-[var(--green)] transition-colors">
                        <Download size={13} /> Download
                      </motion.button>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 border-t border-[var(--border)] pt-4 md:grid-cols-2">
                    <label className="text-xs font-semibold text-[var(--slate)]">
                      Assigned Traffic Officer
                      <select
                        value={rep.assignedOfficer?.id ?? ""}
                        onChange={(event) => void assignOfficer(rep, event.target.value)}
                        className="input mt-1 w-full"
                      >
                        <option value="">Select an officer…</option>
                        {officers.map((officer) => (
                          <option key={officer.id} value={officer.id}>
                            {officer.fullName ?? officer.username ?? `Officer ${officer.id}`}
                          </option>
                        ))}
                      </select>
                    </label>
                    {rep.assignedOfficer?.id === officerId ? (
                      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                        <label className="text-xs font-semibold text-[var(--slate)]">
                          Update status
                          <select
                            value={statusDrafts[rep.id] ?? rep.status}
                            onChange={(event) => setStatusDrafts((items) => ({
                              ...items,
                              [rep.id]: event.target.value,
                            }))}
                            className="input mt-1 w-full"
                          >
                            {["PENDING", "UNDER_REVIEW", "ASSIGNED", "INVESTIGATING", "RESOLVED", "CLOSED"].map((status) => (
                              <option key={status} value={status}>{status.replace(/_/g, " ")}</option>
                            ))}
                          </select>
                        </label>
                        <label className="text-xs font-semibold text-[var(--slate)]">
                          Investigation note
                          <input
                            value={notes[rep.id] ?? ""}
                            onChange={(event) => setNotes((items) => ({ ...items, [rep.id]: event.target.value }))}
                            className="input mt-1 w-full"
                            maxLength={1000}
                          />
                        </label>
                        <button
                          onClick={() => void updateReportStatus(rep)}
                          disabled={(statusDrafts[rep.id] ?? rep.status) === rep.status && !notes[rep.id]}
                          className="btn-primary min-h-11 disabled:opacity-50"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <p className="self-center text-xs text-[var(--muted)]">
                        {rep.assignedOfficer
                          ? `Assigned to ${rep.assignedOfficer.fullName ?? rep.assignedOfficer.username ?? "another officer"}.`
                          : "Assign an officer before updating this report."}
                      </p>
                    )}
                  </div>
                </motion.div>
              </StaggerChild>
            ))}
          </StaggerParent>
        )}
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
