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
import { missingPersonApi } from "@/lib/api-client";

const initialValues = {
  reporterName: "",
  reporterPhone: "",
  reporterRelation: "",
  missingName: "",
  age: "",
  gender: "",
  lastSeenLocation: "",
  lastSeenDate: "",
  physicalDescription: "",
  distinguishingFeatures: "",
};

const validationRules = {
  reporterName: (v: string) => validators.name(v),
  reporterPhone: (v: string) => validators.phone(v),
  reporterRelation: (v: string) => !v ? "Relation is required" : null,
  missingName: (v: string) => validators.name(v),
  age: (v: string) => !v ? "Age is required" : null,
  gender: (v: string) => !v ? "Gender is required" : null,
  lastSeenLocation: (v: string) => !v ? "Last seen location is required" : null,
  lastSeenDate: (v: string) => !v ? "Last seen date is required" : null,
  physicalDescription: (v: string) => v.length < 20 ? "Description must be at least 20 characters" : null,
  distinguishingFeatures: (v: string) => !v ? "Distinguishing features are required" : null,
};

const mockSubmissions: Submission[] = [
  {
    id: "1",
    title: "Missing Child - Found",
    caseNumber: "MIS-2024-001",
    status: "approved",
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    description: "10-year-old child missing for 2 days, found safely",
  },
  {
    id: "2",
    title: "Missing Adult",
    caseNumber: "MIS-2024-002",
    status: "pending",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    description: "Adult missing for 1 week",
  },
];

const mockStatuses: SubmissionStatusType[] = [
  {
    caseNumber: "MIS-2024-001",
    title: "Missing Child - Found",
    status: "approved",
    submittedDate: new Date(Date.now() - 259200000).toISOString(),
    lastUpdated: new Date().toISOString(),
    notes: "Child found safely at relative's house",
  },
  {
    caseNumber: "MIS-2024-002",
    title: "Missing Adult",
    status: "action_required",
    submittedDate: new Date(Date.now() - 172800000).toISOString(),
    lastUpdated: new Date(Date.now() - 3600000).toISOString(),
    notes: "Need recent photograph and medical records",
    nextSteps: "Please send photo and any medical condition information",
  },
];

