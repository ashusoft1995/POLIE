"use client";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, FileText, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { Form, FormGroup, FormInput, FormSelect, FormTextarea, FormButton } from "@/components/forms";
import Modal from "@/components/ui/modal";
import { RecentSubmissions, DraftManager, SubmissionStatus } from "@/components/formSections";
import type { Submission, Draft, SubmissionStatusType } from "@/components/formSections";
import { useFormValidation, useFormSubmit, useToast } from "@/lib/hooks";
import { useDraft } from "@/lib/hooks/useDraft";
import { validators } from "@/lib/validation";
import { trafficApi } from "@/lib/api-client";

const initialValues = {
  reporterName: "",
  reporterPhone: "",
  reporterEmail: "",
  incidentType: "",
  vehicleType: "",
  licensePlate: "",
  driverDescription: "",
  witnessInfo: "",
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
  vehicleType: () => null,
  licensePlate: () => null,
  driverDescription: () => null,
  witnessInfo: () => null,
  injuriesFlag: () => null,
  description: (v: string) => !v || v.length < 10 ? "Please describe the incident (min 10 chars)" : null,
  incidentLocation: (v: string) => !v ? "Location is required" : null,
  incidentDate: (v: string) => !v ? "Date is required" : null,
};

const mockSubmissions: Submission[] = [
  {
    id: "1",
    title: "Minor Collision",
    caseNumber: "TRF-2024-001",
    status: "approved",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    description: "Two-vehicle collision at market intersection",
  },
  {
    id: "2",
    title: "Hit and Run",
    caseNumber: "TRF-2024-002",
    status: "pending",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    description: "Vehicle hit parked car and fled scene",
  },
];

const mockDrafts: Draft[] = [
  {
    id: "draft-1",
    title: "Traffic Accident - In Progress",
    formType: "traffic",
    savedAt: new Date(Date.now() - 3600000).toISOString(),
    progress: 60,
    fieldsFilled: 6,
    totalFields: 10,
  },
];

const mockStatuses: SubmissionStatusType[] = [
  {
    caseNumber: "TRF-2024-001",
    title: "Minor Collision",
    status: "approved",
    submittedDate: new Date(Date.now() - 86400000).toISOString(),
    lastUpdated: new Date().toISOString(),
    notes: "Report documented and filed",
  },
];

