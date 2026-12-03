/**
 * Form Section Components
 * Reusable sections for form pages displaying submissions, drafts, and status
 */

export { default as RecentSubmissions } from "./RecentSubmissions";
export type { Submission } from "./RecentSubmissions";

export { default as DraftManager } from "./DraftManager";
export type { Draft } from "./DraftManager";

export { default as SubmissionStatus } from "./SubmissionStatus";
// Export the data interface under a distinct name to avoid clash with the component
export type { SubmissionStatusData as SubmissionStatusType } from "./SubmissionStatus";
