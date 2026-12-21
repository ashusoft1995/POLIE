"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { auditLogApi, type AuditLogRecord } from "@/lib/api-client";

type StatusFilter = "ALL" | "SUCCESS" | "FAILED";

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const records = await auditLogApi.getRecent();
      setLogs(records);
      setError("");
    } catch (loadError) {
      setLogs([]);
      setError(loadError instanceof Error ? loadError.message : "Could not load activity logs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void loadLogs();
    });
    return () => { active = false; };
  }, [loadLogs]);

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return logs.filter((log) => {
      const matchesSearch = !query || [
        log.username,
        log.action,
        log.entityType,
        log.entityId ?? "",
      ].some((value) => value.toLowerCase().includes(query));
      const matchesStatus = statusFilter === "ALL"
        || (statusFilter === "SUCCESS" ? log.success : !log.success);
      return matchesSearch && matchesStatus;
    });
  }, [logs, search, statusFilter]);

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">Activity Logs</h2>
          <p className="mt-0.5 text-sm text-[var(--slate)]">Recent recorded system and account activity.</p>
        </div>
        <button
          onClick={() => void loadLogs()}
          disabled={loading}
          className="inline-flex min-h-11 min-w-11 self-start items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-3 text-sm font-medium text-[var(--slate)] transition-colors hover:bg-[var(--surface2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green)] disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {error && <p role="alert" className="card p-4 text-sm text-red-600">{error}</p>}

      <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <div className="flex min-h-11 min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--input-bg)] px-3">
          <Search size={15} className="shrink-0 text-[var(--muted)]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search activity logs by user, action, or record"
            placeholder="Search user, action, or record…"
            className="w-full bg-transparent text-sm text-[var(--navy)] outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          className="input min-h-11 text-sm"
          aria-label="Filter by result"
        >
          <option value="ALL">All results</option>
          <option value="SUCCESS">Successful</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      <p className="px-1 text-xs text-[var(--slate)]" aria-live="polite">
        {loading
          ? "Loading activity…"
          : `Showing ${filteredLogs.length} of ${logs.length} entr${logs.length === 1 ? "y" : "ies"}`}
        {statusFilter !== "ALL" && ` · ${statusFilter === "SUCCESS" ? "Successful" : "Failed"}`}
        {search.trim() && ` · Search: “${search.trim()}”`}
      </p>

      <div className="card overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-sm text-[var(--muted)]">Loading activity logs…</p>
        ) : error ? null : filteredLogs.length === 0 ? (
          <p className="p-8 text-center text-sm text-[var(--muted)]">
            {logs.length === 0 ? "No activity has been recorded yet." : "No logs match your filters."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="responsive-data-table w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface2)] text-xs uppercase tracking-wide text-[var(--slate)]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Time</th>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Record</th>
                  <th className="px-4 py-3 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="responsive-data-row text-[var(--charcoal)]">
                    <td data-label="Time" className="whitespace-nowrap px-4 py-3 text-xs text-[var(--slate)]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td data-label="User" className="px-4 py-3 font-medium">{log.username}</td>
                    <td data-label="Action" className="px-4 py-3">{log.action.replaceAll("_", " ")}</td>
                    <td data-label="Record" className="px-4 py-3">
                      <span className="text-[var(--slate)]">{log.entityType}</span>
                      {log.entityId && <span className="ml-1 font-mono text-xs">#{log.entityId}</span>}
                    </td>
                    <td data-label="Result" className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        log.success
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                      }`}>
                        {log.success ? "Success" : "Failed"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
