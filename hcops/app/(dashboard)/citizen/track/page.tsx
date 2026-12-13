"use client";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Shield, CheckCircle2, Clock, AlertTriangle,
  FileText, Hash, KeyRound, Info, X, Calendar,
  MapPin, User, ArrowRight, ArrowLeft, ClipboardCheck, LockKeyhole,
} from "lucide-react";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import Link from "next/link";
import { crimeReportApi, missingPersonApi, nominationApi, trafficApi } from "@/lib/api-client";

const STATUS_CFG: Record<string, { badge: string; icon: typeof CheckCircle2; label: string; color: string; bg: string }> = {
  PENDING: { badge: "badge-yellow", icon: Clock, label: "Pending Review", color: "#a16207", bg: "#fef9c3" },
  ACTIVE: { badge: "badge-yellow", icon: Clock, label: "Active", color: "#a16207", bg: "#fef9c3" },
  UNDER_REVIEW: { badge: "badge-yellow", icon: Clock, label: "Under Review", color: "#a16207", bg: "#fef9c3" },
  ASSIGNED: { badge: "badge-blue", icon: Shield, label: "Assigned to Officer", color: "#1d4ed8", bg: "#dbeafe" },
  INVESTIGATING: { badge: "badge-blue", icon: Shield, label: "Active Investigation", color: "#1d4ed8", bg: "#dbeafe" },
  UNDER_INVESTIGATION: { badge: "badge-blue", icon: Shield, label: "Under Investigation", color: "#1d4ed8", bg: "#dbeafe" },
  APPROVED: { badge: "badge-green", icon: CheckCircle2, label: "Approved", color: "#15803d", bg: "#dcfce7" },
  AWARDED: { badge: "badge-green", icon: CheckCircle2, label: "Awarded", color: "#15803d", bg: "#dcfce7" },
  FOUND_SAFE: { badge: "badge-green", icon: CheckCircle2, label: "Found Safe", color: "#15803d", bg: "#dcfce7" },
  RESOLVED: { badge: "badge-green", icon: CheckCircle2, label: "Resolved", color: "#15803d", bg: "#dcfce7" },
  CLOSED: { badge: "badge-green", icon: CheckCircle2, label: "Closed", color: "#15803d", bg: "#dcfce7" },
  FOUND_DECEASED: { badge: "badge-red", icon: AlertTriangle, label: "Found Deceased", color: "#b91c1c", bg: "#fee2e2" },
  REJECTED: { badge: "badge-red", icon: AlertTriangle, label: "Rejected", color: "#b91c1c", bg: "#fee2e2" },
};

interface TrackingRecord {
  caseNumber?: string;
  reportNumber?: string;
  nominationNumber?: string;
  referenceNumber?: string;
  status?: string;
  pin?: string;
  reporterPhone?: string;
  nominatorPhone?: string;
  reporterName?: string;
  nominatorName?: string;
  crimeType?: string;
  type?: string;
  incidentType?: string;
  submittedAt?: string;
  reportedAt?: string;
  lastSeenDate?: string;
  date?: string;
  incidentLocation?: string;
  location?: string;
  lastSeenLocation?: string;
  message?: string;
}

function isTrackingRecord(value: unknown): value is TrackingRecord {
  return typeof value === "object" && value !== null &&
    "caseNumber" in value && typeof value.caseNumber === "string";
}

function readLegacySubmissions(): TrackingRecord[] {
  return ["hcops_reports", "hcops_traffic", "hcops_missing", "hcops_nominations"].flatMap((key) => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(saved) ? saved.filter(isTrackingRecord) : [];
    } catch {
      return [];
    }
  });
}

