"use client";
import { useState, useEffect, useCallback } from "react";
import { Check, X, Eye, FileText, Clock, CheckCircle, XCircle, Search } from "lucide-react";
import Modal from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { courtReferralApi } from "@/lib/api-client";

interface Referral {
  id: number;
  referralNumber: string;
  status: string;
  submittedAt: string;
  caseEntity: {
    caseNumber: string;
    title: string;
    caseType: string;
  };
  submittedByDetective: {
    fullName: string;
    badge: string;
  };
  investigationSummary: string;
  recommendedCharges: string;
  witnessDetails?: string;
  evidenceSummary?: string;
  courtSubmissionReceipt?: string;
  submittedByOfficerName?: string;
  submittedByOfficerBadge?: string;
  courtName?: string;
}

export default function PoliceHeadReferralsPage() {
  const { showToast } = useToast();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [search, setSearch] = useState("");
  const [approvalData, setApprovalData] = useState({
    approved: true,
    headRemarks: "",
    rejectionReason: "",
  });
  const [courtSubmission, setCourtSubmission] = useState({
    courtSubmissionReceipt: "",
    submittedByOfficerName: "",
    submittedByOfficerBadge: "",
    courtName: "",
  });

  const fetchReferrals = useCallback(async () => {
    try {
      const data = await courtReferralApi.getAll();
      setReferrals(data);
      const requestedReferralId = Number(new URLSearchParams(window.location.search).get("open"));
      const requestedReferral = data.find((referral: Referral) =>
        referral.id === requestedReferralId && referral.status === "PENDING_APPROVAL"
      );
      if (requestedReferral) {
        setSelectedReferral(requestedReferral);
        setIsModalOpen(true);
      }
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    fetchReferrals().catch(() => showToast("Unable to load court referrals from the server.", "error"));
  }, [fetchReferrals, showToast]);

  const handleApproval = async () => {
    if (!selectedReferral) return;
    if (!approvalData.headRemarks.trim()) { showToast("Please add your remarks", "error"); return; }
    if (!approvalData.approved && !approvalData.rejectionReason.trim()) { showToast("Please provide a rejection reason", "error"); return; }

    setLoading(true);
    try {
      const updatedReferral = await courtReferralApi.approve(selectedReferral.id, approvalData);
      setReferrals((items) => items.map((item) =>
        item.id === selectedReferral.id ? updatedReferral : item
      ));
      showToast(approvalData.approved ? "Referral approved successfully!" : "Referral rejected", "success");
      setIsApprovalModalOpen(false);
      setIsModalOpen(false);
      setApprovalData({ approved: true, headRemarks: "", rejectionReason: "" });
      try {
        setFetching(true);
        await fetchReferrals();
      } catch {
        showToast("Decision saved, but the referral list could not be refreshed.", "error");
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save the referral decision.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCourtSubmission = async () => {
    if (!selectedReferral) return;
    if (Object.values(courtSubmission).some((value) => !value.trim())) {
      showToast("Enter the court, receipt, and submitting officer details.", "error");
      return;
    }
    setLoading(true);
    try {
      await courtReferralApi.submitToCourt(selectedReferral.id, courtSubmission);
      showToast("Court submission recorded and case updated.", "success");
      setIsModalOpen(false);
      setCourtSubmission({
        courtSubmissionReceipt: "",
        submittedByOfficerName: "",
        submittedByOfficerBadge: "",
        courtName: "",
      });
      setFetching(true);
      await fetchReferrals();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not record court submission.", "error");
    } finally {
      setLoading(false);
    }
  };

  const pendingReferrals = referrals.filter((r) => r.status === "PENDING_APPROVAL");
  const approvedReferrals = referrals.filter((r) => r.status === "APPROVED");
  const rejectedReferrals = referrals.filter((r) => r.status === "REJECTED");
  const filteredReferrals = referrals.filter((referral) => {
    const query = search.trim().toLowerCase();
    return !query || [
      referral.referralNumber,
      referral.caseEntity.caseNumber,
      referral.caseEntity.title,
      referral.submittedByDetective.fullName,
    ].some((value) => value.toLowerCase().includes(query));
  });
  const visiblePendingReferrals = filteredReferrals.filter((referral) => referral.status === "PENDING_APPROVAL");

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING_APPROVAL: "bg-amber-100 text-amber-700 border-amber-200",
      APPROVED: "bg-green-100 text-green-700 border-green-200",
      REJECTED: "bg-red-100 text-red-700 border-red-200",
      SENT_TO_COURT: "bg-blue-100 text-blue-700 border-blue-200",
    };
    return (
      <span
        className={`px-2 py-1 text-xs font-semibold rounded-full border ${
          styles[status as keyof typeof styles] || "bg-gray-100 text-gray-700"
        }`}
      >
        {status.replace(/_/g, " ")}
      </span>
    );
  };

  return (
    <div className="space-y-5 p-3 sm:space-y-6 sm:p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Court Referrals Review
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Review and approve court referrals from detectives
        </p>
      </div>

      {/* Stats Cards */}
      <div className="police-head-kpis grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <Clock className="text-amber-600" size={24} />
            <div>
              <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">
                {pendingReferrals.length}
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-300">Pending</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="text-green-600" size={24} />
            <div>
              <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                {approvedReferrals.length}
              </p>
              <p className="text-sm text-green-700 dark:text-green-300">Approved</p>
            </div>
          </div>
        </div>

        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <XCircle className="text-red-600" size={24} />
            <div>
              <p className="text-2xl font-bold text-red-900 dark:text-red-100">
                {rejectedReferrals.length}
              </p>
              <p className="text-sm text-red-700 dark:text-red-300">Rejected</p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <FileText className="text-blue-600" size={24} />
            <div>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {referrals.length}
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">Total</p>
            </div>
          </div>
        </div>
      </div>

      <label className="flex min-h-11 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 dark:border-gray-700 dark:bg-gray-800">
        <Search size={15} className="shrink-0 text-gray-400" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search referral, case, or detective…"
          aria-label="Search court referrals"
          className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-white"
        />
        {search && (
          <button type="button" onClick={() => setSearch("")} aria-label="Clear referral search">
            <X size={15} className="text-gray-400" />
          </button>
        )}
      </label>

      {/* Pending Referrals */}
      {fetching ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800">
          Loading referrals…
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sm:p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Pending Approval ({pendingReferrals.length})
          </h2>
          {visiblePendingReferrals.length > 0 ? <div className="space-y-3">
            {visiblePendingReferrals.map((referral) => (
              <div
                key={referral.id}
                className="flex flex-col items-stretch justify-between gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50 sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-mono font-semibold text-blue-600 dark:text-blue-400">
                      {referral.referralNumber}
                    </span>
                    {getStatusBadge(referral.status)}
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {referral.caseEntity.caseNumber} - {referral.caseEntity.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Submitted by: {referral.submittedByDetective.fullName} (
                    {referral.submittedByDetective.badge}) •{" "}
                    {new Date(referral.submittedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedReferral(referral);
                    setIsModalOpen(true);
                  }}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 sm:w-auto"
                >
                  <Eye size={16} />
                  Review
                </button>
              </div>
            ))}
          </div> : <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-900/40 dark:text-gray-400">
            {pendingReferrals.length === 0 ? "No referrals are awaiting approval." : "No pending referrals match your search."}
          </p>}
        </div>
      )}

      {/* All Referrals */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sm:p-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          All Referrals
        </h2>
        {fetching ? (
          <div className="text-center py-12 text-gray-500">Loading referrals…</div>
        ) : filteredReferrals.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto mb-4 text-gray-400" size={48} />
            <p className="text-gray-600 dark:text-gray-400">
              {referrals.length === 0 ? "No referrals yet" : "No referrals match your search."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReferrals.map((referral) => (
              <div
                key={referral.id}
                className="flex flex-col items-stretch justify-between gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-mono font-semibold text-blue-600 dark:text-blue-400">
                      {referral.referralNumber}
                    </span>
                    {getStatusBadge(referral.status)}
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {referral.caseEntity.caseNumber} - {referral.caseEntity.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {referral.submittedByDetective.fullName} •{" "}
                    {new Date(referral.submittedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedReferral(referral);
                    setIsModalOpen(true);
                  }}
                  className="min-h-11 w-full rounded-lg px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-700 sm:w-auto"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Court Referral Details"
        size="lg"
      >
        {selectedReferral && (
          <div className="space-y-4">
            {/* Header Info */}
            <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-mono font-bold text-blue-600 dark:text-blue-400">
                  {selectedReferral.referralNumber}
                </span>
                {getStatusBadge(selectedReferral.status)}
              </div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {selectedReferral.caseEntity.caseNumber} -{" "}
                {selectedReferral.caseEntity.title}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Submitted by: {selectedReferral.submittedByDetective.fullName} (
                {selectedReferral.submittedByDetective.badge}) on{" "}
                {new Date(selectedReferral.submittedAt).toLocaleString()}
              </p>
            </div>

            {/* Investigation Summary */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Investigation Summary
              </label>
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
                {selectedReferral.investigationSummary}
              </div>
            </div>

            {/* Recommended Charges */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Recommended Charges
              </label>
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
                {selectedReferral.recommendedCharges}
              </div>
            </div>

            {/* Witness Details */}
            {selectedReferral.witnessDetails && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Witness Details
                </label>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
                  {selectedReferral.witnessDetails}
                </div>
              </div>
            )}

            {/* Evidence Summary */}
            {selectedReferral.evidenceSummary && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Evidence Summary
                </label>
                <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
                  {selectedReferral.evidenceSummary}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {selectedReferral.status === "PENDING_APPROVAL" && (
              <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center">
                <button
                  onClick={() => {
                    setApprovalData({ ...approvalData, approved: true });
                    setIsApprovalModalOpen(true);
                  }}
                  className="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <Check size={18} />
                  Approve
                </button>
                <button
                  onClick={() => {
                    setApprovalData({ ...approvalData, approved: false });
                    setIsApprovalModalOpen(true);
                  }}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <X size={18} />
                  Reject
                </button>
              </div>
            )}
            {selectedReferral.status === "APPROVED" && (
              <div className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white">Record Court Submission</h3>
                {([
                  ["courtName", "Court name"],
                  ["courtSubmissionReceipt", "Court receipt number"],
                  ["submittedByOfficerName", "Submitting officer name"],
                  ["submittedByOfficerBadge", "Submitting officer badge"],
                ] as const).map(([field, label]) => (
                  <label key={field} className="block text-xs font-semibold text-gray-600 dark:text-gray-300">
                    {label}
                    <input
                      value={courtSubmission[field]}
                      onChange={(event) => setCourtSubmission((current) => ({ ...current, [field]: event.target.value }))}
                      className="input mt-1 w-full"
                    />
                  </label>
                ))}
                <button type="button" disabled={loading} onClick={() => void handleCourtSubmission()} className="btn-primary w-full disabled:opacity-50">
                  Record sent to court
                </button>
              </div>
            )}
            {selectedReferral.status === "SENT_TO_COURT" && (
              <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                Submitted to {selectedReferral.courtName ?? "court"} · Receipt {selectedReferral.courtSubmissionReceipt ?? "recorded"}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Approval/Rejection Modal */}
      <Modal
        isOpen={isApprovalModalOpen}
        onClose={() => setIsApprovalModalOpen(false)}
        title={approvalData.approved ? "Approve Referral" : "Reject Referral"}
        size="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleApproval();
          }}
          className="space-y-4"
        >
          {/* Remarks */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Your Remarks *
            </label>
            <textarea
              value={approvalData.headRemarks}
              onChange={(e) =>
                setApprovalData({ ...approvalData, headRemarks: e.target.value })
              }
              rows={4}
              placeholder={
                approvalData.approved
                  ? "e.g., Investigation thorough. Evidence sufficient for prosecution. Approved for court referral."
                  : "e.g., Investigation incomplete. Need more evidence before referral."
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              required
            />
          </div>

          {/* Rejection Reason */}
          {!approvalData.approved && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rejection Reason *
              </label>
              <textarea
                value={approvalData.rejectionReason}
                onChange={(e) =>
                  setApprovalData({ ...approvalData, rejectionReason: e.target.value })
                }
                rows={3}
                placeholder="Provide specific reasons for rejection..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                required
              />
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center">
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 px-4 py-2.5 ${
                approvalData.approved
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
              } disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Processing...
                </>
              ) : approvalData.approved ? (
                <>
                  <Check size={18} />
                  Confirm Approval
                </>
              ) : (
                <>
                  <X size={18} />
                  Confirm Rejection
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsApprovalModalOpen(false)}
              className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
