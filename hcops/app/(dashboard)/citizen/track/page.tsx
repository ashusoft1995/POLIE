"use client";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Shield, CheckCircle2, Clock, AlertTriangle,
  FileText, Hash, KeyRound, Info, X, Calendar,
  MapPin, User, Phone, ArrowRight, ArrowLeft,
} from "lucide-react";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import Link from "next/link";
import { crimeReportApi } from "@/lib/api-client";

/* ── Status config ─────────────────────────────────────────── */
const STATUS_CFG: Record<string, {
  badge: string;
  icon: typeof CheckCircle2;
  label: string;
  color: string;
  bg: string;
}> = {
  PENDING: { badge: "badge-yellow", icon: Clock, label: "Pending Review", color: "#a16207", bg: "#fef9c3" },
  UNDER_REVIEW: { badge: "badge-yellow", icon: Clock, label: "Under Review", color: "#a16207", bg: "#fef9c3" },
  ASSIGNED: { badge: "badge-blue", icon: Shield, label: "Assigned to Officer", color: "#1d4ed8", bg: "#dbeafe" },
  INVESTIGATING: { badge: "badge-blue", icon: Shield, label: "Active Investigation", color: "#1d4ed8", bg: "#dbeafe" },
  RESOLVED: { badge: "badge-green", icon: CheckCircle2, label: "Resolved", color: "#15803d", bg: "#dcfce7" },
  CLOSED: { badge: "badge-green", icon: CheckCircle2, label: "Closed", color: "#15803d", bg: "#dcfce7" },
};

