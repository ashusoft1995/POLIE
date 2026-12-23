"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FileText, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { Form, FormGroup, FormInput, LocationInput, FormSelect, FormTextarea, FormCheckbox, FormButton } from "@/components/forms";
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
import SubmissionConfirmationModal from "@/components/ui/SubmissionConfirmationModal";
import EvidenceImagePicker, { type EvidenceImageUpload } from "@/components/forms/EvidenceImagePicker";
import FormStepIndicator from "@/components/forms/FormStepIndicator";
import FormReviewSummary from "@/components/forms/FormReviewSummary";
import { validateFields } from "@/lib/hooks/useFormValidation";

const initialValues = {
  reporterName: "",
  reporterPhone: "",
  reporterEmail: "",
  incidentType: "",
  vehicleType: "",
  vehicleColor: "",
  licensePlate: "",
  driverDescription: "",
  injuredCount: "0",
  fatalitiesCount: "0",
  policeNotified: false,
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
  injuredCount: (v: string) => !Number.isInteger(Number(v)) || Number(v) < 0 ? "Enter a valid injury count" : null,
  fatalitiesCount: (v: string) => !Number.isInteger(Number(v)) || Number(v) < 0 ? "Enter a valid fatality count" : null,
  policeNotified: () => null,
  description: (v: string) => !v || v.trim().length < 30 ? "Please describe the incident (min 30 chars)" : null,
  incidentLocation: (v: string) => !v ? "Location is required" : null,
  incidentDate: (v: string) => {
    if (!v) return "Date is required";
    if (Number.isNaN(new Date(v).getTime())) return "Enter a valid incident date";
    if (new Date(v).getTime() > Date.now()) return "Incident date cannot be in the future";
    return null;
  },
};