function ResultModal({ result, data, refNum, onClose }: {
  result: "found" | "not-found" | "wrong-pin"; data: TrackingRecord | null; refNum: string; onClose: () => void;
}) {
  const cfg = data ? (STATUS_CFG[data.status || "PENDING"] ?? STATUS_CFG["PENDING"]) : null;
  const StatusIcon = cfg?.icon ?? Clock;
  return (
    <AnimatePresence>
      <motion.div key="bd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}>
        <motion.div key="pn" initial={{ opacity: 0, scale: 0.93, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }} transition={{ type: "spring", stiffness: 340, damping: 28 }}
          onClick={e => e.stopPropagation()}
          className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
          style={{ backgroundColor: "var(--card-bg)" }}>
          <button onClick={onClose} className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "var(--surface2)", color: "var(--slate)" }}>
            <X size={16} />
          </button>

          {result === "found" && data && cfg && (<>
            <div className="px-6 pt-6 pb-5" style={{ background: `linear-gradient(135deg,${cfg.color}18,${cfg.bg})` }}>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                  <StatusIcon size={28} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-0.5" style={{ color: cfg.color }}>Report Found</p>
                  <p className="text-lg font-extrabold" style={{ color: "var(--navy)" }}>{refNum.toUpperCase()}</p>
                  <span className={`badge ${cfg.badge} text-[11px] mt-1`}>{cfg.label}</span>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: FileText, label: "Type", value: data.crimeType || data.type || "—" },
                  { icon: Calendar, label: "Submitted", value: (data.submittedAt || data.date || "").split("T")[0] || "—" },
                  { icon: MapPin, label: "Location", value: data.incidentLocation || data.location || "—" },
                  { icon: User, label: "Reporter", value: data.reporterName || "Confidential" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-xl p-3 flex items-start gap-2" style={{ backgroundColor: "var(--surface2)" }}>
                    <Icon size={13} className="shrink-0 mt-0.5" style={{ color: "var(--muted)" }} />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wide mb-0.5" style={{ color: "var(--muted)" }}>{label}</p>
                      <p className="text-xs font-semibold truncate" style={{ color: "var(--charcoal)" }}>{value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl p-3.5" style={{ backgroundColor: "var(--surface2)" }}>
                <p className="text-xs font-bold mb-1 flex items-center gap-1.5" style={{ color: "var(--navy)" }}>
                  <Info size={13} /> Status Update
                </p>
                <p className="text-xs leading-relaxed" style={{ color: "var(--charcoal)" }}>
                  {data.message || "Your report is being processed by Hossana Police."}
                </p>
              </div>
              <div className="rounded-xl p-3 border border-amber-200 bg-amber-50 text-xs text-amber-800 flex items-start gap-2">
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                <p>Sensitive case details are not shown here. Visit the station with valid ID for further assistance.</p>
              </div>
            </div>
            <div className="px-6 pb-5 flex gap-2">
              <button onClick={onClose} className="flex-1 btn-secondary text-sm">Close</button>
              <button onClick={onClose} className="flex-1 btn-primary text-sm flex items-center justify-center gap-2">
                Done <ArrowRight size={14} />
              </button>
            </div>
          </>)}

          {result === "not-found" && (
            <div className="px-6 py-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Search size={30} className="text-red-500" />
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: "var(--navy)" }}>Report Not Found</h3>
              <p className="font-mono font-bold text-base text-red-600 mb-3">{refNum.toUpperCase()}</p>
              <p className="text-xs mb-6" style={{ color: "var(--slate)" }}>Check for typos or visit the police station with valid ID.</p>
              <button onClick={onClose} className="btn-primary w-full text-sm">Try Again</button>
            </div>
          )}

          {result === "wrong-pin" && (
            <div className="px-6 py-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
                <KeyRound size={30} className="text-red-500" />
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: "var(--navy)" }}>Incorrect PIN</h3>
              <p className="text-sm mb-4" style={{ color: "var(--charcoal)" }}>
                The PIN does not match for <span className="font-mono font-bold">{refNum.toUpperCase()}</span>.
              </p>
              <div className="rounded-xl p-3 bg-amber-50 border border-amber-200 text-xs text-amber-800 text-left mb-6 flex items-start gap-2">
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                <p>Your PIN is shown on your submission confirmation screen (last 4 digits of your phone).</p>
              </div>
              <button onClick={onClose} className="btn-primary w-full text-sm">Try Again</button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function TrackReportPage() {
  const [ref, setRef] = useState("");
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<null | "found" | "not-found" | "wrong-pin">(null);
  const [data, setData] = useState<TrackingRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage["type"], msg: string) =>
    setToasts(t => [...t, { id: `${Date.now()}-${Math.random()}`, type, message: msg }]), []);
  const removeToast = useCallback((id: string) => setToasts(t => t.filter(x => x.id !== id)), []);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (attempts >= 5) { addToast("error", "Too many attempts."); return; }
    const trimRef = ref.trim().toUpperCase();
    const trimPin = pin.trim();
    if (!trimRef) { addToast("warning", "Please enter your Reference Number."); return; }
    if (trimPin && (trimPin.length !== 4 || !/^\d{4}$/.test(trimPin))) {
      addToast("error", "PIN must be 4 digits (or leave empty)."); return;
    }
    setLoading(true);
    try {
      const local = readLegacySubmissions().find((report) => report.caseNumber?.toUpperCase() === trimRef);
      if (local) {
        if (trimPin) {
          const phone = (local.reporterPhone || local.nominatorPhone || "").replace(/\D/g, "");
          const expected = local.pin || phone.slice(-4);
          if (expected && trimPin !== expected) {
            setAttempts(a => a + 1); setResult("wrong-pin"); setData(null); setLoading(false); return;
          }
        }
        setAttempts(0); setResult("found");
        setData({ ...local, message: "Your report has been received and is being processed by Hossana Police." });
        setLoading(false); return;
      }
      // Try backend
      const [crimeReports, trafficReports, missingReports, nominations] = await Promise.all([
        crimeReportApi.getAll(),
        trafficApi.getAll(),
        missingPersonApi.getAll(),
        nominationApi.getAll(),
      ]);
      const reports = [
        ...crimeReports.map((report) => ({ ...report, referenceNumber: report.caseNumber, type: "Crime Report" })),
        ...trafficReports.map((report) => ({ ...report, referenceNumber: report.reportNumber, type: "Traffic Incident" })),
        ...missingReports.map((report) => ({ ...report, referenceNumber: report.caseNumber, type: "Missing Person" })),
        ...nominations.map((report) => ({ ...report, referenceNumber: report.nominationNumber, type: "Officer Nomination" })),
      ];
      const backend = reports.find((report) => report.referenceNumber?.toUpperCase() === trimRef);
      if (!backend) { setAttempts(a => a + 1); setResult("not-found"); setData(null); }
      else {
        if (trimPin) {
          const phone = (backend.reporterPhone || backend.nominatorPhone || "").replace(/\D/g, "");
          const expected = phone.slice(-4);
          if (!expected || trimPin !== expected) {
            setAttempts(a => a + 1); setResult("wrong-pin"); setData(null); setLoading(false); return;
          }
        }
        setAttempts(0); setResult("found");
        setData({
          ...backend,
          crimeType: backend.crimeType || backend.type || backend.incidentType,
          incidentLocation: backend.incidentLocation || backend.location || backend.lastSeenLocation || backend.incidentLocation,
          submittedAt: backend.submittedAt || backend.reportedAt || backend.lastSeenDate,
          reporterName: backend.reporterName || backend.nominatorName,
          message: "Your report is being processed by Hossana Police.",
        });
      }
    } catch {
      addToast("error", "Unable to reach the report service. Please try again.");
    } finally { setLoading(false); }
  }

  function handleClose() { setResult(null); setData(null); }

  return (
    <>
      <div className="mx-auto max-w-6xl space-y-5 pb-8 md:space-y-7">
        <div>
          <Link href="/citizen" className="group inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors hover:bg-[var(--surface)]" style={{ color: "var(--slate)" }}>
            <ArrowLeft size={13} /> Back to Services
          </Link>
        </div>

        <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-5 py-7 text-white shadow-xl sm:px-8 sm:py-9 lg:px-10">
          <div aria-hidden="true" className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-28 right-1/4 -z-10 h-56 w-56 rounded-full bg-cyan-300/10 blur-3xl" />
          <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-100">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                CITIZEN SERVICES <span className="text-white/40">/</span> CASE UPDATES
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">Track your report</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                Get the latest available update on a report you submitted to Hossana Police.
                Use the reference number from your confirmation.
              </p>
            </div>
            <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-white/15 bg-white/10 shadow-inner sm:flex">
              <Search size={42} strokeWidth={1.6} className="text-white" />
            </div>
          </div>
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(290px,0.75fr)] lg:gap-6">
          <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            className="card overflow-hidden rounded-3xl">
            <div className="border-b px-5 py-5 sm:px-7" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: "var(--green-light)", color: "var(--green)" }}>
                  <ClipboardCheck size={21} />
                </div>
                <div>
                  <h2 className="text-lg font-bold" style={{ color: "var(--navy)" }}>Find your report</h2>
                  <p className="mt-1 text-sm leading-5" style={{ color: "var(--slate)" }}>
                    Enter your reference number to view its latest status.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSearch} noValidate className="space-y-5 p-5 sm:p-7">
              <div>
                <label htmlFor="tracking-reference" className="mb-2 flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--charcoal)" }}>
                  <Hash size={15} style={{ color: "var(--green)" }} />
                  Reference number <span className="text-red-500">*</span>
                </label>
                <input id="tracking-reference" type="text" placeholder="Enter your report reference"
                  value={ref} onChange={e => setRef(e.target.value)}
                  className="input min-h-12 text-base font-semibold uppercase tracking-wide placeholder:normal-case placeholder:font-normal placeholder:tracking-normal"
                  maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck={false}
                  aria-describedby="tracking-reference-help" required />
                <p id="tracking-reference-help" className="mt-2 text-xs leading-5" style={{ color: "var(--muted)" }}>
                  Find it on the confirmation screen or message you received after submitting.
                </p>
              </div>

              <div>
                <label htmlFor="tracking-pin" className="mb-2 flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--charcoal)" }}>
                  <KeyRound size={15} style={{ color: "var(--green)" }} />
                  Verification PIN <span className="text-xs font-normal" style={{ color: "var(--muted)" }}>Optional</span>
                </label>
                <input id="tracking-pin" type="password" inputMode="numeric" placeholder="4-digit PIN"
                  value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="input min-h-12 text-base tracking-[0.3em] placeholder:tracking-normal"
                  maxLength={4} autoComplete="one-time-code" aria-describedby="tracking-pin-help" />
                <p id="tracking-pin-help" className="mt-2 text-xs leading-5" style={{ color: "var(--muted)" }}>
                  Use the last 4 digits of your phone number shown on your confirmation.
                </p>
              </div>

              {attempts >= 3 && attempts < 5 && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                  <p>{5 - attempts} attempt{5 - attempts !== 1 ? "s" : ""} remaining before tracking is temporarily locked.</p>
                </div>
              )}
              <button type="submit" disabled={loading || attempts >= 5}
                className="btn-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60">
                {loading
                  ? <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Searching reports…
                  </>
                  : <><Search size={17} /> Track my report <ArrowRight size={16} /></>
                }
              </button>
              <div className="flex items-center justify-center gap-2 border-t pt-4 text-xs" style={{ color: "var(--muted)", borderColor: "var(--border)" }}>
                <LockKeyhole size={13} />
                Your report details are handled securely.
              </div>
            </form>
          </motion.section>

          <aside className="space-y-4">
            <section className="card rounded-3xl p-5 sm:p-6">
              <h3 className="text-base font-bold" style={{ color: "var(--navy)" }}>How to track a report</h3>
              <p className="mt-1 text-sm leading-5" style={{ color: "var(--slate)" }}>
                Have these details ready before you start.
              </p>
              <div className="mt-5 space-y-4">
                {[
                  { number: "01", title: "Locate your reference", detail: "Use the number from your submission confirmation.", icon: Hash },
                  { number: "02", title: "Add your PIN if available", detail: "The PIN is optional and helps verify your report.", icon: KeyRound },
                  { number: "03", title: "Review the latest update", detail: "Status information appears when a matching report is found.", icon: Search },
                ].map(({ number, title, detail, icon: Icon }) => (
                  <div key={number} className="flex gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: "var(--surface2)", color: "var(--green)" }}>
                      <Icon size={17} />
                    </div>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-sm font-semibold" style={{ color: "var(--charcoal)" }}>
                        <span className="mr-1.5 text-xs font-bold" style={{ color: "var(--muted)" }}>{number}</span>{title}
                      </p>
                      <p className="mt-1 text-xs leading-5" style={{ color: "var(--slate)" }}>{detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex items-start gap-3 rounded-2xl border p-4"
              style={{ backgroundColor: "var(--surface2)", borderColor: "var(--border)" }}>
              <Info size={17} className="mt-0.5 shrink-0" style={{ color: "var(--green)" }} />
              <div>
                <p className="text-sm font-semibold" style={{ color: "var(--charcoal)" }}>Need more help?</p>
                <p className="mt-1 text-xs leading-5" style={{ color: "var(--slate)" }}>
                  If you have lost your reference number, visit the police station with valid identification.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {result && <ResultModal result={result} data={data} refNum={ref} onClose={handleClose} />}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
