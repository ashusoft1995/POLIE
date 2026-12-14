"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle, RefreshCw, XCircle } from "lucide-react";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { employeeRecordApi, type EmployeeRecord } from "@/lib/api-client";

type StaffRole = "SYSTEM_ADMIN" | "HR" | "TRAFFIC" | "DETECTIVE" | "PREVENTIVE";
type ApprovalRole = "DETECTIVE" | "PREVENTIVE" | "TRAFFIC" | "HR" | "SYSTEM_ADMIN";

export default function StaffApprovalsPage() {
  const [records, setRecords] = useState<EmployeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<number | null>(null);
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [selectedRoles, setSelectedRoles] = useState<Record<number, StaffRole>>({});
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage["type"], message: string) => {
    setToasts((items) => [...items, { id: `${Date.now()}-${Math.random()}`, type, message }]);
  }, []);
  const removeToast = useCallback((id: string) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const fetchPending = useCallback(async () => {
    const allRecords = await employeeRecordApi.getAll();
    setRecords(allRecords.filter((record) => record.employmentStatus === "PENDING_APPROVAL"));
  }, []);

  useEffect(() => {
    let active = true;
    employeeRecordApi.getAll()
      .then((allRecords) => {
        if (active) setRecords(allRecords.filter((record) => record.employmentStatus === "PENDING_APPROVAL"));
      })
      .catch((error: unknown) => {
        if (active) addToast("error", error instanceof Error ? error.message : "Could not load staff records.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [addToast]);

  async function review(record: EmployeeRecord, approved: boolean) {
    const role = selectedRoles[record.id];
    if (approved && !role) {
      addToast("error", "Assign a staff role before approval.");
      return;
    }
    if (!approved && !reason.trim()) {
      addToast("error", "Provide a reason before rejecting this staff record.");
      return;
    }
    setSubmitting(record.id);
    try {
      await employeeRecordApi.review(record.id, {
        approved,
        remarks: reason.trim(),
        ...(approved && role ? { role: role as "DETECTIVE" | "PREVENTIVE" } : {}),
      });
      setRecords((items) => items.filter((item) => item.id !== record.id));
      setReason("");
      setRejecting(null);
      addToast("success", approved
        ? `${record.fullName} approved. An account activation email was sent.`
        : `${record.fullName} rejected.`);
    } catch (error) {
      addToast("error", error instanceof Error ? error.message : "Could not save the staff decision.");
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Staff Registration Approvals</h2>
            <p className="mt-1 text-sm text-[var(--slate)]">
              Review personnel records submitted by HR before they become active.
            </p>
          </div>
          <button
            onClick={() => {
              setLoading(true);
              void fetchPending()
                .catch((error) => addToast("error", error instanceof Error ? error.message : "Could not load staff records."))
                .finally(() => setLoading(false));
            }}
            disabled={loading}
            aria-label="Refresh pending staff records"
            className="rounded-xl border border-[var(--border)] p-2 text-[var(--slate)] hover:bg-[var(--surface2)] disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <p className="p-10 text-center text-sm text-[var(--muted)]">Loading staff records…</p>
          ) : records.length === 0 ? (
            <div className="p-10 text-center">
              <CheckCircle size={32} className="mx-auto mb-2 text-[var(--green)]" />
              <p className="font-semibold text-[var(--navy)]">No pending staff approvals</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {records.map((record) => (
                <article key={record.id} className="space-y-3 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-[var(--navy)]">{record.fullName}</h3>
                      <p className="mt-1 text-sm text-[var(--slate)]">
                        {record.badgeNumber} · {record.rank} · {record.department}
                      </p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Joining date: {record.joiningDate || "Not provided"} · Submitted {record.createdAt?.split("T")[0]}
                      </p>
                    </div>
                    <span className="badge badge-yellow">Pending approval</span>
                  </div>

                  {rejecting === record.id && (
                    <label className="block text-sm text-[var(--charcoal)]">
                      Rejection reason
                      <textarea
                        rows={3}
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        className="input mt-1 w-full resize-y"
                        required
                      />
                    </label>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <label className="flex items-center gap-2 text-sm text-[var(--charcoal)]">
                      Officer role
                      <select
                        value={selectedRoles[record.id] ?? ""}
                        onChange={(event) => setSelectedRoles((roles) => ({
                          ...roles,
                          [record.id]: event.target.value as StaffRole,
                        }))}
                        className="input min-w-36"
                        aria-label={`Assign role to ${record.fullName}`}
                      >
                        <option value="">Select role…</option>
                        <option value="SYSTEM_ADMIN">System Admin</option>
                        <option value="HR">HR</option>
                        <option value="TRAFFIC">Traffic</option>
                        <option value="PREVENTIVE">Preventive</option>
                        <option value="DETECTIVE">Detective</option>
                      </select>
                    </label>
                    <button
                      onClick={() => void review(record, true)}
                      disabled={submitting === record.id || !selectedRoles[record.id]}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--green)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      <CheckCircle size={15} /> Approve and send activation
                    </button>
                    {rejecting === record.id ? (
                      <>
                        <button
                          onClick={() => void review(record, false)}
                          disabled={submitting === record.id || !reason.trim()}
                          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          <XCircle size={15} /> Confirm rejection
                        </button>
                        <button
                          onClick={() => { setRejecting(null); setReason(""); }}
                          disabled={submitting === record.id}
                          className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => { setRejecting(record.id); setReason(""); }}
                        disabled={submitting === record.id}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
                      >
                        <XCircle size={15} /> Reject
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
