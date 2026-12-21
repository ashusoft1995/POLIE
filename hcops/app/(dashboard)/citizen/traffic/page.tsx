"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, FileText, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { Form, FormGroup, FormInput, FormSelect, FormTextarea, FormButton } from "@/components/forms";
import Modal from "@/components/ui/modal";
import { RecentSubmissions, DraftManager, SubmissionStatus } from "@/components/formSections";
import type { Draft } from "@/components/formSections";
import { useFormValidation, useFormSubmit, useToast } from "@/lib/hooks";
import { useDraft } from "@/lib/hooks/useDraft";
import { validators } from "@/lib/validation";
import { trafficApi } from "@/lib/api-client";
import { refreshCitizenSubmissions, toSubmissionStatuses, useCitizenSubmissions } from "@/lib/citizen-submissions";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

const initialValues = {
  reporterName: "",
  reporterPhone: "",
  reporterEmail: "",
  incidentType: "",
  vehicleType: "",
  licensePlate: "",
  driverDescription: "",
  injuriesFlag: false,
  description: "",
  incidentLocation: "",
  incidentDate: "",
};

const validationRules = {
  reporterName: (v: string) => validators.name(v),
  reporterPhone: (v: string) => validators.phone(v),
  reporterEmail: (v: string) => !v ? null : validators.email(v),
  incidentType: (v: string) => !v ? "Incident type is required" : null,
  vehicleType: (v: string) => !v ? "Vehicle type is required" : null,
  licensePlate: (v: string) => !v.trim() ? "License plate is required" : null,
  driverDescription: (v: string) => !v.trim() ? "Driver description is required" : null,
  injuriesFlag: () => null,
  description: (v: string) => !v || v.trim().length < 30 ? "Please describe the incident (min 30 chars)" : null,
  incidentLocation: (v: string) => !v ? "Location is required" : null,
  incidentDate: (v: string) => {
    if (!v) return "Date is required";
    if (Number.isNaN(new Date(v).getTime())) return "Enter a valid incident date";
    if (new Date(v).getTime() > Date.now()) return "Incident date cannot be in the future";
    return null;
  },
};

function toTrafficDraft(draft: { values: Record<string, unknown>; savedAt: string }): Draft {
  const fieldsFilled = Object.values(draft.values).filter(Boolean).length;
  const incidentType = draft.values.incidentType;

  return {
    id: "draft-current",
    title: typeof incidentType === "string" && incidentType
      ? `Traffic: ${incidentType}`
      : "Traffic Report - In Progress",
    formType: "traffic",
    savedAt: draft.savedAt,
    progress: Math.round((fieldsFilled / Object.keys(initialValues).length) * 100),
    fieldsFilled,
    totalFields: Object.keys(initialValues).length,
  };
}

