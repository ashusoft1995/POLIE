"use client";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, Shield, CheckCircle2, Clock, AlertTriangle,
  FileText, Hash, KeyRound, Info, X, Calendar,
  MapPin, User, ArrowRight, ArrowLeft,
} from "lucide-react";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import Link from "next/link";
import { crimeReportApi } from "@/lib/api-client";

const STATUS_CFG: Record<string, { badge: string; icon: typeof CheckCircle2; label: string; color: string; bg: string }> = {
  PENDING: { badge: "badge-yellow", icon: Clock, label: "Pending Review", color: "#a16207", bg: "#fef9c3" },
  UNDER_REVIEW: { badge: "badge-yellow", icon: Clock, label: "Under Review", color: "#a16207", bg: "#fef9c3" },
  ASSIGNED: { badge: "badge-blue", icon: Shield, label: "Assigned to Officer", color: "#1d4ed8", bg: "#dbeafe" },
  INVESTIGATING: { badge: "badge-blue", icon: Shield, label: "Active Investigation", color: "#1d4ed8", bg: "#dbeafe" },
  RESOLVED: { badge: "badge-green", icon: CheckCircle2, label: "Resolved", color: "#15803d", bg: "#dcfce7" },
  CLOSED: { badge: "badge-green", icon: CheckCircle2, label: "Closed", color: "#15803d", bg: "#dcfce7" },
};

