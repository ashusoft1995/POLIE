"use client";
import { useEffect, useState } from "react";
import { useDateString } from "@/lib/useDateString";
import Link from "next/link";
import { Users, UserPlus, FileText, ArrowRight, Clock, AlertTriangle } from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import LocalizedText from "@/components/LocalizedText";
import StatusBadge from "@/components/ui/StatusBadge";
import ScrollReveal, { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import { criminalRecordsApi } from "@/lib/api-client";
import { useDashboardStats } from "@/lib/useDashboardStats";
import DashboardHero from "@/components/dashboard/DashboardHero";

export default function PreventiveDashboard() {
  const dateStr = useDateString();
  const stats = useDashboardStats();
  const [records, setRecords] = useState<any[]>([]);
  const [recordsError, setRecordsError] = useState("");

  useEffect(() => {
    let active = true;
    criminalRecordsApi.getAll()
      .then(data => { if (active) { setRecords(data); setRecordsError(""); } })
      .catch(error => {
        if (active) setRecordsError(error instanceof Error ? error.message : "Could not load criminal records.");
      });
    return () => { active = false; };
  }, []);

  const dashboardContent = (
    <div className="space-y-6">
      {stats.unavailableSources.length > 0 && (
        <p role="alert" className="card p-4 text-sm text-amber-700">
          <LocalizedText text="Some dashboard totals may be incomplete because these records could not be loaded:" /> {stats.unavailableSources.join(", ")}.
        </p>
      )}
      {/* Hero Section */}
      <ScrollReveal variant="fadeDown">
        <DashboardHero
          eyebrow="🛡️ Preventive Police Division"
          title="Criminal Prevention"
          description={`${dateStr} · Monitor and register criminal records`}
        />
      </ScrollReveal>

      {/* KPI Cards */}
      <div>
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📊 <LocalizedText text="Key Metrics" /></h3>
        <StaggerParent className="preventive-kpis grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Criminal Records", value: records.length, trend: "neutral" as const, trendValue: "In database", icon: Users, color: "blue" as const },
            { label: "Convicted", value: records.filter(c => c.status === "CONVICTED").length, trend: "neutral" as const, trendValue: "In database", icon: AlertTriangle, color: "green" as const },
            { label: "Arrested", value: records.filter(c => c.status === "ARRESTED").length, trend: "neutral" as const, trendValue: "In database", icon: Users, color: "yellow" as const },
            { label: "Pending Reports", value: stats.pendingReports, trend: "up" as const, trendValue: "This month", icon: FileText, color: "green" as const },
          ].map((k, i) => <StaggerChild key={k.label}><KpiCard {...k} delay={i * 0.08} /></StaggerChild>)}
        </StaggerParent>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Criminal Records */}
        <ScrollReveal variant="slideLeft">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-[var(--navy)]">📋 <LocalizedText text="Recent Criminal Records" /></h3>
                <p className="text-xs text-[var(--slate)] mt-0.5"><LocalizedText text="Latest entries in the database" /></p>
              </div>
              <Link href="/preventive/criminals" className="text-xs font-semibold text-[var(--green)] hover:underline flex items-center gap-1">
                <LocalizedText text="View all" /> <ArrowRight size={12} />
              </Link>
            </div>
            {recordsError && <p role="alert" className="text-sm text-red-600">{recordsError}</p>}
            <StaggerParent className="space-y-2">
              {records.slice(0, 5).map(c => (
                <StaggerChild key={c.id ?? c.caseNumber ?? c.fullName}>
                  {(() => {
                    const recordName = String(c.name ?? c.fullName ?? "Unknown");
                    const initials = recordName
                      .split(/\s+/)
                      .filter(Boolean)
                      .map((namePart: string) => namePart[0])
                      .slice(0, 2)
                      .join("");
                    return (
                  <div className="flex items-center gap-3 p-3 rounded-2xl hover:bg-[var(--surface2)] transition-colors hover-lift">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center text-[var(--green)] font-bold text-sm shrink-0">
                      {initials || "?"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--navy)] truncate">{recordName}</p>
                      <p className="text-xs text-[var(--slate)]">{c.offence} · {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "Date unavailable"}</p>
                    </div>
                    <StatusBadge label={c.status?.replaceAll("_", " ") ?? "Unknown"} />
                  </div>
                    );
                  })()}
                </StaggerChild>
              ))}
              {!recordsError && records.length === 0 && <p className="py-6 text-center text-sm text-[var(--muted)]"><LocalizedText text="No criminal records found." /></p>}
            </StaggerParent>
          </div>
        </ScrollReveal>

        {/* Quick Actions */}
        <ScrollReveal variant="slideRight">
          <div className="card p-5">
            <h3 className="text-sm font-bold text-[var(--navy)] mb-1">⚡ <LocalizedText text="Quick Actions" /></h3>
            <p className="text-xs text-[var(--slate)] mb-4"><LocalizedText text="Common preventive tasks" /></p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Register Criminal", href: "/preventive/register", color: "bg-green-50 dark:bg-green-900/20 text-[var(--green)] border-green-200 dark:border-green-800", icon: UserPlus },
                { label: "View Database", href: "/preventive/criminals", color: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800", icon: Users },
                { label: "Generate Report", href: "/preventive/reports", color: "bg-green-50 dark:bg-green-900/20 text-[var(--green)] border-green-200 dark:border-green-800", icon: FileText },
                { label: "Forward to Detective", href: "/preventive/forward", color: "bg-green-50 dark:bg-green-900/20 text-[var(--green)] border-green-200 dark:border-green-800", icon: ArrowRight },
              ].map(a => (
                <Link
                  key={a.label}
                  href={a.href}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border ${a.color} hover:shadow-md transition-all hover-lift`}
                >
                  <a.icon size={20} />
                  <span className="text-xs font-semibold"><LocalizedText text={a.label} /></span>
                </Link>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>

    </div>
  );

  return dashboardContent;
}
