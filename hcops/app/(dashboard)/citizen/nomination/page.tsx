"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { Form, FormGroup, FormInput, FormSelect, FormTextarea, FormButton } from "@/components/forms";
import Modal from "@/components/ui/modal";
import { RecentSubmissions, DraftManager, SubmissionStatus } from "@/components/formSections";
import { useFormValidation, useFormSubmit, useLocalDrafts, useToast, useCitizenProfileDefaults } from "@/lib/hooks";
import { validators } from "@/lib/validation";
import { nominationApi } from "@/lib/api-client";
import { refreshCitizenSubmissions, toSubmissionStatuses, useCitizenSubmissions } from "@/lib/citizen-submissions";
import SubmissionConfirmationModal from "@/components/ui/SubmissionConfirmationModal";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";
import FormStepIndicator from "@/components/forms/FormStepIndicator";
import FormReviewSummary from "@/components/forms/FormReviewSummary";
import { validateFields } from "@/lib/hooks/useFormValidation";

const initialValues = {
  nominatorName: "",
  nominatorPhone: "",
  nominatorEmail: "",
  officerName: "",
  department: "",
  category: "",
  incidentDate: "",
  reason: "",
  impact: "",
};

const validationRules = {
  nominatorName: (v: string) => validators.name(v),
  nominatorPhone: (v: string) => validators.phone(v),
  nominatorEmail: (v: string) => !v ? null : validators.email(v),
  officerName: (v: string) => validators.name(v),
  department: (v: string) => !v ? "Department is required" : null,
  category: (v: string) => !v ? "Category is required" : null,
  incidentDate: (v: string) => {
    if (!v) return "Date of service is required";
    if (Number.isNaN(new Date(v).getTime())) return "Enter a valid date of service";
    if (new Date(v).getTime() > Date.now()) return "Date of service cannot be in the future";
    return null;
  },
  reason: (v: string) => v.length < 30 ? "Reason must be at least 30 characters" : null,
  impact: (v: string) => v.length < 20 ? "Impact must be at least 20 characters" : null,
};

const stepFields: Array<Array<keyof typeof initialValues>> = [
  ["nominatorName", "nominatorPhone", "nominatorEmail"],
  ["officerName", "department", "category", "incidentDate", "reason", "impact"],
  [],
];

const nominatorProfileFields = {
  nominatorName: "name",
  nominatorPhone: "phone",
  nominatorEmail: "email",
};