function ResultModal({ result, data, refNum, onClose }: {
  result: "found" | "not-found" | "wrong-pin"; data: any; refNum: string; onClose: () => void;
}) {
  const cfg = data ? (STATUS_CFG[data.status] ?? STATUS_CFG["PENDING"]) : null;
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
  const [data, setData] = useState<any>(null);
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
      // Check all localStorage stores
      let allStores: any[] = [];
      try {
        allStores = [
          ...JSON.parse(localStorage.getItem("hcops_reports") || "[]"),
          ...JSON.parse(localStorage.getItem("hcops_traffic") || "[]"),
          ...JSON.parse(localStorage.getItem("hcops_missing") || "[]"),
          ...JSON.parse(localStorage.getItem("hcops_nominations") || "[]"),
        ];
      } catch { }
      const local = allStores.find((r: any) => r.caseNumber?.toUpperCase() === trimRef);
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
      const reports = await crimeReportApi.getAll();
      const backend = reports.find((r: any) => r.caseNumber?.toUpperCase() === trimRef);
      if (!backend) { setAttempts(a => a + 1); setResult("not-found"); setData(null); }
      else {
        if (trimPin) {
          const phone = (backend.reporterPhone || "").replace(/\D/g, "");
          const expected = phone.slice(-4);
          if (expected && trimPin !== expected) {
            setAttempts(a => a + 1); setResult("wrong-pin"); setData(null); setLoading(false); return;
          }
        }
        setAttempts(0); setResult("found"); setData(backend);
      }
    } catch {
      // Demo fallback
      const mock: Record<string, any> = {
        "RPT-2024-247": { pin: "4821", date: "2024-11-25", type: "Crime Report", status: "ASSIGNED", location: "Hossana Market", message: "Assigned to Detective Kebede Alemu." },
        "RPT-2024-248": { pin: "9134", date: "2024-11-26", type: "Missing Person", status: "INVESTIGATING", location: "Hossana Town", message: "Investigation opened. Officers searching." },
        "TRF-2024-101": { pin: "3357", date: "2024-11-22", type: "Traffic Incident", status: "RESOLVED", location: "Main Road Junction", message: "Incident resolved. No further action needed." },
      };
      const rec = mock[trimRef];
      if (!rec) { setAttempts(a => a + 1); setResult("not-found"); setData(null); }
      else if (trimPin && rec.pin !== trimPin) { setAttempts(a => a + 1); setResult("wrong-pin"); setData(null); }
      else {
        setAttempts(0); setResult("found");
        setData({ ...rec, caseNumber: trimRef, submittedAt: rec.date, crimeType: rec.type, incidentLocation: rec.location });
      }
    } finally { setLoading(false); }
  }

  function handleClose() { setResult(null); setData(null); }

  return (
    <>
      <div className="max-w-lg mx-auto space-y-5 pb-8">
        {/* Back button */}
        <div className="flex items-center gap-3">
          <Link href="/citizen" className="inline-flex items-center gap-1 text-xs hover:text-[var(--green)] transition-colors" style={{ color: "var(--slate)" }}>
            <ArrowLeft size={13} /> Back to Services
          </Link>
        </div>

        {/* Header */}
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
            style={{ backgroundColor: "var(--green-light)" }}>
            <Search size={26} style={{ color: "var(--green)" }} />
          </div>
          <h2 className="text-xl font-bold" style={{ color: "var(--navy)" }}>Track Your Report</h2>
          <p className="text-sm mt-1" style={{ color: "var(--slate)" }}>
            Enter your Reference Number to check the status. PIN is optional.
          </p>
        </div>

        {/* Form */}
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
          <form onSubmit={handleSearch} noValidate className="space-y-4">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide flex items-center gap-1 mb-1" style={{ color: "var(--slate)" }}>
                <Hash size={11} /> Reference Number <span className="text-red-500">*</span>
              </label>
              <input type="text" placeholder="e.g. RPT-2024-247 or TRF-2024-101"
                value={ref} onChange={e => setRef(e.target.value)}
                className="input text-sm uppercase" maxLength={20} autoComplete="off" />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide flex items-center gap-1 mb-1" style={{ color: "var(--slate)" }}>
                <KeyRound size={11} /> PIN <span className="text-xs font-normal ml-1" style={{ color: "var(--muted)" }}>(optional)</span>
              </label>
              <input type="password" inputMode="numeric" placeholder="Leave empty or enter 4-digit PIN"
                value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className="input text-sm" maxLength={4} autoComplete="off" />
              <p className="text-[11px] mt-1" style={{ color: "var(--muted)" }}>
                PIN = last 4 digits of your phone. Shown after submission.
              </p>
            </div>
            {attempts >= 3 && attempts < 5 && (
              <div className="flex items-start gap-2 p-3 rounded-xl text-xs"
                style={{ backgroundColor: "#fef9c3", border: "1px solid #fde047", color: "#a16207" }}>
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                Warning: {5 - attempts} attempt{5 - attempts !== 1 ? "s" : ""} remaining.
              </div>
            )}
            <button type="submit" disabled={loading || attempts >= 5} className="btn-primary w-full">
              {loading
                ? <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>Searching…
                </span>
                : <><Search size={15} /> Track Report</>
              }
            </button>
          </form>
        </motion.div>

        {/* Demo hint */}
        <div className="flex items-start gap-3 p-4 rounded-xl text-xs border"
          style={{ backgroundColor: "var(--surface2)", borderColor: "var(--border)", color: "var(--muted)" }}>
          <FileText size={14} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--slate)" }}>Demo references:</p>
            {[["RPT-2024-247", "4821"], ["TRF-2024-101", "3357"], ["RPT-2024-248", "9134"]].map(([r, p]) => (
              <button key={r} type="button" onClick={() => { setRef(r); setPin(p); }}
                className="flex items-center gap-2 hover:underline" style={{ color: "var(--green)" }}>
                <span className="font-mono font-bold">{r}</span>
                <span style={{ color: "var(--muted)" }}>PIN:{p}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Help */}
        <div className="flex items-start gap-3 p-4 rounded-xl text-xs"
          style={{ backgroundColor: "var(--surface2)", color: "var(--slate)" }}>
          <Info size={15} className="shrink-0 mt-0.5" style={{ color: "var(--green)" }} />
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--charcoal)" }}>How tracking works</p>
            <p>After submitting any report you get a Reference Number and PIN.</p>
            <p>Enter the Reference Number here — PIN is optional for extra security.</p>
            <p>Lost your PIN? Just enter the reference number only.</p>
          </div>
        </div>
      </div>

      {result && <ResultModal result={result} data={data} refNum={ref} onClose={handleClose} />}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