export default function TrafficPage() {
  const { lang } = useTheme();
  const { values, errors, touched, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [realDrafts, setRealDrafts] = useState<Draft[]>([]);
  const {
    submissions,
    loading: submissionsLoading,
    error: submissionsError,
    retry: retrySubmissions,
  } = useCitizenSubmissions("traffic");
  const submissionStatuses = toSubmissionStatuses(submissions);

  const { autoSave, restoreDraft, clearDraft } = useDraft("hcops_draft_traffic");
  const { success, error: showError } = useToast();

  // Read drafts after mount because localStorage is only available in the browser.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const draft = restoreDraft();
      if (draft) setRealDrafts([toTrafficDraft(draft)]);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [restoreDraft]);

  useEffect(() => {
    if (!Object.values(values).some(Boolean)) return;

    autoSave(values);
    const timer = window.setTimeout(() => {
      const draft = restoreDraft();
      if (draft) setRealDrafts([toTrafficDraft(draft)]);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [values, autoSave, restoreDraft]);

  function handleResumeDraft() {
    const d = restoreDraft();
    if (!d) return;
    for (const field of Object.keys(initialValues) as (keyof typeof initialValues)[]) {
      const value = d.values[field];
      if (typeof value === "string" || typeof value === "boolean") {
        setFieldValue(field, value);
      }
    }
    setShowForm(true);
  }

  function handleDeleteDraft() {
    clearDraft();
    setRealDrafts([]);
  }

  const { state, submit } = useFormSubmit(async (data) => {
    const result = await trafficApi.submit({
      reporterName: data.reporterName,
      reporterPhone: data.reporterPhone,
      reporterEmail: data.reporterEmail,
      incidentType: data.incidentType,
      vehicleType: data.vehicleType,
      vehiclePlateNumber: data.licensePlate,
      driverDescription: data.driverDescription,
      description: data.description,
      location: data.incidentLocation,
      incidentDate: data.incidentDate.length === 16 ? `${data.incidentDate}:00` : data.incidentDate,
      injuredCount: data.injuriesFlag ? 1 : 0,
    });
    if (!result?.reportNumber) throw new Error("The server did not return a reference number.");
    return result.reportNumber;
  }, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      clearDraft();
      refreshCitizenSubmissions();
      setSubmitted(true);
      success(localizeUiLabel("Traffic report submitted successfully!", lang));
      setShowForm(false);
    },
    onError: (err) => {
      showError(localizeUiLabel(err.message || "Failed to submit report.", lang));
    },
  });

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateForm()) {
      showError(localizeUiLabel("Please fix the highlighted fields", lang));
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
          <p className="text-sm text-[var(--slate)] mb-4">Your traffic report has been received.</p>
          <div className="p-3 bg-[var(--surface2)] rounded-xl mb-2">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Reference Number</p>
            <p className="text-2xl font-extrabold text-[var(--slate)] font-mono">{caseNumber}</p>
          </div>
          <p className="mb-4 text-xs text-[var(--muted)]">Use this reference number on the Track Report page.</p>
          <div className="flex gap-2">
            <Link href="/citizen/track" className="flex-1 btn-secondary text-sm text-center">Track Report</Link>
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
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
            <Plus size={15} /> New Traffic Report
          </button>
        )}
      </div>

      {submissionsError && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          <span>{submissionsError}</span>
          <button onClick={retrySubmissions} className="shrink-0 font-semibold underline">Retry</button>
        </div>
      )}
      <div className="grid grid-cols-3 gap-4">
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-[var(--slate)]">{submissions.length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Total Reports</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-green-600">
            {submissions.filter((s) => ["resolved", "closed"].includes(s.status)).length}
          </p>
          <p className="text-xs text-[var(--slate)] mt-1">Resolved</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-yellow-600">
            {submissions.filter((s) => ["pending", "under_review", "assigned", "investigating"].includes(s.status)).length}
          </p>
          <p className="text-xs text-[var(--slate)] mt-1">Pending</p>
        </motion.div>
      </div>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Case Status</h2>
        <SubmissionStatus submissions={submissionStatuses} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Reports</h2>
        <RecentSubmissions submissions={submissions} maxItems={5} emptyMessage={submissionsLoading ? "Loading submissions…" : "No submissions yet"} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Continue Working</h2>
        <DraftManager drafts={realDrafts} onEdit={handleResumeDraft} onDelete={handleDeleteDraft} maxItems={3} />
      </motion.section>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Report Traffic Incident" size="md" accent="blue">
        <Form onSubmit={handleFormSubmit} layout="single" compact>
          <FormGroup title="Your Information" twoColumn className="!space-y-3 !p-3">
            <FormInput label="Full Name" required value={values.reporterName} onChange={(e) => setFieldValue("reporterName", e.target.value)} onBlur={() => setFieldTouched("reporterName")} error={touched.reporterName ? errors.reporterName : undefined} />
            <FormInput label="Phone" required type="tel" value={values.reporterPhone} onChange={(e) => setFieldValue("reporterPhone", e.target.value)} onBlur={() => setFieldTouched("reporterPhone")} error={touched.reporterPhone ? errors.reporterPhone : undefined} />
            <FormInput label="Email (optional)" type="email" value={values.reporterEmail} onChange={(e) => setFieldValue("reporterEmail", e.target.value)} onBlur={() => setFieldTouched("reporterEmail")} error={touched.reporterEmail ? errors.reporterEmail : undefined} />
          </FormGroup>

          <FormGroup title="Incident Details" twoColumn className="!space-y-3 !p-3">
            <FormSelect label="Incident Type" required value={values.incidentType} onChange={(e) => setFieldValue("incidentType", e.target.value)} onBlur={() => setFieldTouched("incidentType")} error={touched.incidentType ? errors.incidentType : undefined}>
              <option value="">Select…</option>
              <option>Minor Collision</option>
              <option>Major Collision</option>
              <option>Hit and Run</option>
              <option>Vehicle Damage</option>
            </FormSelect>
            <FormInput label="Incident Date" required type="datetime-local" value={values.incidentDate} onChange={(e) => setFieldValue("incidentDate", e.target.value)} onBlur={() => setFieldTouched("incidentDate")} error={touched.incidentDate ? errors.incidentDate : undefined} />
            <FormSelect label="Vehicle Type" required value={values.vehicleType} onChange={(e) => setFieldValue("vehicleType", e.target.value)} onBlur={() => setFieldTouched("vehicleType")} error={touched.vehicleType ? errors.vehicleType : undefined}>
              <option value="">Select…</option>
              <option>Car</option>
              <option>Motorcycle</option>
              <option>Truck</option>
              <option>Bus</option>
            </FormSelect>
            <FormInput label="License Plate" required value={values.licensePlate} onChange={(e) => setFieldValue("licensePlate", e.target.value)} onBlur={() => setFieldTouched("licensePlate")} error={touched.licensePlate ? errors.licensePlate : undefined} />
            <FormInput label="Location" required value={values.incidentLocation} onChange={(e) => setFieldValue("incidentLocation", e.target.value)} onBlur={() => setFieldTouched("incidentLocation")} error={touched.incidentLocation ? errors.incidentLocation : undefined} className="col-span-2" />
            <FormTextarea label="Driver Description" required rows={2} value={values.driverDescription} onChange={(e) => setFieldValue("driverDescription", e.target.value)} onBlur={() => setFieldTouched("driverDescription")} error={touched.driverDescription ? errors.driverDescription : undefined} className="col-span-2" />
            <FormTextarea label="Description (min 30 chars)" required rows={3} value={values.description} onChange={(e) => setFieldValue("description", e.target.value)} onBlur={() => setFieldTouched("description")} error={touched.description ? errors.description : undefined} className="col-span-2" />
          </FormGroup>

          <div className="flex gap-2 pt-4">
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-secondary text-center text-sm">{localizeUiLabel("Cancel", lang)}</button>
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
