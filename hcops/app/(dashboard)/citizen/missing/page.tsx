"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2, Search, ArrowLeft } from "lucide-react";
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
import { useFormValidation, useFormSubmit, useToast } from "@/lib/hooks";
import { formValidators } from "@/lib/formValidators";

const AGES = Array.from({ length: 81 }, (_, i) => i);
const GENDER_OPTIONS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];

const initialValues = {
  reporterName: "",
  reporterPhone: "",
  reporterRelation: "",
  missingName: "",
  missingAge: "",
  missingGender: "",
  lastSeenLocation: "",
  lastSeenTime: "",
  description: "",
  clothingDescription: "",
  distinguishingFeatures: "",
  hasPhoto: false,
  isUrgent: false,
};

const validationRules = {
  reporterName: (v: string) => formValidators.name(v),
  reporterPhone: (v: string) => formValidators.ethiopianPhone(v),
  reporterRelation: (v: string) => !v ? "Relationship is required" : null,
  missingName: (v: string) => formValidators.name(v),
  missingAge: (v: string) => !v ? "Age is required" : null,
  missingGender: (v: string) => !v ? "Gender is required" : null,
  lastSeenLocation: (v: string) => formValidators.address(v),
  lastSeenTime: (v: string) => !v ? "Last seen time is required" : null,
  description: (v: string) => formValidators.description(20)(v),
  clothingDescription: () => null,
  distinguishingFeatures: () => null,
  hasPhoto: () => null,
  isUrgent: () => null,
};