/* ── Result Modal ───────────────────────────────────────────── */
function ResultModal({
  result, data, refNum, onClose,
}: {
  result: "found" | "not-found" | "wrong-pin";
  data: any;
  refNum: string;
  onClose: () => void;
}) {
  const cfg = data ? (STATUS_CFG[data.status] ?? STATUS_CFG["PENDING"]) : null;
  const StatusIcon = cfg?.icon ?? Clock;

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
      >
        {/* Modal panel — stop click propagation so it doesn't close */}
        <motion.div
          key="panel"
          initial={{ opacity: 0, scale: 0.93, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ type: "spring", stiffness: 340, damping: 28 }}
          onClick={e => e.stopPropagation()}
          className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
          style={{ backgroundColor: "var(--card-bg)" }}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{ backgroundColor: "var(--surface2)", color: "var(--slate)" }}
          >
            <X size={16} />
          </button>

          {/* ── FOUND ───────────────────────────────────────── */}
          {result === "found" && data && cfg && (
            <>
              {/* Coloured header */}
              <div
                className="px-6 pt-6 pb-5"
                style={{ background: `linear-gradient(135deg, ${cfg.color}18, ${cfg.bg})` }}
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: cfg.bg, color: cfg.color }}
                  >
                    <StatusIcon size={28} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest mb-0.5"
                      style={{ color: cfg.color }}>
                      Report Found
                    </p>
                    <p className="text-lg font-extrabold" style={{ color: "var(--navy)" }}>
                      {refNum.toUpperCase()}
                    </p>
                    <span className={`badge ${cfg.badge} text-[11px] mt-1`}>
                      {cfg.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details grid */}
              <div className="px-6 py-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: FileText, label: "Report Type", value: data.crimeType || data.type || "—" },
                    { icon: Calendar, label: "Submitted", value: (data.submittedAt || data.date || "").split("T")[0] || "—" },
                    { icon: MapPin, label: "Location", value: data.incidentLocation || data.location || "—" },
                    { icon: User, label: "Reporter", value: data.reporterName || "Confidential" },
                  ].map(({ icon: Icon, label, value }) => (
                    <div
                      key={label}
                      className="rounded-xl p-3 flex items-start gap-2"
                      style={{ backgroundColor: "var(--surface2)" }}
                    >
                      <Icon size={13} className="shrink-0 mt-0.5" style={{ color: "var(--muted)" }} />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wide mb-0.5"
                          style={{ color: "var(--muted)" }}>
                          {label}
                        </p>
                        <p className="text-xs font-semibold truncate"
                          style={{ color: "var(--charcoal)" }}>
                          {value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Status message */}
                <div
                  className="rounded-xl p-3.5"
                  style={{ backgroundColor: "var(--surface2)" }}
                >
                  <p className="text-xs font-bold mb-1 flex items-center gap-1.5"
                    style={{ color: "var(--navy)" }}>
                    <Info size={13} /> Status Update
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--charcoal)" }}>
                    {data.message || "Your report is currently being processed by our team."}
                  </p>
                </div>

                {/* Privacy note */}
                <div className="rounded-xl p-3 border border-amber-200 bg-amber-50 text-xs text-amber-800 flex items-start gap-2">
                  <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                  <p>
                    Sensitive case details are not shown here for privacy.
                    Visit the station in person with valid ID for further assistance.
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 pb-5 flex gap-2">
                <button
                  onClick={onClose}
                  className="flex-1 btn-secondary text-sm"
                >
                  Close
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 btn-primary text-sm flex items-center justify-center gap-2"
                >
                  Done <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}

          {/* ── NOT FOUND ───────────────────────────────────── */}
          {result === "not-found" && (
            <div className="px-6 py-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
                <Search size={30} className="text-red-500" />
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: "var(--navy)" }}>
                Report Not Found
              </h3>
              <p className="text-sm mb-1" style={{ color: "var(--charcoal)" }}>
                No report was found for reference:
              </p>
              <p className="font-mono font-bold text-base text-red-600 mb-3">
                {refNum.toUpperCase()}
              </p>
              <p className="text-xs mb-6" style={{ color: "var(--slate)" }}>
                Please check for typos. If you believe this is an error, visit the police station with valid ID.
              </p>
              <button onClick={onClose} className="btn-primary w-full text-sm">
                Try Again
              </button>
            </div>
          )}

          {/* ── WRONG PIN ───────────────────────────────────── */}
          {result === "wrong-pin" && (
            <div className="px-6 py-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
                <KeyRound size={30} className="text-red-500" />
              </div>
              <h3 className="text-lg font-bold mb-2" style={{ color: "var(--navy)" }}>
                Incorrect PIN
              </h3>
              <p className="text-sm mb-4" style={{ color: "var(--charcoal)" }}>
                The PIN you entered does not match our records for{" "}
                <span className="font-mono font-bold">{refNum.toUpperCase()}</span>.
              </p>
              <div className="rounded-xl p-3 bg-amber-50 border border-amber-200 text-xs text-amber-800 text-left mb-6 flex items-start gap-2">
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                <p>
                  Your PIN is the <strong>last 4 digits</strong> of the phone number used when
                  submitting the report. Lost your PIN? Visit the station with valid ID.
                </p>
              </div>
              <button onClick={onClose} className="btn-primary w-full text-sm">
                Try Again
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ── Main Page ──────────────────────────────────────────────── */
export default function TrackReportPage() {
  const [ref, setRef] = useState("");
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<null | "found" | "not-found" | "wrong-pin">(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback(
    (type: ToastMessage["type"], message: string) =>
      setToasts(t => [...t, { id: `${Date.now()}-${Math.random()}`, type, message }]),
    []
  );
  const removeToast = useCallback(
    (id: string) => setToasts(t => t.filter(x => x.id !== id)),
    []
  );

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (attempts >= 5) { addToast("error", "Too many attempts. Please try again later."); return; }

    const trimRef = ref.trim().toUpperCase();
    const trimPin = pin.trim();
    if (!trimRef || !trimPin) { addToast("warning", "Please enter both Reference Number and PIN."); return; }
    if (trimPin.length !== 4 || !/^\d{4}$/.test(trimPin)) { addToast("error", "PIN must be exactly 4 digits."); return; }

    setLoading(true);
    try {
      // Check localStorage (locally submitted reports)
      let found: any = null;
      try {
        const local = JSON.parse(localStorage.getItem("hcops_reports") || "[]");
        found = local.find((r: any) => r.caseNumber?.toUpperCase() === trimRef);
        if (found) {
          const phone = (found.reporterPhone || "").replace(/\D/g, "");
          const expectedPin = phone.slice(-4) || found.pin;
          if (trimPin !== expectedPin && trimPin !== found.pin) {
            setAttempts(a => a + 1); setResult("wrong-pin"); setData(null); setLoading(false); return;
          }
          setAttempts(0);
          setResult("found");
          setData({ ...found, message: "Your report has been received and is being processed." });
          setLoading(false);
          return;
        }
      } catch { /* ignore localStorage errors */ }

      // Try backend
      const reports = await crimeReportApi.getAll();
      found = reports.find((r: any) => r.caseNumber?.toUpperCase() === trimRef);
      if (!found) {
        setAttempts(a => a + 1); setResult("not-found"); setData(null);
      } else {
        const phone = (found.reporterPhone || "").replace(/\D/g, "");
        const expectedPin = phone.slice(-4);
        if (trimPin !== expectedPin) {
          setAttempts(a => a + 1); setResult("wrong-pin"); setData(null);
        } else {
          setAttempts(0); setResult("found"); setData(found);
        }
      }
    } catch {
      // Fallback mock data
      const mock: Record<string, { pin: string; date: string; type: string; status: string; message: string; location: string }> = {
        "RPT-2024-247": { pin: "4821", date: "2024-11-25", type: "Crime Report", status: "ASSIGNED", location: "Hossana Market", message: "Your report has been received and assigned to Detective Kebede Alemu." },
        "RPT-2024-248": { pin: "9134", date: "2024-11-26", type: "Missing Person", status: "INVESTIGATING", location: "Hossana Town", message: "An investigation is now open. Officers are actively searching." },
        "TRF-2024-101": { pin: "3357", date: "2024-11-22", type: "Traffic Incident", status: "RESOLVED", location: "Main Road Junction", message: "Your reported incident has been resolved. No further action required." },
      };
      const record = mock[trimRef];
      if (!record) {
        setAttempts(a => a + 1); setResult("not-found"); setData(null);
      } else if (record.pin !== trimPin) {
        setAttempts(a => a + 1); setResult("wrong-pin"); setData(null);
      } else {
        setAttempts(0);
        setResult("found");
        setData({ ...record, caseNumber: trimRef, submittedAt: record.date, crimeType: record.type, incidentLocation: record.location });
      }
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setResult(null);
    setData(null);
  }

  return (
    <>
      <div className="max-w-lg mx-auto space-y-5 pb-8">

        {/* Header with back button */}
        <div className="flex items-center justify-between gap-3">
          <Link href="/citizen" className="inline-flex items-center gap-1 text-xs hover:text-[var(--green)] transition-colors" style={{ color: "var(--slate)" }}>
            <ArrowLeft size={13} /> Back to Services
          </Link>
        </div>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
          style={{ backgroundColor: "var(--green-light)" }}>
          <Search size={26} style={{ color: "var(--green)" }} />
        </div>
        <h2 className="text-xl font-bold" style={{ color: "var(--navy)" }}>
          Track Your Report
        </h2>
        <p className="text-sm mt-1" style={{ color: "var(--slate)" }}>
          Enter your Reference Number and PIN to check the status.
        </p>
      </div>

      {/* Search form */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
        <form onSubmit={handleSearch} noValidate className="space-y-4">

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wide flex items-center gap-1 mb-1"
              style={{ color: "var(--slate)" }}>
              <Hash size={11} /> Reference Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. RPT-2024-247"
              value={ref}
              onChange={e => setRef(e.target.value)}
              className="input text-sm uppercase"
              maxLength={20}
              autoComplete="off"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wide flex items-center gap-1 mb-1"
              style={{ color: "var(--slate)" }}>
              <KeyRound size={11} /> 4-Digit PIN <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              inputMode="numeric"
              placeholder="••••"
              value={pin}
              onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
              className="input text-sm tracking-[0.4em]"
              maxLength={4}
              autoComplete="off"
            />
            <p className="text-[11px] mt-1" style={{ color: "var(--muted)" }}>
              Your PIN is the last 4 digits of your phone number.
            </p>
          </div>

          {/* Rate limit warning */}
          {attempts >= 3 && attempts < 5 && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex items-start gap-2 p-3 rounded-xl text-xs"
              style={{ backgroundColor: "#fef9c3", border: "1px solid #fde047", color: "#a16207" }}
            >
              <AlertTriangle size={14} className="shrink-0 mt-0.5" />
              Warning: {5 - attempts} attempt{5 - attempts !== 1 ? "s" : ""} remaining before lockout.
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading || attempts >= 5}
            className="btn-primary w-full"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Searching…
              </span>
            ) : (
              <><Search size={15} /> Track Report</>
            )}
          </button>
        </form>
      </motion.div>

      {/* Help box */}
      <div className="flex items-start gap-3 p-4 rounded-xl text-xs"
        style={{ backgroundColor: "var(--surface2)", color: "var(--slate)" }}>
        <Info size={15} className="shrink-0 mt-0.5" style={{ color: "var(--green)" }} />
        <div className="space-y-1">
          <p className="font-semibold" style={{ color: "var(--charcoal)" }}>How to find your credentials</p>
          <p>Your Reference Number and PIN were provided when you submitted your report.</p>
          <p>PIN = last 4 digits of the phone number you used.</p>
          <p>Lost your PIN? Visit the police station with valid ID.</p>
        </div>
      </div>

      {/* Sample references hint */}
      <div className="flex items-start gap-3 p-4 rounded-xl text-xs border"
        style={{ backgroundColor: "var(--surface2)", borderColor: "var(--border)", color: "var(--muted)" }}>
        <FileText size={14} className="shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold mb-1" style={{ color: "var(--slate)" }}>Demo references to try:</p>
          <div className="space-y-0.5">
            {[
              ["RPT-2024-247", "4821"],
              ["RPT-2024-248", "9134"],
              ["TRF-2024-101", "3357"],
            ].map(([r, p]) => (
              <button
                key={r}
                type="button"
                onClick={() => { setRef(r); setPin(p); }}
                className="flex items-center gap-2 hover:underline"
                style={{ color: "var(--green)" }}
              >
                <span className="font-mono font-bold">{r}</span>
                <span style={{ color: "var(--muted)" }}>PIN: {p}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div >

      {/* Result popup modal */ }
  {
    result && (
      <ResultModal
        result={result}
        data={data}
        refNum={ref}
        onClose={handleClose}
      />
    )
  }

  <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
