"use client";
import { motion } from "framer-motion";
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  FileText,
  ArrowRight,
} from "lucide-react";

export interface SubmissionStatusData {
  caseNumber: string;
  title: string;
  status: "submitted" | "under_review" | "approved" | "rejected" | "action_required";
  submittedDate: string;
  lastUpdated: string;
  notes?: string;
  nextSteps?: string;
  estimatedCompletion?: string;
}

// Keep old name as alias for backward compatibility
export type SubmissionStatus = SubmissionStatusData;

interface SubmissionStatusProps {
  submissions: SubmissionStatusData[];
  onViewDetails?: (caseNumber: string) => void;
}

const statusConfig = {
  submitted: {
    icon: Clock,
    color: "blue",
    label: "Submitted",
    description: "Your report has been received",
  },
  under_review: {
    icon: FileText,
    color: "yellow",
    label: "Under Review",
    description: "Police are reviewing your report",
  },
  approved: {
    icon: CheckCircle2,
    color: "green",
    label: "Approved",
    description: "Report has been approved",
  },
  rejected: {
    icon: XCircle,
    color: "red",
    label: "Rejected",
    description: "Report requires revision",
  },
  action_required: {
    icon: AlertCircle,
    color: "orange",
    label: "Action Required",
    description: "You need to provide more information",
  },
};

export default function SubmissionStatus({
  submissions,
  onViewDetails,
}: SubmissionStatusProps) {
  if (submissions.length === 0) {
    return (
      <div className="card p-6 text-center">
        <FileText size={32} className="mx-auto text-[var(--muted)] mb-2 opacity-50" />
        <p className="text-sm text-[var(--slate)]">No submission status to display</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-[var(--navy)] uppercase tracking-wide">
        Your Cases
      </h3>

      {submissions.map((submission, idx) => {
        const statusInfo =
          statusConfig[submission.status as keyof typeof statusConfig];
        const StatusIcon = statusInfo.icon;
        const updatedDate = new Date(submission.lastUpdated);
        const formattedUpdate = updatedDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });

        return (
          <motion.div
            key={submission.caseNumber}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.08 }}
            className="card p-4 border-l-4"
            style={{
              borderLeftColor: `var(--${statusInfo.color})`,
              backgroundColor: `color-mix(in srgb, var(--${statusInfo.color}) 5%, transparent)`,
            }}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-start gap-3 flex-1">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: `color-mix(in srgb, var(--${statusInfo.color}) 10%, transparent)`,
                  }}
                >
                  <StatusIcon size={20} style={{ color: `var(--${statusInfo.color})` }} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[var(--navy)]">
                        {submission.title}
                      </p>
                      <p className="text-xs font-mono text-[var(--slate)] mt-0.5">
                        {submission.caseNumber}
                      </p>
                    </div>
                    <span
                      className="px-2 py-1 rounded text-[10px] font-semibold shrink-0"
                      style={{
                        backgroundColor: `color-mix(in srgb, var(--${statusInfo.color}) 15%, transparent)`,
                        color: `var(--${statusInfo.color})`,
                      }}
                    >
                      {statusInfo.label}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--slate)] mt-2">
                    {statusInfo.description}
                  </p>

                  {submission.notes && (
                    <p className="text-xs text-[var(--charcoal)] mt-2 p-2 bg-[var(--surface2)] rounded">
                      <span className="font-semibold">Note:</span> {submission.notes}
                    </p>
                  )}

                  {submission.nextSteps && (
                    <p className="text-xs text-[var(--charcoal)] mt-2 flex items-start gap-2">
                      <ArrowRight size={12} className="mt-0.5 shrink-0" />
                      <span>
                        <span className="font-semibold">Next Step:</span> {submission.nextSteps}
                      </span>
                    </p>
                  )}

                  <p className="text-[10px] text-[var(--muted)] mt-2">
                    Last updated: {formattedUpdate}
                    {submission.estimatedCompletion && (
                      <>
                        {" • "}
                        Est. completion:{" "}
                        {new Date(submission.estimatedCompletion).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </>
                    )}
                  </p>
                </div>
              </div>

              {onViewDetails && (
                <motion.button
                  whileHover={{ x: 3 }}
                  onClick={() => onViewDetails(submission.caseNumber)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white shrink-0"
                  style={{
                    backgroundColor: `var(--${statusInfo.color})`,
                  }}
                >
                  View
                </motion.button>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
