"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import Modal from "@/components/ui/modal";

interface SubmissionConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  referenceLabel?: string;
  reference: string;
  pin: string;
  onClose: () => void;
  onNew: () => void;
  newLabel?: string;
}

export default function SubmissionConfirmationModal({
  isOpen,
  title,
  message,
  referenceLabel = "Reference Number",
  reference,
  pin,
  onClose,
  onNew,
  newLabel = "New Submission",
}: SubmissionConfirmationModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm" accent="green">
      <div className="text-center">
        <CheckCircle2 size={40} className="mx-auto mb-3 text-emerald-600" />
        <p className="mb-4 text-sm text-[var(--slate)]">{message}</p>

        <div className="mb-2 rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-3">
          <p className="mb-1 text-xs uppercase tracking-wide text-[var(--muted)]">{referenceLabel}</p>
          <p className="font-mono text-2xl font-extrabold text-[var(--navy)]">{reference}</p>
        </div>

        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <p className="mb-1 text-xs uppercase tracking-wide text-[var(--muted)]">Track PIN</p>
          <p className="font-mono text-2xl font-extrabold tracking-[0.3em] text-emerald-700 dark:text-emerald-300">{pin}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">Use this PIN with your reference number to track this submission.</p>
        </div>

        <div className="flex gap-2">
          <Link href="/citizen" className="btn-secondary flex-1 text-center text-sm">Back</Link>
          <button onClick={onNew} className="btn-primary flex-1 text-sm">{newLabel}</button>
        </div>
      </div>
    </Modal>
  );
}
