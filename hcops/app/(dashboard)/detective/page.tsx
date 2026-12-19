"use client";
import { useDateString } from "@/lib/useDateString";
import Link from "next/link";
import { FolderOpen, FileText, Users, CheckSquare, Clock, ArrowRight, Eye, AlertCircle } from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import LocalizedText from "@/components/LocalizedText";
import StatusBadge from "@/components/ui/StatusBadge";
import ScrollReveal, { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import { useEffect, useState } from "react";
import { useDashboardStats } from "@/lib/useDashboardStats";
import { crimeReportApi } from "@/lib/api-client";

export default function DetectiveDashboard() {
  const [crimeReports, setCrimeReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportsError, setReportsError] = useState("");
  const stats = useDashboardStats();

  useEffect(() => {
    let active = true;
    crimeReportApi.getByStatus("PENDING")
      .then(data => { if (active) { setCrimeReports(data); setReportsError(""); } })
      .catch(error => {
        if (active) setReportsError(error instanceof Error ? error.message : "Could not load pending crime reports.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const dateStr = useDateString();

  const dashboardContent = (
    <div className="space-y-6">
      {stats.unavailableSources.length > 0 && (
        <p role="alert" className="card p-4 text-sm text-amber-700">
          Some dashboard totals may be incomplete because these records could not be loaded: {stats.unavailableSources.join(", ")}.
        </p>
      )}
      {/* Hero Section */}
      <ScrollReveal variant="fadeDown">
        <div className="card relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 px-4 py-3 text-white shadow-xl hover-lift border-0">
          <div className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute -bottom-6 -left-6 w-32 h-32 rounded-full bg-white/5" />
          <div className="relative">
            <p className="text-blue-200 text-sm font-medium">🔍 Criminal Investigation Department</p>
            <h2 className="text-2xl font-extrabold mt-1"><LocalizedText text="Investigation Cases" /></h2>
            <p className="text-blue-100 text-sm mt-2">
              {dateStr} · <LocalizedText text="Track and manage active investigations" />
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* KPI Cards */}
      <div>
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📊 <LocalizedText text="Key Metrics" /></h3>
        <StaggerParent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Pending Reports", value: crimeReports.length, trend: "neutral" as const, trendValue: "Need review", icon: AlertCircle, color: "pink" as const },
            { label: "Urgent Reports", value: crimeReports.filter(r => r.isUrgent).length, trend: "neutral" as const, trendValue: "Requires attention", icon: FolderOpen, color: "yellow" as const },
            { label: "Open Investigations", value: stats.openCases, trend: "up" as const, trendValue: "Active cases", icon: FileText, color: "green" as const },
            { label: "Pending Court", value: stats.pendingCourt, trend: "neutral" as const, trendValue: "Awaiting hearing", icon: CheckSquare, color: "blue" as const },
          ].map((k, i) => <StaggerChild key={k.label}><KpiCard {...k} delay={i * 0.08} /></StaggerChild>)}
        </StaggerParent>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pending Reports */}
        <ScrollReveal variant="slideLeft">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div><h3 className="text-sm font-bold text-[var(--navy)]">📋 <LocalizedText text="Pending Crime Reports" /></h3><p className="text-xs text-[var(--slate)] mt-0.5"><LocalizedText text="New reports awaiting assignment" /></p></div>
              <Link href="/detective/cases" className="text-xs font-semibold text-[var(--green)] hover:underline flex items-center gap-1"><LocalizedText text="View all" /> <ArrowRight size={12} /></Link>
            </div>
            {reportsError && <p role="alert" className="text-sm text-red-600">{reportsError}</p>}
            {loading ? (
              <p className="text-sm text-[var(--muted)] text-center py-6"><LocalizedText text="Loading reports..." /></p>
            ) : (
              <StaggerParent className="space-y-2">
                {crimeReports.slice(0, 5).map(report => (
                  <StaggerChild key={report.id}>
                    <div className="flex items-center gap-3 p-3 rounded-2xl hover:bg-[var(--surface2)] transition-colors hover-lift">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-[var(--navy)] truncate">{report.crimeType.replace(/_/g, ' ')}</p>
                          {report.isUrgent && (
                            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-700">URGENT</span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--slate)]">{report.caseNumber} · {new Date(report.submittedAt).toLocaleDateString()}</p>
                        <p className="text-xs text-[var(--muted)] truncate mt-1">{report.incidentLocation}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <StatusBadge label={report.status} />
                        <button className="p-1.5 rounded-lg hover:bg-[var(--surface2)] text-[var(--slate)] hover:text-[var(--green)] transition-colors"><Eye size={13} /></button>
                      </div>
                    </div>
                  </StaggerChild>
                ))}
                {!reportsError && crimeReports.length === 0 && <p className="text-sm text-[var(--muted)] text-center py-6"><LocalizedText text="No pending reports." /></p>}
              </StaggerParent>
            )}
          </div>
        </ScrollReveal>

        {/* Quick Actions */}
        <ScrollReveal variant="slideRight">
          <div className="card p-5">
            <h3 className="text-sm font-bold text-[var(--navy)] mb-1">⚡ <LocalizedText text="Quick Actions" /></h3>
            <p className="text-xs text-[var(--slate)] mb-4"><LocalizedText text="Common investigation tasks" /></p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Add Evidence", href: "/detective/evidence", color: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800", icon: FileText },
                { label: "View Tips", href: "/detective/nominations", color: "bg-green-50 dark:bg-green-900/20 text-[var(--green)] border-green-200 dark:border-green-800", icon: Users },
                { label: "Request Closure", href: "/detective/closure", color: "bg-yellow-50 dark:bg-yellow-900/20 text-[var(--yellow-dark)] border-yellow-200 dark:border-yellow-800", icon: CheckSquare },
                { label: "My Cases", href: "/detective/cases", color: "bg-pink-50 dark:bg-pink-900/20 text-[var(--pink)] border-pink-200 dark:border-pink-800", icon: FolderOpen },
              ].map(a => (
                <Link key={a.label} href={a.href}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border ${a.color} hover:shadow-md transition-all text-center hover-lift`}>
                  <a.icon size={20} />
                  <span className="text-xs font-semibold"><LocalizedText text={a.label} /></span>
                </Link>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Timeline */}
      <ScrollReveal variant="fadeUp">
        <div className="card p-5">
          <h3 className="text-sm font-bold text-[var(--navy)] mb-4">📍 <LocalizedText text="Recent Crime Reports Timeline" /></h3>
          <div className="relative pl-5">
            <div className="absolute left-1.5 top-0 bottom-0 w-px bg-[var(--border)]" />
            <StaggerParent className="space-y-4">
              {crimeReports.slice(0, 4).map(report => (
                <StaggerChild key={report.id}>
                  <div className="relative">
                    <span className="absolute -left-[22px] top-1 w-3 h-3 rounded-full bg-blue-500 border-2 border-[var(--card-bg)]" />
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      <div className="text-sm flex-1">
                        <span className="font-bold text-[var(--navy)]">{report.caseNumber}</span>
                        <span className="text-[var(--slate)]"> - </span>
                        <span className="font-semibold text-blue-600">{report.crimeType.replace(/_/g, ' ')}</span>
                        <span className="text-[var(--slate)]"> at {report.incidentLocation}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-[var(--muted)] shrink-0">
                        <Clock size={11} />
                        {new Date(report.submittedAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </StaggerChild>
              ))}
              {crimeReports.length === 0 && (
                <p className="text-sm text-[var(--muted)] text-center py-4">No recent reports</p>
              )}
            </StaggerParent>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );

  return dashboardContent;
}
