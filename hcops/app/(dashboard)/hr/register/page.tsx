"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { UserPlus, Camera, RefreshCw, CheckCircle2, AlertCircle, FileText, Plus } from "lucide-react";
import Modal from "@/components/ui/modal";
import ToastContainer, { ToastMessage } from "@/components/ui/toast";
import { Form, FormGroup, FormInput, FormSelect, FormButton } from "@/components/forms";
import { RecentSubmissions, DraftManager } from "@/components/formSections";
import type { Submission, Draft } from "@/components/formSections";
import { useFormValidation } from "@/lib/hooks/useFormValidation";
import { useFormSubmit } from "@/lib/hooks/useFormSubmit";
import { useToast } from "@/lib/hooks/useToast";
import {
  validateName,
  validateEthiopianPhone,
  validateEmail,
  validateMinLength,
  validateRequired,
  validateBadge,
} from "@/lib/formValidators";
import { employeeApi } from "@/lib/api-client";

const emptyForm = {
  fullName: "",
  dob: "",
  idNumber: "",
  phone: "",
  email: "",
  address: "",
  badge: "",
  rank: "",
  department: "",
  joiningDate: "",
  role: "DETECTIVE",
};

type FormData = typeof emptyForm;

const validationRules = {
  fullName: [validateRequired, validateName],
  dob: [validateRequired],
  idNumber: [validateRequired, (val: string) => validateMinLength(val, 5)],
  phone: [validateRequired, validateEthiopianPhone],
  email: [(val: string) => validateEmail(val) || null],
  address: [validateRequired, (val: string) => validateMinLength(val, 4)],
  badge: [validateRequired, validateBadge],
  rank: [validateRequired],
  department: [validateRequired],
  joiningDate: [validateRequired],
  role: [validateRequired],
};

const mockSubmissions: Submission[] = [
  {
    id: "1",
    title: "Officer Kebede Alemu Registered",
    caseNumber: "REG-2024-001",
    status: "approved",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    description: "Detective assigned to CID department",
  },
  {
    id: "2",
    title: "Officer Almaz Worku Registered",
    caseNumber: "REG-2024-002",
    status: "submitted",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    description: "HR Inspector assigned to HR department",
  },
];

const mockDrafts: Draft[] = [
  {
    id: "draft-1",
    title: "New Officer Registration - In Progress",
    formType: "officer_registration",
    savedAt: new Date(Date.now() - 3600000).toISOString(),
    progress: 55,
    fieldsFilled: 6,
    totalFields: 11,
  },
];

