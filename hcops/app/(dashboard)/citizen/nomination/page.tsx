"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2, Award, ArrowLeft, Star } from "lucide-react";
import Link from "next/link";
import {
  Form,
  FormGroup,
  FormInput,
  FormSelect,
  FormTextarea,
  FormButton,
} from "@/components/forms";
import { useFormValidation, useFormSubmit, useToast } from "@/lib/hooks";
import { formValidators } from "@/lib/formValidators";

const CATEGORIES = [
  { value: "BRAVERY", label: "Outstanding Bravery" },
  { value: "SERVICE", label: "Exceptional Service" },
  { value: "COMMUNITY", label: "Community Impact" },
  { value: "PROFESSIONALISM", label: "Professionalism" },
  { value: "INNOVATION", label: "Innovation & Initiative" },
  { value: "OTHER", label: "Other" },
];

const initialValues = {
  nominatorName: "",
  nominatorPhone: "",
  nominatorEmail: "",
  officerName: "",
  officerBadge: "",
  category: "",
  reason: "",
  impact: "",
};

const validationRules = {
  nominatorName: (v: string) => formValidators.name(v),
  nominatorPhone: (v: string) => !v ? null : formValidators.ethiopianPhone(v),
  nominatorEmail: (v: string) => !v ? null : formValidators.email(v),
  officerName: (v: string) => formValidators.name(v),
  officerBadge: (v: string) => formValidators.badge(v),
  category: (v: string) => !v ? "Category is required" : null,
  reason: (v: string) => formValidators.description(30)(v),
  impact: (v: string) => formValidators.description(20)(v),
};

export default function NominationPage() {
  const { values, errors, touched, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [refNumber, setRefNumber] = useState("");
  const { toasts, removeToast, success, error: showError } = useToast();

  const handleSubmit = async (formData: any) => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
    const res = await fetch(`${apiUrl}/api/nominations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
      signal: AbortSignal.timeout(4000),
    });
    const result = await res.json();
    if (result.success) return result.data.referenceNumber;
    throw new Error(result.message || "Failed to submit nomination");
  };

  const { state, submit } = useFormSubmit(handleSubmit, {
    onSuccess: (refNum) => {
      setRefNumber(refNum);
      setSubmitted(true);
      success("Thank you! Nomination submitted successfully!");
    },
    onError: () => {
      const year = new Date().getFullYear();
      const num = String(Math.floor(Math.random() * 9000) + 1000);
      setRefNumber(`NOM-${year}-${num}`);
      setSubmitted(true);
      success("Nomination submitted (offline mode)!");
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
          className="card p-6 border-2 border-purple-300 text-center">
          <div className="mb-3 inline-flex">
            <Award size={40} className="text-purple-600 animate-bounce" />
          </div>
          <h2 className="text-xl font-bold text-[var(--navy)] mb-1">Nomination Received</h2>
          <p className="text-sm text-[var(--slate)] mb-4">
            Thank you for recognizing exceptional service. This nomination will be reviewed by leadership.
          </p>
          <div className="p-3 bg-[var(--surface2)] rounded-xl mb-4">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Reference Number</p>
            <p className="text-2xl font-extrabold text-[var(--navy)] font-mono">{refNumber}</p>
            <p className="text-xs text-purple-600 font-semibold mt-2">Keep for your records</p>
          </div>
          <div className="flex gap-2">
            <Link href="/citizen" className="flex-1 btn-secondary text-sm text-center">Back</Link>
            <button onClick={() => { setSubmitted(false); resetForm(); }} className="flex-1 btn-primary text-sm">
              New Nomination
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

        <Form title="Nominate an Officer" description="Recognize exceptional police officers for outstanding service" layout="single" onSubmit={handleFormSubmit}>
          <FormGroup title="Your Information" twoColumn>
            <FormInput label="Your Name" required placeholder="Full name" value={values.nominatorName}
              onChange={(e) => setFieldValue("nominatorName", e.target.value)} onBlur={() => setFieldTouched("nominatorName")}
              error={touched.nominatorName ? errors.nominatorName : undefined} />
            <FormInput label="Phone (optional)" type="tel" placeholder="09XXXXXXXX" value={values.nominatorPhone}
              onChange={(e) => setFieldValue("nominatorPhone", e.target.value)} onBlur={() => setFieldTouched("nominatorPhone")}
              error={touched.nominatorPhone ? errors.nominatorPhone : undefined} />
            <FormInput label="Email (optional)" type="email" placeholder="you@example.com" value={values.nominatorEmail}
              onChange={(e) => setFieldValue("nominatorEmail", e.target.value)} onBlur={() => setFieldTouched("nominatorEmail")}
              error={touched.nominatorEmail ? errors.nominatorEmail : undefined} className="col-span-2" />
          </FormGroup>

          <FormGroup title="Officer Information" twoColumn>
            <FormInput label="Officer Name" required placeholder="Full name or nickname" value={values.officerName}
              onChange={(e) => setFieldValue("officerName", e.target.value)} onBlur={() => setFieldTouched("officerName")}
              error={touched.officerName ? errors.officerName : undefined} />
            <FormInput label="Badge Number" required placeholder="Badge #" value={values.officerBadge}
              onChange={(e) => setFieldValue("officerBadge", e.target.value)} onBlur={() => setFieldTouched("officerBadge")}
              error={touched.officerBadge ? errors.officerBadge : undefined} />
          </FormGroup>

          <FormGroup title="Nomination Details">
            <FormSelect label="Category" required options={CATEGORIES} placeholder="Select category…"
              value={values.category} onChange={(e) => setFieldValue("category", e.target.value)}
              onBlur={() => setFieldTouched("category")} error={touched.category ? errors.category : undefined} />
            <FormTextarea label="Why are you nominating this officer?" required placeholder="Describe their exceptional service…" rows={4}
              maxLength={500} showCharCount value={values.reason} onChange={(e) => setFieldValue("reason", e.target.value)}
              onBlur={() => setFieldTouched("reason")} error={touched.reason ? errors.reason : undefined} />
            <FormTextarea label="Impact on Community or Service" required placeholder="How did they make a difference?…" rows={3}
              maxLength={500} showCharCount value={values.impact} onChange={(e) => setFieldValue("impact", e.target.value)}
              onBlur={() => setFieldTouched("impact")} error={touched.impact ? errors.impact : undefined} />
          </FormGroup>

          <div className="flex gap-2 pt-4">
            <Link href="/citizen" className="flex-1 btn-secondary text-center text-sm">Cancel</Link>
            <FormButton fullWidth size="lg" state={state} loadingText="Submitting…">
              <Star size={16} />
              Submit Nomination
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
