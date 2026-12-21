"use client";
import { Fragment, useState } from "react";
import { Search, ChevronUp, ChevronDown, Info } from "lucide-react";
import { localizeUiLabel, localizeUiMessage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

export interface SubmissionStatusData {
  caseNumber: string;
  title: string;
  status:
    | "submitted"
    | "pending"
    | "under_review"
    | "assigned"
    | "investigating"
    | "pending_court"
    | "approved"
    | "awarded"
    | "resolved"
    | "closed"
    | "found_safe"
    | "found_deceased"
    | "rejected"
    | "action_required";
  submittedDate: string;
  lastUpdated: string;
  notes?: string;
  nextSteps?: string;
  estimatedCompletion?: string;
}

// Keep old name as alias
export type SubmissionStatus = SubmissionStatusData;

interface Props {
  submissions: SubmissionStatusData[];
  onViewDetails?: (caseNumber: string) => void;
}

const STATUS_BADGE: Record<string, string> = {
  approved: "badge-green",
  submitted: "badge-blue",
  pending: "badge-yellow",
  under_review: "badge-blue",
  assigned: "badge-blue",
  investigating: "badge-blue",
  pending_court: "badge-pink",
  awarded: "badge-green",
  resolved: "badge-green",
  closed: "badge-gray",
  found_safe: "badge-green",
  found_deceased: "badge-red",
  rejected: "badge-red",
  action_required: "badge-yellow",
};

const STATUS_LABEL: Record<string, string> = {
  approved: "Approved",
  submitted: "Submitted",
  pending: "Pending Review",
  under_review: "Under Review",
  assigned: "Assigned",
  investigating: "Investigating",
  pending_court: "Pending Court",
  awarded: "Awarded",
  resolved: "Resolved",
  closed: "Closed",
  found_safe: "Found Safe",
  found_deceased: "Found Deceased",
  rejected: "Rejected",
  action_required: "Action Required",
};

export default function SubmissionStatus({ submissions, onViewDetails }: Props) {
  const { lang } = useTheme();
  const [search, setSearch] = useState("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const filtered = submissions
    .filter(s => !search || s.title.toLowerCase().includes(search.toLowerCase()) || s.caseNumber.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortDir === "asc"
      ? a.lastUpdated.localeCompare(b.lastUpdated)
      : b.lastUpdated.localeCompare(a.lastUpdated));

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  if (!submissions.length) return (
    <div className="card p-8 text-center text-sm" style={{ color: "var(--muted)" }}>{localizeUiLabel("No case status available", lang)}</div>
  );

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col gap-2 px-3 py-3 border-b sm:flex-row sm:items-center sm:px-4" style={{ borderColor: "var(--border)" }}>
        <div className="relative w-full sm:max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
          <input type="search" placeholder={localizeUiLabel("Search cases…", lang)} value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            aria-label={localizeUiLabel("Search cases", lang)}
            className="input min-h-11 text-xs pl-8" />
        </div>
        <button type="button" onClick={() => setSortDir(d => d === "asc" ? "desc" : "asc")}
          className="flex min-h-11 items-center justify-center gap-1 text-xs px-3 rounded border transition-colors sm:min-h-9"
          style={{ borderColor: "var(--border)", color: "var(--slate)" }}>
          {localizeUiLabel("Updated", lang)} {sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="responsive-data-table w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: "var(--surface2)", borderBottom: "1px solid var(--border)" }}>
              {["Case #", "Title", "Status", "Submitted", "Last Updated", "Actions"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wide whitespace-nowrap"
                  style={{ color: "var(--slate)" }}>{localizeUiLabel(h, lang)}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
            {paged.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-xs" style={{ color: "var(--muted)" }}>{localizeUiLabel("No results", lang)}</td></tr>
            ) : paged.map(s => (
              <Fragment key={s.caseNumber}>
                <tr className="responsive-data-row transition-colors cursor-pointer"
                  style={{ backgroundColor: "var(--card-bg)" }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--surface2)")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = "var(--card-bg)")}
                  tabIndex={0}
                  aria-expanded={expanded === s.caseNumber}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setExpanded(expanded === s.caseNumber ? null : s.caseNumber);
                    }
                  }}
                  onClick={() => setExpanded(expanded === s.caseNumber ? null : s.caseNumber)}>
                  <td data-label={localizeUiLabel("Case #", lang)} className="px-4 py-3 font-mono text-xs font-bold" style={{ color: "var(--green)" }}>{s.caseNumber}</td>
                  <td data-label={localizeUiLabel("Title", lang)} className="px-4 py-3 font-medium max-w-[160px] truncate" style={{ color: "var(--navy)" }}>{s.title}</td>
                  <td data-label={localizeUiLabel("Status", lang)} className="px-4 py-3">
                    <span className={`badge ${STATUS_BADGE[s.status] ?? "badge-gray"} text-[11px]`}>
                      {localizeUiLabel(STATUS_LABEL[s.status] ?? s.status, lang)}
                    </span>
                  </td>
                  <td data-label={localizeUiLabel("Submitted", lang)} className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--slate)" }}>
                    {new Date(s.submittedDate).toLocaleDateString(lang === "am" ? "am-ET" : "en-US", { month: "short", day: "numeric" })}
                  </td>
                  <td data-label={localizeUiLabel("Last Updated", lang)} className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--slate)" }}>
                    {new Date(s.lastUpdated).toLocaleDateString(lang === "am" ? "am-ET" : "en-US", { month: "short", day: "numeric" })}
                  </td>
                  <td data-label={localizeUiLabel("Actions", lang)} className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={e => { e.stopPropagation(); setExpanded(expanded === s.caseNumber ? null : s.caseNumber); }}
                        title={localizeUiLabel("Details", lang)} aria-label={localizeUiLabel("Details", lang)} className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-600 transition-colors">
                        <Info size={14} />
                      </button>
                      {onViewDetails && (
                        <button onClick={e => { e.stopPropagation(); onViewDetails(s.caseNumber); }}
                          className="px-2 py-1 rounded-lg text-[11px] font-semibold text-white transition-colors"
                          style={{ backgroundColor: "var(--green)" }}>{localizeUiLabel("View", lang)}</button>
                      )}
                    </div>
                  </td>
                </tr>
                {/* Expandable notes row */}
                {expanded === s.caseNumber && (s.notes || s.nextSteps) && (
                  <tr key={`${s.caseNumber}-detail`} className="submission-status-detail">
                    <td colSpan={6} className="px-4 py-3" style={{ backgroundColor: "var(--surface2)" }}>
                      {s.notes && (
                        <p className="text-xs mb-1" style={{ color: "var(--charcoal)" }}>
                          <span className="font-semibold">{localizeUiLabel("Note:", lang)} </span>{s.notes}
                        </p>
                      )}
                      {s.nextSteps && (
                        <p className="text-xs" style={{ color: "var(--charcoal)" }}>
                          <span className="font-semibold">{localizeUiLabel("Next Step:", lang)} </span>{s.nextSteps}
                        </p>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-t text-xs sm:px-4" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
        <span>{localizeUiMessage("Showing {{start}}–{{end}} of {{total}}", lang, {
          start: Math.min((page - 1) * pageSize + 1, filtered.length),
          end: Math.min(page * pageSize, filtered.length),
          total: filtered.length,
        })}</span>
        <div className="flex items-center gap-1">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
            className="px-2 py-1 rounded border disabled:opacity-40" style={{ borderColor: "var(--border)" }}>‹</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className="px-2 py-1 rounded border text-xs font-semibold"
              style={{ borderColor: "var(--border)", backgroundColor: p === page ? "var(--green)" : "transparent", color: p === page ? "white" : "var(--charcoal)" }}>
              {p}
            </button>
          ))}
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
            className="px-2 py-1 rounded border disabled:opacity-40" style={{ borderColor: "var(--border)" }}>›</button>
        </div>
      </div>
    </div>
  );
}
