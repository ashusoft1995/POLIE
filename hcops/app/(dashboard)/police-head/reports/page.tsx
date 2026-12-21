"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { casesApi } from "@/lib/api-client";

type CaseRecord = {
  id: number;
  caseNumber?: string;
  caseType?: string;
  status?: string;
  createdAt?: string;
  closedAt?: string | null;
  assignedDetective?: { id?: number; fullName?: string } | string | null;
};

const CLOSED_STATUSES = new Set(["CLOSED_SOLVED", "CLOSED_UNSOLVED"]);
const STATUS_COLORS: Record<string, string> = {
  Open: "#FACC15",
  Investigating: "#3B82F6",
  "Pending Closure": "#EC4899",
  "Pending Court": "#8B5CF6",
  Closed: "#16A34A",
  Other: "#94A3B8",
};

const tickColor = "var(--slate)";
const gridColor = "var(--border)";
const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card-bg)",
  color: "var(--navy)",
  fontSize: 12,
};

function isClosed(record: CaseRecord) {
  return CLOSED_STATUSES.has(record.status ?? "");
}

function escapeCsv(value: unknown) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

export default function ReportsPage() {
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCases = useCallback(async () => {
    setLoading(true);
    try {
      const records = await casesApi.getAll();
      setCases(records as CaseRecord[]);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load case reports.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCases();
  }, [loadCases]);

  const monthlyData = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));
      return {
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
        month: date.toLocaleString("en", { month: "short" }),
        opened: 0,
        closed: 0,
      };
    });

    for (const record of cases) {
      const opened = new Date(record.createdAt ?? "");
      const openedRow = months.find(
        (month) => month.key === `${opened.getFullYear()}-${String(opened.getMonth() + 1).padStart(2, "0")}`,
      );
      if (openedRow && !Number.isNaN(opened.getTime())) openedRow.opened += 1;

      if (record.closedAt) {
        const closed = new Date(record.closedAt);
        const closedRow = months.find(
          (month) => month.key === `${closed.getFullYear()}-${String(closed.getMonth() + 1).padStart(2, "0")}`,
        );
        if (closedRow && !Number.isNaN(closed.getTime())) closedRow.closed += 1;
      }
    }
    return months;
  }, [cases]);

  const statusData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const record of cases) {
      const status = record.status ?? "Other";
      const label = CLOSED_STATUSES.has(status)
        ? "Closed"
        : status === "OPEN"
          ? "Open"
          : status === "UNDER_INVESTIGATION"
            ? "Investigating"
            : status === "PENDING_CLOSURE_REVIEW"
              ? "Pending Closure"
              : status === "PENDING_COURT"
                ? "Pending Court"
                : "Other";
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts].map(([name, value]) => ({ name, value, color: STATUS_COLORS[name] ?? STATUS_COLORS.Other }));
  }, [cases]);

  const categoryData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const record of cases) {
      const category = (record.caseType || "Unspecified").replaceAll("_", " ");
      counts.set(category, (counts.get(category) ?? 0) + 1);
    }
    return [...counts].map(([category, casesCount]) => ({ category, cases: casesCount }));
  }, [cases]);

  const detectiveData = useMemo(() => {
    const totals = new Map<string, { assigned: number; closed: number }>();
    for (const record of cases) {
      const detective = typeof record.assignedDetective === "string"
        ? record.assignedDetective
        : record.assignedDetective?.fullName;
      if (!detective) continue;
      const total = totals.get(detective) ?? { assigned: 0, closed: 0 };
      total.assigned += 1;
      if (isClosed(record)) total.closed += 1;
      totals.set(detective, total);
    }
    return [...totals].map(([name, values]) => ({ name, ...values })).slice(0, 8);
  }, [cases]);

  const metrics = useMemo(() => {
    const now = new Date();
    const yearCases = cases.filter((record) => {
      const date = new Date(record.createdAt ?? "");
      return !Number.isNaN(date.getTime()) && date.getFullYear() === now.getFullYear();
    });
    const closedThisMonth = cases.filter((record) => {
      if (!record.closedAt) return false;
      const date = new Date(record.closedAt);
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    }).length;
    const openCases = cases.filter((record) =>
      record.status === "OPEN" || record.status === "UNDER_INVESTIGATION",
    ).length;
    const pendingClosure = cases.filter((record) =>
      record.status === "PENDING_CLOSURE_REVIEW",
    ).length;
    const resolvedDurations = cases.flatMap((record) => {
      if (!isClosed(record) || !record.createdAt || !record.closedAt) return [];
      const duration = new Date(record.closedAt).getTime() - new Date(record.createdAt).getTime();
      return Number.isFinite(duration) && duration >= 0 ? [duration / 86_400_000] : [];
    });
    const averageDays = resolvedDurations.length
      ? `${(resolvedDurations.reduce((sum, days) => sum + days, 0) / resolvedDurations.length).toFixed(1)}d`
      : "N/A";
    const closedRate = cases.length
      ? `${Math.round((cases.filter(isClosed).length / cases.length) * 100)}%`
      : "N/A";
    return [
      { label: "Cases Opened This Year", value: String(yearCases.length), color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800" },
      { label: "Cases Closed This Month", value: String(closedThisMonth), color: "text-[var(--green)] bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" },
      { label: "Open Cases", value: String(openCases), color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800" },
      { label: "Pending Closure Review", value: String(pendingClosure), color: "text-pink-600 bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800" },
      { label: "Average Resolution Time", value: averageDays, color: "text-[var(--yellow-dark)] bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800" },
      { label: "Closed Case Rate", value: closedRate, color: "text-[var(--pink)] bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800" },
    ];
  }, [cases]);

  function exportCases() {
    const rows = [
      ["Case Number", "Type", "Status", "Opened", "Closed", "Assigned Detective"],
      ...cases.map((record) => [
        record.caseNumber,
        record.caseType,
        record.status,
        record.createdAt,
        record.closedAt,
        typeof record.assignedDetective === "string"
          ? record.assignedDetective
          : record.assignedDetective?.fullName,
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "police-case-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[var(--navy)]">Statistical Reports</h2>
          <p className="text-sm text-[var(--slate)] mt-0.5">Analytics calculated from recorded case data.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => void loadCases()} disabled={loading} aria-label="Refresh reports" className="btn-secondary">
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
          <button onClick={exportCases} disabled={loading || cases.length === 0} className="btn-primary">
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {error && <p role="alert" className="card p-4 text-sm text-red-600">{error}</p>}
      {loading && <p className="text-sm text-[var(--slate)]">Loading case records…</p>}

      {!loading && !error && (
        <>
          <div className="police-head-kpis grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {metrics.map((metric) => (
              <div key={metric.label} className={`card border p-4 ${metric.color}`}>
                <p className="text-2xl font-extrabold tabular-nums">{metric.value}</p>
                <p className="text-xs font-semibold mt-1">{metric.label}</p>
              </div>
            ))}
          </div>

          {cases.length === 0 ? (
            <div className="card p-6 text-sm text-[var(--slate)]">No case records are available to report.</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="card p-5">
                <h3 className="text-sm font-bold text-[var(--navy)] mb-1">Cases by Category</h3>
                <p className="text-xs text-[var(--slate)] mb-4">Counts from recorded cases.</p>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis dataKey="category" tick={{ fontSize: 10, fill: tickColor }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="cases" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Cases" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="card p-5">
                <h3 className="text-sm font-bold text-[var(--navy)] mb-1">Cases Opened and Closed</h3>
                <p className="text-xs text-[var(--slate)] mb-4">Monthly totals for the last six months.</p>
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="openedGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="closedGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16A34A" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="opened" stroke="#3B82F6" fill="url(#openedGradient)" strokeWidth={2} name="Opened" />
                    <Area type="monotone" dataKey="closed" stroke="#16A34A" fill="url(#closedGradient)" strokeWidth={2} name="Closed" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="card p-5">
                <h3 className="text-sm font-bold text-[var(--navy)] mb-1">Case Status Distribution</h3>
                <p className="text-xs text-[var(--slate)] mb-4">Current case status snapshot.</p>
                <div className="flex items-center gap-4 flex-wrap">
                  <ResponsiveContainer width="50%" height={190}>
                    <PieChart>
                      <Pie data={statusData} cx="50%" cy="50%" innerRadius={42} outerRadius={70} paddingAngle={3} dataKey="value">
                        {statusData.map((item) => <Cell key={item.name} fill={item.color} />)}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex-1 space-y-2">
                    {statusData.map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }} />
                          <span className="text-[var(--charcoal)]">{item.name}</span>
                        </div>
                        <span className="font-bold text-[var(--navy)]">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <h3 className="text-sm font-bold text-[var(--navy)] mb-1">Detective Case Assignments</h3>
                <p className="text-xs text-[var(--slate)] mb-4">Assigned and closed cases by detective.</p>
                {detectiveData.length ? (
                  <ResponsiveContainer width="100%" height={190}>
                    <BarChart data={detectiveData} barSize={16} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} width={90} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="assigned" fill="#3B82F6" radius={[0, 4, 4, 0]} name="Assigned" />
                      <Bar dataKey="closed" fill="#16A34A" radius={[0, 4, 4, 0]} name="Closed" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="py-12 text-center text-sm text-[var(--slate)]">No assigned detective records are available.</p>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