export default function NominationPage() {
  const { lang } = useTheme();
  const { values, errors, touched, setValues, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [profileDefaultsEnabled, setProfileDefaultsEnabled] = useState(false);
  useCitizenProfileDefaults(showForm, setValues, nominatorProfileFields, profileDefaultsEnabled);
  const [step, setStep] = useState(0);
  const {
    submissions,
    loading: submissionsLoading,
    error: submissionsError,
    retry: retrySubmissions,
  } = useCitizenSubmissions("nomination");
  const statuses = toSubmissionStatuses(submissions);

  const { success, error: showError } = useToast();
  const { drafts, saveDraft, resumeDraft, deleteDraft, clearDraft, startNew } =
    useLocalDrafts("nomination", "Officer Nomination", Object.keys(initialValues).length, values, setValues, showForm);

  const { state, submit } = useFormSubmit(async (data) => {
    const result = await nominationApi.submit({
      nominatorName: data.nominatorName,
      nominatorPhone: data.nominatorPhone,
      nominatorEmail: data.nominatorEmail,
      officerName: data.officerName,
      department: data.department,
      category: data.category,
      reason: `${data.reason}\n\nImpact:\n${data.impact}`,
      incidentDate: data.incidentDate.length === 16
        ? `${data.incidentDate}:00`
        : data.incidentDate,
    });
    const caseNum = result?.nominationNumber;
    if (!caseNum) throw new Error("The server did not return a reference number.");
    return caseNum;
  }, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      refreshCitizenSubmissions();
      clearDraft();
      setSubmitted(true);
      success(localizeUiLabel("Nomination submitted successfully!", lang));
      setShowForm(false);
    },
    onError: (err) => {
      showError(localizeUiLabel(err.message || "Failed to submit nomination.", lang));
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
          <button onClick={() => { startNew(); resetForm(); setStep(0); setProfileDefaultsEnabled(true); setShowForm(true); }} className="btn-primary text-sm">
            <Plus size={15} /> Nominate an Officer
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
          <p className="text-xs text-[var(--slate)] mt-1">Total Nominations</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-green-600">{submissions.filter((s) => ["approved", "awarded"].includes(s.status)).length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Approved</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-yellow-600">{submissions.filter((s) => s.status === "pending").length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Pending Review</p>
        </motion.div>
      </div>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Nominations</h2>
        <SubmissionStatus submissions={statuses} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Submissions</h2>
        <RecentSubmissions submissions={submissions} maxItems={5} emptyMessage={submissionsLoading ? "Loading submissions…" : "No submissions yet"} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Continue Working</h2>
        <DraftManager drafts={drafts} onEdit={(draft) => { setProfileDefaultsEnabled(false); resumeDraft(draft); setShowForm(true); }} onDelete={deleteDraft} maxItems={3} />
      </motion.section>

      <Modal isOpen={showForm} onClose={() => { saveDraft(); setProfileDefaultsEnabled(false); setShowForm(false); }} title="Nominate an Officer" size="sm" accent="green">
        <Form onSubmit={handleFormSubmit} layout="single" compact>
          <FormStepIndicator currentStep={step} steps={["Your information", "Nomination details", "Review & submit"]} />
          {step === 0 && (
          <FormGroup title="Your Information" twoColumn className="!space-y-3 !p-3">
            <FormInput label="Your Name" required value={values.nominatorName} onChange={(e) => setFieldValue("nominatorName", e.target.value)} onBlur={() => setFieldTouched("nominatorName")} error={touched.nominatorName ? errors.nominatorName : undefined} />
            <FormInput label="Your Phone" required type="tel" value={values.nominatorPhone} onChange={(e) => setFieldValue("nominatorPhone", e.target.value)} onBlur={() => setFieldTouched("nominatorPhone")} error={touched.nominatorPhone ? errors.nominatorPhone : undefined} />
            <FormInput label="Your Email" type="email" value={values.nominatorEmail} onChange={(e) => setFieldValue("nominatorEmail", e.target.value)} onBlur={() => setFieldTouched("nominatorEmail")} error={touched.nominatorEmail ? errors.nominatorEmail : undefined} hint="Optional" className="col-span-2" />
          </FormGroup>
          )}

          {step === 1 && (
          <FormGroup title="Officer Details" twoColumn className="!space-y-3 !p-3">
            <FormInput label="Officer Name" required value={values.officerName} onChange={(e) => setFieldValue("officerName", e.target.value)} onBlur={() => setFieldTouched("officerName")} error={touched.officerName ? errors.officerName : undefined} />
            <FormSelect label="Department" required value={values.department} onChange={(e) => setFieldValue("department", e.target.value)} onBlur={() => setFieldTouched("department")} error={touched.department ? errors.department : undefined}>
              <option value="">Select…</option>
              <option>CID</option>
              <option>Preventive</option>
              <option>Traffic</option>
              <option>HR</option>
              <option>Admin</option>
            </FormSelect>
            <FormSelect label="Category" required value={values.category} onChange={(e) => setFieldValue("category", e.target.value)} onBlur={() => setFieldTouched("category")} error={touched.category ? errors.category : undefined}>
              <option value="">Select…</option>
              <option value="BRAVERY">Bravery</option>
              <option value="PROFESSIONALISM">Professionalism</option>
              <option value="COMMUNITY_SERVICE">Community Service</option>
              <option value="EXCEPTIONAL_DUTY">Exceptional Duty</option>
              <option value="LIFE_SAVING">Life Saving</option>
              <option value="OTHER">Other</option>
            </FormSelect>
            <FormInput label="Date of Service" required type="datetime-local" value={values.incidentDate} onChange={(e) => setFieldValue("incidentDate", e.target.value)} onBlur={() => setFieldTouched("incidentDate")} error={touched.incidentDate ? errors.incidentDate : undefined} />
            <FormTextarea label="Reason (min 30 chars)" required rows={3} value={values.reason} onChange={(e) => setFieldValue("reason", e.target.value)} onBlur={() => setFieldTouched("reason")} error={touched.reason ? errors.reason : undefined} className="col-span-2" placeholder="Explain why this officer deserves recognition…" />
            <FormTextarea label="Impact (min 20 chars)" required rows={2} value={values.impact} onChange={(e) => setFieldValue("impact", e.target.value)} onBlur={() => setFieldTouched("impact")} error={touched.impact ? errors.impact : undefined} className="col-span-2" placeholder="Describe the impact of their actions…" />
          </FormGroup>
          )}

          {step === 2 && (
            <FormReviewSummary sections={[
              { title: "Your Information", fields: [
                { label: "Your Name", value: values.nominatorName },
                { label: "Your Phone", value: values.nominatorPhone },
                { label: "Your Email", value: values.nominatorEmail },
              ] },
              { title: "Nomination Details", fields: [
                { label: "Officer Name", value: values.officerName },
                { label: "Department", value: values.department },
                { label: "Category", value: values.category },
                { label: "Date of Service", value: values.incidentDate },
                { label: "Reason", value: values.reason },
                { label: "Impact", value: values.impact },
              ] },
            ]} />
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <button type="button" onClick={() => { saveDraft(); success(localizeUiLabel("Draft saved", lang)); }} className="btn-secondary text-sm">{localizeUiLabel("Save Draft", lang)}</button>
            <button type="button" onClick={() => { saveDraft(); setShowForm(false); }} className="flex-1 btn-secondary text-center text-sm">{localizeUiLabel("Cancel", lang)}</button>
            {step > 0 && <button type="button" onClick={() => setStep(current => current - 1)} className="btn-secondary text-sm">{localizeUiLabel("Back", lang)}</button>}
            {step < 2
              ? <button type="button" onClick={continueForm} className="btn-primary bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700">{localizeUiLabel("Continue", lang)}</button>
              : <FormButton fullWidth size="md" state={state} loadingText="Submitting…" className="!bg-[#2563EB] hover:!bg-[#1D4ED8]"><FileText size={16} />Submit Nomination</FormButton>}
          </div>
        </Form>
      </Modal>

      {!showForm && (
        <div className="hidden" />
      )}
    </div>
    <SubmissionConfirmationModal
      isOpen={submitted}
      title="Officer Nomination Submitted"
      message="Thank you for nominating an officer!"
      reference={caseNumber}
      onClose={() => setSubmitted(false)}
      onNew={() => { setSubmitted(false); resetForm(); setStep(0); setProfileDefaultsEnabled(true); setShowForm(true); }}
      newLabel="New Nomination"
    />
    </>
  );
}
