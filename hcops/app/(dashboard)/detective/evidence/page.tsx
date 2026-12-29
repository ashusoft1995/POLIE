"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Image as ImageIcon, Video, Paperclip, Upload,
  Search, Calendar, Download, Trash2, Eye, FolderOpen, X, Plus, RefreshCw,
} from "lucide-react";
import { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import Modal from "@/components/ui/modal";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { casesApi, evidenceApi } from "@/lib/api-client";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

type Evidence = {
  id: number;
  caseId: string;
  evidenceNumber: string;
  type: string;
  name: string;
  description: string;
  notes: string;
  size: string;
  uploaded: string;
  officer: string;
};
type EvidenceApiRecord = {
  id: number;
  caseNumber?: string | null;
  caseId?: number;
  evidenceNumber?: string | null;
  type?: string | null;
  fileName?: string | null;
  description?: string | null;
  notes?: string | null;
  fileSize?: number | null;
  collectedDate?: string | null;
  collectedBy?: string | { fullName?: string } | null;
};
type CaseOption = { id:number; caseNumber:string };

const TYPE_LABELS: Record<string, string> = {
  PHOTOGRAPH: "Photo",
  VIDEO: "Video",
  AUDIO: "Audio",
  DOCUMENT: "Document",
  PHYSICAL: "Physical",
  DIGITAL: "Digital",
  FORENSIC: "Forensic",
  WITNESS_STATEMENT: "Witness Statement",
  OTHER: "Other",
};
const TYPE_ICONS: Record<string, typeof FileText> = {
  Photo:ImageIcon, Video, Document:FileText, Audio:Paperclip,
  Physical:FolderOpen, Digital:Paperclip, Forensic:FileText, "Witness Statement":FileText, Other:FileText,
};
const TYPE_COLORS: Record<string, string> = {
  Photo:    "text-blue-600 bg-blue-50",
  Video:    "text-purple-600 bg-purple-50",
  Document: "text-green-600 bg-green-50",
  Audio:    "text-pink-600 bg-pink-50",
  Physical: "text-amber-700 bg-amber-50",
  Digital: "text-cyan-700 bg-cyan-50",
  Forensic: "text-indigo-700 bg-indigo-50",
  "Witness Statement": "text-violet-700 bg-violet-50",
  Other: "text-slate-600 bg-slate-50",
};

function mapEvidenceRecord(record: EvidenceApiRecord, fallbackCaseNumber = ""): Evidence {
  const evidenceNumber = record.evidenceNumber || `EVD-${record.id}`;
  const officer = typeof record.collectedBy === "string"
    ? record.collectedBy
    : record.collectedBy?.fullName;
  return {
    id: Number(record.id),
    caseId: fallbackCaseNumber || record.caseNumber || (record.caseId ? String(record.caseId) : "Unknown"),
    evidenceNumber,
    type: TYPE_LABELS[record.type ?? ""] ?? "Other",
    name: record.fileName || record.description || evidenceNumber,
    description: record.description || "",
    notes: record.notes || "",
    size: `${((record.fileSize ?? 0) / 1024 / 1024).toFixed(2)} MB`,
    uploaded: record.collectedDate ? new Date(record.collectedDate).toLocaleDateString() : "",
    officer: officer || "Unknown",
  };
}

export default function EvidencePage() {
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [cases, setCases] = useState<CaseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch]     = useState("");
  const [filterType, setFilterType] = useState("All");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [viewItem, setViewItem] = useState<Evidence|null>(null);
  const [deleteId, setDeleteId] = useState<number|null>(null);
  const [selectedFile, setSelectedFile] = useState<File|null>(null);
  const [uploadCaseId, setUploadCaseId] = useState("");
  const [uploadType, setUploadType] = useState("OTHER");
  const [uploadNotes, setUploadNotes] = useState("");
  const [uploading, setUploading] = useState(false);
  const [toasts, setToasts]       = useState<ToastMessage[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const addToast = useCallback((type: ToastMessage["type"], message: string) =>
    setToasts(t => [...t, { id:`${Date.now()}-${Math.random()}`, type, message }]), []);
  const removeToast = useCallback((id: string) =>
    setToasts(t => t.filter(x => x.id !== id)), []);

  const loadEvidence = useCallback(async () => {
    setLoading(true);
    try {
      const [evidenceResult, caseResult] = await Promise.allSettled([
        evidenceApi.getAll(),
        casesApi.getAll(),
      ]);
      const caseOptions = caseResult.status === "fulfilled" ? caseResult.value.map((record: any) => ({
        id: Number(record.id),
        caseNumber: String(record.caseNumber ?? record.id),
      })) : [];
      if (caseResult.status === "rejected") {
        addToast("error", "Could not load cases for new evidence uploads.");
      }
      setCases(caseOptions);

      let evidenceRecords: EvidenceApiRecord[];
      if (evidenceResult.status === "fulfilled") {
        evidenceRecords = evidenceResult.value;
      } else {
        if (caseResult.status === "rejected" || caseOptions.length === 0) {
          throw evidenceResult.reason;
        }
        console.warn("Global evidence lookup failed; retrying through case records.", evidenceResult.reason);
        const caseEvidenceResults = await Promise.allSettled(
          caseOptions.map(caseOption => evidenceApi.getByCase(caseOption.id)),
        );
        const successfulResults = caseEvidenceResults.flatMap((result, index) =>
          result.status === "fulfilled"
            ? result.value.map((record: EvidenceApiRecord) => ({
                record,
                caseNumber: caseOptions[index].caseNumber,
              }))
            : [],
        );
        const failedRequests = caseEvidenceResults.filter(result => result.status === "rejected");
        if (failedRequests.length === caseEvidenceResults.length) {
          const firstFailure = caseEvidenceResults.find(result => result.status === "rejected");
          throw firstFailure?.status === "rejected" ? firstFailure.reason : evidenceResult.reason;
        }
        if (failedRequests.length > 0) {
          addToast("error", `Evidence from ${failedRequests.length} case(s) could not be loaded.`);
        }
        setEvidence(successfulResults.map(({ record, caseNumber }) => mapEvidenceRecord(record, caseNumber)));
        setLoadError("");
        return;
      }

      setEvidence(evidenceRecords.map(record => mapEvidenceRecord(record)));
      setLoadError("");
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load evidence from the server.");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { void loadEvidence(); }, [loadEvidence]);

  const filtered = evidence.filter(e => {
    const q = search.trim().toLocaleLowerCase();
    const searchable = [e.name, e.evidenceNumber, e.caseId, e.type, e.description, e.notes, e.officer]
      .join(" ")
      .toLocaleLowerCase();
    return (!q || searchable.includes(q)) &&
           (filterType === "All" || e.type === filterType);
  });

  async function handleUpload() {
    if (!selectedFile || !uploadCaseId.trim()) {
      addToast("error","Please select a file and enter a Case ID."); return;
    }
    const allowed = ["image/jpeg","image/png","image/webp","application/pdf","video/mp4","audio/mpeg"];
    if (!allowed.includes(selectedFile.type)) { addToast("error","File type not supported."); return; }
    if (selectedFile.size > 5 * 1024 * 1024) { addToast("error","File must be under 5 MB."); return; }
    const matchedCase = cases.find(item => item.caseNumber.toLowerCase() === uploadCaseId.trim().toLowerCase());
    if (!matchedCase) { addToast("error", "Enter an existing case number."); return; }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the file."));
        reader.onerror = () => reject(new Error("Could not read the file."));
        reader.readAsDataURL(selectedFile);
      });
      const [, fileData] = dataUrl.split(",", 2);
      await evidenceApi.add({
        caseId: matchedCase.id,
        type: uploadType,
        description: selectedFile.name,
        collectedLocation: "Digital upload",
        collectedDate: new Date().toISOString(),
        notes: uploadNotes.trim(),
        fileName: selectedFile.name,
        contentType: selectedFile.type,
        fileData,
      });
      await loadEvidence();
      addToast("success","Evidence file saved.");
      setUploadOpen(false);
      setSelectedFile(null);
      setUploadCaseId("");
      setUploadType("OTHER");
      setUploadNotes("");
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not upload the evidence file.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: number) {
    try {
      await evidenceApi.delete(id);
      setDeleteId(null);
      await loadEvidence();
      addToast("success","Evidence file removed.");
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not remove the evidence file.");
    }
  }

  async function handleDownload(ev: Evidence) {
    try {
      await evidenceApi.download(ev.id, ev.name);
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not download the evidence file.");
    }
  }

  return (
    <>
      <div className="space-y-6">
        {loadError && <p role="alert" className="card p-4 text-sm text-red-600">{loadError}</p>}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Evidence Management</h2>
            <p className="text-sm text-[var(--slate)]">Store and manage case evidence files securely.</p>
          </div>
          <motion.button whileHover={{scale:1.03,y:-2}} whileTap={{scale:0.98}}
            onClick={() => setUploadOpen(true)} className="btn-primary">
            <Upload size={16}/> Upload Evidence
          </motion.button>
        </div>

        <StaggerParent className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label:"Total Files", value:evidence.length,                                   icon:FolderOpen },
            { label:"Photos",      value:evidence.filter(e=>e.type==="Photo").length,        icon:ImageIcon  },
            { label:"Videos",      value:evidence.filter(e=>e.type==="Video").length,        icon:Video      },
            { label:"Documents",   value:evidence.filter(e=>e.type==="Document").length,     icon:FileText   },
          ].map(s => (
            <StaggerChild key={s.label}>
              <motion.div whileHover={{y:-4}} className="card p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--green-light)] flex items-center justify-center"><s.icon size={20} className="text-[var(--green)]"/></div>
                  <div><p className="text-xs text-[var(--slate)] mb-0.5">{s.label}</p><p className="text-2xl font-extrabold text-[var(--navy)]">{s.value}</p></div>
                </div>
              </motion.div>
            </StaggerChild>
          ))}
        </StaggerParent>

        <div className="card p-5">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"/>
              <input type="search" placeholder="Search evidence files…" value={search}
                onChange={e=>setSearch(e.target.value)} className="input pl-9 w-full text-sm"/>
            </div>
            <select value={filterType} onChange={e=>setFilterType(e.target.value)} className="input text-sm">
              <option value="All">All Types</option>
              {Object.values(TYPE_LABELS).map(type => <option key={type}>{type}</option>)}
            </select>
            <button type="button" onClick={() => void loadEvidence()} disabled={loading} className="btn-secondary text-sm disabled:opacity-50" aria-label="Refresh evidence list">
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </div>

        <StaggerParent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {!loading && !loadError && evidence.length > 0 && filtered.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-[var(--border)] p-8 text-center">
              <Search size={24} className="mx-auto mb-2 text-[var(--muted)]" />
              <p className="text-sm font-semibold text-[var(--navy)]">No matching evidence</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Try searching by evidence number, case, type, filename, officer, or description.</p>
            </div>
          )}
          {filtered.map(ev => {
            const Icon = TYPE_ICONS[ev.type]||FileText;
            const colorClass = TYPE_COLORS[ev.type]||"text-slate-600 bg-slate-50";
            return (
              <StaggerChild key={ev.id}>
                <motion.div whileHover={{y:-6,boxShadow:"0 16px 32px -8px rgba(0,0,0,0.15)"}} className="card p-5 group cursor-pointer">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl ${colorClass} flex items-center justify-center`}><Icon size={24}/></div>
                    <span className="badge badge-gray text-[10px]">{ev.type}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[var(--navy)] mb-1 truncate group-hover:text-[var(--green)] transition-colors">{ev.name}</h3>
                  <p className="text-xs text-[var(--slate)] mb-1">Case: <span className="font-mono font-semibold">{ev.caseId}</span></p>
                  <p className="mb-3 truncate text-[11px] text-[var(--muted)]">{ev.evidenceNumber}</p>
                  {ev.notes && (
                    <p className="mb-3 line-clamp-3 whitespace-pre-wrap text-xs text-[var(--slate)]">
                      <span className="font-semibold">Notes: </span>{ev.notes}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-xs text-[var(--muted)] mb-4">
                    <span>{ev.size}</span>
                    <span className="flex items-center gap-1"><Calendar size={11}/>{ev.uploaded}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-3 border-t border-[var(--border)]">
                    <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}}
                      onClick={() => setViewItem(ev)}
                      className="flex-1 h-8 flex items-center justify-center gap-1.5 rounded-lg bg-[var(--green)] text-white text-xs font-semibold hover:bg-[var(--green-dark)] transition-colors">
                      <Eye size={13}/> View
                    </motion.button>
                    <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}}
                      onClick={() => handleDownload(ev)}
                      className="h-8 w-8 flex items-center justify-center rounded-lg border border-[var(--border)] text-[var(--slate)] hover:border-[var(--green)] hover:text-[var(--green)] transition-colors">
                      <Download size={13}/>
                    </motion.button>
                    <motion.button whileHover={{scale:1.05}} whileTap={{scale:0.95}}
                      onClick={() => setDeleteId(ev.id)}
                      className="h-8 w-8 flex items-center justify-center rounded-lg border border-[var(--border)] text-[var(--slate)] hover:border-red-500 hover:text-red-500 transition-colors">
                      <Trash2 size={13}/>
                    </motion.button>
                  </div>
                </motion.div>
              </StaggerChild>
            );
          })}
          {loading && <div className="col-span-3 text-center py-16 text-[var(--muted)] text-sm">Loading evidence…</div>}
          {!loading && !loadError && evidence.length === 0 && <div className="col-span-full text-center py-16 text-[var(--muted)] text-sm">No evidence files have been uploaded yet.</div>}
        </StaggerParent>
      </div>

      {/* View modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setViewItem(null)}/>
          <motion.div initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}}
            className="relative bg-[var(--card-bg)] rounded-2xl shadow-2xl w-full max-w-sm p-5 z-10" role="dialog">
            <button onClick={() => setViewItem(null)} className="absolute top-3 right-3 text-[var(--muted)] hover:text-[var(--navy)]"><X size={16}/></button>
            <div className={`w-14 h-14 rounded-2xl ${TYPE_COLORS[viewItem.type]||"text-slate-600 bg-slate-50"} flex items-center justify-center mb-4`}>
              {(() => { const I = TYPE_ICONS[viewItem.type]||FileText; return <I size={28}/>; })()}
            </div>
            <h3 className="font-bold text-[var(--navy)] mb-1">{viewItem.name}</h3>
            <p className="text-xs text-[var(--muted)] mb-4">Case: {viewItem.caseId}</p>
            <div className="space-y-2">
              {[["Evidence #",viewItem.evidenceNumber],["Type",viewItem.type],["Size",viewItem.size],["Uploaded",viewItem.uploaded],["Officer",viewItem.officer],["Description",viewItem.description],["Notes",viewItem.notes || "—"]].map(([l,v])=>(
                <div key={l} className="flex justify-between bg-[var(--surface2)] rounded-xl px-3 py-2">
                  <span className="text-[var(--muted)] text-xs">{l}</span>
                  <span className="font-semibold text-[var(--navy)] text-xs">{v}</span>
                </div>
              ))}
            </div>
            <button onClick={() => handleDownload(viewItem)} className="mt-4 btn-primary w-full text-sm"><Download size={14}/> Download</button>
          </motion.div>
        </div>
      )}

      {/* Upload modal */}
      <Modal isOpen={uploadOpen} onClose={() => { setUploadOpen(false); setSelectedFile(null); setUploadCaseId(""); setUploadType("OTHER"); setUploadNotes(""); }} title="Upload Evidence" size="sm" accent="blue">
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-semibold text-[var(--slate)] uppercase tracking-wide block mb-1">Case ID <span className="text-red-500">*</span></label>
            <select value={uploadCaseId} onChange={e=>setUploadCaseId(e.target.value)} className="input text-sm w-full">
              <option value="">Select a case</option>
              {cases.map(item => <option key={item.id} value={item.caseNumber}>{item.caseNumber}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="evidence-type" className="text-[11px] font-semibold text-[var(--slate)] uppercase tracking-wide block mb-1">Evidence type <span className="text-red-500">*</span></label>
            <select id="evidence-type" value={uploadType} onChange={e => setUploadType(e.target.value)} className="input text-sm w-full">
              {Object.entries(TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="evidence-notes" className="text-[11px] font-semibold text-[var(--slate)] uppercase tracking-wide block mb-1">Notes</label>
            <textarea id="evidence-notes" value={uploadNotes} onChange={e => setUploadNotes(e.target.value)} rows={3} maxLength={4000} className="input w-full text-sm" placeholder="Add notes about this evidence…" />
          </div>
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-[var(--border)] rounded-xl p-8 text-center hover:border-[var(--green)] transition-colors cursor-pointer">
            <Upload size={32} className="mx-auto mb-2 text-[var(--muted)]"/>
            {selectedFile ? (
              <div>
                <p className="text-sm font-semibold text-[var(--navy)]">{selectedFile.name}</p>
                <p className="text-xs text-[var(--muted)] mt-1">{(selectedFile.size/1024/1024).toFixed(2)} MB</p>
              </div>
            ) : (
              <div>
                <p className="text-sm text-[var(--slate)] mb-1">Click to select a file</p>
                <p className="text-xs text-[var(--muted)]">Photo, Video, PDF, Audio — max 5 MB</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*,video/mp4,audio/mpeg,application/pdf" className="hidden"
            onChange={e => { setSelectedFile(e.target.files?.[0]||null); e.target.value=""; }}/>
          <div className="flex gap-2">
            <button onClick={() => { setUploadOpen(false); setSelectedFile(null); setUploadCaseId(""); setUploadType("OTHER"); setUploadNotes(""); }}
              className="flex-1 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors">Cancel</button>
            <button onClick={handleUpload} disabled={uploading||!selectedFile||!uploadCaseId} className="flex-1 btn-primary">
              {uploading?<span className="flex items-center gap-2"><svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Uploading…</span>:<><Upload size={14}/> Upload</>}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={deleteId !== null} title="Remove evidence" message="Permanently remove this evidence file?" confirmLabel="Remove"
        onConfirm={() => deleteId && handleDelete(deleteId)} onCancel={() => setDeleteId(null)}/>
      <ToastContainer toasts={toasts} onRemove={removeToast}/>
    </>
  );
}
