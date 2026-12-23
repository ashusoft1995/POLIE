"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { Form, FormGroup, FormInput, FormSelect, FormTextarea, FormCheckbox, FormButton } from "@/components/forms";
import Modal from "@/components/ui/modal";
import { RecentSubmissions, DraftManager, SubmissionStatus } from "@/components/formSections";
import { useFormValidation, useFormSubmit, useLocalDrafts, useToast } from "@/lib/hooks";
import { validators } from "@/lib/validation";
import { missingPersonApi } from "@/lib/api-client";
import { refreshCitizenSubmissions, toSubmissionStatuses, useCitizenSubmissions } from "@/lib/citizen-submissions";
import SubmissionConfirmationModal from "@/components/ui/SubmissionConfirmationModal";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";
import EvidenceImagePicker, { type EvidenceImageUpload } from "@/components/forms/EvidenceImagePicker";
import FormStepIndicator from "@/components/forms/FormStepIndicator";
import FormReviewSummary from "@/components/forms/FormReviewSummary";
import { validateFields } from "@/lib/hooks/useFormValidation";

const initialValues = {
  reporterName: "",
  reporterPhone: "",
  reporterRelation: "",
  missingName: "",
  age: "",
  gender: "",
  height: "",
  weight: "",
  lastSeenLocation: "",
  lastSeenDate: "",
  physicalDescription: "",
  lastSeenWearing: "",
  distinguishingFeatures: "",
  medicalConditions: "",
  isCritical: false,
};

