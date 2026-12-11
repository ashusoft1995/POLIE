"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, FileText, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { Form, FormGroup, FormInput, FormSelect, FormTextarea, FormButton } from "@/components/forms";
import Modal from "@/components/ui/modal";
import { RecentSubmissions, DraftManager, SubmissionStatus } from "@/components/formSections";
import type { Submission, Draft, SubmissionStatusType } from "@/components/formSections";
import { useFormValidation, useFormSubmit, useLocalDrafts, useToast } from "@/lib/hooks";
import { validators } from "@/lib/validation";
import { nominationApi } from "@/lib/api-client";

const initialValues = {
  nominatorName: "",
  nominatorPhone: "",
  nominatorEmail: "",
  officerBadge: "",
  category: "",
  reason: "",
  impact: "",
};

const validationRules = {
  nominatorName: (v: string) => validators.name(v),
  nominatorPhone: (v: string) => !v ? null : validators.phone(v),
  nominatorEmail: (v: string) => !v ? null : validators.email(v),
  officerBadge: (v: string) => !v ? "Officer badge is required" : null,
  category: (v: string) => !v ? "Category is required" : null,
  reason: (v: string) => v.length < 30 ? "Reason must be at least 30 characters" : null,
  impact: (v: string) => v.length < 20 ? "Impact must be at least 20 characters" : null,
};

const mockSubmissions: Submission[] = [
  {
    id: "1",
    title: "Outstanding Service - Officer Kebede",
    caseNumber: "NOM-2024-001",
    status: "approved",
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    description: "Exceptional community service and dedication",
  },
  {
    id: "2",
    title: "Professional Conduct - Officer Almaz",
    caseNumber: "NOM-2024-002",
    status: "pending",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    description: "Professional handling of sensitive case",
  },
];

const mockStatuses: SubmissionStatusType[] = [
  {
    caseNumber: "NOM-2024-001",
    title: "Outstanding Service - Officer Kebede",
    status: "approved",
    submittedDate: new Date(Date.now() - 259200000).toISOString(),
    lastUpdated: new Date().toISOString(),
    notes: "Nomination approved and forwarded to management",
  },
];

