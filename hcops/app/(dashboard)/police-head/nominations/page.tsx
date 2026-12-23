"use client";

import { useCallback, useEffect, useState } from "react";
import { Award, CheckCircle2, Clock, RefreshCw, Save, Search, XCircle } from "lucide-react";
import { StaggerChild, StaggerParent } from "@/components/ui/ScrollReveal";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { nominationApi } from "@/lib/api-client";

type NominationStatus = "PENDING" | "UNDER_REVIEW" | "APPROVED" | "AWARDED" | "REJECTED";

interface Nomination {
  id: number;
  nominationNumber: string;
  officerName: string;
  department: string;
  category: string;
  reason: string;
  incidentDate: string;
  incidentLocation?: string;
  citizenNumber?: string | null;
  submittedAt: string;
  status: NominationStatus;
  reviewNotes?: string;
  reviewedAt?: string;
}

const STATUSES: NominationStatus[] = ["PENDING", "UNDER_REVIEW", "APPROVED", "AWARDED", "REJECTED"];
const STATUS_COLORS: Record<NominationStatus, string> = {
  PENDING: "badge-yellow",
  UNDER_REVIEW: "badge-blue",
  APPROVED: "badge-green",
  AWARDED: "badge-green",
  REJECTED: "badge-red",
};

