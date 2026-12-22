"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { UserPlus, RefreshCw, Plus } from "lucide-react";
import Modal from "@/components/ui/modal";
import ToastContainer from "@/components/ui/toast";
import { Form, FormGroup, FormInput, FormSelect, FormButton } from "@/components/forms";
import { useFormValidation } from "@/lib/hooks/useFormValidation";
import { useToast } from "@/lib/hooks/useToast";
import {
  validateName,
  validateEthiopianPhone,
  validateEmail,
  validateDigitalId,
  validateRequired,
  validateBadge,
  validateMinLength,
} from "@/lib/formValidators";
import { employeeRecordApi, type EmployeeRecord } from "@/lib/api-client";

const emptyForm = {
  fullName: "",
  dob: "",
  idNumber: "",
  gender: "",
  phone: "",
  email: "",
  address: "",
  badge: "",
  rank: "",
  department: "",
  joiningDate: "",
};

type FormData = typeof emptyForm;

const validationRules = {
  fullName: [validateRequired, validateName],
  dob: [validateRequired],
  idNumber: [validateRequired, validateDigitalId],
  gender: [],
  phone: [validateRequired, validateEthiopianPhone],
  email: [validateRequired, validateEmail],
  address: [validateRequired, validateMinLength(4)],
  badge: [validateRequired, validateBadge],
  rank: [validateRequired],
  department: [validateRequired],
  joiningDate: [validateRequired],
};