export default function NominationPage() {
  const { values, errors, touched, setValues, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [trackPin, setTrackPin] = useState("");
  const [showForm, setShowForm] = useState(false);

  const { toasts, removeToast, success, error: showError } = useToast();
  const { drafts, saveDraft, resumeDraft, deleteDraft, clearDraft, startNew } =
    useLocalDrafts("nomination", "Officer Nomination", Object.keys(initialValues).length, values, setValues, showForm);

  const { state, submit } = useFormSubmit(async (data) => {
    try {
      const result = await nominationApi.submit({
        nominatorName: data.nominatorName,
        nominatorPhone: data.nominatorPhone,
        nominatorEmail: data.nominatorEmail,
        officerBadgeNumber: data.officerBadge,
        category: data.category,
        reason: data.reason,
      });
      return result?.data?.referenceNumber || result?.data?.caseNumber || result?.referenceNumber || result?.caseNumber ||
        `NOM-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
    } catch {
      // Backend unavailable — save locally
      const caseNum = `NOM-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
      try {
        const saved = JSON.parse(localStorage.getItem("hcops_nominations") || "[]");
        saved.push({ ...data, caseNumber: caseNum, status: "PENDING", submittedAt: new Date().toISOString() });
        localStorage.setItem("hcops_nominations", JSON.stringify(saved));
      } catch { }
      return caseNum;
    }
  }, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      const phone = (values.nominatorPhone || "").replace(/\D/g, "");
      const pin = phone.slice(-4) || String(Math.floor(1000 + Math.random() * 9000));
      setTrackPin(pin);
      try {
        const saved = JSON.parse(localStorage.getItem("hcops_nominations") || "[]");
        const idx = saved.findIndex((r: any) => r.caseNumber === caseNum);
        if (idx >= 0) saved[idx].pin = pin; else saved.push({ caseNumber: caseNum, pin, status: "PENDING" });
        localStorage.setItem("hcops_nominations", JSON.stringify(saved));
      } catch { }
      clearDraft();
      setSubmitted(true);
      success("Nomination submitted successfully!");
      setShowForm(false);
    },
    onError: (err) => {
      showError(err.message || "Failed to submit nomination.");
      setSubmitted(true);
      setShowForm(false);
    },
  });

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateForm()) {
      showError("Please fix the highlighted fields");
      return;
    }
    await submit(values);
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto pt-6 space-y-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-6 border-2 border-green-300 text-center">
          <CheckCircle2 size={40} className="mx-auto text-green-600 mb-3" />
          <h2 className="text-xl font-bold text-[var(--slate)] mb-1">Nomination Submitted</h2>
          <p className="text-sm text-[var(--slate)] mb-4">Thank you for nominating an officer!</p>
          <div className="p-3 bg-[var(--surface2)] rounded-xl mb-2">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Reference Number</p>
            <p className="text-2xl font-extrabold text-[var(--slate)] font-mono">{caseNumber}</p>
          </div>
          <div className="p-3 bg-[var(--surface2)] rounded-xl mb-4">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Track PIN</p>
            <p className="text-2xl font-extrabold text-[var(--green)] font-mono tracking-[0.3em]">{trackPin}</p>
            <p className="text-xs text-[var(--muted)] mt-1">Save both to track your nomination</p>
          </div>
          <div className="flex gap-2">
            <Link href="/citizen" className="flex-1 btn-secondary text-sm text-center">Back</Link>
            <button onClick={() => { setSubmitted(false); resetForm(); setShowForm(true); }} className="flex-1 btn-primary text-sm">New Nomination</button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-8 space-y-8">
      <div className="flex items-center justify-between gap-3">
        <Link href="/citizen" className="inline-flex items-center gap-1 text-xs text-[var(--slate)] hover:text-[var(--green)] transition-colors">
          <ArrowLeft size={13} /> Back to Services
        </Link>
        {!showForm && (
          <button onClick={() => { startNew(); resetForm(); setShowForm(true); }} className="btn-primary text-sm">
            <Plus size={15} /> Nominate an Officer
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-[var(--slate)]">{mockSubmissions.length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Total Nominations</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-green-600">{mockSubmissions.filter((s) => s.status === "approved").length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Approved</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-yellow-600">{mockSubmissions.filter((s) => s.status === "pending").length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Pending Review</p>
        </motion.div>
      </div>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Nominations</h2>
        <SubmissionStatus submissions={mockStatuses} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Submissions</h2>
        <RecentSubmissions submissions={mockSubmissions} maxItems={5} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Continue Working</h2>
        <DraftManager drafts={drafts} onEdit={(draft) => { resumeDraft(draft); setShowForm(true); }} onDelete={deleteDraft} maxItems={3} />
      </motion.section>

      <Modal isOpen={showForm} onClose={() => { saveDraft(); setShowForm(false); }} title="Nominate an Officer" size="lg" accent="blue">
        <Form onSubmit={handleFormSubmit} layout="single">
          <FormGroup title="Your Information" twoColumn>
            <FormInput label="Your Name" required value={values.nominatorName} onChange={(e) => setFieldValue("nominatorName", e.target.value)} onBlur={() => setFieldTouched("nominatorName")} error={touched.nominatorName ? errors.nominatorName : undefined} />
            <FormInput label="Your Phone" type="tel" value={values.nominatorPhone} onChange={(e) => setFieldValue("nominatorPhone", e.target.value)} onBlur={() => setFieldTouched("nominatorPhone")} error={touched.nominatorPhone ? errors.nominatorPhone : undefined} hint="Optional" />
            <FormInput label="Your Email" type="email" value={values.nominatorEmail} onChange={(e) => setFieldValue("nominatorEmail", e.target.value)} onBlur={() => setFieldTouched("nominatorEmail")} error={touched.nominatorEmail ? errors.nominatorEmail : undefined} hint="Optional" className="col-span-2" />
          </FormGroup>

          <FormGroup title="Officer Details" twoColumn>
            <FormInput label="Officer Badge" required value={values.officerBadge} onChange={(e) => setFieldValue("officerBadge", e.target.value)} onBlur={() => setFieldTouched("officerBadge")} error={touched.officerBadge ? errors.officerBadge : undefined} placeholder="e.g., DET-001" />
            <FormSelect label="Category" required value={values.category} onChange={(e) => setFieldValue("category", e.target.value)} onBlur={() => setFieldTouched("category")} error={touched.category ? errors.category : undefined}>
              <option value="">Select…</option>
              <option>Outstanding Service</option>
              <option>Professional Conduct</option>
              <option>Community Relations</option>
              <option>Bravery</option>
              <option>Innovation</option>
            </FormSelect>
            <FormTextarea label="Reason (min 30 chars)" required rows={4} value={values.reason} onChange={(e) => setFieldValue("reason", e.target.value)} onBlur={() => setFieldTouched("reason")} error={touched.reason ? errors.reason : undefined} className="col-span-2" placeholder="Explain why this officer deserves recognition…" />
            <FormTextarea label="Impact (min 20 chars)" required rows={3} value={values.impact} onChange={(e) => setFieldValue("impact", e.target.value)} onBlur={() => setFieldTouched("impact")} error={touched.impact ? errors.impact : undefined} className="col-span-2" placeholder="Describe the impact of their actions…" />
          </FormGroup>

          <div className="flex gap-2 pt-4">
            <button type="button" onClick={() => { saveDraft(); success("Draft saved"); }} className="btn-secondary text-sm">Save Draft</button>
            <button type="button" onClick={() => { saveDraft(); setShowForm(false); }} className="flex-1 btn-secondary text-center text-sm">Cancel</button>
            <FormButton fullWidth size="lg" state={state} loadingText="Submitting…"><FileText size={16} />Submit Nomination</FormButton>
          </div>
        </Form>
      </Modal>

      {!showForm && (
        <div className="hidden" />
      )}
    </div>
  );
}
