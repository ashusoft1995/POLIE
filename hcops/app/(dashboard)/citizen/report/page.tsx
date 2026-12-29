"use client";
import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import {
  Form,
  FormGroup,
  FormInput,
  LocationInput,
  FormSelect,
  FormTextarea,
  FormCheckbox,
  FormButton,
} from "@/components/forms";
import Modal from "@/components/ui/modal";
import { RecentSubmissions, DraftManager, SubmissionStatus } from "@/components/formSections";
import { useFormValidation, useFormSubmit, useLocalDrafts, useToast, useCitizenProfileDefaults } from "@/lib/hooks";
import { validators } from "@/lib/validation";
import { crimeReportApi } from "@/lib/api-client";
import { normalizeCrimeDescription, validateCrimeDescription } from "@/lib/crime-report-validation";
import { refreshCitizenSubmissions, toSubmissionStatuses, useCitizenSubmissions } from "@/lib/citizen-submissions";
import SubmissionConfirmationModal from "@/components/ui/SubmissionConfirmationModal";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";
import EvidenceImagePicker, { type EvidenceImageUpload } from "@/components/forms/EvidenceImagePicker";
import FormStepIndicator from "@/components/forms/FormStepIndicator";
import FormReviewSummary from "@/components/forms/FormReviewSummary";
import { validateFields } from "@/lib/hooks/useFormValidation";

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
  description: (v: string) => validateCrimeDescription(v).error,
  incidentLocation: (v: string) => !v ? "Location is required" : null,
  incidentDate: (v: string) => {
    if (!v) return "Date is required";
    if (Number.isNaN(new Date(v).getTime())) return "Enter a valid incident date";
    return new Date(v).getTime() > Date.now() ? "Incident date cannot be in the future" : null;
  },
  suspectDescription: () => null,
  isUrgent: () => null,
};

const stepFields: Array<Array<keyof typeof initialValues>> = [
  ["reporterName", "reporterPhone", "reporterEmail", "reporterAddress"],
  ["crimeType", "description", "incidentLocation", "incidentDate"],
  [],
];

const reporterProfileFields = {
  reporterName: "name",
  reporterPhone: "phone",
  reporterEmail: "email",
  reporterAddress: "address",
};

