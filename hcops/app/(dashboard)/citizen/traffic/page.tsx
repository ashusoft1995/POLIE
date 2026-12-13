"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { Form, FormGroup, FormInput, FormSelect, FormTextarea, FormButton } from "@/components/forms";
import Modal from "@/components/ui/modal";
import { RecentSubmissions, DraftManager, SubmissionStatus } from "@/components/formSections";
import { useFormValidation, useFormSubmit, useLocalDrafts, useToast } from "@/lib/hooks";
import { validators } from "@/lib/validation";
import { trafficApi } from "@/lib/api-client";
import { saveCitizenSubmission, toSubmissionStatuses, useCitizenSubmissions } from "@/lib/citizen-submissions";
import SubmissionConfirmationModal from "@/components/ui/SubmissionConfirmationModal";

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
  vehicleType: (v: string) => !v ? "Vehicle type is required" : null,
  licensePlate: (v: string) => !v ? "License plate is required" : null,
  driverDescription: (v: string) => !v ? "Driver description is required" : null,
  witnessInfo: () => null,
  injuriesFlag: () => null,
  description: (v: string) => !v || v.length < 10 ? "Please describe the incident (min 10 chars)" : null,
  incidentLocation: (v: string) => !v ? "Location is required" : null,
  incidentDate: (v: string) => !v ? "Date is required" : null,
};

export default function TrafficPage() {
  const { values, errors, touched, setValues, setFieldValue, setFieldTouched, validateForm, resetForm } =
    useFormValidation(initialValues, validationRules);

  const [submitted, setSubmitted] = useState(false);
  const [caseNumber, setCaseNumber] = useState("");
  const [trackPin, setTrackPin] = useState("");
  const [showForm, setShowForm] = useState(false);
  const submissions = useCitizenSubmissions("traffic");
  const statuses = toSubmissionStatuses(submissions);

  const { success, error: showError } = useToast();
  const { drafts, saveDraft, resumeDraft, deleteDraft, clearDraft, startNew } =
    useLocalDrafts("traffic", "Traffic Incident", Object.keys(initialValues).length, values, setValues, showForm);

  const { state, submit } = useFormSubmit(async (data) => {
    const result = await trafficApi.submit({
      reporterName: data.reporterName,
      reporterPhone: data.reporterPhone,
      reporterEmail: data.reporterEmail,
      incidentType: data.incidentType,
      vehicleType: data.vehicleType,
      vehiclePlateNumber: data.licensePlate,
      description: [data.description, data.driverDescription && `Driver description: ${data.driverDescription}`]
        .filter(Boolean)
        .join("\n\n"),
      location: data.incidentLocation,
      incidentDate: data.incidentDate || null,
      injuredCount: data.injuriesFlag ? 1 : 0,
      policeNotified: true,
    });
    const caseNum = result?.reportNumber;
    if (!caseNum) throw new Error("The server did not return a reference number.");
    return caseNum;
  }, {
    onSuccess: (caseNum) => {
      setCaseNumber(caseNum);
      saveCitizenSubmission("traffic", {
        id: caseNum,
        title: `Traffic incident: ${values.incidentType}`,
        caseNumber: caseNum,
        status: "pending",
        createdAt: new Date().toISOString(),
        description: values.incidentLocation,
      });
      const phone = (values.reporterPhone || "").replace(/\D/g, "");
      const pin = phone.slice(-4) || String(Math.floor(1000 + Math.random() * 9000));
      setTrackPin(pin);
      try {
        const saved = JSON.parse(localStorage.getItem("hcops_traffic") || "[]");
        const idx = saved.findIndex((r: { caseNumber?: string }) => r.caseNumber === caseNum);
        if (idx >= 0) saved[idx].pin = pin;
        else saved.push({ caseNumber: caseNum, pin, status: "PENDING" });
        localStorage.setItem("hcops_traffic", JSON.stringify(saved));
      } catch { }
      clearDraft();
      setSubmitted(true);
      success("Traffic report submitted successfully!");
      setShowForm(false);
    },
    onError: (err) => {
      showError(err.message || "Failed to submit report.");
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

  return (
    <>
    <div className="max-w-5xl mx-auto pb-8 space-y-8">
      <div className="flex items-center justify-between gap-3">
        <Link href="/citizen" className="inline-flex items-center gap-1 text-xs text-[var(--slate)] hover:text-[var(--green)] transition-colors">
          <ArrowLeft size={13} /> Back to Services
        </Link>
        {!showForm && (
          <button onClick={() => { startNew(); resetForm(); setShowForm(true); }} className="btn-primary text-sm">
            <Plus size={15} /> New Traffic Report
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-[var(--navy)]">{submissions.length}</p>
          <p className="text-xs text-[var(--slate)] mt-1">Total Reports</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-green-600">
            {submissions.filter((s) => s.status === "approved").length}
          </p>
          <p className="text-xs text-[var(--slate)] mt-1">Approved</p>
        </motion.div>
        <motion.div whileHover={{ y: -2 }} className="card p-4 text-center">
          <p className="text-2xl font-extrabold text-yellow-600">
            {submissions.filter((s) => s.status === "pending").length}
          </p>
          <p className="text-xs text-[var(--slate)] mt-1">Pending</p>
        </motion.div>
      </div>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Case Status</h2>
        <SubmissionStatus submissions={statuses} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Your Reports</h2>
        <RecentSubmissions submissions={submissions} maxItems={5} />
      </motion.section>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-3">
        <h2 className="text-lg font-bold text-[var(--slate)]">Continue Working</h2>
        <DraftManager drafts={drafts} onEdit={(draft) => { resumeDraft(draft); setShowForm(true); }} onDelete={deleteDraft} maxItems={3} />
      </motion.section>

      <Modal isOpen={showForm} onClose={() => { saveDraft(); setShowForm(false); }} title="Report Traffic Incident" size="lg" accent="green">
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
            <button type="button" onClick={() => { saveDraft(); success("Draft saved"); }} className="btn-secondary text-sm">Save Draft</button>
            <button type="button" onClick={() => { saveDraft(); setShowForm(false); }} className="flex-1 btn-secondary text-center text-sm">Cancel</button>
            <FormButton fullWidth size="lg" state={state} loadingText="Submitting…"><FileText size={16} />Submit Report</FormButton>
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
      pin={trackPin}
      onClose={() => setSubmitted(false)}
      onNew={() => { setSubmitted(false); resetForm(); setShowForm(true); }}
      newLabel="New Report"
    />
    </>
  );
}