const stepFields: Array<Array<keyof typeof initialValues>> = [
  ["reporterName", "reporterPhone", "reporterEmail"],
  ["incidentType", "vehicleType", "vehicleColor", "licensePlate", "driverDescription", "injuredCount", "fatalitiesCount", "policeNotified", "description", "incidentLocation", "incidentDate"],
  [],
];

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
  const [step, setStep] = useState(0);
  const [evidenceImages, setEvidenceImages] = useState<EvidenceImageUpload[]>([]);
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
      vehicleColor: data.vehicleColor,
      vehiclePlateNumber: data.licensePlate,
      driverDescription: data.driverDescription,
      description: data.description,
      location: data.incidentLocation,
      incidentDate: data.incidentDate.length === 16 ? `${data.incidentDate}:00` : data.incidentDate,
      injuredCount: Number(data.injuredCount),
      fatalitiesCount: Number(data.fatalitiesCount),
      policeNotified: data.policeNotified,
      evidenceImages: evidenceImages.map(({ fileName, contentType, dataUrl }) => ({
        fileName,
        contentType,
        dataUrl,
      })),
    });
    if (!result?.reportNumber) throw new Error("The server did not return a reference number.");
    return result.reportNumber;
  }, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      setEvidenceImages([]);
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
    if (step < 2) {
      continueForm();
      return;
    }
    if (!validateForm()) {
      showError(localizeUiLabel("Please fix the highlighted fields", lang));
      return;
    }
    await submit(values);
  }

  function continueForm() {
    const fields = stepFields[step];
    fields.forEach(setFieldTouched);
    if (Object.keys(validateFields(values, validationRules, fields)).length > 0) {
      showError(localizeUiLabel("Please fix the highlighted fields", lang));
      return;
    }
    setStep(current => Math.min(current + 1, 2));
  }

  return (
    <>
    <div className="max-w-5xl mx-auto pb-8 space-y-8">
      <div className="flex items-center justify-between gap-3">
        <Link href="/citizen" className="inline-flex items-center gap-1 text-xs text-[var(--slate)] hover:text-[var(--green)] transition-colors">
          <ArrowLeft size={13} /> Back to Services
        </Link>
        {!showForm && (
          <button onClick={() => { resetForm(); setEvidenceImages([]); setStep(0); setShowForm(true); }} className="btn-primary text-sm">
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

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Report Traffic Incident" size="sm" accent="blue">
        <Form onSubmit={handleFormSubmit} layout="single" compact>
          <FormStepIndicator currentStep={step} steps={["Your information", "Incident details", "Review & submit"]} />
          {step === 0 && (
          <FormGroup title="Your Information" twoColumn className="!space-y-3 !p-3">
            <FormInput label="Full Name" required value={values.reporterName} onChange={(e) => setFieldValue("reporterName", e.target.value)} onBlur={() => setFieldTouched("reporterName")} error={touched.reporterName ? errors.reporterName : undefined} />
            <FormInput label="Phone" required type="tel" value={values.reporterPhone} onChange={(e) => setFieldValue("reporterPhone", e.target.value)} onBlur={() => setFieldTouched("reporterPhone")} error={touched.reporterPhone ? errors.reporterPhone : undefined} />
            <FormInput label="Email (optional)" type="email" value={values.reporterEmail} onChange={(e) => setFieldValue("reporterEmail", e.target.value)} onBlur={() => setFieldTouched("reporterEmail")} error={touched.reporterEmail ? errors.reporterEmail : undefined} />
          </FormGroup>
          )}

          {step === 1 && (
            <>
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
            <FormInput label="Vehicle Color (optional)" value={values.vehicleColor} onChange={(e) => setFieldValue("vehicleColor", e.target.value)} />
            <FormInput label="License Plate" required value={values.licensePlate} onChange={(e) => setFieldValue("licensePlate", e.target.value)} onBlur={() => setFieldTouched("licensePlate")} error={touched.licensePlate ? errors.licensePlate : undefined} />
            <LocationInput required value={values.incidentLocation} onChange={(value) => setFieldValue("incidentLocation", value)} onBlur={() => setFieldTouched("incidentLocation")} error={touched.incidentLocation ? errors.incidentLocation : undefined} />
            <FormTextarea label="Driver Description" required rows={2} value={values.driverDescription} onChange={(e) => setFieldValue("driverDescription", e.target.value)} onBlur={() => setFieldTouched("driverDescription")} error={touched.driverDescription ? errors.driverDescription : undefined} className="col-span-2" />
            <FormTextarea label="Description (min 30 chars)" required rows={3} value={values.description} onChange={(e) => setFieldValue("description", e.target.value)} onBlur={() => setFieldTouched("description")} error={touched.description ? errors.description : undefined} className="col-span-2" />
            <FormInput label="Number injured" required type="number" min={0} step={1} value={values.injuredCount} onChange={(e) => setFieldValue("injuredCount", e.target.value)} onBlur={() => setFieldTouched("injuredCount")} error={touched.injuredCount ? errors.injuredCount : undefined} />
            <FormInput label="Number of fatalities" required type="number" min={0} step={1} value={values.fatalitiesCount} onChange={(e) => setFieldValue("fatalitiesCount", e.target.value)} onBlur={() => setFieldTouched("fatalitiesCount")} error={touched.fatalitiesCount ? errors.fatalitiesCount : undefined} />
            <FormCheckbox label="Police already notified" checked={values.policeNotified} onChange={(e) => setFieldValue("policeNotified", e.target.checked)} className="col-span-2" />
          </FormGroup>

          <EvidenceImagePicker images={evidenceImages} onChange={setEvidenceImages} />
            </>
          )}

          {step === 2 && (
            <FormReviewSummary sections={[
              { title: "Your Information", fields: [
                { label: "Full Name", value: values.reporterName },
                { label: "Phone", value: values.reporterPhone },
                { label: "Email", value: values.reporterEmail },
              ] },
              { title: "Incident Details", fields: [
                { label: "Incident Type", value: values.incidentType },
                { label: "Incident Date", value: values.incidentDate },
                { label: "Vehicle Type", value: values.vehicleType },
                { label: "Vehicle Color", value: values.vehicleColor },
                { label: "License Plate", value: values.licensePlate },
                { label: "Location", value: values.incidentLocation },
                { label: "Driver Description", value: values.driverDescription },
                { label: "Description", value: values.description },
                { label: "Number injured", value: values.injuredCount },
                { label: "Number of fatalities", value: values.fatalitiesCount },
                { label: "Police notified", value: values.policeNotified ? "Yes" : "No" },
                { label: "Evidence Photos", value: evidenceImages.length ? `${evidenceImages.length} attached` : "None" },
              ] },
            ]} />
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-secondary text-center text-sm">{localizeUiLabel("Cancel", lang)}</button>
            {step > 0 && <button type="button" onClick={() => setStep(current => current - 1)} className="btn-secondary text-sm">{localizeUiLabel("Back", lang)}</button>}
            {step < 2
              ? <button type="button" onClick={continueForm} className="btn-primary bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700">{localizeUiLabel("Continue", lang)}</button>
              : <FormButton fullWidth size="md" state={state} loadingText="Submitting…" className="!bg-[#2563EB] hover:!bg-[#1D4ED8]"><FileText size={16} />Submit Report</FormButton>}
          </div>
        </Form>
      </Modal>

      {!showForm && (
        <div className="hidden" />
      )}
    </div>
    <SubmissionConfirmationModal
      isOpen={submitted}
      title="Traffic Report Submitted"
      message="Your traffic report has been received."
      reference={caseNumber}
      onClose={() => setSubmitted(false)}
      onNew={() => { setSubmitted(false); resetForm(); setEvidenceImages([]); setStep(0); setShowForm(true); }}
      newLabel="New Report"
    />
    </>
  );
}
