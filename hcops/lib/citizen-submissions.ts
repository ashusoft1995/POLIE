"use client";

import { useEffect, useState } from "react";
import type { Submission } from "@/components/formSections";
import type { SubmissionStatusType } from "@/components/formSections";

export type CitizenService = "crime" | "traffic" | "missing" | "nomination";

type StoredSubmission = Submission & { service: CitizenService };

const BASE_STORAGE_KEY = "hcops_citizen_submissions";
const CHANGE_EVENT = "hcops-citizen-submissions-change";

function getCitizenStorageKey(): string {
  try {
    const user = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
    const scope = encodeURIComponent(
      user.id?.toString() || user.email?.trim().toLowerCase() || user.username?.trim() || "citizen"
    );
    return `${BASE_STORAGE_KEY}:${scope}`;
  } catch {
    return `${BASE_STORAGE_KEY}:citizen`;
  }
}

function readStoredSubmissions(): StoredSubmission[] {
  try {
    const key = getCitizenStorageKey();
    const stored = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(stored)
      ? stored.filter((entry): entry is StoredSubmission =>
          entry &&
          typeof entry.id === "string" &&
          typeof entry.title === "string" &&
          typeof entry.createdAt === "string" &&
          ["crime", "traffic", "missing", "nomination"].includes(entry.service)
        )
      : [];
  } catch (error) {
    console.error("Unable to read citizen submission history.", error);
    return [];
  }
}

export function saveCitizenSubmission(
  service: CitizenService,
  submission: Omit<StoredSubmission, "service">
) {
  try {
    const submissions = readStoredSubmissions();
    localStorage.setItem(
      getCitizenStorageKey(),
      JSON.stringify([{ ...submission, service }, ...submissions.filter((item) => item.id !== submission.id)])
    );
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.error("Unable to save citizen submission history.", error);
  }
}

export function useCitizenSubmissions(service?: CitizenService) {
  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);

  useEffect(() => {
    const refresh = () => {
      setSubmissions(
        readStoredSubmissions().filter((submission) => !service || submission.service === service)
      );
    };

    refresh();
    window.addEventListener(CHANGE_EVENT, refresh);
    return () => window.removeEventListener(CHANGE_EVENT, refresh);
  }, [service]);

  return submissions;
}

export function toSubmissionStatuses(submissions: Submission[]): SubmissionStatusType[] {
  return submissions
    .filter((submission): submission is Submission & { caseNumber: string } => Boolean(submission.caseNumber))
    .map((submission) => ({
      caseNumber: submission.caseNumber,
      title: submission.title,
      status: submission.status === "approved" || submission.status === "rejected"
        ? submission.status
        : "submitted",
      submittedDate: submission.createdAt,
      lastUpdated: submission.updatedAt || submission.createdAt,
    }));
}
