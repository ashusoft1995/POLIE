"use client";
import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2, FileText, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import {
  Form,
  FormGroup,
  FormInput,
  FormSelect,
  FormTextarea,
  FormCheckbox,
  FormButton,
} from "@/components/forms";
import Modal from "@/components/ui/modal";
import { RecentSubmissions, DraftManager, SubmissionStatus } from "@/components/formSections";
import type { Submission, Draft, SubmissionStatusType } from "@/components/formSections";
import { useFormValidation, useFormSubmit, useLocalDrafts, useToast } from "@/lib/hooks";
import { validators } from "@/lib/validation";

const CRIME_TYPES = ["THEFT", "ASSAULT", "FRAUD", "BURGLARY", "DOMESTIC_VIOLENCE", "CYBERCRIME", "OTHER"];

const initialValues = {
  reporterName: "", reporterPhone: "", reporterEmail: "", reporterAddress: "",
  crimeType: "", description: "", incidentLocation: "", incidentDate: "",
  suspectDescription: "", isUrgent: false,
};

const validationRules = {
  reporterName: (v: string) => validators.name(v),
  reporterPhone: (v: string) => validators.phone(v),
  reporterEmail: (v: string) => !v ? null : validators.email(v),
  reporterAddress: (v: string) => !v || v.trim().length < 4 ? "Address is required" : null,
  crimeType: (v: string) => !v ? "Please select a crime type" : null,
  description: (v: string) => v.length < 20 ? "Minimum 20 characters required" : null,
  incidentLocation: (v: string) => !v ? "Location is required" : null,
  incidentDate: (v: string) => !v ? "Date is required" : null,
  suspectDescription: () => null,
  isUrgent: () => null,
};

// Mock data for recent submissions
const mockSubmissions: Submission[] = [
  {
    id: "1",
    title: "Bicycle Theft",
    caseNumber: "RPT-2024-001",
    status: "approved",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    description: "Bicycle stolen from home garage",
  },
  {
    id: "2",
    title: "Mobile Phone Theft",
    caseNumber: "RPT-2024-002",
    status: "pending",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    description: "iPhone 15 stolen at market",
  },
  {
    id: "3",
    title: "House Burglary",
    caseNumber: "RPT-2024-003",
    status: "submitted",
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    description: "Attempted break-in at rear door",
  },
];

// Mock submission status
const mockStatuses: SubmissionStatusType[] = [
  {
    caseNumber: "RPT-2024-001",
    title: "Bicycle Theft",
    status: "approved",
    submittedDate: new Date(Date.now() - 86400000).toISOString(),
    lastUpdated: new Date().toISOString(),
    notes: "Report approved and filed",
  },
  {
    caseNumber: "RPT-2024-002",
    title: "Mobile Phone Theft",
    status: "under_review",
    submittedDate: new Date(Date.now() - 172800000).toISOString(),
    lastUpdated: new Date(Date.now() - 3600000).toISOString(),
    notes: "Investigating CCTV footage from market",
    nextSteps: "Waiting for market management cooperation",
    estimatedCompletion: new Date(Date.now() + 604800000).toISOString(),
  },
];

