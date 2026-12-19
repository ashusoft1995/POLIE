"use client";
import { useEffect, useMemo, useState } from "react";
import { useDateString } from "@/lib/useDateString";
import Link from "next/link";
import { AlertTriangle, FilePlus, BarChart2, ArrowRight, Clock, Car } from "lucide-react";
import KpiCard from "@/components/dashboard/KpiCard";
import LocalizedText from "@/components/LocalizedText";
import StatusBadge from "@/components/ui/StatusBadge";
import ScrollReveal, { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { trafficApi } from "@/lib/api-client";

export default function TrafficDashboard() {
  const dateStr = useDateString();
  const [reports, setReports] = useState<any[]>([]);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    trafficApi.getAll()
      .then(data => { if (active) { setReports(data); setLoadError(""); } })
      .catch(error => {
        if (active) setLoadError(error instanceof Error ? error.message : "Could not load traffic reports.");
      });
    return () => { active = false; };
  }, []);

  const weeklyData = useMemo(() => {
    const today = new Date();
    const monday = new Date(today);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return { key: date.toDateString(), day: date.toLocaleDateString("en", { weekday: "short" }), accidents: 0 };
    });
    for (const report of reports) {
      const date = new Date(report.incidentDate);
      const day = days.find(item => item.key === date.toDateString());
      if (day) day.accidents += 1;
    }
    return days;
  }, [reports]);
  const injuries = reports.reduce((sum, item) => sum + (item.injuredCount ?? 0), 0);
  const fatalities = reports.reduce((sum, item) => sum + (item.fatalitiesCount ?? 0), 0);
  const recentReports = useMemo(() => [...reports]
    .sort((a, b) => Date.parse(b.incidentDate ?? "") - Date.parse(a.incidentDate ?? ""))
    .slice(0, 4), [reports]);

  const dashboardContent = (
    <div className="space-y-6">
      {loadError && <p role="alert" className="card p-4 text-sm text-red-600">{loadError}</p>}
      {/* Hero Section */}
      <ScrollReveal variant="fadeDown">
        <div className="card relative overflow-hidden rounded-2xl bg-gradient-to-br from-yellow-500 to-yellow-700 px-4 py-3 text-white shadow-xl hover-lift border-0">
          <div className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/5" />
          <div className="pointer-events-none absolute -bottom-6 -left-6 w-32 h-32 rounded-full bg-white/5" />
          <div className="relative">
            <p className="text-yellow-200 text-sm font-medium">🚨 <LocalizedText text="Traffic Division" /></p>
            <h2 className="text-2xl font-extrabold mt-1"><LocalizedText text="Traffic Management" /></h2>
            <p className="text-yellow-100 text-sm mt-2">
              {dateStr} · <LocalizedText text="Monitor and manage traffic incidents" />
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* KPI Cards */}
      <div>
        <h3 className="text-sm font-bold text-[var(--navy)] mb-4 uppercase tracking-wide px-1">📊 <LocalizedText text="Key Metrics" /></h3>
        <StaggerParent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Traffic Reports", value: reports.length, trend: "neutral" as const, trendValue: "All records", icon: Car, color: "blue" as const },
            { label: "Under Review", value: reports.filter(item => ["PENDING", "UNDER_REVIEW"].includes(item.status)).length, trend: "neutral" as const, trendValue: "Current records", icon: AlertTriangle, color: "yellow" as const },
            { label: "Reported Injuries", value: injuries, trend: "neutral" as const, trendValue: "All records", icon: AlertTriangle, color: "pink" as const },
            { label: "Reported Fatalities", value: fatalities, trend: "neutral" as const, trendValue: "All records", icon: AlertTriangle, color: "green" as const },
          ].map((k, i) => <StaggerChild key={k.label}><KpiCard {...k} delay={i * 0.08} /></StaggerChild>)}
        </StaggerParent>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Accidents */}
        <ScrollReveal variant="slideLeft">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-[var(--navy)]">📋 <LocalizedText text="Recent Accidents" /></h3>
                <p className="text-xs text-[var(--slate)] mt-0.5"><LocalizedText text="Latest recorded incidents" /></p>
              </div>
              <Link href="/traffic/accidents" className="text-xs font-semibold text-[var(--green)] hover:underline flex items-center gap-1">
                <LocalizedText text="View all" /> <ArrowRight size={12} />
              </Link>
            </div>
            <StaggerParent className="space-y-2">
              {recentReports.map(a => (
                <StaggerChild key={a.id}>
                  <div className="flex items-start gap-3 p-3 rounded-2xl hover:bg-[var(--surface2)] transition-colors hover-lift">
                    <div className="w-9 h-9 rounded-xl bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center shrink-0">
                      <Car size={16} className="text-yellow-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[var(--navy)] truncate">{a.incidentType} · {a.location}</p>
                      <p className="text-xs text-[var(--slate)]">{a.incidentDate ? new Date(a.incidentDate).toLocaleDateString() : "Date unavailable"} · {a.injuredCount ?? 0} injuries · {a.fatalitiesCount ?? 0} fatalities</p>
                    </div>
                    <StatusBadge label={a.status?.replaceAll("_", " ") ?? "Unknown"} />
                  </div>
                </StaggerChild>
              ))}
              {recentReports.length === 0 && !loadError && <p className="py-6 text-center text-sm text-[var(--muted)]"><LocalizedText text="No traffic reports found." /></p>}
            </StaggerParent>
          </div>
        </ScrollReveal>

        {/* Weekly Trend */}
        <ScrollReveal variant="slideRight">
          <div className="card p-5">
            <h3 className="text-sm font-bold text-[var(--navy)] mb-1">📈 <LocalizedText text="Weekly Trend" /></h3>
            <p className="text-xs text-[var(--slate)] mb-4"><LocalizedText text="Accidents per day this week" /></p>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={weeklyData} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--slate)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--slate)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid var(--border)", background: "var(--card-bg)" }} />
                <Bar dataKey="accidents" fill="#EAB308" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ScrollReveal>
      </div>

      {/* Quick Actions */}
      <ScrollReveal variant="fadeUp">
        <div className="card p-5">
          <h3 className="text-sm font-bold text-[var(--navy)] mb-1">⚡ <LocalizedText text="Quick Actions" /></h3>
          <p className="text-xs text-[var(--slate)] mb-4"><LocalizedText text="Common traffic management tasks" /></p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Report Accident", href: "/traffic/report", color: "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800", icon: AlertTriangle },
              { label: "View Incidents", href: "/traffic/incidents", color: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800", icon: Car },
              { label: "Generate Report", href: "/traffic/reports", color: "bg-green-50 dark:bg-green-900/20 text-[var(--green)] border-green-200 dark:border-green-800", icon: BarChart2 },
              { label: "Manage Violations", href: "/traffic/violations", color: "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800", icon: FilePlus },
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
  );

  return dashboardContent;
}
