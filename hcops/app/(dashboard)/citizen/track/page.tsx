"use client";
import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Shield, CheckCircle2, Clock, AlertTriangle,
  FileText, Hash, Info, X, Calendar,
  ArrowLeft, ArrowRight, ClipboardCheck, LockKeyhole, Scale,
} from "lucide-react";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { citizenReportsApi, type CitizenReportStatus } from "@/lib/api-client";

const STATUS_CFG: Record<string, { badge: string; icon: typeof CheckCircle2; label: string; color: string; bg: string }> = {
  PENDING: { badge: "badge-yellow", icon: Clock, label: "Pending Review", color: "#a16207", bg: "#fef9c3" },
  ACTIVE: { badge: "badge-yellow", icon: Clock, label: "Active", color: "#a16207", bg: "#fef9c3" },
  UNDER_REVIEW: { badge: "badge-yellow", icon: Clock, label: "Under Review", color: "#a16207", bg: "#fef9c3" },
  ASSIGNED: { badge: "badge-blue", icon: Shield, label: "Assigned to Officer", color: "#1d4ed8", bg: "#dbeafe" },
  INVESTIGATING: { badge: "badge-blue", icon: Shield, label: "Active Investigation", color: "#1d4ed8", bg: "#dbeafe" },
  PENDING_COURT: { badge: "badge-pink", icon: Scale, label: "Pending Court", color: "#7e22ce", bg: "#f3e8ff" },
  UNDER_INVESTIGATION: { badge: "badge-blue", icon: Shield, label: "Under Investigation", color: "#1d4ed8", bg: "#dbeafe" },
  APPROVED: { badge: "badge-green", icon: CheckCircle2, label: "Approved", color: "#15803d", bg: "#dcfce7" },
  AWARDED: { badge: "badge-green", icon: CheckCircle2, label: "Awarded", color: "#15803d", bg: "#dcfce7" },
  FOUND_SAFE: { badge: "badge-green", icon: CheckCircle2, label: "Found Safe", color: "#15803d", bg: "#dcfce7" },
  RESOLVED: { badge: "badge-green", icon: CheckCircle2, label: "Resolved", color: "#15803d", bg: "#dcfce7" },
  CLOSED: { badge: "badge-green", icon: CheckCircle2, label: "Closed", color: "#15803d", bg: "#dcfce7" },
  FOUND_DECEASED: { badge: "badge-red", icon: AlertTriangle, label: "Found Deceased", color: "#b91c1c", bg: "#fee2e2" },
  REJECTED: { badge: "badge-red", icon: AlertTriangle, label: "Rejected", color: "#b91c1c", bg: "#fee2e2" },
};

function ResultModal({ result, data, refNum, onClose }: {
  result: "found" | "not-found"; data: CitizenReportStatus | null; refNum: string; onClose: () => void;
}) {
  const cfg = data ? (STATUS_CFG[data.status || "PENDING"] ?? STATUS_CFG["PENDING"]) : null;
  const StatusIcon = cfg?.icon ?? Clock;
  return (
    <AnimatePresence>
      <motion.div key="bd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="fixed inset-0 z-[70] flex items-center justify-center p-4"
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
                  { icon: FileText, label: "Type", value: data.type },
                  { icon: Calendar, label: "Submitted", value: data.submittedAt.split("T")[0] || "—" },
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
                  Your report is being processed by Hossana Police.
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

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function TrackReportPage() {
  const router = useRouter();
  const [ref, setRef] = useState("");
  const [result, setResult] = useState<null | "found" | "not-found">(null);
  const [data, setData] = useState<CitizenReportStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage["type"], msg: string) =>
    setToasts(t => [...t, { id: `${Date.now()}-${Math.random()}`, type, message: msg }]), []);
  const removeToast = useCallback((id: string) => setToasts(t => t.filter(x => x.id !== id)), []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") router.replace("/citizen");
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [router]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimRef = ref.trim().toUpperCase();
    if (!trimRef) { addToast("warning", "Please enter your Reference Number."); return; }
    setLoading(true);
    try {
      const reports = await citizenReportsApi.getMine();
      const ownedReport = reports.find((report) => report.referenceNumber.toUpperCase() === trimRef);
      if (!ownedReport) { setResult("not-found"); setData(null); }
      else {
        setResult("found");
        setData(ownedReport);
      }
    } catch (error) {
      const status = typeof error === "object" && error !== null && "status" in error
        ? error.status
        : undefined;
      addToast(
        "error",
        status === 401 || status === 403
          ? "Sign in with the citizen account used to submit this report."
          : "Unable to retrieve your reports. Please try again.",
      );
    } finally { setLoading(false); }
  }

  function handleClose() { setResult(null); setData(null); }

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="track-report-title"
        onClick={() => router.replace("/citizen")}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-2 backdrop-blur-sm sm:p-4"
      >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[88dvh] w-[calc(100%-1rem)] max-w-3xl overflow-y-auto rounded-2xl bg-[var(--page-bg)] p-3 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-3xl sm:p-4"
      >
      <div className="mx-auto max-w-3xl space-y-3">
        <div>
          <button
            type="button"
            onClick={() => router.replace("/citizen")}
            className="group inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors hover:bg-[var(--surface)]"
            style={{ color: "var(--slate)" }}
          >
            <ArrowLeft size={13} /> Close
          </button>
        </div>

        <h1 id="track-report-title" className="px-1 text-xl font-bold tracking-tight" style={{ color: "var(--navy)" }}>
          Track your report
        </h1>

        <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(220px,0.42fr)]">
          <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            className="card overflow-hidden rounded-2xl">
            <div className="border-b px-4 py-4 sm:px-5" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: "var(--green-light)", color: "var(--green)" }}>
                  <ClipboardCheck size={19} />
                </div>
                <div>
                  <h2 className="text-base font-bold" style={{ color: "var(--navy)" }}>Find your report</h2>
                  <p className="mt-1 text-xs leading-5" style={{ color: "var(--slate)" }}>
                    Sign in with the citizen account used to submit the report, then enter its reference number.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSearch} noValidate className="space-y-4 p-4 sm:p-5">
              <div>
                <label htmlFor="tracking-reference" className="mb-1.5 flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--charcoal)" }}>
                  <Hash size={15} style={{ color: "var(--green)" }} />
                  Reference number <span className="text-red-500">*</span>
                </label>
                <input id="tracking-reference" type="text" placeholder="Enter your report reference"
                  value={ref} onChange={e => setRef(e.target.value)}
                  className="input min-h-11 text-sm font-semibold uppercase tracking-wide placeholder:normal-case placeholder:font-normal placeholder:tracking-normal"
                  maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck={false}
                  aria-describedby="tracking-reference-help" required />
                <p id="tracking-reference-help" className="mt-1.5 text-xs leading-4" style={{ color: "var(--muted)" }}>
                  Find it on the confirmation screen or message you received after submitting.
                </p>
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60">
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

          <aside>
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
      </div>
      </div>

      {result && <ResultModal result={result} data={data} refNum={ref} onClose={handleClose} />}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