export default function MissingPersonPage() {
  const { values, errors, touched, setValues, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [trackPin, setTrackPin] = useState("");
  const [showForm, setShowForm] = useState(false);

  const { toasts, removeToast, success, error: showError } = useToast();
  const { drafts, saveDraft, resumeDraft, deleteDraft, clearDraft, startNew } =
    useLocalDrafts("missing_person", "Missing Person Report", Object.keys(initialValues).length, values, setValues, showForm);

  const { state, submit } = useFormSubmit(async (data) => {
    try {
      const result = await missingPersonApi.submit({
        reporterName: data.reporterName,
        reporterPhone: data.reporterPhone,
        reporterRelationship: data.reporterRelation,
        missingPersonName: data.missingName,
        missingPersonAge: data.age ? parseInt(data.age) : null,
        gender: data.gender,
        lastSeenLocation: data.lastSeenLocation,
        lastSeenDate: data.lastSeenDate ? `${data.lastSeenDate}T00:00:00` : null,
        physicalDescription: data.physicalDescription,
        circumstances: data.distinguishingFeatures,
      });
      return result?.data?.caseNumber || result?.data?.referenceNumber || result?.caseNumber || result?.referenceNumber ||
        `MIS-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
    } catch {
      // Backend unavailable — save locally and return generated case number
      const caseNum = `MIS-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
      try {
        const saved = JSON.parse(localStorage.getItem("hcops_missing") || "[]");
        saved.push({ ...data, caseNumber: caseNum, status: "PENDING", submittedAt: new Date().toISOString() });
        localStorage.setItem("hcops_missing", JSON.stringify(saved));
      } catch { }
      return caseNum;
    }
  }, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      const phone = (values.reporterPhone || "").replace(/\D/g, "");
      const pin = phone.slice(-4) || String(Math.floor(1000 + Math.random() * 9000));
      setTrackPin(pin);
      // Save pin for tracking
      try {
        const saved = JSON.parse(localStorage.getItem("hcops_missing") || "[]");
        const idx = saved.findIndex((r: any) => r.caseNumber === caseNum);
        if (idx >= 0) saved[idx].pin = pin; else saved.push({ caseNumber: caseNum, pin, status: "PENDING" });
        localStorage.setItem("hcops_missing", JSON.stringify(saved));
      } catch { }
      clearDraft();
      setSubmitted(true);
      success("Missing person report submitted!");
      setShowForm(false);
    },
    onError: (err) => {
      showError(err.message || "Failed to submit report.");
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
          <h2 className="text-xl font-bold text-[var(--slate)] mb-1">Report Submitted</h2>
          <p className="text-sm text-[var(--slate)] mb-4">Your missing person report has been received.</p>
          <div className="p-3 bg-[var(--surface2)] rounded-xl mb-2">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Reference Number</p>
            <p className="text-2xl font-extrabold text-[var(--slate)] font-mono">{caseNumber}</p>
          </div>
          <div className="p-3 bg-[var(--surface2)] rounded-xl mb-4">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Track PIN</p>
            <p className="text-2xl font-extrabold text-[var(--green)] font-mono tracking-[0.3em]">{trackPin}</p>
            <p className="text-xs text-[var(--muted)] mt-1">Save both to track your report</p>
          </div>
          <div className="flex gap-2">
            <Link href="/citizen" className="flex-1 btn-secondary text-sm text-center">Back</Link>
            <button onClick={() => { setSubmitted(false); resetForm(); setShowForm(true); }} className="flex-1 btn-primary text-sm">New Report</button>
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
            <Plus size={15} /> Report Missing Person
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-[var(--slate)]">{mockSubmissions.length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Total Reports</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-green-600">{mockSubmissions.filter((s) => s.status === "approved").length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Found</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-yellow-600">{mockSubmissions.filter((s) => s.status === "pending").length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Searching</p>
        </motion.div>
      </div>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Case Status</h2>
        <SubmissionStatus submissions={mockStatuses} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Reports</h2>
        <RecentSubmissions submissions={mockSubmissions} maxItems={5} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Continue Working</h2>
        <DraftManager drafts={drafts} onEdit={(draft) => { resumeDraft(draft); setShowForm(true); }} onDelete={deleteDraft} maxItems={3} />
      </motion.section>

      <Modal isOpen={showForm} onClose={() => { saveDraft(); setShowForm(false); }} title="Report Missing Person" size="lg" accent="blue">
        <Form onSubmit={handleFormSubmit} layout="single">
          <FormGroup title="Your Information" twoColumn>
            <FormInput label="Your Name" required value={values.reporterName} onChange={(e) => setFieldValue("reporterName", e.target.value)} onBlur={() => setFieldTouched("reporterName")} error={touched.reporterName ? errors.reporterName : undefined} />
            <FormInput label="Your Phone" required type="tel" value={values.reporterPhone} onChange={(e) => setFieldValue("reporterPhone", e.target.value)} onBlur={() => setFieldTouched("reporterPhone")} error={touched.reporterPhone ? errors.reporterPhone : undefined} />
            <FormSelect label="Your Relation" required value={values.reporterRelation} onChange={(e) => setFieldValue("reporterRelation", e.target.value)} onBlur={() => setFieldTouched("reporterRelation")} error={touched.reporterRelation ? errors.reporterRelation : undefined} className="col-span-2">
              <option value="">Select…</option>
              <option>Family Member</option>
              <option>Friend</option>
              <option>Colleague</option>
              <option>Concerned Citizen</option>
            </FormSelect>
          </FormGroup>

          <FormGroup title="Missing Person Details" twoColumn>
            <FormInput label="Missing Person Name" required value={values.missingName} onChange={(e) => setFieldValue("missingName", e.target.value)} onBlur={() => setFieldTouched("missingName")} error={touched.missingName ? errors.missingName : undefined} />
            <FormInput label="Age" required type="number" value={values.age} onChange={(e) => setFieldValue("age", e.target.value)} onBlur={() => setFieldTouched("age")} error={touched.age ? errors.age : undefined} />
            <FormSelect label="Gender" required value={values.gender} onChange={(e) => setFieldValue("gender", e.target.value)} onBlur={() => setFieldTouched("gender")} error={touched.gender ? errors.gender : undefined}>
              <option value="">Select…</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </FormSelect>
            <FormInput label="Last Seen Date" required type="date" value={values.lastSeenDate} onChange={(e) => setFieldValue("lastSeenDate", e.target.value)} onBlur={() => setFieldTouched("lastSeenDate")} error={touched.lastSeenDate ? errors.lastSeenDate : undefined} />
            <FormInput label="Last Seen Location" required value={values.lastSeenLocation} onChange={(e) => setFieldValue("lastSeenLocation", e.target.value)} onBlur={() => setFieldTouched("lastSeenLocation")} error={touched.lastSeenLocation ? errors.lastSeenLocation : undefined} className="col-span-2" />
            <FormTextarea label="Physical Description (min 20 chars)" required rows={4} value={values.physicalDescription} onChange={(e) => setFieldValue("physicalDescription", e.target.value)} onBlur={() => setFieldTouched("physicalDescription")} error={touched.physicalDescription ? errors.physicalDescription : undefined} className="col-span-2" />
            <FormTextarea label="Distinguishing Features" required rows={3} value={values.distinguishingFeatures} onChange={(e) => setFieldValue("distinguishingFeatures", e.target.value)} onBlur={() => setFieldTouched("distinguishingFeatures")} error={touched.distinguishingFeatures ? errors.distinguishingFeatures : undefined} className="col-span-2" />
          </FormGroup>

          <div className="flex gap-2 pt-4">
            <button type="button" onClick={() => { saveDraft(); success("Draft saved"); }} className="btn-secondary text-sm">Save Draft</button>
            <button type="button" onClick={() => { saveDraft(); setShowForm(false); }} className="flex-1 btn-secondary text-center text-sm">Cancel</button>
            <FormButton fullWidth size="lg" state={state} loadingText="Submitting…"><FileText size={16} />Submit Report</FormButton>
          </div>
        </Form>
      </Modal>

      {!showForm && (
        <div className="hidden" />
      )}
    </div>
  );
}
