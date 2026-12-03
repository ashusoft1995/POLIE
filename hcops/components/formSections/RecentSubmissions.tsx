"use client";
import { motion } from "framer-motion";
import { Clock, CheckCircle2, AlertCircle, Eye, Download, FileText, Trash2 } from "lucide-react";

export interface Submission {
  id: string;
  title: string;
  caseNumber?: string;
  status: "draft" | "submitted" | "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt?: string;
  description?: string;
  data?: Record<string, any>;
}

interface RecentSubmissionsProps {
  submissions: Submission[];
  onView?: (submission: Submission) => void;
  onDelete?: (id: string) => void;
  onDownload?: (submission: Submission) => void;
  title?: string;
  emptyMessage?: string;
  maxItems?: number;
}

const statusConfig = {
  draft: { icon: FileText, color: "gray", label: "Draft", bg: "bg-gray-50" },
  submitted: { icon: CheckCircle2, color: "green", label: "Submitted", bg: "bg-green-50" },
  pending: { icon: Clock, color: "yellow", label: "Pending Review", bg: "bg-yellow-50" },
  approved: { icon: CheckCircle2, color: "green", label: "Approved", bg: "bg-green-50" },
  rejected: { icon: AlertCircle, color: "red", label: "Rejected", bg: "bg-red-50" },
};

export default function RecentSubmissions({
  submissions,
  onView,
  onDelete,
  onDownload,
  title = "Recent Submissions",
  emptyMessage = "No submissions yet",
  maxItems = 5,
}: RecentSubmissionsProps) {
  const displayItems = submissions.slice(0, maxItems);

  if (displayItems.length === 0) {
    return (
      <div className="card p-8 text-center">
        <FileText size={32} className="mx-auto text-[var(--muted)] mb-2 opacity-50" />
        <p className="text-sm text-[var(--slate)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-[var(--navy)] uppercase tracking-wide">
        {title}
      </h3>

      {displayItems.map((submission, idx) => {
        const statusInfo = statusConfig[submission.status];
        const StatusIcon = statusInfo.icon;
        const submittedDate = new Date(submission.createdAt);
        const formattedDate = submittedDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        const formattedTime = submittedDate.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        });

        return (
          <motion.div
            key={submission.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`${statusInfo.bg} rounded-xl p-4 border border-[var(--border)] hover:border-[var(--navy)] transition-all`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className={`w-9 h-9 rounded-lg bg-${statusInfo.color}-100 flex items-center justify-center shrink-0`}>
                  <StatusIcon size={18} className={`text-${statusInfo.color}-600`} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[var(--navy)] truncate">
                    {submission.title}
                  </p>
                  {submission.caseNumber && (
                    <p className="text-xs font-mono text-[var(--green)] mt-0.5">
                      Case: {submission.caseNumber}
                    </p>
                  )}
                  <p className="text-xs text-[var(--slate)] mt-0.5">
                    {formattedDate} at {formattedTime}
                  </p>
                  <span className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-semibold rounded bg-${statusInfo.color}-100 text-${statusInfo.color}-700`}>
                    {statusInfo.label}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {onView && (
                  <button
                    onClick={() => onView(submission)}
                    title="View"
                    className="p-1.5 rounded-lg text-[var(--slate)] hover:bg-white hover:text-[var(--navy)] transition-colors"
                  >
                    <Eye size={16} />
                  </button>
                )}
                {onDownload && submission.status !== "draft" && (
                  <button
                    onClick={() => onDownload(submission)}
                    title="Download"
                    className="p-1.5 rounded-lg text-[var(--slate)] hover:bg-white hover:text-[var(--navy)] transition-colors"
                  >
                    <Download size={16} />
                  </button>
                )}
                {onDelete && submission.status === "draft" && (
                  <button
                    onClick={() => onDelete(submission.id)}
                    title="Delete"
                    className="p-1.5 rounded-lg text-[var(--slate)] hover:bg-white hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}

      {submissions.length > maxItems && (
        <p className="text-xs text-[var(--slate)] text-center pt-2">
          Showing {maxItems} of {submissions.length} submissions
        </p>
      )}
    </div>
  );
}