export default function PoliceHeadNominationsPage() {
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [statusDrafts, setStatusDrafts] = useState<Record<number, NominationStatus>>({});
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage["type"], message: string) => {
    setToasts((items) => [...items, { id: `${Date.now()}-${Math.random()}`, type, message }]);
  }, []);
  const removeToast = useCallback((id: string) => {
    setToasts((items) => items.filter((toast) => toast.id !== id));
  }, []);

  const fetchNominations = useCallback(async () => {
    setLoading(true);
    try {
      const data = await nominationApi.getAll() as Nomination[];
      setNominations(data);
      setStatusDrafts(Object.fromEntries(data.map((nomination) => [nomination.id, nomination.status])));
      setLoadError("");
    } catch (error) {
      setNominations([]);
      setLoadError(error instanceof Error ? error.message : "Could not load nominations for review.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchNominations);
  }, [fetchNominations]);

  async function reviewNomination(nomination: Nomination) {
    const status = statusDrafts[nomination.id] ?? nomination.status;
    const notes = reviewNotes[nomination.id] ?? "";
    if ((nomination.status !== "UNDER_REVIEW" && nomination.status !== "APPROVED")
      || status === nomination.status) return;

    setSavingId(nomination.id);
    try {
      const updated = await nominationApi.updateStatus(nomination.id, status, notes) as Nomination;
      setNominations((items) => items.map((item) => item.id === updated.id ? updated : item));
      setStatusDrafts((items) => ({ ...items, [updated.id]: updated.status }));
      setReviewNotes((items) => ({ ...items, [updated.id]: "" }));
      addToast("success", `${updated.nominationNumber} review saved.`);
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not save nomination review.");
    } finally {
      setSavingId(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = nominations.filter((nomination) => (
    (!query
      || nomination.officerName.toLowerCase().includes(query)
      || nomination.nominationNumber.toLowerCase().includes(query)
      || (nomination.citizenNumber ?? "").toLowerCase().includes(query))
    && (statusFilter === "ALL" || nomination.status === statusFilter)
  ));

  const counts = {
    pendingPreventive: nominations.filter((item) => item.status === "PENDING").length,
    pendingHead: nominations.filter((item) => item.status === "UNDER_REVIEW").length,
    approved: nominations.filter((item) => item.status === "APPROVED" || item.status === "AWARDED").length,
    rejected: nominations.filter((item) => item.status === "REJECTED").length,
  };

  return (
    <>
      <div className="space-y-5">
        {loadError && <p role="alert" className="card p-4 text-sm text-red-600">{loadError}</p>}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Officer Nominations</h2>
            <p className="text-sm text-[var(--slate)]">Review citizen nominations and record your decision.</p>
          </div>
          <button
            onClick={() => void fetchNominations()}
            disabled={loading}
            aria-label="Refresh nominations"
            className="rounded-xl border border-[var(--border)] p-2 text-[var(--slate)] hover:bg-[var(--surface2)] disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        <StaggerParent className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Awaiting Preventive", value: counts.pendingPreventive, icon: Clock, color: "text-yellow-600" },
            { label: "Awaiting Police Head", value: counts.pendingHead, icon: Clock, color: "text-blue-600" },
            { label: "Approved / Awarded", value: counts.approved, icon: CheckCircle2, color: "text-green-600" },
            { label: "Rejected", value: counts.rejected, icon: XCircle, color: "text-red-600" },
          ].map((item) => (
            <StaggerChild key={item.label}>
              <div className="card flex items-center justify-between p-5">
                <div>
                  <p className="text-xs uppercase tracking-wide text-[var(--slate)]">{item.label}</p>
                  <p className="mt-1 text-3xl font-extrabold text-[var(--navy)]">{item.value}</p>
                </div>
                <item.icon size={24} className={item.color} />
              </div>
            </StaggerChild>
          ))}
        </StaggerParent>

        <div className="card flex flex-wrap gap-3 p-4">
          <label className="flex h-10 min-w-[180px] flex-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-3">
            <Search size={14} className="shrink-0 text-[var(--muted)]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search officer, reference, or citizen ID"
              className="w-full bg-transparent text-sm text-[var(--navy)] outline-none"
            />
          </label>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-10 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] px-3 text-sm text-[var(--navy)]"
          >
            <option value="ALL">All statuses</option>
            {STATUSES.map((status) => <option key={status} value={status}>{status.replace(/_/g, " ")}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="card p-12 text-center text-sm text-[var(--muted)]">Loading nominations…</div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <Award size={30} className="mx-auto mb-2 text-[var(--muted)]" />
            <p className="text-sm text-[var(--slate)]">No nominations match your filters.</p>
          </div>
        ) : (
          <StaggerParent className="space-y-3">
            {filtered.map((nomination) => (
              <StaggerChild key={nomination.id}>
                <article className="card space-y-4 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--green-light)]">
                        <Award size={19} className="text-[var(--green)]" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[var(--navy)]">{nomination.officerName}</h3>
                        <p className="mt-0.5 text-xs text-[var(--slate)]">
                          {nomination.nominationNumber} · {nomination.department} · {nomination.category.replace(/_/g, " ")}
                        </p>
                      </div>
                    </div>
                    <span className={`badge ${STATUS_COLORS[nomination.status]}`}>
                      {nomination.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  <div className="grid gap-3 text-sm sm:grid-cols-3">
                    <p><span className="text-xs text-[var(--muted)]">Nominated by:</span><br />{nomination.citizenNumber || "Unlinked citizen"}</p>
                    <p><span className="text-xs text-[var(--muted)]">Incident date:</span><br />{nomination.incidentDate?.split("T")[0] || "—"}</p>
                    <p><span className="text-xs text-[var(--muted)]">Location:</span><br />{nomination.incidentLocation || "—"}</p>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-[var(--charcoal)]">{nomination.reason}</p>
                  {nomination.reviewNotes && (
                    <p className="rounded-xl bg-[var(--surface2)] p-3 text-sm text-[var(--slate)]">
                      Previous review: {nomination.reviewNotes}
                    </p>
                  )}

                  {nomination.status === "PENDING" && (
                    <p className="rounded-xl bg-yellow-50 p-3 text-sm text-yellow-800">
                      Awaiting Preventive review before a Police Head decision can be recorded.
                    </p>
                  )}
                  <div className="grid gap-3 border-t border-[var(--border)] pt-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
                    <label className="text-xs font-semibold text-[var(--slate)]">
                      Decision
                      <select
                        value={statusDrafts[nomination.id] ?? nomination.status}
                        disabled={nomination.status !== "UNDER_REVIEW" && nomination.status !== "APPROVED"}
                        onChange={(event) => setStatusDrafts((items) => ({
                          ...items,
                          [nomination.id]: event.target.value as NominationStatus,
                        }))}
                        className="input mt-1 w-full"
                      >
                        <option value={nomination.status} disabled>
                          {nomination.status === "UNDER_REVIEW" ? "Choose a Police Head decision…" : nomination.status.replace(/_/g, " ")}
                        </option>
                        {(nomination.status === "UNDER_REVIEW"
                          ? ["APPROVED", "REJECTED"] as NominationStatus[]
                          : nomination.status === "APPROVED"
                            ? ["AWARDED"] as NominationStatus[]
                            : []).map((status) => (
                          <option key={status} value={status}>{status.replace(/_/g, " ")}</option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs font-semibold text-[var(--slate)]">
                      Review notes
                      <input
                        value={reviewNotes[nomination.id] ?? ""}
                        onChange={(event) => setReviewNotes((items) => ({
                          ...items,
                          [nomination.id]: event.target.value,
                        }))}
                        maxLength={1000}
                        disabled={nomination.status !== "UNDER_REVIEW" && nomination.status !== "APPROVED"}
                        className="input mt-1 w-full"
                      />
                    </label>
                    <button
                      onClick={() => void reviewNomination(nomination)}
                      disabled={savingId === nomination.id
                        || (nomination.status !== "UNDER_REVIEW" && nomination.status !== "APPROVED")
                        || (statusDrafts[nomination.id] ?? nomination.status) === nomination.status}
                      className="btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Save size={14} />
                      {savingId === nomination.id ? "Saving…" : "Save review"}
                    </button>
                  </div>
                  {nomination.reviewedAt && (
                    <p className="text-xs text-[var(--muted)]">
                      Last reviewed {nomination.reviewedAt.replace("T", " ").slice(0, 16)}
                    </p>
                  )}
                </article>
              </StaggerChild>
            ))}
          </StaggerParent>
        )}
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
