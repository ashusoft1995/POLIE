"use client";

import { useEffect, useState } from "react";
import type { Submission } from "@/components/formSections";
import type { SubmissionStatusType } from "@/components/formSections";
import { citizenReportsApi, type CitizenReportStatus } from "@/lib/api-client";

export type CitizenService = "crime" | "traffic" | "missing" | "nomination" | "other";

type CitizenSubmission = Submission & { service: CitizenService };

const CHANGE_EVENT = "hcops-citizen-submissions-change";

const REPORT_STATUS: Record<string, Submission["status"]> = {
  PENDING: "pending",
  UNDER_REVIEW: "under_review",
  ASSIGNED: "assigned",
  INVESTIGATING: "investigating",
  PENDING_COURT: "pending_court",
  UNDER_INVESTIGATION: "investigating",
  ACTIVE: "under_review",
  APPROVED: "approved",
  AWARDED: "awarded",
  RESOLVED: "resolved",
  CLOSED: "closed",
  FOUND_SAFE: "found_safe",
  FOUND_DECEASED: "found_deceased",
  REJECTED: "rejected",
};

function getService(type: string): CitizenService {
  const normalized = type.toLowerCase();
  if (normalized.includes("crime")) return "crime";
  if (normalized.includes("traffic")) return "traffic";
  if (normalized.includes("missing")) return "missing";
  if (normalized.includes("nomination")) return "nomination";
  return "other";
}

function mapReport(report: CitizenReportStatus): CitizenSubmission {
  if (!report.referenceNumber || !report.type || !report.status || !report.submittedAt) {
    throw new Error("The server returned an invalid submission record.");
  }
  const status = REPORT_STATUS[report.status.toUpperCase()];
  if (!status) {
    throw new Error(`The server returned an unsupported report status: ${report.status}.`);
  }

  return {
    id: report.referenceNumber,
    title: report.type,
    caseNumber: report.referenceNumber,
    status,
    createdAt: report.submittedAt,
    updatedAt: report.submittedAt,
    service: getService(report.type),
  };
}

export function refreshCitizenSubmissions() {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useCitizenSubmissions(service?: CitizenService) {
  const [submissions, setSubmissions] = useState<CitizenSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryNumber, setRetryNumber] = useState(0);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      setLoading(true);
      try {
        const reports = await citizenReportsApi.getMine();
        if (!Array.isArray(reports)) {
          throw new Error("The server returned an invalid submission history.");
        }
        const mapped = reports.map(mapReport).filter((report) => !service || report.service === service);
        if (active) {
          setSubmissions(mapped);
          setError(null);
        }
      } catch (cause) {
        if (active) {
          const status = typeof cause === "object" && cause !== null && "status" in cause
            ? cause.status
            : undefined;
          setError(
            status === 401 || status === 403
              ? "Sign in with your citizen account to view your submissions."
              : cause instanceof Error
                ? cause.message
                : "Unable to load your submissions. Please try again.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void refresh();
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("focus", refresh);
    const refreshTimer = window.setInterval(refresh, 30_000);
    return () => {
      active = false;
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("focus", refresh);
      window.clearInterval(refreshTimer);
    };
  }, [retryNumber, service]);

  return {
    submissions,
    loading,
    error,
    retry: () => setRetryNumber((count) => count + 1),
  };
}

export function toSubmissionStatuses(submissions: Submission[]): SubmissionStatusType[] {
  return submissions
    .filter((submission): submission is Submission & { caseNumber: string } => Boolean(submission.caseNumber))
    .map((submission) => ({
      caseNumber: submission.caseNumber,
      title: submission.title,
      status: submission.status === "draft" ? "submitted" : submission.status,
      submittedDate: submission.createdAt,
      lastUpdated: submission.updatedAt || submission.createdAt,
    }));
}
