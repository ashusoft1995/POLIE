"use client";
import { useState, useMemo, Fragment } from "react";
import { Search, ChevronLeft, ChevronRight, ChevronsUpDown, Check } from "lucide-react";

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
}

function getCell<T>(row: T, key: keyof T | string): unknown {
  return (row as Record<string, unknown>)[String(key)];
}

export default function DataTable<T extends object>({
  data, columns, pageSize: initialPageSize = 10, searchable = true, selectable = false, compact = false,
  expandable = false, renderExpanded, toolbar, emptyMessage = "No data", loading = false,
  error = null, pageSizeOptions = [5, 10, 25, 50],
}: DataTableProps<T>) {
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
    return <div className="p-6 text-sm text-[var(--muted)]">Loading…</div>;
  }

  if (error) {
    return <div className="p-6 text-sm text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {searchable && (
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search…"
              className="input pl-9 text-sm w-full"
            />
          </div>
        )}
        {toolbar}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className={`w-full text-sm ${compact ? "text-xs" : ""}`}>
          <thead className="bg-[var(--surface2)]">
            <tr>
              {selectable && <th className="px-3 py-2 w-8" />}
              {expandable && <th className="px-3 py-2 w-8" />}
              {columns.map((c) => (
                <th
                  key={String(c.key)}
                  style={{ width: c.width }}
                  className="px-3 py-2 text-left font-semibold text-[var(--navy)]"
                >
                  {c.sortable ? (
                    <button className="inline-flex items-center gap-1" onClick={() => toggleSort(String(c.key))}>
                      {c.header} <ChevronsUpDown size={12} />
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr><td colSpan={columns.length + (selectable ? 1 : 0) + (expandable ? 1 : 0)} className="px-3 py-6 text-center text-[var(--muted)]">{emptyMessage}</td></tr>
            ) : pageData.map((row, i) => {
              const id = (getCell(row, "id") ?? i) as string | number;
              return (
                <Fragment key={id}>
                  <tr key={id} className="border-t border-[var(--border)] hover:bg-[var(--surface2)]/50">
                    {selectable && (
                      <td className="px-3 py-2">
                        <button onClick={() => toggleSelect(id)} className="w-4 h-4 border rounded flex items-center justify-center">
                          {selected.has(id) && <Check size={12} />}
                        </button>
                      </td>
                    )}
                    {expandable && (
                      <td className="px-3 py-2">
                        <button onClick={() => toggleExpand(id)}>▸</button>
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={String(c.key)} className="px-3 py-2">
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

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[var(--muted)]">Rows per page</span>
          <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="input py-1 text-xs w-16">
            {pageSizeOptions.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <span className="text-[var(--muted)]">{sorted.length} rows</span>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary px-2 py-1"><ChevronLeft size={12} /></button>
          <span>{page} / {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="btn-secondary px-2 py-1"><ChevronRight size={12} /></button>
        </div>
      </div>
    </div>
  );
}
