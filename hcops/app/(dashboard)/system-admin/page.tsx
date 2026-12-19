"use client";
import { useDateString } from "@/lib/useDateString";
import Link from "next/link";
import { Users, Shield, Activity, Settings, ArrowRight, CheckCircle } from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import LocalizedText from "@/components/LocalizedText";
import ScrollReveal, { StaggerParent, StaggerChild, CountUp } from "@/components/ui/ScrollReveal";
import { useDashboardStats } from "@/lib/useDashboardStats";

export default function SystemAdminDashboard() {
  const dateStr = useDateString();
  const stats = useDashboardStats();

  const dashboardContent = (
    <div className="space-y-6">
      {stats.unavailableSources.length > 0 && (
        <p role="alert" className="card p-4 text-sm text-amber-700">
          <LocalizedText text="Some dashboard totals may be incomplete because these records could not be loaded:" /> {stats.unavailableSources.join(", ")}.
        </p>
      )}
      {/* Hero Section */}
      <ScrollReveal variant="fadeDown">
        <div className="card relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 px-4 py-3 text-white shadow-xl hover-lift border-0">
          <div className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute -bottom-6 -left-6 w-32 h-32 rounded-full bg-white/5" />
          <div className="relative">
            <p className="text-slate-400 text-sm font-medium">⚙️ System Administration</p>
            <h2 className="text-2xl font-extrabold mt-1">Systems & Operations</h2>
            <p className="text-slate-300 text-sm mt-2">
              {dateStr} · Monitor users, systems, and infrastructure
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap gap-2 mt-4">
              <Link
                href="/system-admin/users"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                <Users size={15} /> Manage Users
              </Link>
              <Link
                href="/system-admin/logs"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
              >
                <Activity size={15} /> System Logs
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Quick Stats */}
      <div>
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📊 <LocalizedText text="Quick Stats" /></h3>
        <StaggerParent className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Registered Employees", value: stats.totalEmployees, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20 border-blue-200" },
            { label: "Active Employees", value: stats.activeEmployees, color: "text-[var(--green)] bg-green-50 dark:bg-green-900/20 border-green-200" },
            { label: "Open Cases", value: stats.openCases, color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20 border-amber-200" },
            { label: "Pending Crime Reports", value: stats.pendingReports, color: "text-pink-600 bg-pink-50 dark:bg-pink-900/20 border-pink-200" },
          ].map((s) => (
            <StaggerChild key={s.label}>
              <div className={`card border p-4 hover-lift ${s.color}`}>
                <p className={`text-3xl font-extrabold tabular-nums ${s.color.split(" ")[0]}`}>
                  <CountUp to={s.value} />
                </p>
                <p className="text-xs font-semibold mt-1 text-var(--charcoal)">{s.label}</p>
              </div>
            </StaggerChild>
          ))}
        </StaggerParent>
      </div>

      {/* KPI Cards */}
      <div>
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📈 <LocalizedText text="Key Metrics" /></h3>
        <StaggerParent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Employees", value: stats.totalEmployees, trend: "neutral" as const, trendValue: "Database records", icon: Users, color: "blue" as const },
            { label: "Active Employees", value: stats.activeEmployees, trend: "neutral" as const, trendValue: "Database records", icon: Shield, color: "green" as const },
            { label: "Cases", value: stats.totalCases, trend: "neutral" as const, trendValue: "Database records", icon: Activity, color: "yellow" as const },
            { label: "Missing Person Reports", value: stats.totalMissing, trend: "neutral" as const, trendValue: "Database records", icon: CheckCircle, color: "pink" as const },
          ].map((k, i) => (
            <StaggerChild key={k.label}>
              <KpiCard {...k} delay={i * 0.08} />
            </StaggerChild>
          ))}
        </StaggerParent>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* System administration links */}
        <ScrollReveal variant="slideLeft">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-[var(--navy)]">🖥️ <LocalizedText text="System Administration" /></h3>
                <p className="text-xs text-[var(--slate)] mt-0.5"><LocalizedText text="Manage application accounts and settings" /></p>
              </div>
            </div>
            <p className="text-sm text-[var(--slate)]"><LocalizedText text="Service uptime and security alerts are not currently exposed by the backend." /></p>
          </div>
        </ScrollReveal>

        {/* User Management */}
        <ScrollReveal variant="slideRight">
          <div className="card p-5">
            <h3 className="text-sm font-bold text-[var(--navy)] mb-1">👥 <LocalizedText text="User Management" /></h3>
            <p className="text-xs text-[var(--slate)] mb-4"><LocalizedText text="System users and access" /></p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Manage Users", href: "/system-admin/users", color: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800", icon: Users },
                { label: "Security Logs", href: "/system-admin/logs", color: "bg-green-50 dark:bg-green-900/20 text-[var(--green)] border-green-200 dark:border-green-800", icon: Shield },
                { label: "Settings", href: "/system-admin/settings", color: "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800", icon: Settings },
                { label: "Backups", href: "/system-admin/backups", color: "bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800", icon: Activity },
              ].map((a) => (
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
