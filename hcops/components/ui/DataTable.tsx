"use client";
import { useState, useMemo, Fragment } from "react";
import { Search, ChevronLeft, ChevronRight, ChevronsUpDown, Check } from "lucide-react";
import { localizeUiLabel, localizeUiMessage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

export interface Column<T> {
  key: keyof T | string;
  header: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
  width?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  pageSize?: number;
  searchable?: boolean;
  selectable?: boolean;
  compact?: boolean;
  expandable?: boolean;
  renderExpanded?: (row: T) => React.ReactNode;
  toolbar?: React.ReactNode;
  emptyMessage?: string;
  loading?: boolean;
  error?: string | null;
  pageSizeOptions?: number[];
  showPageSizeLabel?: boolean;
}

function getCell<T>(row: T, key: keyof T | string): unknown {
  return (row as Record<string, unknown>)[String(key)];
}

export default function DataTable<T extends object>({
  data, columns, pageSize: initialPageSize = 10, searchable = true, selectable = false, compact = false,
  expandable = false, renderExpanded, toolbar, emptyMessage = "No data", loading = false,
  error = null, pageSizeOptions = [5, 10, 25, 50], showPageSizeLabel = true,
}: DataTableProps<T>) {
  const { lang } = useTheme();
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [selected, setSelected] = useState<Set<string | number>>(new Set());
  const [expanded, setExpanded] = useState<Set<string | number>>(new Set());

  const filtered = useMemo(() => {
    if (!query) return data;
    const q = query.toLowerCase();
    return data.filter((row) =>
      columns.some((c) => String(getCell(row, c.key)).toLowerCase().includes(q))
    );
  }, [data, columns, query]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const va = getCell(a, sortKey as keyof T | string);
      const vb = getCell(b, sortKey as keyof T | string);
      const sa = String(va ?? "");
      const sb = String(vb ?? "");
      if (sa < sb) return sortDir === "asc" ? -1 : 1;
      if (sa > sb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const pageData = sorted.slice((page - 1) * pageSize, page * pageSize);
  const firstRow = sorted.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(page * pageSize, sorted.length);

  function toggleSort(key: string) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  }

  function toggleSelect(id: string | number) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) {
        n.delete(id);
      } else {
        n.add(id);
      }
      return n;
    });
  }

  function toggleExpand(id: string | number) {
    setExpanded((s) => {
      const n = new Set(s);
      if (n.has(id)) {
        n.delete(id);
      } else {
        n.add(id);
      }
      return n;
    });
  }

  if (loading) {
    return <div className="p-6 text-sm text-[var(--muted)]">{localizeUiLabel("Loading…", lang)}</div>;
  }

  if (error) {
    return <div className="p-6 text-sm text-red-600">{localizeUiLabel(error, lang)}</div>;
  }

  return (
    <div className="submission-table space-y-3">
      <div className="submission-table-toolbar flex flex-wrap items-center gap-2 px-4 pt-4">
        {searchable && (
          <div className="relative flex-1 min-w-[min(240px,100%)]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder={localizeUiLabel("Search…", lang)}
              aria-label={localizeUiLabel("Search submissions", lang)}
              className="input pl-9 text-sm w-full min-h-11"
            />
          </div>
        )}
        {toolbar}
      </div>

      <div className="submission-table-scroll overflow-x-auto px-4 pb-1">
        <table className={`w-full text-sm ${compact ? "text-xs" : ""}`} role="table">
          <thead className="bg-[var(--surface2)]">
            <tr>
              {selectable && <th className="px-3 py-2 w-8" />}
              {expandable && <th className="px-3 py-2 w-8" />}
              {columns.map((c) => (
                <th
                  key={String(c.key)}
                  style={{ width: c.width }}
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.08em] text-[var(--slate)]"
                >
                  {c.sortable ? (
                    <button
                      type="button"
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-md text-xs font-bold"
                      onClick={() => toggleSort(String(c.key))}
                      aria-sort={sortKey === String(c.key) ? (sortDir === "asc" ? "ascending" : "descending") : "none"}
                    >
                      {localizeUiLabel(c.header, lang)} <ChevronsUpDown size={13} aria-hidden="true" />
                    </button>
                  ) : localizeUiLabel(c.header, lang)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr><td colSpan={columns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0)} className="px-3 py-6 text-center text-[var(--muted)]">{localizeUiLabel(emptyMessage, lang)}</td></tr>
            ) : pageData.map((row, i) => {
              const id = (getCell(row, "id") ?? i) as string | number;
              return (
                <Fragment key={id}>
                  <tr key={id} className="submission-table-row border-t border-[var(--border)]">
                    {selectable && (
                      <td className="px-3 py-2">
                        <button type="button" onClick={() => toggleSelect(id)} className="w-4 h-4 border rounded flex items-center justify-center">
                          {selected.has(id) && <Check size={12} />}
                        </button>
                      </td>
                    )}
                    {expandable && (
                      <td className="px-3 py-2">
                        <button type="button" onClick={() => toggleExpand(id)}>▸</button>
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={String(c.key)} className="px-4 py-3.5 align-middle" data-label={localizeUiLabel(c.header, lang)}>
                        {c.render ? c.render(row) : String(getCell(row, c.key) ?? "")}
                      </td>
                    ))}
                  </tr>
                  {expandable && expanded.has(id) && (
                    <tr key={`${id}-exp`}>
                      <td colSpan={columns.length + (selectable ? 1 : 0) + 1} className="px-3 py-2 bg-[var(--surface2)]">
                        {renderExpanded?.(row)}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="submission-table-pagination grid gap-3 border-t border-[var(--border)] px-4 pb-4 pt-4 text-sm sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center">
        <p className="text-xs text-[var(--slate)]" aria-live="polite">
          {localizeUiMessage("Showing {{start}}–{{end}} of {{total}}", lang, { start: firstRow, end: lastRow, total: sorted.length })}
        </p>
        <label className="flex w-fit items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-xs font-medium text-[var(--slate)]">
          {showPageSizeLabel && <span>{localizeUiLabel("Rows per page", lang)}</span>}
          <select
            value={pageSize}
            onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
            aria-label={localizeUiLabel("Rows per page", lang)}
            className="h-8 min-w-16 rounded-lg border border-[var(--border)] bg-[var(--card-bg)] px-2 text-sm font-semibold text-[var(--navy)] outline-none focus:border-[var(--green)] focus:ring-2 focus:ring-blue-500/20"
          >
            {pageSizeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <div className="flex items-center justify-between gap-3 sm:justify-self-end">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            aria-label={localizeUiLabel("Previous page", lang)}
            className="btn-secondary inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={14} /> <span>{localizeUiLabel("Previous", lang)}</span>
          </button>
          <span className="min-w-20 text-center text-xs font-medium text-[var(--slate)]" aria-live="polite">
            {localizeUiMessage("Page {{page}} of {{total}}", lang, { page, total: totalPages })}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            aria-label={localizeUiLabel("Next page", lang)}
            className="btn-secondary inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{localizeUiLabel("Next", lang)}</span> <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