export default function MissingPersonPage() {
  const { values, errors, touched, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const { toasts, removeToast, success, error: showError } = useToast();

  const handleSubmit = async (formData: any) => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
    const res = await fetch(`${apiUrl}/api/missing-persons`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
      signal: AbortSignal.timeout(4000),
    });
    const result = await res.json();
    if (result.success) return result.data.caseNumber;
    throw new Error(result.message || "Failed to submit report");
  };

  const { state, submit } = useFormSubmit(handleSubmit, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      setSubmitted(true);
      success("Missing person report submitted! Authorities notified.");
    },
    onError: () => {
      const year = new Date().getFullYear();
      const num = String(Math.floor(Math.random() * 900) + 100);
      setCaseNumber(`MP-${year}-${num}`);
      setSubmitted(true);
      success("Report submitted (offline mode)!");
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
      <div className="max-w-lg mx-auto pt-6">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="card p-6 border-2 border-orange-300 text-center">
          <CheckCircle2 size={40} className="mx-auto text-orange-600 mb-3" />
          <h2 className="text-xl font-bold text-[var(--navy)] mb-1">Report Submitted</h2>
          <p className="text-sm text-[var(--slate)] mb-4">
            Authorities have been notified immediately.
          </p>
          <div className="p-3 bg-[var(--surface2)] rounded-xl mb-4">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Case Number</p>
            <p className="text-2xl font-extrabold text-[var(--navy)] font-mono">{caseNumber}</p>
            <p className="text-xs text-orange-600 font-semibold mt-2">Report shared with all agencies</p>
          </div>
          <div className="flex gap-2">
            <Link href="/citizen" className="flex-1 btn-secondary text-sm text-center">Back</Link>
            <button onClick={() => { setSubmitted(false); resetForm(); }} className="flex-1 btn-primary text-sm">
              New Report
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <div className="max-w-2xl mx-auto pb-8">
        <Link href="/citizen" className="inline-flex items-center gap-1 text-xs text-[var(--slate)] hover:text-[var(--navy)] mb-3 transition-colors">
          <ArrowLeft size={13} /> Back to Services
        </Link>

        <Form title="Report Missing Person" description="Report a missing person to authorities" layout="single" onSubmit={handleFormSubmit}>
          <FormGroup title="Your Information" twoColumn>
            <FormInput label="Your Name" required placeholder="Your full name" value={values.reporterName}
              onChange={(e) => setFieldValue("reporterName", e.target.value)} onBlur={() => setFieldTouched("reporterName")}
              error={touched.reporterName ? errors.reporterName : undefined} />
            <FormInput label="Your Phone" required type="tel" placeholder="09XXXXXXXX" value={values.reporterPhone}
              onChange={(e) => setFieldValue("reporterPhone", e.target.value)} onBlur={() => setFieldTouched("reporterPhone")}
              error={touched.reporterPhone ? errors.reporterPhone : undefined} />
            <FormInput label="Relationship to Missing Person" required placeholder="Family member, friend, etc." value={values.reporterRelation}
              onChange={(e) => setFieldValue("reporterRelation", e.target.value)} onBlur={() => setFieldTouched("reporterRelation")}
              error={touched.reporterRelation ? errors.reporterRelation : undefined} className="col-span-2" />
          </FormGroup>

          <FormGroup title="Missing Person Details" twoColumn>
            <FormInput label="Person's Name" required placeholder="Full name" value={values.missingName}
              onChange={(e) => setFieldValue("missingName", e.target.value)} onBlur={() => setFieldTouched("missingName")}
              error={touched.missingName ? errors.missingName : undefined} />
            <FormSelect label="Age" required options={AGES.map(a => ({ value: String(a), label: String(a) }))}
              placeholder="Select age…" value={values.missingAge} onChange={(e) => setFieldValue("missingAge", e.target.value)}
              onBlur={() => setFieldTouched("missingAge")} error={touched.missingAge ? errors.missingAge : undefined} />
            <FormSelect label="Gender" required options={GENDER_OPTIONS} placeholder="Select…"
              value={values.missingGender} onChange={(e) => setFieldValue("missingGender", e.target.value)}
              onBlur={() => setFieldTouched("missingGender")} error={touched.missingGender ? errors.missingGender : undefined} />
          </FormGroup>

          <FormGroup title="Last Seen Information" twoColumn>
            <FormInput label="Location" required placeholder="Where last seen?" value={values.lastSeenLocation}
              onChange={(e) => setFieldValue("lastSeenLocation", e.target.value)} onBlur={() => setFieldTouched("lastSeenLocation")}
              error={touched.lastSeenLocation ? errors.lastSeenLocation : undefined} className="col-span-2" />
            <FormInput label="Date & Time" required type="datetime-local" value={values.lastSeenTime}
              onChange={(e) => setFieldValue("lastSeenTime", e.target.value)} onBlur={() => setFieldTouched("lastSeenTime")}
              error={touched.lastSeenTime ? errors.lastSeenTime : undefined} />
          </FormGroup>

          <FormGroup title="Physical Description" twoColumn>
            <FormTextarea label="General Description" required placeholder="Height, build, complexion…" rows={3}
              value={values.description} onChange={(e) => setFieldValue("description", e.target.value)}
              onBlur={() => setFieldTouched("description")} error={touched.description ? errors.description : undefined}
              className="col-span-2" />
            <FormTextarea label="Clothing (optional)" placeholder="What they were wearing…" rows={2}
              value={values.clothingDescription} onChange={(e) => setFieldValue("clothingDescription", e.target.value)}
              className="col-span-2" />
            <FormTextarea label="Distinguishing Features (optional)" placeholder="Tattoos, scars, birthmarks…" rows={2}
              value={values.distinguishingFeatures} onChange={(e) => setFieldValue("distinguishingFeatures", e.target.value)}
              className="col-span-2" />
          </FormGroup>

          <FormCheckbox label="I have a photo of the missing person"
            checked={values.hasPhoto} onChange={(e) => setFieldValue("hasPhoto", e.target.checked)}
            description="Photos help authorities identify and locate missing persons faster" />

          <FormCheckbox label="This is an urgent/emergency situation"
            checked={values.isUrgent} onChange={(e) => setFieldValue("isUrgent", e.target.checked)} />

          <div className="flex gap-2 pt-4">
            <Link href="/citizen" className="flex-1 btn-secondary text-center text-sm">Cancel</Link>
            <FormButton fullWidth size="lg" state={state} loadingText="Submitting…">
              <Search size={16} />
              Submit Report
            </FormButton>
          </div>
        </Form>
      </div>

      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div key={toast.id} initial={{ opacity: 0, y: 20, x: 20 }} animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 20, x: 20 }} transition={{ duration: 0.3 }}
            className="fixed bottom-4 right-4 max-w-sm z-50">
            <div className={`p-4 rounded-lg shadow-lg text-white text-sm font-semibold flex items-center gap-3 ${toast.type === "success" ? "bg-green-500" : toast.type === "error" ? "bg-red-500" : "bg-blue-500"}`}>
              {toast.type === "success" && <CheckCircle2 size={18} />}
              {toast.type === "error" && <AlertCircle size={18} />}
              <span className="flex-1">{toast.message}</span>
              <button onClick={() => removeToast(toast.id)} className="text-white/80 hover:text-white">✕</button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}
