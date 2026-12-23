"use client";
import { useEffect, useMemo, useState } from "react";
import { useDateString } from "@/lib/useDateString";
import {
  FolderOpen, CheckSquare, Users, AlertTriangle,
  Clock, FileSearch, Car,
} from "lucide-react";
import Link from "next/link";
import KpiCard from "@/components/dashboard/KpiCard";
import LocalizedText from "@/components/LocalizedText";
import ScrollReveal, { StaggerParent, StaggerChild, CountUp } from "@/components/ui/ScrollReveal";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";
import { casesApi, crimeReportApi } from "@/lib/api-client";
import { useDashboardStats } from "@/lib/useDashboardStats";

export default function PoliceHeadDashboard() {
  const dateStr = useDateString();
  const stats = useDashboardStats(30_000);
  const [chartsMounted, setChartsMounted] = useState(false);
  const [cases, setCases] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [dataError, setDataError] = useState("");
  useEffect(() => { setChartsMounted(true); }, []);

  useEffect(() => {
    let active = true;
    Promise.all([casesApi.getAll(), crimeReportApi.getAll()])
      .then(([caseData, reportData]) => {
        if (!active) return;
        setCases(caseData);
        setReports(reportData);
        setDataError("");
      })
      .catch(error => {
        if (!active) return;
        setDataError(error instanceof Error ? error.message : "Could not load dashboard records.");
      });
    return () => { active = false; };
  }, []);

  const recentCases = useMemo(() => [...cases]
    .sort((a, b) => Date.parse(b.createdAt ?? "") - Date.parse(a.createdAt ?? ""))
    .slice(0, 5), [cases]);
  const crimeChartData = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));
      return {
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
        month: date.toLocaleString("en", { month: "short" }),
        robbery: 0, theft: 0, assault: 0, fraud: 0,
      };
    });
    for (const item of cases) {
      const date = new Date(item.createdAt);
      const row = months.find(month => month.key === `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);
      if (!row) continue;
      const type = String(item.caseType ?? "").toLowerCase();
      if (type.includes("robbery")) row.robbery += 1;
      else if (type.includes("theft")) row.theft += 1;
      else if (type.includes("assault")) row.assault += 1;
      else if (type.includes("fraud")) row.fraud += 1;
    }
    return months;
  }, [cases]);
  const caseStatusPie = useMemo(() => [
    { name: "Open", value: cases.filter(c => c.status === "OPEN").length, color: "#FACC15" },
    { name: "Investigating", value: cases.filter(c => c.status === "UNDER_INVESTIGATION").length, color: "#3B82F6" },
    { name: "Pending Court", value: cases.filter(c => c.status === "PENDING_COURT").length, color: "#EC4899" },
    { name: "Closed", value: cases.filter(c => c.status === "CLOSED_SOLVED" || c.status === "CLOSED_UNSOLVED").length, color: "#16A34A" },
  ], [cases]);
  const currentMonth = new Date();
  const reportsThisMonth = reports.filter(report => {
    const date = new Date(report.submittedAt);
    return date.getFullYear() === currentMonth.getFullYear() && date.getMonth() === currentMonth.getMonth();
  }).length;

  const kpis = [
    { label: "Total Active Cases", value: stats.openCases, trend: "up" as const, trendValue: "This Week", icon: FolderOpen, color: "blue" as const },
    { label: "Pending Closure", value: stats.pendingClosure, trend: "neutral" as const, trendValue: "Awaiting Review", icon: CheckSquare, color: "yellow" as const },
    { label: "Officers on Duty", value: stats.activeEmployees, trend: "up" as const, trendValue: "From Last Shift", icon: Users, color: "green" as const },
    { label: "Preventive Handoffs", value: stats.crimeAwaitingAssignment + stats.missingAwaitingAssignment + stats.nominationsAwaitingHead, trend: "neutral" as const, trendValue: "Ready for Head Review", icon: AlertTriangle, color: "pink" as const },
  ];

  const tickColor = "var(--slate)";
  const gridColor = "var(--border)";
  const tooltipStyle = {
    borderRadius: 12,
    border: "1px solid var(--border)",
    background: "var(--card-bg)",
    color: "var(--navy)",
    fontSize: 12,
  };

  const dashboardContent = (
    <div className="space-y-6">
      {stats.unavailableSources.length > 0 && (
        <p role="alert" className="card p-4 text-sm text-amber-700">
          Some dashboard totals may be incomplete because these records could not be loaded: {stats.unavailableSources.join(", ")}.
        </p>
      )}
      {/* Hero Section */}
      <ScrollReveal variant="fadeDown">
        <div className="card relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 to-blue-950 px-5 py-4 text-white shadow-xl hover-lift border-0">
          <div className="pointer-events-none absolute -top-12 -right-12 w-52 h-52 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute -bottom-8 -left-8 w-40 h-40 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute top-4 right-24 w-16 h-16 rounded-full bg-white/5" />

          <div className="relative">
            <p className="text-blue-200 text-xs font-medium">👑 Police Command Center</p>
            <h2 className="text-xl font-extrabold mt-0.5">Operations Dashboard</h2>
            <p className="text-blue-100 text-xs mt-1">
              {dateStr} · Monitor all operations and performance metrics
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap gap-2 mt-4">
              <Link
                href="/police-head/closure-review"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                <CheckSquare size={15} />
                Review Closure
                {stats.pendingClosure > 0 && (
                  <span className="bg-yellow-400 text-blue-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {stats.pendingClosure}
                  </span>
                )}
              </Link>
              <Link
                href="/police-head/staff-approvals"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                Staff Approvals
              </Link>
              <Link
                href="/police-head/crime-reports"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                <FileSearch size={15} />
                <LocalizedText text="Crime Reports Awaiting Assignment" />
                {stats.crimeAwaitingAssignment > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {stats.crimeAwaitingAssignment}
                  </span>
                )}
              </Link>
              <Link
                href="/police-head/missing-persons"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                <AlertTriangle size={15} />
                <LocalizedText text="Missing Persons Awaiting Assignment" />
                {stats.missingAwaitingAssignment > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {stats.missingAwaitingAssignment}
                  </span>
                )}
              </Link>
              <Link
                href="/police-head/nominations"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                <Users size={15} />
                Officer Nominations
                {stats.nominationsAwaitingHead > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {stats.nominationsAwaitingHead}
                  </span>
                )}
              </Link>
              <Link
                href="/police-head/traffic-reports"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                <Car size={15} />
                Traffic Reports
                {stats.pendingTraffic > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {stats.pendingTraffic}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* KPI Cards */}
      {dataError && <p role="alert" className="card p-4 text-sm text-red-600">{dataError}</p>}
      <div>
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📊 <LocalizedText text="Key Metrics" /></h3>
        <StaggerParent className="police-head-kpis grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((k, i) => (
            <StaggerChild key={k.label}>
              <KpiCard {...k} delay={i * 0.08} />
            </StaggerChild>
          ))}
        </StaggerParent>
      </div>

      {/* Quick Stats */}
      <div>
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📈 <LocalizedText text="This Month" /></h3>
        <StaggerParent className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Reports This Month", value: reportsThisMonth, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20 border-blue-200" },
            { label: "Closed Cases", value: stats.closedCases, color: "text-green-600 bg-green-50 dark:bg-green-900/20 border-green-200" },
            { label: "Pending Court", value: stats.pendingCourt, color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20 border-amber-200" },
            { label: "Urgent Reports", value: stats.urgentReports, color: "text-pink-600 bg-pink-50 dark:bg-pink-900/20 border-pink-200" },
          ].map((s) => (
            <StaggerChild key={s.label}>
              <div className={`card border p-4 hover-lift ${s.color}`}>
                <p className={`text-3xl font-extrabold tabular-nums ${s.color.split(" ")[0]}`}>
                  <CountUp to={s.value} />
                </p>
                <p className="text-xs font-semibold mt-1 text-[var(--charcoal)]"><LocalizedText text={s.label} /></p>
              </div>
            </StaggerChild>
          ))}
        </StaggerParent>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bar Chart */}
        <ScrollReveal variant="slideLeft">
          <div className="card p-5 h-full">
            <h3 className="text-sm font-bold text-[var(--navy)] mb-4">📊 <LocalizedText text="Crime Trend by Month" /></h3>
            {chartsMounted ? (
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={crimeChartData} barSize={8} barGap={2}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: tickColor }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--surface2)" }} />
                  <Legend wrapperStyle={{ fontSize: 11, color: tickColor }} />
                  <Bar dataKey="robbery" fill="#EC4899" radius={[4, 4, 0, 0]} name="Robbery" />
                  <Bar dataKey="theft" fill="#FACC15" radius={[4, 4, 0, 0]} name="Theft" />
                  <Bar dataKey="assault" fill="#F97316" radius={[4, 4, 0, 0]} name="Assault" />
                  <Bar dataKey="fraud" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Fraud" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[230px]" />
            )}
          </div>
        </ScrollReveal>

        {/* Pie Chart */}
        <ScrollReveal variant="slideRight">
          <div className="card p-5 h-full">
            <h3 className="text-sm font-bold text-[var(--navy)] mb-4">📋 <LocalizedText text="Cases by Status" /></h3>
            {chartsMounted ? (
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie
                    data={caseStatusPie}
                    cx="50%"
                    cy="50%"
                    innerRadius={46}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {caseStatusPie.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[170px]" />
            )}
            <StaggerParent className="space-y-2 mt-2">
              {caseStatusPie.map((entry) => (
                <StaggerChild key={entry.name}>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: entry.color }} />
                      <span className="text-[var(--charcoal)]"><LocalizedText text={entry.name} /></span>
                    </div>
                    <span className="font-bold text-[var(--navy)]">{entry.value}</span>
                  </div>
                </StaggerChild>
              ))}
            </StaggerParent>
          </div>
        </ScrollReveal>
      </div>

      {/* Recent Cases */}
      <ScrollReveal variant="fadeUp">
        <div className="card p-5">
          <h3 className="text-sm font-bold text-[var(--navy)] mb-4">📍 <LocalizedText text="Recent Cases" /></h3>
          <div className="relative pl-5">
            <div className="absolute left-1.5 top-0 bottom-0 w-px bg-[var(--border)]" />
            <StaggerParent className="space-y-4">
              {recentCases.slice(0, 4).map((cse) => (
                <StaggerChild key={cse.id}>
                  <div className="relative">
                    <span className="absolute -left-[22px] top-1 w-3 h-3 rounded-full bg-green-500 border-2 border-[var(--card-bg)]" />
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      <div className="text-sm flex-1">
                        <span className="font-bold text-[var(--navy)]">{cse.caseNumber}</span>
                        <span className="text-[var(--slate)]"> - </span>
                        <span className="font-semibold text-green-600">{cse.caseType?.replaceAll("_", " ")}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-[var(--muted)] shrink-0">
                        <Clock size={11} />
                        {cse.createdAt ? new Date(cse.createdAt).toLocaleString() : "Date unavailable"}
                      </div>
                    </div>
                  </div>
                </StaggerChild>
              ))}
            </StaggerParent>
            {recentCases.length === 0 && !dataError && <p className="text-sm text-[var(--muted)]">No cases have been recorded.</p>}
          </div>
        </div>
      </ScrollReveal>
    </div>
  );

  return dashboardContent;
}
