"use client";
import { useState } from "react";
import { Eye, Trash2, Download, Search, ChevronUp, ChevronDown } from "lucide-react";
import { localizeUiLabel, localizeUiMessage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

export interface Submission {
  id: string;
  title: string;
  caseNumber?: string;
  status:
    | "draft"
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
  createdAt: string;
  updatedAt?: string;
  description?: string;
  data?: Record<string, unknown>;
}

interface Props {
  submissions: Submission[];
  onView?: (s: Submission) => void;
  onDelete?: (id: string) => void;
  onDownload?: (s: Submission) => void;
  title?: string;
  emptyMessage?: string;
  maxItems?: number;
}

const STATUS_BADGE: Record<string, string> = {
  approved: "badge-green",
  submitted: "badge-blue",
  pending: "badge-yellow",
  under_review: "badge-yellow",
  assigned: "badge-blue",
  investigating: "badge-blue",
  pending_court: "badge-pink",
  rejected: "badge-red",
  found_deceased: "badge-red",
  found_safe: "badge-green",
  awarded: "badge-green",
  resolved: "badge-green",
  closed: "badge-gray",
  action_required: "badge-yellow",
  draft: "badge-gray",
};

const STATUS_LABEL: Record<string, string> = {
  under_review: "Under Review",
  assigned: "Assigned",
  investigating: "Investigating",
  pending_court: "Pending Court",
  found_safe: "Found Safe",
  found_deceased: "Found Deceased",
  action_required: "Action Required",
};

export default function RecentSubmissions({
  submissions, onView, onDelete, onDownload,
  emptyMessage = "No submissions yet", maxItems,
}: Props) {
  const { lang } = useTheme();
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<"title" | "status" | "createdAt">("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const pageSize = maxItems ?? 5;

  const toggle = (key: typeof sortKey) => {
    if (key === sortKey) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = submissions
    .filter(s => !search || s.title.toLowerCase().includes(search.toLowerCase()) || (s.caseNumber ?? "").toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const av = sortKey === "createdAt" ? a.createdAt : sortKey === "status" ? a.status : a.title;
      const bv = sortKey === "createdAt" ? b.createdAt : sortKey === "status" ? b.status : b.title;
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const SortIcon = ({ k }: { k: typeof sortKey }) =>
    sortKey === k
      ? sortDir === "asc" ? <ChevronUp size={12} /> : <ChevronDown size={12} />
      : <span className="opacity-30"><ChevronUp size={12} /></span>;

  if (!submissions.length) return (
    <div className="card p-8 text-center text-sm" style={{ color: "var(--muted)" }}>{localizeUiLabel(emptyMessage, lang)}</div>
  );

  return (
    <div className="card overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
          <input type="search" placeholder={localizeUiLabel("Search…", lang)} value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="input text-xs pl-8 h-8" />
        </div>
        <span className="text-xs" style={{ color: "var(--muted)" }}>
          {localizeUiMessage(filtered.length === 1 ? "{{count}} record" : "{{count}} records", lang, { count: filtered.length })}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: "var(--surface2)", borderBottom: "1px solid var(--border)" }}>
              {[
                { key: "title" as const, label: "Title" },
                { key: null, label: "Case #" },
                { key: "status" as const, label: "Status" },
                { key: "createdAt" as const, label: "Submitted" },
                { key: null, label: "Actions" },
              ].map(({ key, label }) => (
                <th key={label}
                  onClick={() => key && toggle(key)}
                  className={`text-left px-4 py-3 text-xs font-bold uppercase tracking-wide whitespace-nowrap select-none ${key ? "cursor-pointer hover:opacity-80" : ""}`}
                  style={{ color: "var(--slate)" }}>
                  <span className="flex items-center gap-1">
                    {localizeUiLabel(label, lang)} {key && <SortIcon k={key} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
            {paged.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-xs" style={{ color: "var(--muted)" }}>{localizeUiLabel("No results found", lang)}</td></tr>
            ) : paged.map(s => (
              <tr key={s.id} className="transition-colors" style={{ backgroundColor: "var(--card-bg)" }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = "var(--surface2)")}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = "var(--card-bg)")}>
                <td className="px-4 py-3 font-medium max-w-[200px] truncate" style={{ color: "var(--navy)" }}>{s.title}</td>
                <td className="px-4 py-3 font-mono text-xs" style={{ color: "var(--green)" }}>{s.caseNumber ?? "—"}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${STATUS_BADGE[s.status] ?? "badge-gray"} text-[11px]`}>
                    {localizeUiLabel(STATUS_LABEL[s.status] ?? s.status.replace(/_/g, " "), lang)}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--slate)" }}>
                  {new Date(s.createdAt).toLocaleDateString(lang === "am" ? "am-ET" : "en-US", { month: "short", day: "numeric", year: "numeric" })}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    {onView && <button onClick={() => onView(s)} title={localizeUiLabel("View", lang)} aria-label={localizeUiLabel("View", lang)} className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-600 transition-colors"><Eye size={14} /></button>}
                    {onDownload && s.status !== "draft" && <button onClick={() => onDownload(s)} title={localizeUiLabel("Download", lang)} aria-label={localizeUiLabel("Download", lang)} className="p-1.5 rounded-lg hover:bg-green-100 text-green-600 transition-colors"><Download size={14} /></button>}
                    {onDelete && s.status === "draft" && <button onClick={() => onDelete(s.id)} title={localizeUiLabel("Delete", lang)} aria-label={localizeUiLabel("Delete", lang)} className="p-1.5 rounded-lg hover:bg-red-100 text-red-600 transition-colors"><Trash2 size={14} /></button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t text-xs" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
        <span>{localizeUiMessage("Showing {{start}}–{{end}} of {{total}}", lang, {
          start: Math.min((page - 1) * pageSize + 1, filtered.length),
          end: Math.min(page * pageSize, filtered.length),
          total: filtered.length,
        })}</span>
        <div className="flex items-center gap-1">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
            className="px-2 py-1 rounded border disabled:opacity-40" style={{ borderColor: "var(--border)" }}>‹</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).slice(Math.max(0, page - 2), Math.min(totalPages, page + 1)).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className="px-2 py-1 rounded border text-xs font-semibold transition-colors"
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