export default function HRRegisterPage() {
  const [officers, setOfficers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const { form, setFieldValue, errors, touched, setTouched } =
    useFormValidation<FormData>(emptyForm, validationRules);
  const { state: submitState, submit: submitForm } = useFormSubmit();
  const { toasts, addToast, removeToast } = useToast();

  const fetchOfficers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await employeeApi.getAll();
      setOfficers(data);
    } catch {
      setOfficers([
        { id: 1, badge: "PHD-001", fullName: "Head Habtamu Woldemariam", rank: "Head of Police", role: "POLICE_HEAD", email: "head@hossanapolice.gov.et", createdAt: "2024-01-01" },
        { id: 2, badge: "DET-012", fullName: "Det. Abebe Girma", rank: "Detective Sergeant", role: "DETECTIVE", email: "detective@hossanapolice.gov.et", createdAt: "2024-01-01" },
        { id: 3, badge: "HR-005", fullName: "Insp. Almaz Worku", rank: "HR Inspector", role: "HR", email: "hr@hossanapolice.gov.et", createdAt: "2024-01-01" },
      ]);
      addToast("info", "Showing cached data.");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchOfficers();
  }, [fetchOfficers]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      addToast("error", "Please fix validation errors before submitting.");
      return;
    }

    await submitForm(async () => {
      await employeeApi.register({
        username: form.email,
        email: form.email,
        password: "Police@" + form.badge,
        fullName: form.fullName,
        role: form.role,
        badge: form.badge,
        rank: form.rank,
      });
    });

    if (submitState.status === "success") {
      addToast("success", `Officer ${form.fullName} registered successfully.`);
      await fetchOfficers();
      setOpen(false);
      Object.keys(emptyForm).forEach((key) => setFieldValue(key as keyof FormData, ""));
      if (form.role) setFieldValue("role", "DETECTIVE");
    } else if (submitState.status === "error") {
      addToast("error", submitState.error || "Failed to register officer.");
    }
  }

  function handleOpenModal() {
    Object.keys(emptyForm).forEach((key) => setFieldValue(key as keyof FormData, ""));
    setFieldValue("role", "DETECTIVE");
    setTouched({});
    setOpen(true);
  }

  return (
    <>
      <div className="max-w-5xl mx-auto pb-8 space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--navy)]">Officer Registration</h2>
            <p className="text-sm text-[var(--slate)] mt-0.5">Manage and register police personnel.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchOfficers}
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
              <Plus size={15} /> Register Officer
            </motion.button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-[var(--navy)]">{officers.length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Total Officers</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-blue-600">{officers.filter((o) => o.role === "DETECTIVE").length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Detectives</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-green-600">{officers.filter((o) => o.role === "HR").length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">HR Staff</p>
          </motion.div>
        </div>

        {/* Recent Registrations */}
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--navy)]">Recent Registrations</h2>
          <RecentSubmissions submissions={mockSubmissions} maxItems={5} />
        </motion.section>

        {/* Draft Registrations */}
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--navy)]">In Progress</h2>
          <DraftManager drafts={mockDrafts} maxItems={3} />
        </motion.section>

        {/* Officers Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--surface2)] border-b border-[var(--border)]">
                  {["Badge", "Name", "Rank", "Role", "Email", "Registered"].map((h) => (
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
                    <td colSpan={6} className="px-4 py-10 text-center text-[var(--muted)] text-sm">
                      Loading officers…
                    </td>
                  </tr>
                ) : (
                  officers.map((o) => (
                    <tr key={o.id} className="hover:bg-[var(--surface2)] transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-[var(--slate)]">
                        {o.badge || o.badgeNumber}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[var(--navy)]">{o.fullName}</td>
                      <td className="px-4 py-3 text-[var(--charcoal)]">{o.rank}</td>
                      <td className="px-4 py-3">
                        <span className="badge badge-blue text-[11px]">{o.role}</span>
                      </td>
                      <td className="px-4 py-3 text-[var(--slate)]">{o.email}</td>
                      <td className="px-4 py-3 text-[var(--slate)]">{o.createdAt?.split("T")[0]}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Register New Officer" size="sm" accent="blue">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Form>
            <FormGroup title="Personal Information">
              <FormInput
                id="fullName"
                label="Full Name"
                placeholder="Min 4 letters"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setFieldValue("fullName", e.target.value)}
                onBlur={() => setTouched({ ...touched, fullName: true })}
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
                  onBlur={() => setTouched({ ...touched, dob: true })}
                  error={touched.dob ? errors.dob : undefined}
                />
                <FormInput
                  id="idNumber"
                  label="National ID"
                  placeholder="Min 5 chars"
                  type="text"
                  required
                  value={form.idNumber}
                  onChange={(e) => setFieldValue("idNumber", e.target.value)}
                  onBlur={() => setTouched({ ...touched, idNumber: true })}
                  error={touched.idNumber ? errors.idNumber : undefined}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormInput
                  id="phone"
                  label="Phone"
                  placeholder="09XXXXXXXX"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setFieldValue("phone", e.target.value)}
                  onBlur={() => setTouched({ ...touched, phone: true })}
                  error={touched.phone ? errors.phone : undefined}
                />
                <FormInput
                  id="email"
                  label="Email"
                  placeholder="officer@hpd.gov.et"
                  type="email"
                  value={form.email}
                  onChange={(e) => setFieldValue("email", e.target.value)}
                  onBlur={() => setTouched({ ...touched, email: true })}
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
                onBlur={() => setTouched({ ...touched, address: true })}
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
                  onBlur={() => setTouched({ ...touched, badge: true })}
                  error={touched.badge ? errors.badge : undefined}
                />
                <FormInput
                  id="joiningDate"
                  label="Joining Date"
                  type="date"
                  required
                  value={form.joiningDate}
                  onChange={(e) => setFieldValue("joiningDate", e.target.value)}
                  onBlur={() => setTouched({ ...touched, joiningDate: true })}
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
                  onBlur={() => setTouched({ ...touched, rank: true })}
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
                  onBlur={() => setTouched({ ...touched, department: true })}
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
              <FormSelect
                id="role"
                label="Role (System Access)"
                required
                value={form.role}
                onChange={(e) => setFieldValue("role", e.target.value)}
                onBlur={() => setTouched({ ...touched, role: true })}
                error={touched.role ? errors.role : undefined}
              >
                <option value="POLICE_HEAD">Police Head</option>
                <option value="DETECTIVE">Detective</option>
                <option value="PREVENTIVE">Preventive Police</option>
                <option value="TRAFFIC">Traffic Police</option>
                <option value="HR">HR Manager</option>
                <option value="SYSTEM_ADMIN">System Admin</option>
              </FormSelect>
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
                disabled={submitState.status === "loading"}
                isLoading={submitState.status === "loading"}
                icon={submitState.status === "loading" ? undefined : <UserPlus size={14} />}
              >
                {submitState.status === "loading" ? "Registering…" : "Register Officer"}
              </FormButton>
            </div>
          </Form>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
