"use client";

import { useCallback, useEffect, useState } from "react";
import { Award, CheckCircle2, RefreshCw, XCircle } from "lucide-react";
import { nominationApi } from "@/lib/api-client";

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
  status: string;
}

export default function PreventiveNominationsPage() {
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await nominationApi.getAll() as Nomination[];
      setNominations(data);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load nominations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(refresh); }, [refresh]);

  async function review(nomination: Nomination, status: "UNDER_REVIEW" | "REJECTED") {
    setBusyId(nomination.id);
    try {
      const updated = await nominationApi.updateStatus(
        nomination.id,
        status,
        notes[nomination.id]?.trim(),
      ) as Nomination;
      setNominations((items) => items.map((item) => item.id === updated.id ? updated : item));
      setNotes((items) => ({ ...items, [nomination.id]: "" }));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update nomination review.");
    } finally {
      setBusyId(null);
    }
  }

  const pending = nominations.filter((item) => item.status === "PENDING");

  return (
    <section className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">Officer Nomination Review</h2>
          <p className="text-sm text-[var(--slate)]">Review citizen nominations and forward verified nominations to the Police Head.</p>
        </div>
        <button type="button" onClick={() => void refresh()} aria-label="Refresh nominations" className="rounded-xl border border-[var(--border)] p-2">
          <RefreshCw size={16} />
        </button>
      </header>
      {error && <p role="alert" className="card p-4 text-sm text-red-600">{error}</p>}
      {loading ? <div className="card p-8 text-center">Loading nominations…</div> : pending.length === 0 ? (
        <div className="card p-8 text-center text-sm text-[var(--muted)]">No nominations are awaiting Preventive review.</div>
      ) : (
        <div className="grid gap-3">
          {pending.map((nomination) => (
            <article key={nomination.id} className="card space-y-3 p-4">
              <div className="flex items-start gap-3">
                <Award size={20} className="mt-1 text-[var(--green)]" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[var(--navy)]">{nomination.officerName}</h3>
                      <p className="text-xs text-[var(--muted)]">
                        {nomination.nominationNumber} · {nomination.department} · {nomination.category.replace(/_/g, " ")}
                      </p>
                    </div>
                    <span className="badge badge-yellow">Awaiting Preventive Review</span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--slate)]">{nomination.reason}</p>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    Citizen ID: {nomination.citizenNumber ?? "Unlinked"} · Service date: {nomination.incidentDate?.split("T")[0] ?? "—"}
                    {nomination.incidentLocation ? ` · ${nomination.incidentLocation}` : ""}
                  </p>
                </div>
              </div>
              <label className="block text-xs font-semibold text-[var(--slate)]">
                Review notes for the Police Head
                <textarea
                  value={notes[nomination.id] ?? ""}
                  onChange={(event) => setNotes((items) => ({ ...items, [nomination.id]: event.target.value }))}
                  maxLength={1000}
                  rows={2}
                  className="input mt-1 w-full"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyId === nomination.id}
                  onClick={() => void review(nomination, "UNDER_REVIEW")}
                  className="btn-primary inline-flex items-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle2 size={15} /> Forward to Police Head
                </button>
                <button
                  type="button"
                  disabled={busyId === nomination.id || !notes[nomination.id]?.trim()}
                  onClick={() => void review(nomination, "REJECTED")}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
                >
                  <XCircle size={15} /> Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