export default function CrimeReportPage() {
  const { lang } = useTheme();
  const { values, errors, touched, setValues, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [profileDefaultsEnabled, setProfileDefaultsEnabled] = useState(false);
  useCitizenProfileDefaults(showForm, setValues, reporterProfileFields, profileDefaultsEnabled);
  const [step, setStep] = useState(0);
  const [evidenceImages, setEvidenceImages] = useState<EvidenceImageUpload[]>([]);
  const [evidenceError, setEvidenceError] = useState("");
  const {
    submissions,
    loading: submissionsLoading,
    error: submissionsError,
    retry: retrySubmissions,
  } = useCitizenSubmissions("crime");
  const statuses = toSubmissionStatuses(submissions);
  const descriptionAssessment = validateCrimeDescription(values.description);

  const { toasts, success, error: showError } = useToast();
  const { drafts, saveDraft, resumeDraft, deleteDraft, clearDraft, startNew } =
    useLocalDrafts("crime_report", "Crime Report", Object.keys(initialValues).length, values, setValues, showForm);

  const handleSubmit = useCallback(
    async (formData: typeof initialValues) => {
      const result = await crimeReportApi.submit({
        ...formData,
        description: normalizeCrimeDescription(formData.description),
        incidentDate: formData.incidentDate.length === 16
          ? `${formData.incidentDate}:00`
          : formData.incidentDate,
        evidenceImages: evidenceImages.map(({ fileName, contentType, dataUrl }) => ({
          fileName,
          contentType,
          dataUrl,
        })),
      });
      if (!result?.caseNumber) throw new Error("The server did not return a reference number.");
      return result.caseNumber;
    },
    [evidenceImages]
  );

  const { state, submit } = useFormSubmit(handleSubmit, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      setEvidenceImages([]);
      refreshCitizenSubmissions();
      clearDraft();
      setSubmitted(true);
      success(localizeUiLabel("Crime report submitted successfully!", lang));
      setShowForm(false);
    },
      onError: (err) => {
        showError(localizeUiLabel(err.message || "Failed to submit report. Please try again.", lang));
      },
  });

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 2) {
      continueForm();
      return;
    }
    if (evidenceImages.length === 0) {
      setEvidenceError("Add at least one evidence photo.");
      showError(localizeUiLabel("Add at least one evidence photo.", lang));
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
    if (step === 1 && evidenceImages.length === 0) {
      setEvidenceError("Add at least one evidence photo.");
      showError(localizeUiLabel("Add at least one evidence photo.", lang));
      return;
    }
    setStep(current => Math.min(current + 1, 2));
  }

  return (
    <>
      <div className="max-w-5xl mx-auto pb-8 space-y-8">
      <div className="flex items-center justify-between mb-3">
        <Link href="/citizen" className="inline-flex items-center gap-1 text-xs text-[var(--slate)] hover:text-[var(--slate)] transition-colors">
          <ArrowLeft size={13} /> Back to Services
        </Link>
        {!showForm && (
          <button onClick={() => { startNew(); resetForm(); setEvidenceImages([]); setStep(0); setProfileDefaultsEnabled(true); setShowForm(true); }} className="btn-primary text-sm">
            <Plus size={16} /> New Crime Report
          </button>
        )}
      </div>

        {/* Stats */}
        {submissionsError && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            <span>{submissionsError}</span>
            <button onClick={retrySubmissions} className="shrink-0 font-semibold underline">Retry</button>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
            <p className="text-2xl font-extrabold text-[var(--navy)]">{submissions.length}</p>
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
              {submissions.filter((s) => s.status === "pending").length}
            </p>
            <p className="text-xs text-[var(--slate)] mt-1">Pending Review</p>
          </motion.div>
        </div>

        {/* Case Status Section */}
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--slate)]">Your Case Status</h2>
          <SubmissionStatus
            submissions={statuses}
          />
        </motion.section>

        {/* Recent Submissions Section */}
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--slate)]">Your Reports</h2>
          <RecentSubmissions
            submissions={submissions}
            maxItems={5}
            emptyMessage={submissionsLoading ? "Loading submissions…" : "No submissions yet"}
          />
        </motion.section>

        {/* Draft Section */}
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--slate)]">Continue Working</h2>
          <DraftManager
            drafts={drafts}
            onEdit={(draft) => { setProfileDefaultsEnabled(false); resumeDraft(draft); setShowForm(true); }}
            onDelete={deleteDraft}
            maxItems={3}
          />
        </motion.section>

        {/* Form Section */}
      <Modal isOpen={showForm} onClose={() => { saveDraft(); setProfileDefaultsEnabled(false); setShowForm(false); }} title="Report a New Crime" size="sm" accent="green">
        <Form onSubmit={handleFormSubmit} layout="single" compact>
              <FormStepIndicator currentStep={step} steps={["Your information", "Incident details", "Review & submit"]} />
              {step === 0 && (
              <FormGroup title="Your Information" twoColumn className="!space-y-3 !p-3">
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
              )}

              {step === 1 && (
                <>
              <FormGroup title="Incident Details" twoColumn className="!space-y-3 !p-3">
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
                <LocationInput
                  required
                  value={values.incidentLocation}
                  onChange={(value) => setFieldValue("incidentLocation", value)}
                  onBlur={() => setFieldTouched("incidentLocation")}
                  error={touched.incidentLocation ? errors.incidentLocation : undefined}
                />
                <FormTextarea
                  label="Description"
                  required
                  placeholder="Describe what happened in detail (min 20 characters)…"
                  rows={3}
                  value={values.description}
                  onChange={(e) => setFieldValue("description", e.target.value)}
                  onBlur={() => setFieldTouched("description")}
                  error={touched.description ? errors.description : undefined}
                  className="col-span-2"
                />
                {descriptionAssessment.requiresReview && !errors.description && (
                  <p className="col-span-2 -mt-2 text-xs text-amber-700" role="status">
                    This description looks unusual. Please check it; if it is accurate, it can still be submitted for staff review.
                  </p>
                )}
                <FormTextarea
                  label="Suspect Description (optional)"
                  placeholder="Physical description, clothing, vehicle…"
                  rows={2}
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

              <EvidenceImagePicker
                required
                error={evidenceError}
                images={evidenceImages}
                onChange={(images) => { setEvidenceImages(images); if (images.length) setEvidenceError(""); }}
              />
                </>
              )}

              {step === 2 && (
                <FormReviewSummary sections={[
                  { title: "Your Information", fields: [
                    { label: "Full Name", value: values.reporterName },
                    { label: "Phone", value: values.reporterPhone },
                    { label: "Email", value: values.reporterEmail },
                    { label: "Address", value: values.reporterAddress },
                  ] },
                  { title: "Incident Details", fields: [
                    { label: "Crime Type", value: values.crimeType.replace(/_/g, " ") },
                    { label: "Date & Time", value: values.incidentDate },
                    { label: "Location", value: values.incidentLocation },
                    { label: "Description", value: values.description },
                    { label: "Suspect Description", value: values.suspectDescription },
                    { label: "Evidence Photos", value: evidenceImages.length ? `${evidenceImages.length} attached` : "None" },
                  ] },
                ]} />
              )}

              <div className="flex flex-wrap gap-2 pt-2">
                <button type="button" onClick={() => { saveDraft(); success(localizeUiLabel("Draft saved", lang)); }} className="btn-secondary text-sm">
                  {localizeUiLabel("Save Draft", lang)}
                </button>
                <button
                  type="button"
                  onClick={() => { saveDraft(); setShowForm(false); }}
                  className="flex-1 btn-secondary text-center text-sm"
                >
                  {localizeUiLabel("Cancel", lang)}
                </button>
                {step > 0 && <button type="button" onClick={() => setStep(current => current - 1)} className="btn-secondary text-sm">{localizeUiLabel("Back", lang)}</button>}
                {step < 2
                  ? <button type="button" onClick={continueForm} className="btn-primary bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700">{localizeUiLabel("Continue", lang)}</button>
                  : <FormButton fullWidth size="md" state={state} loadingText="Submitting…" className="!bg-[#2563EB] hover:!bg-[#1D4ED8]">
                      <FileText size={16} />
                      Submit Report
                    </FormButton>}
              </div>
            </Form>
      </Modal>
      </div>

      <SubmissionConfirmationModal
        isOpen={submitted}
        title="Crime Report Submitted"
        message="Your crime report has been received by Hossana Police."
        referenceLabel="Case Number"
        reference={caseNumber}
        onClose={() => setSubmitted(false)}
        onNew={() => { setSubmitted(false); resetForm(); setEvidenceImages([]); setStep(0); setProfileDefaultsEnabled(true); setShowForm(true); }}
        newLabel="New Report"
      />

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
            {localizeUiLabel(toast.message, lang)}
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}
