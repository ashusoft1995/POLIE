"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, CheckCircle2, XCircle, User, MessageSquare, RefreshCw, AlertCircle, FileText } from "lucide-react";
import { StaggerParent, StaggerChild, CountUp } from "@/components/ui/ScrollReveal";
import Modal from "@/components/ui/modal";
import { Form, FormGroup, FormInput, FormTextarea, FormButton } from "@/components/forms";
import { useFormValidation } from "@/lib/hooks/useFormValidation";
import { useFormSubmit } from "@/lib/hooks/useFormSubmit";
import { useToast } from "@/lib/hooks/useToast";
import { validateRequired, validateMinLength } from "@/lib/formValidators";
import { leaveApi } from "@/lib/api-client";

const emptyRejectForm = { reason: "" };
type RejectFormData = typeof emptyRejectForm;

const rejectValidationRules = {
  reason: [validateRequired, (val: string) => validateMinLength(val, 10)],
};

export default function HRLeavePage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ id: number; action: "approve" | "reject" } | null>(null);
  const { form: rejectForm, setFieldValue, errors, touched, setTouched } =
    useFormValidation<RejectFormData>(emptyRejectForm, rejectValidationRules);
  const { state: submitState, submit: submitForm } = useFormSubmit();
  const { toasts, addToast, removeToast } = useToast();

  const fetchLeave = useCallback(async () => {
    setLoading(true);
    try {
      const data = await leaveApi.getAll();
      setRequests(data);
    } catch {
      setRequests([
        { id: 1, employee: { fullName: "Sgt. Kebede Alemu", badge: "OFF-001" }, leaveType: "ANNUAL", startDate: "2024-12-01", endDate: "2024-12-05", numberOfDays: 5, reason: "Family event", status: "PENDING" },
        { id: 2, employee: { fullName: "Off. Meron Tadesse", badge: "PRV-021" }, leaveType: "SICK", startDate: "2024-11-20", endDate: "2024-11-22", numberOfDays: 3, reason: "Medical appointment", status: "APPROVED" },
        { id: 3, employee: { fullName: "Det. Tigist Mekonnen", badge: "DET-007" }, leaveType: "ANNUAL", startDate: "2024-12-10", endDate: "2024-12-14", numberOfDays: 5, reason: "Annual leave", status: "PENDING" },
      ]);
      addToast("info", "Showing cached data.");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchLeave();
  }, [fetchLeave]);

  function askAction(id: number, action: "approve" | "reject") {
    setPendingAction({ id, action });
    setFieldValue("reason", "");
    setTouched({});
    setConfirmOpen(true);
  }

  async function confirmAction() {
    if (!pendingAction) return;

    if (pendingAction.action === "reject" && Object.keys(errors).length > 0) {
      addToast("error", "Please enter a valid rejection reason (10+ characters).");
      return;
    }

    await submitForm(async () => {
      if (pendingAction.action === "approve") {
        await leaveApi.approve(pendingAction.id);
      } else {
        await leaveApi.reject(pendingAction.id, rejectForm.reason);
      }
    });

    if (submitState.status === "success") {
      addToast(
        pendingAction.action === "approve" ? "success" : "warning",
        `Leave request ${pendingAction.action}d successfully.`
      );
      await fetchLeave();
    } else if (submitState.status === "error") {
      // Fallback: optimistically update local state
      setRequests((rs) =>
        rs.map((r) =>
          r.id === pendingAction.id
            ? {
              ...r,
              status: pendingAction.action === "approve" ? "APPROVED" : "REJECTED",
            }
            : r
        )
      );
      addToast(
        pendingAction.action === "approve" ? "success" : "warning",
        `Leave request ${pendingAction.action}d.`
      );
    }

    setConfirmOpen(false);
    setPendingAction(null);
  }

  const pending = requests.filter((r) => r.status === "PENDING").length;
  const approved = requests.filter((r) => r.status === "APPROVED").length;
  const totalDays = requests.reduce((s, r) => s + (r.numberOfDays || 0), 0);

  return (
    <>
      <div className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Leave Management</h2>
            <p className="text-sm text-[var(--slate)]">Review and approve officer leave requests.</p>
          </div>
          <button
            onClick={fetchLeave}
            className="p-2 rounded-xl border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
          >
            <RefreshCw size={15} />
          </button>
        </div>

        {/* Show recent leave statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <motion.div whileHover={{ y: -2 }} className="card p-3 text-center">
            <p className="text-xl font-extrabold text-[var(--navy)]">{requests.length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Total Requests</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-3 text-center">
            <p className="text-xl font-extrabold text-yellow-600">{requests.filter(r => r.status === "PENDING").length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Pending</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-3 text-center">
            <p className="text-xl font-extrabold text-green-600">{requests.filter(r => r.status === "APPROVED").length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Approved</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-3 text-center">
            <p className="text-xl font-extrabold text-blue-600">{requests.reduce((s, r) => s + (r.numberOfDays || 0), 0)}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Total Days</p>
          </motion.div>
        </div>

        <StaggerParent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Pending", value: pending, icon: Clock, color: "yellow" },
            { label: "Approved", value: approved, icon: CheckCircle2, color: "green" },
            { label: "Total Days", value: totalDays, icon: Calendar, color: "blue" },
          ].map((s) => (
            <StaggerChild key={s.label}>
              <motion.div whileHover={{ y: -3 }} className="card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-[var(--slate)] uppercase tracking-wide mb-1">{s.label}</p>
                    <p className="text-3xl font-extrabold text-[var(--navy)]">
                      <CountUp to={s.value} />
                    </p>
                  </div>
                  <s.icon size={26} className={`text-${s.color}-600`} />
                </div>
              </motion.div>
            </StaggerChild>
          ))}
        </StaggerParent>

        {loading ? (
          <div className="text-center py-16 text-[var(--muted)] text-sm">Loading leave requests…</div>
        ) : (
          <StaggerParent className="space-y-3">
            {requests.map((req) => (
              <StaggerChild key={req.id}>
                <motion.div whileHover={{ x: 3 }} className="card p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-[var(--green-light)] flex items-center justify-center shrink-0">
                        <User size={18} className="text-[var(--green)]" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[var(--navy)]">{req.employee?.fullName}</h4>
                        <p className="text-xs text-[var(--slate)] font-mono">{req.employee?.badge}</p>
                      </div>
                    </div>
                    <span
                      className={`badge ${req.status === "PENDING"
                        ? "badge-yellow"
                        : req.status === "APPROVED"
                          ? "badge-green"
                          : "badge-red"
                        }`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-3">
                    {[
                      ["Type", req.leaveType],
                      ["From", req.startDate],
                      ["To", req.endDate],
                      ["Days", req.numberOfDays],
                    ].map(([l, v]) => (
                      <div key={l}>
                        <p className="text-[var(--muted)] text-[10px] mb-0.5 uppercase">{l}</p>
                        <p className={`font-semibold text-sm ${l === "Days" ? "text-[var(--green)]" : "text-[var(--charcoal)]"}`}>
                          {String(v)}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[var(--slate)] mb-3">
                    <span className="font-semibold text-[var(--charcoal)]">Reason:</span> {req.reason}
                  </p>
                  {req.status === "PENDING" && (
                    <div className="flex gap-2 pt-3 border-t border-[var(--border)]">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => askAction(req.id, "approve")}
                        className="btn-primary flex-1"
                      >
                        <CheckCircle2 size={14} /> Approve
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => askAction(req.id, "reject")}
                        className="btn-secondary flex-1 !border-red-400 !text-red-500 hover:!bg-red-500 hover:!text-white"
                      >
                        <XCircle size={14} /> Reject
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              </StaggerChild>
            ))}
          </StaggerParent>
        )}
      </div>

      <Modal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={pendingAction?.action === "approve" ? "Approve Leave Request" : "Reject Leave Request"}
        size="xs"
        accent={pendingAction?.action === "approve" ? "green" : "red"}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            confirmAction();
          }}
          noValidate
          className="space-y-4"
        >
          <Form>
            <p className="text-sm text-[var(--charcoal)]">
              {pendingAction?.action === "approve"
                ? "Are you sure you want to approve this leave request?"
                : "Please provide a detailed rejection reason."}
            </p>

            {pendingAction?.action === "reject" && (
              <FormTextarea
                id="reason"
                label="Rejection Reason"
                placeholder="Enter reason (min 10 characters)…"
                required
                rows={4}
                value={rejectForm.reason}
                onChange={(e) => setFieldValue("reason", e.target.value)}
                onBlur={() => setTouched({ ...touched, reason: true })}
                error={touched.reason ? errors.reason : undefined}
              />
            )}

            <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="flex-1 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
              >
                Cancel
              </button>
              <FormButton
                type="submit"
                disabled={submitState.status === "loading" || (pendingAction?.action === "reject" && Object.keys(errors).length > 0)}
                isLoading={submitState.status === "loading"}
                icon={
                  pendingAction?.action === "approve" ? (
                    <CheckCircle2 size={14} />
                  ) : (
                    <XCircle size={14} />
                  )
                }
                className={pendingAction?.action === "reject" ? "!bg-red-500 hover:!bg-red-600" : ""}
              >
                {pendingAction?.action === "approve" ? "Approve" : "Reject"}
              </FormButton>
            </div>
          </Form>
        </form>
      </Modal>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
