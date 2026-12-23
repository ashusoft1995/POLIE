"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Eye, X, AlertTriangle, RefreshCw } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { employeeApi, missingPersonApi } from "@/lib/api-client";
import CitizenEvidenceGallery, { type CitizenEvidenceImage } from "@/components/forms/CitizenEvidenceGallery";

interface MissingPersonRecord {
  id: number;
  status: string;
  missingPersonName: string;
  missingPersonAge?: number;
  lastSeenLocation?: string;
  lastSeenDate?: string;
  reportedAt?: string;
  caseNumber?: string;
  assignedOfficer?: { id: number; fullName?: string; username?: string } | null;
  circumstances?: string;
  physicalDescription?: string;
  lastSeenWearing?: string;
  medicalConditions?: string;
  height?: number | null;
  weight?: number | null;
  isCritical?: boolean;
  evidenceImages?: CitizenEvidenceImage[];
}

interface DetectiveOption {
  id: number;
  fullName?: string;
  username?: string;
}

const REPORT_STATUSES = ["ACTIVE", "REVIEWED", "REJECTED", "UNDER_INVESTIGATION", "FOUND_SAFE", "FOUND_DECEASED", "CLOSED"];

export default function MissingPersonsPage() {
  const [persons, setPersons]       = useState<MissingPersonRecord[]>([]);
  const [detectives, setDetectives] = useState<DetectiveOption[]>([]);
  const [loading, setLoading]       = useState(true);
  const [loadError, setLoadError]   = useState("");
  const [search, setSearch]         = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewPerson, setViewPerson] = useState<MissingPersonRecord | null>(null);
  const [toasts, setToasts]         = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage["type"], message: string) =>
    setToasts(t => [...t, { id:`${Date.now()}-${Math.random()}`, type, message }]), []);
  const removeToast = useCallback((id: string) =>
    setToasts(t => t.filter(x => x.id !== id)), []);

  const fetchPersons = useCallback(async () => {
    const [personsResult, detectivesResult] = await Promise.allSettled([
      missingPersonApi.getAll(),
      employeeApi.getByRole("DETECTIVE"),
    ]);
    if (personsResult.status === "fulfilled") {
      setPersons(personsResult.value.filter((person) => person.status !== "ACTIVE"));
      setLoadError("");
    } else {
      setPersons([]);
      setLoadError(personsResult.reason instanceof Error
        ? personsResult.reason.message
        : "Could not load missing-person records.");
    }
    if (detectivesResult.status === "fulfilled") {
      setDetectives(detectivesResult.value);
    } else {
      setDetectives([]);
      addToast("error", "Could not load active detectives for report assignment.");
    }
    setLoading(false);
  }, [addToast]);

  useEffect(() => { void Promise.resolve().then(fetchPersons); }, [fetchPersons]);

  async function changeStatus(person: MissingPersonRecord, status: string) {
    try {
      const updated = await missingPersonApi.updateStatus(person.id, status);
      setPersons((items) => items.map((item) => item.id === updated.id ? updated : item));
      setViewPerson((current) => current?.id === updated.id ? updated : current);
      addToast("success", `Report status changed to ${status.replace(/_/g, " ")}.`);
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not update report status.");
    }
  }

  async function assignDetective(person: MissingPersonRecord, detectiveId: string) {
    if (!detectiveId) return;
    try {
      const updated = await missingPersonApi.assign(person.id, Number(detectiveId));
      setPersons((items) => items.map((item) => item.id === updated.id ? updated : item));
      setViewPerson((current) => current?.id === updated.id ? updated : current);
      addToast("success", "Missing-person report assigned to the detective.");
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not assign the report.");
    }
  }

  const filtered = persons.filter(p =>
    (!search || p.missingPersonName?.toLowerCase().includes(search.toLowerCase()) || p.lastSeenLocation?.toLowerCase().includes(search.toLowerCase())) &&
    (statusFilter === "All" || p.status === statusFilter)
  );

  return (
    <>
      <div className="space-y-6 pb-8">
        {loadError && <p role="alert" className="card p-4 text-sm text-red-600">{loadError}</p>}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Missing-Person Reports</h2>
            <p className="text-sm text-[var(--slate)] mt-0.5">Review reports, assign a detective, and update the status.</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { setLoading(true); void fetchPersons(); }} className="p-2 rounded-xl border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"><RefreshCw size={15}/></button>
          </div>
        </div>

        <div className="police-head-kpis grid grid-cols-3 gap-3">
          {[
            { label:"Awaiting Assignment", count:persons.filter(p=>p.status==="REVIEWED").length, cls:"bg-yellow-50 border-yellow-200 text-yellow-700" },
            { label:"Investigating", count:persons.filter(p=>p.status==="UNDER_INVESTIGATION").length, cls:"bg-blue-50 border-blue-200 text-blue-700" },
            { label:"Found", count:persons.filter(p=>p.status==="FOUND_SAFE"||p.status==="FOUND_DECEASED").length, cls:"bg-green-50 border-green-200 text-green-700" },
          ].map((s,i) => (
            <motion.div key={s.label} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.08}}
              className={`card border p-4 ${s.cls}`}>
              <p className="text-2xl font-extrabold tabular-nums">{s.count}</p>
              <p className="text-xs font-semibold mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="card p-4 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 bg-[var(--input-bg)] border border-[var(--border)] rounded-xl px-3 h-10 flex-1 min-w-[180px]">
            <Search size={14} className="text-[var(--muted)] shrink-0"/>
            <input type="search" placeholder="Search name or location…" value={search} onChange={e=>setSearch(e.target.value)}
              className="bg-transparent text-sm text-[var(--navy)] placeholder-[var(--muted)] outline-none w-full"/>
            {search && <button onClick={() => setSearch("")}><X size={13} className="text-[var(--muted)]"/></button>}
          </div>
          <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)} className="border border-[var(--border)] rounded-xl px-3 h-10 bg-[var(--card-bg)] text-sm text-[var(--navy)] outline-none">
            <option value="All">All statuses</option>
            {REPORT_STATUSES.map((status) => <option key={status} value={status}>{status.replace(/_/g, " ")}</option>)}
          </select>
        </div>

        {loading ? <div className="text-center py-16 text-[var(--muted)] text-sm">Loading records…</div> : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((p,i) => (
              <motion.div key={p.id} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:i*0.08}} className="card p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--surface2)] border border-[var(--border)] flex items-center justify-center shrink-0">
                      <AlertTriangle size={20} className={p.status==="FOUND_DECEASED"?"text-red-500":"text-yellow-600"}/>
                    </div>
                    <div><p className="font-bold text-[var(--navy)]">{p.missingPersonName}</p><p className="text-xs text-[var(--slate)]">Age {p.missingPersonAge}</p></div>
                  </div>
                  <StatusBadge label={p.status?.replace(/_/g, " ")}/>
                </div>
                <div className="text-sm text-[var(--charcoal)] space-y-1">
                  <p><span className="text-[var(--muted)] text-xs">Last seen: </span>{p.lastSeenLocation}</p>
                  <p><span className="text-[var(--muted)] text-xs">Date: </span>{(p.lastSeenDate||"").split("T")[0]}</p>
                  <p className="text-xs text-[var(--slate)] leading-relaxed line-clamp-2">{p.physicalDescription}</p>
                  {p.isCritical && <p className="text-xs font-bold text-red-600">Critical — immediate attention required</p>}
                  {p.lastSeenWearing && <p className="text-xs text-[var(--slate)]">Last seen wearing: {p.lastSeenWearing}</p>}
                  {p.circumstances && <p className="text-xs text-[var(--slate)]">Features: {p.circumstances}</p>}
                  {p.medicalConditions && <p className="text-xs text-[var(--slate)]">Medical: {p.medicalConditions}</p>}
                </div>
                <label className="text-xs text-[var(--slate)]">
                  Detective
                  <select
                    value={p.assignedOfficer?.id ?? ""}
                    onChange={(event) => void assignDetective(p, event.target.value)}
                    disabled={p.status !== "REVIEWED"}
                    className="input mt-1 w-full"
                  >
                    <option value="">{p.status === "REVIEWED" ? "Assign detective…" : "Awaiting Preventive review"}</option>
                    {detectives.map((detective) => (
                      <option key={detective.id} value={detective.id}>{detective.fullName ?? detective.username}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-[var(--slate)]">
                  Report status
                  <select
                    value={p.status}
                    onChange={(event) => void changeStatus(p, event.target.value)}
                    className="input mt-1 w-full"
                  >
                    {REPORT_STATUSES.map((status) => (
                      <option key={status} value={status}>{status.replace(/_/g, " ")}</option>
                    ))}
                  </select>
                </label>
                <button onClick={() => setViewPerson(p)} className="flex items-center gap-2 justify-center w-full py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--slate)] hover:border-[var(--green)] hover:text-[var(--green)] transition-colors mt-auto">
                  <Eye size={14}/> View Details
                </button>
              </motion.div>
            ))}
            {!loadError && filtered.length===0 && <div className="col-span-3 text-center py-16 text-[var(--muted)] text-sm">No records match your filters.</div>}
          </div>
        )}
      </div>

      {viewPerson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setViewPerson(null)}/>
          <motion.div initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}}
            className="relative bg-[var(--card-bg)] rounded-3xl shadow-2xl w-full max-w-md p-6 z-10" role="dialog">
            <button onClick={() => setViewPerson(null)} className="absolute top-4 right-4 text-[var(--muted)] hover:text-[var(--navy)]"><X size={18}/></button>
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-2xl bg-[var(--surface2)] border border-[var(--border)] flex items-center justify-center shrink-0">
                <AlertTriangle size={24} className={viewPerson.status==="FOUND_DECEASED"?"text-red-500":"text-yellow-600"}/>
              </div>
              <div><h3 className="text-lg font-bold text-[var(--navy)]">{viewPerson.missingPersonName}</h3>
                <div className="flex items-center gap-2 mt-1"><span className="text-sm text-[var(--slate)]">Age {viewPerson.missingPersonAge}</span><StatusBadge label={viewPerson.status?.replace(/_/g, " ")}/></div></div>
            </div>
            <div className="space-y-3 text-sm">
              {[["Reference",viewPerson.caseNumber],["Last Seen",viewPerson.lastSeenLocation],["Date",(viewPerson.lastSeenDate||"").split("T")[0]],["Reported",(viewPerson.reportedAt||"").split("T")[0]||"—"],["Assigned Detective",viewPerson.assignedOfficer?.fullName ?? "Unassigned"]].map(([l,v])=>(
                <div key={l} className="bg-[var(--surface2)] rounded-xl p-3"><p className="text-xs text-[var(--muted)] mb-0.5">{l}</p><p className="font-semibold text-[var(--navy)]">{String(v)}</p></div>
              ))}
              <div className="grid gap-3 sm:grid-cols-2">
                {([
                  ["Physical description", viewPerson.physicalDescription],
                  ["Last seen wearing", viewPerson.lastSeenWearing],
                  ["Height", viewPerson.height != null ? `${viewPerson.height} cm` : null],
                  ["Weight", viewPerson.weight != null ? `${viewPerson.weight} kg` : null],
                  ["Medical conditions", viewPerson.medicalConditions],
                  ["Distinguishing features", viewPerson.circumstances],
                  ["Critical", viewPerson.isCritical ? "Yes — immediate attention required" : "No"],
                ] as Array<[string, string | null | undefined]>).filter(([, value]) => value).map(([label, value]) => (
                  <div key={label} className="bg-[var(--surface2)] rounded-xl p-3">
                    <p className="text-xs text-[var(--muted)] mb-0.5">{label}</p>
                    <p className="text-[var(--charcoal)] leading-relaxed">{value}</p>
                  </div>
                ))}
              </div>
              <CitizenEvidenceGallery images={viewPerson.evidenceImages} />
            </div>
          </motion.div>
        </div>
      )}
      <ToastContainer toasts={toasts} onRemove={removeToast}/>
    </>
  );
}