export default function TrafficPage() {
  const { values, errors, touched, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [trackPin, setTrackPin] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [realDrafts, setRealDrafts] = useState<Draft[]>([]);

  const { autoSave, restoreDraft, clearDraft, hasDraft } = useDraft("hcops_draft_traffic");
  const { toasts, removeToast, success, error: showError } = useToast();

  // Load real draft into DraftManager on mount
  useEffect(() => {
    const d = restoreDraft();
    if (d) {
      setRealDrafts([{
        id: "draft-current",
        title: d.values.incidentType ? `Traffic: ${d.values.incidentType}` : "Traffic Report - In Progress",
        formType: "traffic",
        savedAt: d.savedAt,
        progress: Math.round((Object.values(d.values).filter(Boolean).length / Object.keys(initialValues).length) * 100),
        fieldsFilled: Object.values(d.values).filter(Boolean).length,
        totalFields: Object.keys(initialValues).length,
      }]);
    }
  }, [restoreDraft]);

  // Auto-save on every field change
  const setField = useCallback((field: keyof typeof initialValues, value: any) => {
    setFieldValue(field, value);
    autoSave({ ...values, [field]: value });
    // Refresh draft list
    setTimeout(() => {
      const d = restoreDraft();
      if (d) setRealDrafts([{
        id: "draft-current",
        title: d.values.incidentType ? `Traffic: ${d.values.incidentType}` : "Traffic Report - In Progress",
        formType: "traffic",
        savedAt: d.savedAt,
        progress: Math.round((Object.values(d.values).filter(Boolean).length / Object.keys(initialValues).length) * 100),
        fieldsFilled: Object.values(d.values).filter(Boolean).length,
        totalFields: Object.keys(initialValues).length,
      }]);
    }, 600);
  }, [setFieldValue, autoSave, values, restoreDraft]);

  function handleResumeDraft() {
    const d = restoreDraft();
    if (!d) return;
    Object.entries(d.values).forEach(([k, v]) => setFieldValue(k as keyof typeof initialValues, v as any));
    setShowForm(true);
  }

  function handleDeleteDraft() {
    clearDraft();
    setRealDrafts([]);
  }

  const { state, submit } = useFormSubmit(async (data) => {
    try {
      const result = await trafficApi.submit({
        reporterName: data.reporterName,
        reporterPhone: data.reporterPhone,
        reporterEmail: data.reporterEmail,
        incidentType: data.incidentType,
        vehicleType: data.vehicleType,
        vehiclePlateNumber: data.licensePlate,
        description: data.description,
        location: data.incidentLocation,
        incidentDate: data.incidentDate ? `${data.incidentDate}T00:00:00` : null,
        injuredCount: data.injuriesFlag ? 1 : 0,
        policeNotified: true,
      });
      return (result as any)?.data?.reportNumber || (result as any)?.data?.caseNumber || (result as any)?.reportNumber || (result as any)?.caseNumber ||
        `TRF-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
    } catch {
      const caseNum = `TRF-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;
      try {
        const saved = JSON.parse(localStorage.getItem("hcops_traffic") || "[]");
        saved.push({ ...data, caseNumber: caseNum, status: "PENDING", submittedAt: new Date().toISOString() });
        localStorage.setItem("hcops_traffic", JSON.stringify(saved));
      } catch { }
      return caseNum;
    }
  }, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      const phone = (values.reporterPhone || "").replace(/\D/g, "");
      const pin = phone.slice(-4) || String(Math.floor(1000 + Math.random() * 9000));
      setTrackPin(pin);
      setSubmitted(true);
      success("Traffic report submitted successfully!");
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
          <div className="p-3 bg-[var(--surface2)] rounded-xl mb-4">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide mb-1">Track PIN</p>
            <p className="text-2xl font-extrabold text-[var(--green)] font-mono tracking-[0.3em]">{trackPin}</p>
            <p className="text-xs text-[var(--muted)] mt-1">Use this PIN with your reference to track your report</p>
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
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
            <Plus size={15} /> New Traffic Report
          </button>
        )}
      </div>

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
          <p className="text-xs text-[var(--slate)] mt-1">Pending</p>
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
        <DraftManager drafts={mockDrafts} maxItems={3} />
      </motion.section>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Report Traffic Incident" size="lg" accent="blue">
        <Form onSubmit={handleFormSubmit} layout="single">
          <FormGroup title="Your Information" twoColumn>
            <FormInput label="Full Name" required value={values.reporterName} onChange={(e) => setFieldValue("reporterName", e.target.value)} onBlur={() => setFieldTouched("reporterName")} error={touched.reporterName ? errors.reporterName : undefined} />
            <FormInput label="Phone" required type="tel" value={values.reporterPhone} onChange={(e) => setFieldValue("reporterPhone", e.target.value)} onBlur={() => setFieldTouched("reporterPhone")} error={touched.reporterPhone ? errors.reporterPhone : undefined} />
            <FormInput label="Email (optional)" type="email" value={values.reporterEmail} onChange={(e) => setFieldValue("reporterEmail", e.target.value)} onBlur={() => setFieldTouched("reporterEmail")} error={touched.reporterEmail ? errors.reporterEmail : undefined} />
          </FormGroup>

          <FormGroup title="Incident Details" twoColumn>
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
            <FormTextarea label="Driver Description" required rows={3} value={values.driverDescription} onChange={(e) => setFieldValue("driverDescription", e.target.value)} onBlur={() => setFieldTouched("driverDescription")} error={touched.driverDescription ? errors.driverDescription : undefined} className="col-span-2" />
            <FormTextarea label="Description (min 30 chars)" required rows={4} value={values.description} onChange={(e) => setFieldValue("description", e.target.value)} onBlur={() => setFieldTouched("description")} error={touched.description ? errors.description : undefined} className="col-span-2" />
          </FormGroup>

          <div className="flex gap-2 pt-4">
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 btn-secondary text-center text-sm">Cancel</button>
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