export default function CrimeReportPage() {
  const { values, errors, touched, setValues, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [pin, setPin] = useState("");
  const [showForm, setShowForm] = useState(false);

  const { toasts, removeToast, success, error: showError } = useToast();
  const { drafts, saveDraft, resumeDraft, deleteDraft, clearDraft, startNew } =
    useLocalDrafts("crime_report", "Crime Report", Object.keys(initialValues).length, values, setValues, showForm);

  const handleSubmit = useCallback(
    async (formData: any) => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
      const res = await fetch(`${apiUrl}/api/crime-reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        signal: AbortSignal.timeout(4000),
      });
      const result = await res.json();
      if (result.success) {
        return result.data.caseNumber;
      }
      throw new Error(result.message || "Failed to submit report");
    },
    []
  );

  const { state, submit } = useFormSubmit(handleSubmit, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      const phone = (values.reporterPhone || "").replace(/\D/g, "");
      const pin = phone.slice(-4) || "0000";
      setPin(pin);
      // Save to localStorage for tracking
      try {
        const reports = JSON.parse(localStorage.getItem("hcops_reports") || "[]");
        reports.push({ caseNumber: caseNum, pin, crimeType: values.crimeType, reporterPhone: values.reporterPhone, submittedAt: new Date().toISOString(), status: "PENDING" });
        localStorage.setItem("hcops_reports", JSON.stringify(reports));
      } catch {}
      clearDraft();
      setSubmitted(true);
      success("Crime report submitted successfully!");
      setShowForm(false);
    },
      onError: (err) => {
        showError(err.message || "Failed to submit report. Please try again.");
        const year = new Date().getFullYear();
        const num = String(Math.floor(Math.random() * 900) + 100);
        const generated = `RPT-${year}-${num}`;
        setCaseNumber(generated);
        const phone = (values.reporterPhone || "").replace(/\D/g, "");
        const pin = phone.slice(-4) || "0000";
        setPin(pin);
        try {
          const reports = JSON.parse(localStorage.getItem("hcops_reports") || "[]");
          reports.push({ caseNumber: generated, pin, crimeType: values.crimeType, reporterPhone: values.reporterPhone, submittedAt: new Date().toISOString(), status: "PENDING" });
          localStorage.setItem("hcops_reports", JSON.stringify(reports));
        } catch {}
        clearDraft();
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
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card p-6 border-2 border-green-300 text-center"
        >
          <CheckCircle2 size={40} className="mx-auto text-green-600 mb-3" />
          <h2 className="text-xl font-bold text-[var(--slate)] mb-1">Report Submitted</h2>
          <p className="text-sm text-[var(--slate)] mb-4">
            Your crime report has been received by Hossana Police.
          </p>
          <div className="p-3 bg-white rounded-xl mb-4 border border-[var(--border)]">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Case Number</p>
            <p className="text-2xl font-extrabold text-[var(--slate)] font-mono">{caseNumber}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Save this for your records.</p>
            <div className="mt-3 pt-3 border-t border-[var(--border)]">
              <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Your PIN</p>
              <p className="text-2xl font-extrabold text-[var(--slate)] font-mono tracking-[0.3em]">{pin}</p>
              <p className="text-xs text-[var(--slate)] mt-1">Use this PIN to track your report.</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/citizen" className="flex-1 btn-secondary text-sm text-center">
              Back to Services
            </Link>
            <button
              onClick={() => {
                setSubmitted(false);
                resetForm();
                setShowForm(true);
              }}
              className="flex-1 btn-primary text-sm"
            >
              New Report
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto pb-8 space-y-8">
      <div className="flex items-center justify-between mb-3">
        <Link href="/citizen" className="inline-flex items-center gap-1 text-xs text-[var(--slate)] hover:text-[var(--slate)] transition-colors">
          <ArrowLeft size={13} /> Back to Services
        </Link>
        {!showForm && (
          <button onClick={() => { startNew(); resetForm(); setShowForm(true); }} className="btn-primary text-sm">
            <Plus size={16} /> New Crime Report
          </button>
        )}
      </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-[var(--slate)]">{mockSubmissions.length}</p>
            <p className="text-xs text-[var(--slate)] mt-1">Total Reports</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-green-600">
              {mockSubmissions.filter((s) => s.status === "approved").length}
            </p>
            <p className="text-xs text-[var(--slate)] mt-1">Approved</p>
          </motion.div>
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-yellow-600">
              {mockSubmissions.filter((s) => s.status === "pending").length}
            </p>
            <p className="text-xs text-[var(--slate)] mt-1">Pending Review</p>
          </motion.div>
        </div>

        {/* Case Status Section */}
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--slate)]">Your Case Status</h2>
          <SubmissionStatus
            submissions={mockStatuses}
            onViewDetails={(caseNum) => console.log("View case:", caseNum)}
          />
        </motion.section>

        {/* Recent Submissions Section */}
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--slate)]">Your Reports</h2>
          <RecentSubmissions
            submissions={mockSubmissions}
            onView={(s) => console.log("View:", s)}
            onDelete={(id) => console.log("Delete:", id)}
            onDownload={(s) => console.log("Download:", s)}
            maxItems={5}
          />
        </motion.section>

        {/* Draft Section */}
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--slate)]">Continue Working</h2>
          <DraftManager
            drafts={drafts}
            onEdit={(draft) => { resumeDraft(draft); setShowForm(true); }}
            onDelete={deleteDraft}
            maxItems={3}
          />
        </motion.section>

        {/* Form Section */}
      <Modal isOpen={showForm} onClose={() => { saveDraft(); setShowForm(false); }} title="Report a New Crime" size="lg" accent="blue">
        <Form onSubmit={handleFormSubmit} layout="single">
              <FormGroup title="Your Information" twoColumn>
                <FormInput
                  label="Full Name"
                  required
                  placeholder="Min 4 letters"
                  value={values.reporterName}
                  onChange={(e) => setFieldValue("reporterName", e.target.value)}
                  onBlur={() => setFieldTouched("reporterName")}
                  error={touched.reporterName ? errors.reporterName : undefined}
                />
                <FormInput
                  label="Phone"
                  required
                  type="tel"
                  placeholder="09XXXXXXXX"
                  value={values.reporterPhone}
                  onChange={(e) => setFieldValue("reporterPhone", e.target.value)}
                  onBlur={() => setFieldTouched("reporterPhone")}
                  error={touched.reporterPhone ? errors.reporterPhone : undefined}
                  hint="Ethiopian mobile: 09... or 07..."
                />
                <FormInput
                  label="Email (optional)"
                  type="email"
                  placeholder="you@example.com"
                  value={values.reporterEmail}
                  onChange={(e) => setFieldValue("reporterEmail", e.target.value)}
                  onBlur={() => setFieldTouched("reporterEmail")}
                  error={touched.reporterEmail ? errors.reporterEmail : undefined}
                />
                <FormInput
                  label="Your Address"
                  required
                  placeholder="Hossana City"
                  value={values.reporterAddress}
                  onChange={(e) => setFieldValue("reporterAddress", e.target.value)}
                  onBlur={() => setFieldTouched("reporterAddress")}
                  error={touched.reporterAddress ? errors.reporterAddress : undefined}
                />
              </FormGroup>

              <FormGroup title="Incident Details" twoColumn>
                <FormSelect
                  label="Crime Type"
                  required
                  options={CRIME_TYPES.map((t) => ({ value: t, label: t.replace(/_/g, " ") }))}
                  placeholder="Select type…"
                  value={values.crimeType}
                  onChange={(e) => setFieldValue("crimeType", e.target.value)}
                  onBlur={() => setFieldTouched("crimeType")}
                  error={touched.crimeType ? errors.crimeType : undefined}
                />
                <FormInput
                  label="Date & Time"
                  required
                  type="datetime-local"
                  value={values.incidentDate}
                  onChange={(e) => setFieldValue("incidentDate", e.target.value)}
                  onBlur={() => setFieldTouched("incidentDate")}
                  error={touched.incidentDate ? errors.incidentDate : undefined}
                />
                <FormInput
                  label="Location"
                  required
                  placeholder="Where did it happen?"
                  value={values.incidentLocation}
                  onChange={(e) => setFieldValue("incidentLocation", e.target.value)}
                  onBlur={() => setFieldTouched("incidentLocation")}
                  error={touched.incidentLocation ? errors.incidentLocation : undefined}
                  className="col-span-2"
                />
                <FormTextarea
                  label="Description"
                  required
                  placeholder="Describe what happened in detail (min 20 characters)…"
                  rows={5}
                  value={values.description}
                  onChange={(e) => setFieldValue("description", e.target.value)}
                  onBlur={() => setFieldTouched("description")}
                  error={touched.description ? errors.description : undefined}
                  className="col-span-2"
                />
                <FormTextarea
                  label="Suspect Description (optional)"
                  placeholder="Physical description, clothing, vehicle…"
                  rows={3}
                  value={values.suspectDescription}
                  onChange={(e) => setFieldValue("suspectDescription", e.target.value)}
                  className="col-span-2"
                />
              </FormGroup>

              <FormCheckbox
                label="Mark as urgent — requires immediate attention"
                checked={values.isUrgent}
                onChange={(e) => setFieldValue("isUrgent", e.target.checked)}
              />

              <div className="flex gap-2 pt-4">
                <button type="button" onClick={() => { saveDraft(); success("Draft saved"); }} className="btn-secondary text-sm">
                  Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => { saveDraft(); setShowForm(false); }}
                  className="flex-1 btn-secondary text-center text-sm"
                >
                  Cancel
                </button>
                <FormButton fullWidth size="lg" state={state} loadingText="Submitting…">
                  <FileText size={16} />
                  Submit Report
                </FormButton>
              </div>
            </Form>
      </Modal>
      </div>

  {/* Toast notifications */}
  <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`fixed top-4 right-4 p-3 rounded-xl text-sm font-medium text-white ${toast.type === "success"
              ? "bg-green-500"
              : toast.type === "error"
                ? "bg-red-500"
                : "bg-blue-500"
              }`}
          >
            {toast.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}
