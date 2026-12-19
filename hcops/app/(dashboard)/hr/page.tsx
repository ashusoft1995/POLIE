"use client";
import { useEffect, useState } from "react";
import { useDateString } from "@/lib/useDateString";
import Link from "next/link";
import { Users, UserPlus, CalendarDays, DollarSign, ArrowRight, CheckCircle } from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import LocalizedText from "@/components/LocalizedText";
import StatusBadge from "@/components/ui/StatusBadge";
import ScrollReveal, { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import { useDashboardStats } from "@/lib/useDashboardStats";
import { employeeRecordApi, leaveApi, type EmployeeRecord, type LeaveRequestRecord } from "@/lib/api-client";
import { useToast } from "@/lib/hooks/useToast";
import ToastContainer from "@/components/ui/toast";

export default function HRDashboard() {
  const dateStr = useDateString();
  const stats = useDashboardStats();
  const [officers, setOfficers] = useState<EmployeeRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestRecord[]>([]);
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    let active = true;
    Promise.allSettled([employeeRecordApi.getAll(), leaveApi.getAll()]).then(([employees, leave]) => {
      if (!active) return;
      if (employees.status === "fulfilled") setOfficers(employees.value);
      else addToast("Unable to load staff records.", "error");
      if (leave.status === "fulfilled") setLeaveRequests(leave.value);
      else addToast("Unable to load leave requests.", "error");
    });
    return () => { active = false; };
  }, [addToast]);

  const approvedOfficers = officers.filter(
    (o) => o.employmentStatus !== "PENDING_APPROVAL" && o.employmentStatus !== "REJECTED"
  );
  const pendingLeave = leaveRequests.filter((request) => request.status === "PENDING");
  const onLeave = approvedOfficers.filter((officer) => officer.employmentStatus === "ON_LEAVE").length;

  const dashboardContent = (
    <div className="space-y-6">
      {stats.unavailableSources.length > 0 && (
        <p role="alert" className="card p-4 text-sm text-amber-700">
          Some dashboard totals may be incomplete because these records could not be loaded: {stats.unavailableSources.join(", ")}.
        </p>
      )}
      {/* Hero Section */}
      <ScrollReveal variant="fadeDown">
        <div className="card relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 to-blue-950 px-4 py-3 text-white shadow-xl hover-lift border-0">
          <div className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute -bottom-6 -left-6 w-32 h-32 rounded-full bg-white/5" />
          <div className="relative">
            <p className="text-blue-200 text-sm font-medium">👥 Human Resources Department</p>
            <h2 className="text-2xl font-extrabold mt-1">HR Management</h2>
            <p className="text-blue-100 text-sm mt-2">
              {dateStr} · <LocalizedText text="Manage staff and leave requests" />
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* KPI Cards */}
      <div>
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📊 <LocalizedText text="Key Metrics" /></h3>
        <StaggerParent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Officers", value: stats.totalEmployees, trend: "up" as const, trendValue: "In system", icon: Users, color: "blue" as const },
            { label: "Active Officers", value: stats.activeEmployees, trend: "up" as const, trendValue: "On duty", icon: Users, color: "green" as const },
            { label: "On Leave", value: onLeave, trend: "neutral" as const, trendValue: "Currently away", icon: CalendarDays, color: "yellow" as const },
            { label: "Pending Leave Reqs", value: stats.pendingLeave, trend: "neutral" as const, trendValue: "Awaiting approval", icon: CheckCircle, color: "pink" as const },
          ].map((k, i) => <StaggerChild key={k.label}><KpiCard {...k} delay={i * 0.08} /></StaggerChild>)}
        </StaggerParent>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Leave Requests */}
        <ScrollReveal variant="slideLeft">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div><h3 className="text-sm font-bold text-[var(--navy)]">📋 <LocalizedText text="Leave Requests" /></h3><p className="text-xs text-[var(--slate)] mt-0.5"><LocalizedText text="Pending approval" /></p></div>
              <Link href="/hr/leave" className="text-xs font-semibold text-[var(--green)] hover:underline flex items-center gap-1"><LocalizedText text="View all" /> <ArrowRight size={12} /></Link>
            </div>
            <StaggerParent className="space-y-2">
              {pendingLeave.length === 0 && (
                <p className="py-5 text-center text-sm text-[var(--muted)]"><LocalizedText text="No pending leave requests." /></p>
              )}
              {pendingLeave.slice(0, 4).map(l => (
                <StaggerChild key={l.id}>
                  <div className="flex items-center gap-3 p-3 rounded-2xl hover:bg-[var(--surface2)] transition-colors hover-lift">
                    <div className="w-9 h-9 rounded-xl bg-[var(--green-light)] flex items-center justify-center text-[var(--green)] font-bold text-sm shrink-0">
                      {(l.employee?.fullName || "Staff").split(" ").map((n) => n[0]).slice(0, 2).join("")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--navy)] truncate">{l.employee?.fullName || "Staff member"}</p>
                      <p className="text-xs text-[var(--slate)]">{l.leaveType.replace(/_/g, " ")} · {l.startDate} → {l.endDate}</p>
                    </div>
                    <StatusBadge label={l.status} />
                  </div>
                </StaggerChild>
              ))}
            </StaggerParent>
          </div>
        </ScrollReveal>

        {/* Officer Directory */}
        <ScrollReveal variant="slideRight">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div><h3 className="text-sm font-bold text-[var(--navy)]">👮 <LocalizedText text="Officer Directory" /></h3><p className="text-xs text-[var(--slate)] mt-0.5"><LocalizedText text="Recent additions" /></p></div>
              <Link href="/hr/officers" className="text-xs font-semibold text-[var(--green)] hover:underline flex items-center gap-1"><LocalizedText text="View all" /> <ArrowRight size={12} /></Link>
            </div>
            <StaggerParent className="space-y-2">
              {approvedOfficers.slice(0, 4).map(o => (
                <StaggerChild key={o.id}>
                  <div className="flex items-center gap-3 p-3 rounded-2xl hover:bg-[var(--surface2)] transition-colors hover-lift">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-700 to-blue-950 flex items-center justify-center text-white text-xs font-bold shrink-0">
                      {o.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--navy)] truncate">{o.fullName}</p>
                      <p className="text-xs text-[var(--slate)]">{o.rank} · {o.department}</p>
                    </div>
                    <StatusBadge label={o.employmentStatus.replace(/_/g, " ")} />
                  </div>
                </StaggerChild>
              ))}
              {approvedOfficers.length === 0 && (
                <p className="py-5 text-center text-sm text-[var(--muted)]"><LocalizedText text="No staff records found." /></p>
              )}
            </StaggerParent>
          </div>
        </ScrollReveal>
      </div>

      {/* Quick Actions */}
      <ScrollReveal variant="fadeUp">
        <div className="card p-5">
          <h3 className="text-sm font-bold text-[var(--navy)] mb-1">⚡ <LocalizedText text="Quick Actions" /></h3>
          <p className="text-xs text-[var(--slate)] mb-4"><LocalizedText text="HR management tasks" /></p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Register Officer", href: "/hr/register", color: "bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800", icon: UserPlus },
              { label: "View Directory", href: "/hr/officers", color: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800", icon: Users },
              { label: "Leave Requests", href: "/hr/leave", color: "bg-yellow-50 dark:bg-yellow-900/20 text-[var(--yellow-dark)] border-yellow-200 dark:border-yellow-800", icon: CalendarDays },
              { label: "Payroll", href: "/hr/payroll", color: "bg-green-50 dark:bg-green-900/20 text-[var(--green)] border-green-200 dark:border-green-800", icon: DollarSign },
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
  );

  return (
    <>
      {dashboardContent}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