function getLastSeenDateMax() {
  const date = new Date();
  date.setDate(date.getDate() - 2);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

const validationRules = {
  reporterName: (v: string) => validators.name(v),
  reporterPhone: (v: string) => validators.phone(v),
  reporterRelation: (v: string) => !v ? "Relation is required" : null,
  missingName: (v: string) => validators.name(v),
  age: (v: string) => {
    const age = Number(v);
    if (!v) return "Age is required";
    if (!Number.isInteger(age) || age < 1 || age >= 100) return "Age must be a whole number between 1 and 99";
    return null;
  },
  gender: (v: string) => !v ? "Gender is required" : null,
  height: (v: string) => v && (!Number.isFinite(Number(v)) || Number(v) <= 0) ? "Enter a valid height" : null,
  weight: (v: string) => v && (!Number.isFinite(Number(v)) || Number(v) <= 0) ? "Enter a valid weight" : null,
  lastSeenLocation: (v: string) => !v ? "Last seen location is required" : null,
  lastSeenDate: (v: string) => {
    if (!v) return "Last seen date is required";
    const selectedDate = new Date(`${v}T00:00:00`).getTime();
    if (Number.isNaN(selectedDate)) return "Enter a valid last seen date";
    return selectedDate > Date.now() - 48 * 60 * 60 * 1000
      ? "Last seen date must be at least 48 hours ago"
      : null;
  },
  physicalDescription: (v: string) => v.length < 20 ? "Description must be at least 20 characters" : null,
  distinguishingFeatures: (v: string) => !v ? "Distinguishing features are required" : null,
};

const stepFields: Array<Array<keyof typeof initialValues>> = [
  ["reporterName", "reporterPhone", "reporterRelation"],
  ["missingName", "age", "gender", "height", "weight", "lastSeenLocation", "lastSeenDate", "physicalDescription", "lastSeenWearing", "distinguishingFeatures", "medicalConditions", "isCritical"],
  [],
];

export default function MissingPersonPage() {
  const { lang } = useTheme();
  const { values, errors, touched, setValues, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState(0);
  const [evidenceImages, setEvidenceImages] = useState<EvidenceImageUpload[]>([]);
  const {
    submissions,
    loading: submissionsLoading,
    error: submissionsError,
    retry: retrySubmissions,
  } = useCitizenSubmissions("missing");
  const statuses = toSubmissionStatuses(submissions);

  const { success, error: showError } = useToast();
  const { drafts, saveDraft, resumeDraft, deleteDraft, clearDraft, startNew } =
    useLocalDrafts("missing_person", "Missing Person Report", Object.keys(initialValues).length, values, setValues, showForm);

  const { state, submit } = useFormSubmit(async (data) => {
    const result = await missingPersonApi.submit({
      reporterName: data.reporterName,
      reporterPhone: data.reporterPhone,
      reporterRelationship: data.reporterRelation,
      missingPersonName: data.missingName,
      missingPersonAge: data.age ? parseInt(data.age) : null,
      gender: data.gender,
      height: data.height ? Number(data.height) : null,
      weight: data.weight ? Number(data.weight) : null,
      lastSeenLocation: data.lastSeenLocation,
      lastSeenDate: data.lastSeenDate ? `${data.lastSeenDate}T00:00:00` : null,
      physicalDescription: data.physicalDescription,
      lastSeenWearing: data.lastSeenWearing,
      circumstances: data.distinguishingFeatures,
      medicalConditions: data.medicalConditions,
      isCritical: data.isCritical,
      evidenceImages: evidenceImages.map(({ fileName, contentType, dataUrl }) => ({
        fileName,
        contentType,
        dataUrl,
      })),
    });
    const caseNum = result?.caseNumber;
    if (!caseNum) throw new Error("The server did not return a reference number.");
    return caseNum;
  }, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      setEvidenceImages([]);
      refreshCitizenSubmissions();
      clearDraft();
      setSubmitted(true);
      success(localizeUiLabel("Missing person report submitted!", lang));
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
          <button onClick={() => { startNew(); resetForm(); setEvidenceImages([]); setStep(0); setShowForm(true); }} className="btn-primary text-sm">
            <Plus size={15} /> Report Missing Person
          </button>
        )}
      </div>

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
          <p className="text-2xl font-extrabold text-green-600">{submissions.filter((s) => ["found_safe", "found_deceased"].includes(s.status)).length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Found</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-yellow-600">{submissions.filter((s) => ["pending", "under_review", "investigating"].includes(s.status)).length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Searching</p>
        </motion.div>
      </div>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Case Status</h2>
        <SubmissionStatus submissions={statuses} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Reports</h2>
        <RecentSubmissions submissions={submissions} maxItems={5} emptyMessage={submissionsLoading ? "Loading submissions…" : "No submissions yet"} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Continue Working</h2>
        <DraftManager drafts={drafts} onEdit={(draft) => { resumeDraft(draft); setShowForm(true); }} onDelete={deleteDraft} maxItems={3} />
      </motion.section>

      <Modal isOpen={showForm} onClose={() => { saveDraft(); setShowForm(false); }} title="Report Missing Person" size="sm" accent="green">
        <Form onSubmit={handleFormSubmit} layout="single" compact>
          <FormStepIndicator currentStep={step} steps={["Your information", "Missing person details", "Review & submit"]} />
          {step === 0 && (
          <FormGroup title="Your Information" twoColumn className="!space-y-3 !p-3">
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
          )}

          {step === 1 && (
            <>
          <FormGroup title="Missing Person Details" twoColumn className="!space-y-3 !p-3">
            <FormInput label="Missing Person Name" required value={values.missingName} onChange={(e) => setFieldValue("missingName", e.target.value)} onBlur={() => setFieldTouched("missingName")} error={touched.missingName ? errors.missingName : undefined} />
            <FormInput label="Age" required type="number" min={1} max={99} step={1} value={values.age} onChange={(e) => setFieldValue("age", e.target.value)} onBlur={() => setFieldTouched("age")} error={touched.age ? errors.age : undefined} />
            <FormSelect label="Gender" required value={values.gender} onChange={(e) => setFieldValue("gender", e.target.value)} onBlur={() => setFieldTouched("gender")} error={touched.gender ? errors.gender : undefined}>
              <option value="">Select…</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </FormSelect>
            <FormInput label="Height (optional, cm)" type="number" min={1} step={0.1} value={values.height} onChange={(e) => setFieldValue("height", e.target.value)} onBlur={() => setFieldTouched("height")} error={touched.height ? errors.height : undefined} />
            <FormInput label="Weight (optional, kg)" type="number" min={1} step={0.1} value={values.weight} onChange={(e) => setFieldValue("weight", e.target.value)} onBlur={() => setFieldTouched("weight")} error={touched.weight ? errors.weight : undefined} />
            <FormInput label="Last Seen Date" required type="date" max={getLastSeenDateMax()} value={values.lastSeenDate} onChange={(e) => setFieldValue("lastSeenDate", e.target.value)} onBlur={() => setFieldTouched("lastSeenDate")} error={touched.lastSeenDate ? errors.lastSeenDate : undefined} />
            <FormInput label="Last Seen Location" required value={values.lastSeenLocation} onChange={(e) => setFieldValue("lastSeenLocation", e.target.value)} onBlur={() => setFieldTouched("lastSeenLocation")} error={touched.lastSeenLocation ? errors.lastSeenLocation : undefined} className="col-span-2" />
            <FormTextarea label="Physical Description (min 20 chars)" required rows={3} value={values.physicalDescription} onChange={(e) => setFieldValue("physicalDescription", e.target.value)} onBlur={() => setFieldTouched("physicalDescription")} error={touched.physicalDescription ? errors.physicalDescription : undefined} className="col-span-2" />
            <FormTextarea label="Clothing last seen wearing (optional)" rows={2} value={values.lastSeenWearing} onChange={(e) => setFieldValue("lastSeenWearing", e.target.value)} className="col-span-2" />
            <FormTextarea label="Distinguishing Features" required rows={2} value={values.distinguishingFeatures} onChange={(e) => setFieldValue("distinguishingFeatures", e.target.value)} onBlur={() => setFieldTouched("distinguishingFeatures")} error={touched.distinguishingFeatures ? errors.distinguishingFeatures : undefined} className="col-span-2" />
            <FormTextarea label="Medical conditions (optional)" rows={2} value={values.medicalConditions} onChange={(e) => setFieldValue("medicalConditions", e.target.value)} className="col-span-2" />
            <FormCheckbox label="Critical case — immediate attention needed" checked={values.isCritical} onChange={(e) => setFieldValue("isCritical", e.target.checked)} className="col-span-2" />
          </FormGroup>

          <EvidenceImagePicker images={evidenceImages} onChange={setEvidenceImages} />
            </>
          )}

          {step === 2 && (
            <FormReviewSummary sections={[
              { title: "Your Information", fields: [
                { label: "Your Name", value: values.reporterName },
                { label: "Your Phone", value: values.reporterPhone },
                { label: "Your Relation", value: values.reporterRelation },
              ] },
              { title: "Missing Person Details", fields: [
                { label: "Name", value: values.missingName },
                { label: "Age", value: values.age },
                { label: "Gender", value: values.gender },
                { label: "Height (cm)", value: values.height },
                { label: "Weight (kg)", value: values.weight },
                { label: "Last Seen Location", value: values.lastSeenLocation },
                { label: "Last Seen Date", value: values.lastSeenDate },
                { label: "Physical Description", value: values.physicalDescription },
                { label: "Last Seen Wearing", value: values.lastSeenWearing },
                { label: "Distinguishing Features", value: values.distinguishingFeatures },
                { label: "Medical Conditions", value: values.medicalConditions },
                { label: "Critical", value: values.isCritical ? "Yes" : "No" },
                { label: "Evidence Photos", value: evidenceImages.length ? `${evidenceImages.length} attached` : "None" },
              ] },
            ]} />
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <button type="button" onClick={() => { saveDraft(); success(localizeUiLabel("Draft saved", lang)); }} className="btn-secondary text-sm">{localizeUiLabel("Save Draft", lang)}</button>
            <button type="button" onClick={() => { saveDraft(); setShowForm(false); }} className="flex-1 btn-secondary text-center text-sm">{localizeUiLabel("Cancel", lang)}</button>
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
      title="Missing Person Report Submitted"
      message="Your missing person report has been received."
      reference={caseNumber}
      onClose={() => setSubmitted(false)}
      onNew={() => { setSubmitted(false); resetForm(); setEvidenceImages([]); setStep(0); setShowForm(true); }}
      newLabel="New Report"
    />
    </>
  );
}
