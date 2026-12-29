"use client";

import { useCallback, useEffect, useState } from "react";
import { Award, RefreshCw, Send } from "lucide-react";
import { nominationApi } from "@/lib/api-client";

interface Nomination {
  id: number;
  nominationNumber: string;
  officerName: string;
  department: string;
  category: string;
  reason: string;
  status: string;
}

export default function PreventiveNominationsPage() {
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setNominations(await nominationApi.getAll() as Nomination[]);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load citizen nominations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(refresh); }, [refresh]);

  async function forward(nomination: Nomination) {
    setBusyId(nomination.id);
    try {
      const updated = await nominationApi.updateStatus(nomination.id, "UNDER_REVIEW") as Nomination;
      setNominations((current) => current.map((item) => item.id === updated.id ? updated : item));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not forward the nomination.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">Officer Nomination Review</h2>
          <p className="text-sm text-[var(--slate)]">Review citizen nominations and forward them to the Police Head.</p>
        </div>
        <button type="button" onClick={() => void refresh()} aria-label="Refresh nominations" className="rounded-xl border border-[var(--border)] p-2">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </header>
      {error && <p role="alert" className="card p-4 text-sm text-red-600">{error}</p>}
      {loading ? <div className="card p-8 text-center">Loading nominations…</div> : nominations.length === 0 ? (
        <div className="card p-8 text-center text-sm text-[var(--muted)]">No citizen nominations have been submitted.</div>
      ) : nominations.map((nomination) => (
        <article key={nomination.id} className="card space-y-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-3">
              <Award size={20} className="mt-1 text-[var(--green)]" />
              <div>
                <h3 className="font-semibold text-[var(--navy)]">{nomination.officerName}</h3>
                <p className="text-xs text-[var(--muted)]">{nomination.nominationNumber} · {nomination.department} · {nomination.category.replace(/_/g, " ")}</p>
              </div>
            </div>
            <span className="badge badge-blue">{nomination.status.replace(/_/g, " ")}</span>
          </div>
          <p className="whitespace-pre-wrap text-sm text-[var(--slate)]">{nomination.reason}</p>
          {nomination.status === "PENDING" && (
            <button type="button" disabled={busyId === nomination.id} onClick={() => void forward(nomination)} className="btn-primary inline-flex items-center gap-2 disabled:opacity-50">
              <Send size={14} /> Send to Police Head
            </button>
          )}
        </article>
      ))}
    </section>
  );
}
