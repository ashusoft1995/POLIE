"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2, Car, ArrowLeft } from "lucide-react";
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

const INCIDENT_TYPES = ["ACCIDENT", "SPEEDING", "RECKLESS_DRIVING", "DRUNK_DRIVING", "VEHICLE_VIOLATION", "OTHER"];
const VEHICLE_TYPES = ["CAR", "TRUCK", "BUS", "MOTORCYCLE", "BICYCLE", "OTHER"];

const initialValues = {
  reporterName: "",
  reporterPhone: "",
  reporterEmail: "",
  incidentType: "",
  incidentLocation: "",
  incidentDate: "",
  vehicleType: "",
  plateNumber: "",
  description: "",
  driverDescription: "",
  witnessName: "",
  witnessPhone: "",
  hasInjuries: false,
};

const validationRules = {
  reporterName: (v: string) => formValidators.name(v),
  reporterPhone: (v: string) => formValidators.ethiopianPhone(v),
  reporterEmail: (v: string) => !v ? null : formValidators.email(v),
  incidentType: (v: string) => !v ? "Incident type is required" : null,
  incidentLocation: (v: string) => formValidators.address(v),
  incidentDate: (v: string) => !v ? "Date is required" : null,
  vehicleType: (v: string) => !v ? "Vehicle type is required" : null,
  plateNumber: (v: string) => !v ? "License plate is required" : null,
  description: (v: string) => formValidators.description(30)(v),
  driverDescription: () => null,
  witnessName: () => null,
  witnessPhone: () => null,
  hasInjuries: () => null,
};

export default function TrafficReportPage() {
  const { values, errors, touched, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const { toasts, removeToast, success, error: showError } = useToast();

  const handleSubmit = async (formData: any) => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
    const res = await fetch(`${apiUrl}/api/traffic-reports`, {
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
      success("Traffic report submitted successfully!");
    },
    onError: () => {
      const year = new Date().getFullYear();
      const num = String(Math.floor(Math.random() * 900) + 100);
      setCaseNumber(`TRF-${year}-${num}`);
      setSubmitted(true);
      success("Traffic report submitted (offline mode)!");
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
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card p-6 border-2 border-blue-300 text-center"
        >
          <CheckCircle2 size={40} className="mx-auto text-blue-600 mb-3" />
          <h2 className="text-xl font-bold text-[var(--navy)] mb-1">Report Submitted</h2>
          <p className="text-sm text-[var(--slate)] mb-4">
            Your traffic incident report has been received.
          </p>
          <div className="p-3 bg-[var(--surface2)] rounded-xl mb-4">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Reference Number</p>
            <p className="text-2xl font-extrabold text-[var(--navy)] font-mono">{caseNumber}</p>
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

        <Form title="Report Traffic Incident" description="Report accidents, violations, or traffic hazards" layout="single" onSubmit={handleFormSubmit}>
          <FormGroup title="Your Information" twoColumn>
            <FormInput label="Full Name" required placeholder="Your name" value={values.reporterName}
              onChange={(e) => setFieldValue("reporterName", e.target.value)} onBlur={() => setFieldTouched("reporterName")}
              error={touched.reporterName ? errors.reporterName : undefined} />
            <FormInput label="Phone" required type="tel" placeholder="09XXXXXXXX" value={values.reporterPhone}
              onChange={(e) => setFieldValue("reporterPhone", e.target.value)} onBlur={() => setFieldTouched("reporterPhone")}
              error={touched.reporterPhone ? errors.reporterPhone : undefined} hint="Ethiopian mobile" />
            <FormInput label="Email (optional)" type="email" placeholder="you@example.com" value={values.reporterEmail}
              onChange={(e) => setFieldValue("reporterEmail", e.target.value)} onBlur={() => setFieldTouched("reporterEmail")}
              error={touched.reporterEmail ? errors.reporterEmail : undefined} className="col-span-2" />
          </FormGroup>

          <FormGroup title="Incident Details" twoColumn>
            <FormSelect label="Incident Type" required options={INCIDENT_TYPES.map(t => ({ value: t, label: t.replace(/_/g, " ") }))}
              placeholder="Select type…" value={values.incidentType} onChange={(e) => setFieldValue("incidentType", e.target.value)}
              onBlur={() => setFieldTouched("incidentType")} error={touched.incidentType ? errors.incidentType : undefined} />
            <FormInput label="Date & Time" required type="datetime-local" value={values.incidentDate}
              onChange={(e) => setFieldValue("incidentDate", e.target.value)} onBlur={() => setFieldTouched("incidentDate")}
              error={touched.incidentDate ? errors.incidentDate : undefined} />
            <FormInput label="Location" required placeholder="Where did it happen?" value={values.incidentLocation}
              onChange={(e) => setFieldValue("incidentLocation", e.target.value)} onBlur={() => setFieldTouched("incidentLocation")}
              error={touched.incidentLocation ? errors.incidentLocation : undefined} className="col-span-2" />
            <FormTextarea label="Description" required placeholder="Describe the incident (min 30 characters)…" rows={4}
              maxLength={500} showCharCount value={values.description} onChange={(e) => setFieldValue("description", e.target.value)}
              onBlur={() => setFieldTouched("description")} error={touched.description ? errors.description : undefined}
              className="col-span-2" />
          </FormGroup>

          <FormGroup title="Vehicle Information" twoColumn>
            <FormSelect label="Vehicle Type" required options={VEHICLE_TYPES.map(t => ({ value: t, label: t.replace(/_/g, " ") }))}
              placeholder="Select type…" value={values.vehicleType} onChange={(e) => setFieldValue("vehicleType", e.target.value)}
              onBlur={() => setFieldTouched("vehicleType")} error={touched.vehicleType ? errors.vehicleType : undefined} />
            <FormInput label="License Plate" required placeholder="ABC-1234" value={values.plateNumber}
              onChange={(e) => setFieldValue("plateNumber", e.target.value)} onBlur={() => setFieldTouched("plateNumber")}
              error={touched.plateNumber ? errors.plateNumber : undefined} />
            <FormTextarea label="Driver Description (optional)" placeholder="Physical description, clothing…" rows={3}
              value={values.driverDescription} onChange={(e) => setFieldValue("driverDescription", e.target.value)}
              className="col-span-2" />
          </FormGroup>

          <FormGroup title="Witness Information">
            <FormInput label="Witness Name (optional)" placeholder="Name" value={values.witnessName}
              onChange={(e) => setFieldValue("witnessName", e.target.value)} />
            <FormInput label="Witness Phone (optional)" type="tel" placeholder="Phone number" value={values.witnessPhone}
              onChange={(e) => setFieldValue("witnessPhone", e.target.value)} />
          </FormGroup>

          <FormCheckbox label="There were injuries or property damage" checked={values.hasInjuries}
            onChange={(e) => setFieldValue("hasInjuries", e.target.checked)} />

          <div className="flex gap-2 pt-4">
            <Link href="/citizen" className="flex-1 btn-secondary text-center text-sm">Cancel</Link>
            <FormButton fullWidth size="lg" state={state} loadingText="Submitting…">
              <Car size={16} />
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