export default function HRRegisterPage() {
  const [officers, setOfficers] = useState<EmployeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const { values: form, setFieldValue, errors, touched, setFieldTouched, validateForm, resetForm } =
    useFormValidation<FormData>(emptyForm, validationRules);
  const [submitting, setSubmitting] = useState(false);
  const { toasts, addToast, removeToast } = useToast();

  const fetchOfficers = useCallback(async () => {
    try {
      const data = await employeeRecordApi.getAll();
      setOfficers(data);
    } catch {
      setOfficers([]);
      addToast("Unable to load staff records. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    let active = true;
    employeeRecordApi.getAll()
      .then((data) => {
        if (active) setOfficers(data);
      })
      .catch(() => {
        if (active) {
          setOfficers([]);
          addToast("Unable to load staff records. Please try again.", "error");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    const approvedOfficers = officers.filter(
    (o) => o.employmentStatus !== "PENDING_APPROVAL" && o.employmentStatus !== "REJECTED"
  );
  const pendingOfficers = officers.filter(
    (o) => o.employmentStatus === "PENDING_APPROVAL"
  );

  return () => { active = false; };
  }, [addToast]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    Object.keys(emptyForm).forEach((key) => setFieldTouched(key as keyof FormData));
    if (!validateForm()) {
      addToast("Please fix validation errors before submitting.", "error");
      return;
    }

    setSubmitting(true);
    try {
      await employeeRecordApi.create({
        email: form.email,
        fullName: form.fullName,
        nationalId: form.idNumber,
        dateOfBirth: form.dob,
        gender: form.gender || null,
        phone: form.phone,
        address: form.address,
        badgeNumber: form.badge,
        rank: form.rank,
        department: form.department,
        joiningDate: form.joiningDate,
      });
      addToast(`${form.fullName} sent to Police Head. Waiting for approval.`, "success");
      setOpen(false);
      resetForm();
      void fetchOfficers();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : "Failed to create staff record.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  function handleOpenModal() {
    resetForm();
    setOpen(true);
  }

  const approvedOfficers = officers.filter(
    (o) => o.employmentStatus !== "PENDING_APPROVAL" && o.employmentStatus !== "REJECTED"
  );
  const pendingOfficers = officers.filter(
    (o) => o.employmentStatus === "PENDING_APPROVAL"
  );

  return (
    <>
      <div className="max-w-5xl mx-auto pb-8 space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Staff Registration</h2>
            <p className="text-sm text-[var(--slate)] mt-0.5">Create and manage police personnel records.</p>
            <p className="text-xs text-[var(--muted)] mt-1">Police Head approval assigns an officer role and sends a secure account activation link.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setLoading(true); void fetchOfficers(); }}
              className="p-2 rounded-xl border border-[var(--border)] text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
            >
              <RefreshCw size={15} />
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleOpenModal}
              className="btn-primary"
            >
              <Plus size={15} /> Register Staff
            </motion.button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-[var(--navy)]">{approvedOfficers.length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Total Staff Records</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-blue-600">{approvedOfficers.filter((o) => o.department === "CID").length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">CID Staff</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-green-600">{approvedOfficers.filter((o) => o.department === "HR").length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">HR Staff</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-amber-600">{pendingOfficers.length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Awaiting Head Approval</p>
          </motion.div>
        </div>

        {/* Awaiting Police Head Approval */}
        {!loading && pendingOfficers.length > 0 && (
          <div className="card overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border)] bg-amber-50/60 dark:bg-amber-900/10 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                Awaiting Head Approval ({pendingOfficers.length})
              </p>
              <span className="text-[11px] text-[var(--muted)]">Not counted in Total Staff Records until approved</span>
            </div>
            <div className="divide-y divide-[var(--border)]">
              {pendingOfficers.map((o) => (
                <div key={o.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-[var(--slate)]">{o.badgeNumber}</span>
                    <span className="font-semibold text-[var(--navy)] truncate">{o.fullName}</span>
                    <span className="text-xs text-[var(--slate)]">{o.rank} · {o.department}</span>
                  </div>
                  <span className="badge badge-yellow">WAITING HEAD APPROVAL</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Approved Officers Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="responsive-data-table w-full text-sm">
              <thead>
                <tr className="bg-[var(--surface2)] border-b border-[var(--border)]">
                  {["Badge", "Name", "Rank", "Department", "Email", "Status", "Registered"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-bold text-[var(--slate)] uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-[var(--muted)] text-sm">
                      Loading officers…
                    </td>
                  </tr>
                ) : (
                  approvedOfficers.map((o) => (
                    <tr key={o.id} className="responsive-data-row hover:bg-[var(--surface2)] transition-colors">
                      <td data-label="Badge" className="px-4 py-3 font-mono text-xs text-[var(--slate)]">
                        {o.badgeNumber}
                      </td>
                      <td data-label="Name" className="px-4 py-3 font-semibold text-[var(--navy)]">{o.fullName}</td>
                      <td data-label="Rank" className="px-4 py-3 text-[var(--charcoal)]">{o.rank}</td>
                      <td data-label="Department" className="px-4 py-3">
                        <span className="badge badge-blue text-[11px]">{o.department}</span>
                      </td>
                      <td data-label="Email" className="px-4 py-3 text-[var(--slate)]">{o.email}</td>
                      <td data-label="Status" className="px-4 py-3">
                        <span className={`badge ${o.employmentStatus === "ACTIVE" ? "badge-green" : "badge-yellow"}`}>
                          {o.employmentStatus.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td data-label="Registered" className="px-4 py-3 text-[var(--slate)]">{o.createdAt?.split("T")[0]}</td>
                    </tr>
                  ))
                )}
                {!loading && approvedOfficers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-[var(--muted)] text-sm">
                      No approved staff records yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Create Staff Record" size="sm" accent="blue">
        <Form onSubmit={handleSubmit} className="!p-0 space-y-4">
            <FormGroup title="Personal Information">
              <FormInput
                id="fullName"
                label="Full Name"
                placeholder="Min 4 letters"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setFieldValue("fullName", e.target.value)}
                onBlur={() => setFieldTouched("fullName")}
                error={touched.fullName ? errors.fullName : undefined}
              />
              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  id="dob"
                  label="Date of Birth"
                  type="date"
                  required
                  value={form.dob}
                  onChange={(e) => setFieldValue("dob", e.target.value)}
                  onBlur={() => setFieldTouched("dob")}
                  error={touched.dob ? errors.dob : undefined}
                />
                <FormInput
                  id="idNumber"
                  label="Digital ID"
                  placeholder="Enter 16 digits"
                  type="text"
                  required
                  inputMode="numeric"
                  maxLength={16}
                  value={form.idNumber}
                  onChange={(e) => setFieldValue("idNumber", e.target.value)}
                  onBlur={() => setFieldTouched("idNumber")}
                  error={touched.idNumber ? errors.idNumber : undefined}
                />
              </div>
              <FormSelect
                id="gender"
                label="Gender (optional)"
                value={form.gender}
                onChange={(e) => setFieldValue("gender", e.target.value)}
              >
                <option value="">Select gender…</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </FormSelect>
              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  id="phone"
                  label="Phone"
                  placeholder="09XXXXXXXX"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setFieldValue("phone", e.target.value)}
                  onBlur={() => setFieldTouched("phone")}
                  error={touched.phone ? errors.phone : undefined}
                />
                <FormInput
                  id="email"
                  label="Email"
                  placeholder="officer@hpd.gov.et"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setFieldValue("email", e.target.value)}
                  onBlur={() => setFieldTouched("email")}
                  error={touched.email ? errors.email : undefined}
                />
              </div>
              <FormInput
                id="address"
                label="Address"
                placeholder="Hossana City"
                type="text"
                required
                value={form.address}
                onChange={(e) => setFieldValue("address", e.target.value)}
                onBlur={() => setFieldTouched("address")}
                error={touched.address ? errors.address : undefined}
              />
            </FormGroup>

            <FormGroup title="Official Details">
              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  id="badge"
                  label="Badge No."
                  placeholder="DET-001"
                  type="text"
                  required
                  value={form.badge}
                  onChange={(e) => setFieldValue("badge", e.target.value)}
                  onBlur={() => setFieldTouched("badge")}
                  error={touched.badge ? errors.badge : undefined}
                />
                <FormInput
                  id="joiningDate"
                  label="Joining Date"
                  type="date"
                  required
                  value={form.joiningDate}
                  onChange={(e) => setFieldValue("joiningDate", e.target.value)}
                  onBlur={() => setFieldTouched("joiningDate")}
                  error={touched.joiningDate ? errors.joiningDate : undefined}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormSelect
                  id="rank"
                  label="Rank"
                  required
                  value={form.rank}
                  onChange={(e) => setFieldValue("rank", e.target.value)}
                  onBlur={() => setFieldTouched("rank")}
                  error={touched.rank ? errors.rank : undefined}
                >
                  <option value="">Select rank…</option>
                  <option>Police Officer I</option>
                  <option>Police Officer II</option>
                  <option>Sergeant</option>
                  <option>Inspector</option>
                  <option>Superintendent</option>
                </FormSelect>
                <FormSelect
                  id="department"
                  label="Department"
                  required
                  value={form.department}
                  onChange={(e) => setFieldValue("department", e.target.value)}
                  onBlur={() => setFieldTouched("department")}
                  error={touched.department ? errors.department : undefined}
                >
                  <option value="">Select department…</option>
                  <option>CID</option>
                  <option>Preventive</option>
                  <option>Traffic</option>
                  <option>HR</option>
                  <option>Admin</option>
                </FormSelect>
              </div>
            </FormGroup>

            <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors"
              >
                Cancel
              </button>
              <FormButton
                type="submit"
                disabled={submitting}
                isLoading={submitting}
                icon={submitting ? undefined : <UserPlus size={14} />}
              >
                {submitting ? "Saving…" : "Create Staff Record"}
              </FormButton>
            </div>
        </Form>
      </Modal>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
