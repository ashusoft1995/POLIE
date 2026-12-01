"use client";
import { useDateString } from "@/lib/useDateString";
import Link from "next/link";
import { Users, Shield, Activity, Settings, ArrowRight, Clock, CheckCircle, AlertCircle } from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import StatusBadge from "@/components/ui/StatusBadge";
import ScrollReveal, { StaggerParent, StaggerChild, CountUp } from "@/components/ui/ScrollReveal";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { mockUsers } from "@/lib/mock-data/auth";
import { mockActivityLog } from "@/lib/mock-data/cases";
import { useDashboardStats } from "@/lib/useDashboardStats";
import { useSessionUser } from "@/lib/useSessionUser";

const systemServices = [
  { name: "API Gateway", status: "Operational", uptime: "99.9%", icon: Activity },
  { name: "Database Server", status: "Operational", uptime: "99.8%", icon: Shield },
  { name: "Authentication", status: "Operational", uptime: "100%", icon: Shield },
  { name: "File Storage", status: "Operational", uptime: "99.7%", icon: Activity },
  { name: "Notification Queue", status: "Operational", uptime: "99.5%", icon: Activity },
  { name: "Citizen Portal", status: "Operational", uptime: "99.9%", icon: Activity },
];

export default function SystemAdminDashboard() {
  const dateStr = useDateString();
  const stats = useDashboardStats();
  const user = useSessionUser();
  const displayName = user?.fullName ?? user?.name ?? "Sys. Admin Yonas Tesfaye";

  const dashboardContent = (
    <div className="space-y-6">
      {/* Hero Section */}
      <ScrollReveal variant="fadeDown">
        <div className="card relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-700 to-slate-900 p-6 text-white shadow-xl hover-lift border-0">
          <div className="pointer-events-none absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/5" />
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
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📊 Quick Stats</h3>
        <StaggerParent className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Registered Users", value: stats.totalEmployees || mockUsers.length, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20 border-blue-200" },
            { label: "Active Employees", value: stats.activeEmployees || mockUsers.length, color: "text-[var(--green)] bg-green-50 dark:bg-green-900/20 border-green-200" },
            { label: "Services Online", value: systemServices.length, color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20 border-amber-200" },
            { label: "Security Alerts", value: 0, color: "text-pink-600 bg-pink-50 dark:bg-pink-900/20 border-pink-200" },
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
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📈 Key Metrics</h3>
        <StaggerParent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Users", value: stats.totalEmployees || mockUsers.length, trend: "up" as const, trendValue: "In system", icon: Users, color: "blue" as const },
            { label: "Active Accounts", value: stats.activeEmployees || mockUsers.length, trend: "up" as const, trendValue: "All active", icon: Shield, color: "green" as const },
            { label: "System Services", value: systemServices.length, trend: "up" as const, trendValue: "All operational", icon: Activity, color: "yellow" as const },
            { label: "Uptime Average", value: 99, trend: "up" as const, trendValue: "This month", icon: CheckCircle, color: "pink" as const },
          ].map((k, i) => (
            <StaggerChild key={k.label}>
              <KpiCard {...k} delay={i * 0.08} />
            </StaggerChild>
          ))}
        </StaggerParent>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* System Services */}
        <ScrollReveal variant="slideLeft">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-[var(--navy)]">🖥️ System Services</h3>
                <p className="text-xs text-[var(--slate)] mt-0.5">Infrastructure health check</p>
              </div>
              <Link href="/system-admin/services" className="text-xs font-semibold text-[var(--green)] hover:underline flex items-center gap-1">
                View all <ArrowRight size={12} />
              </Link>
            </div>
            <StaggerParent className="space-y-2">
              {systemServices.map((service) => (
                <StaggerChild key={service.name}>
                  <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-[var(--surface2)] transition-colors hover-lift">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[var(--navy)] truncate">{service.name}</p>
                        <p className="text-xs text-[var(--slate)]">Uptime: {service.uptime}</p>
                      </div>
                    </div>
                    <StatusBadge label={service.status} />
                  </div>
                </StaggerChild>
              ))}
            </StaggerParent>
          </div>
        </ScrollReveal>

        {/* User Management */}
        <ScrollReveal variant="slideRight">
          <div className="card p-5">
            <h3 className="text-sm font-bold text-[var(--navy)] mb-1">👥 User Management</h3>
            <p className="text-xs text-[var(--slate)] mb-4">System users and access</p>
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
                  <span className="text-xs font-semibold">{a.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Activity Log */}
      <ScrollReveal variant="fadeUp">
        <div className="card p-5">
          <h3 className="text-sm font-bold text-[var(--navy)] mb-4">📍 Recent System Activity</h3>
          <div className="relative pl-5">
            <div className="absolute left-1.5 top-0 bottom-0 w-px bg-[var(--border)]" />
            <StaggerParent className="space-y-4">
              {mockActivityLog.slice(0, 4).map((log) => (
                <StaggerChild key={log.id}>
                  <div className="relative">
                    <span className="absolute -left-[22px] top-1 w-3 h-3 rounded-full bg-slate-500 border-2 border-[var(--card-bg)]" />
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                      <div className="text-sm flex-1">
                        <span className="font-bold text-[var(--navy)]">{log.action}</span>
                        <span className="text-[var(--slate)]"> - </span>
                        <span className="text-[var(--slate)]">{log.details}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-[var(--muted)] shrink-0">
                        <Clock size={11} />
                        {log.timestamp}
                      </div>
                    </div>
                  </div>
                </StaggerChild>
              ))}
            </StaggerParent>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );

  return (
    <DashboardLayout roleLabel="SYSTEM ADMIN" userName={displayName}>
      {dashboardContent}
    </DashboardLayout>
  );
}
