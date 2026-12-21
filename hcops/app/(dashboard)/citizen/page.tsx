"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  AlertCircle, Car, UserX, Award, Search,
  ArrowRight, Phone, Shield, FileText, Clock,
} from "lucide-react";
import { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import DataTable from "@/components/ui/DataTable";
import DashboardHero from "@/components/dashboard/DashboardHero";
import { toSubmissionStatuses, useCitizenSubmissions } from "@/lib/citizen-submissions";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

const services = [
  {
    title: "Report a Crime",
    description: "Report theft, assault, fraud, domestic violence or any criminal activity.",
    icon: AlertCircle,
    href: "/citizen/report",
    badge: "badge-red",
    badgeText: "Available",
    iconBg: "bg-red-50 text-red-600",
  },
  {
    title: "Traffic Incident",
    description: "Report traffic accidents, violations, drunk driving or road hazards.",
    icon: Car,
    href: "/citizen/traffic",
    badge: "badge-blue",
    badgeText: "Available",
    iconBg: "bg-blue-50 text-blue-600",
  },
  {
    title: "Missing Person",
    description: "Report a missing person or provide information about a missing case.",
    icon: UserX,
    href: "/citizen/missing",
    badge: "badge-yellow",
    badgeText: "Available",
    iconBg: "bg-orange-50 text-orange-600",
  },
  {
    title: "Nominate an Officer",
    description: "Recognise exceptional police officers for outstanding community service.",
    icon: Award,
    href: "/citizen/nomination",
    badge: "badge-green",
    badgeText: "Available",
    iconBg: "bg-green-50 text-green-600",
  },
  {
    title: "Track Your Report",
    description: "Check the current status of a previously submitted report using your reference number.",
    icon: Search,
    href: "/citizen/track",
    badge: "badge-blue",
    badgeText: "Available",
    iconBg: "bg-purple-50 text-purple-600",
  },
];

const steps = [
  { icon: FileText, title: "Submit", desc: "Fill in the report form with accurate details." },
  { icon: Clock, title: "Review", desc: "Officers review and register your report." },
  { icon: Shield, title: "Assigned", desc: "Case is assigned to the appropriate officer." },
  { icon: Search, title: "Track", desc: "Track progress using your reference number." },
];

export default function CitizenDashboard() {
  const { lang } = useTheme();
  const {
    submissions: citizenSubmissions,
    loading: submissionsLoading,
    error: submissionsError,
    retry: retrySubmissions,
  } = useCitizenSubmissions();
  const submissionStatuses = toSubmissionStatuses(citizenSubmissions);
  const dashboardContent = (
    <div className="space-y-6">
      {/* Hero banner */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <DashboardHero
          eyebrow="Hossana City Police Station"
          title="Citizen Services"
          description="Report incidents, track your cases, and connect with Hossana Police — safely and securely."
        >
          {/* Emergency */}
          <div className="flex items-center gap-2 mt-4 bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2.5 w-fit">
            <Phone size={16} className="shrink-0" />
            <span className="text-sm font-bold">Emergency Hotline:</span>
            <span className="text-xl font-extrabold tracking-widest">911</span>
          </div>
        </DashboardHero>
      </motion.div>

      {/* ── My Submissions Status ─────────────────── */}
      <section aria-labelledby="my-submissions-heading">
        <div className="mb-3 flex items-end justify-between gap-3 px-1">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
              {localizeUiLabel("Citizen activity", lang)}
            </p>
            <h3 id="my-submissions-heading" className="mt-1 flex items-center gap-2 text-base font-bold" style={{ color: "var(--navy)" }}>
              <span className="h-5 w-1 rounded-full" style={{ backgroundColor: "var(--green)" }} />
              {localizeUiLabel("My Submissions", lang)}
            </h3>
          </div>
          <Link href="/citizen/track" className="min-h-10 inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[var(--green)] hover:bg-[var(--green-light)]">
            {localizeUiLabel("Track a report", lang)} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
        <div className="card overflow-hidden border-t-4" style={{ borderTopColor: "var(--green)" }}>
          {submissionsError && (
            <div role="alert" className="flex items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              <span>{submissionsError}</span>
              <button onClick={retrySubmissions} className="shrink-0 font-semibold underline">{localizeUiLabel("Retry", lang)}</button>
            </div>
          )}
          <DataTable
            data={submissionStatuses}
            columns={[
              { key: "caseNumber", header: "Case #", sortable: true },
              { key: "title", header: "Title", sortable: true },
              {
                key: "status", header: "Status", sortable: true,
                render: (row) => (
                  <span className={`badge text-[11px] ${["approved", "awarded", "resolved", "found_safe"].includes(row.status) ? "badge-green" :
                      ["rejected", "found_deceased"].includes(row.status) ? "badge-red" :
                        ["pending", "under_review", "action_required"].includes(row.status) ? "badge-yellow" :
                          row.status === "closed" ? "badge-gray" : "badge-blue"
                    }`}>
                    {localizeUiLabel(String(row.status).replace(/_/g, " "), lang)}
                  </span>
                ),
              },
              {
                key: "submittedDate", header: "Submitted", sortable: true,
                render: (row) => new Date(row.submittedDate).toLocaleDateString(lang === "am" ? "am-ET" : "en-US"),
              },
              {
                key: "lastUpdated", header: "Updated", sortable: true,
                render: (row) => new Date(row.lastUpdated).toLocaleDateString(lang === "am" ? "am-ET" : "en-US"),
              },
            ]}
            pageSize={5}
            showPageSizeLabel={false}
            emptyMessage={submissionsLoading ? "Loading submissions…" : "No submissions yet"}
          />
        </div>
      </section>

      {/* ── Available Services ───────────────────── */}
      <div>
        <h3 className="text-sm font-bold mb-3 uppercase tracking-wide px-1 flex items-center gap-2"
          style={{ color: "var(--slate)" }}>
          <span className="w-1 h-4 rounded-full inline-block" style={{ backgroundColor: "var(--green)" }} />
          {localizeUiLabel("Available Services", lang)}
        </h3>
        <StaggerParent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((s) => (
            <StaggerChild key={s.href}>
              <motion.div
                whileHover={{ y: -4, boxShadow: "0 16px 32px -8px rgba(0,0,0,0.12)" }}
                className="card p-5 flex flex-col h-full"
              >
                {/* Icon + badge */}
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${s.iconBg}`}>
                    <s.icon size={20} />
                  </div>
                  <span className={`badge ${s.badge} text-[11px]`}>{localizeUiLabel(s.badgeText, lang)}</span>
                </div>

                {/* Text */}
                <h4 className="text-sm font-bold mb-1.5" style={{ color: "var(--navy)" }}>{localizeUiLabel(s.title, lang)}</h4>
                <p className="text-xs leading-relaxed flex-1" style={{ color: "var(--slate)" }}>{localizeUiLabel(s.description, lang)}</p>

                {/* CTA */}
                <Link
                  href={s.href}
                  className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border-2 text-sm font-semibold transition-all hover:text-white"
                  style={{
                    borderColor: "var(--green)",
                    color: "var(--green)",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--green)"; (e.currentTarget as HTMLElement).style.color = "white"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = ""; (e.currentTarget as HTMLElement).style.color = "var(--green)"; }}
                >
                  {localizeUiLabel("Access Service", lang)} <ArrowRight size={14} />
                </Link>
              </motion.div>
            </StaggerChild>
          ))}
        </StaggerParent>
      </div>

      {/* ── How It Works ─────────────────────────── */}
      <div>
        <h3 className="text-sm font-bold mb-3 uppercase tracking-wide px-1 flex items-center gap-2"
          style={{ color: "var(--slate)" }}>
          <span className="w-1 h-4 rounded-full inline-block" style={{ backgroundColor: "var(--green)" }} />
          {localizeUiLabel("How It Works", lang)}
        </h3>
        <div className="card p-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center text-center p-3 rounded-2xl transition-colors hover-lift"
                style={{ backgroundColor: "var(--surface2)" }}
              >
                <div className="relative mb-3">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: "var(--green-light)" }}>
                    <step.icon size={19} style={{ color: "var(--green)" }} />
                  </div>
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center"
                    style={{ backgroundColor: "var(--green)" }}>
                    {i + 1}
                  </span>
                </div>
                <p className="text-xs font-bold mb-1" style={{ color: "var(--navy)" }}>{localizeUiLabel(step.title, lang)}</p>
                <p className="text-[11px] leading-relaxed" style={{ color: "var(--slate)" }}>{localizeUiLabel(step.desc, lang)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Privacy notice ───────────────────────── */}
      <div
        className="card p-4 flex items-start gap-3 border-l-4"
        style={{ borderLeftColor: "var(--green)" }}
      >
        <Shield size={18} className="shrink-0 mt-0.5" style={{ color: "var(--green)" }} />
        <div>
          <p className="text-sm font-bold" style={{ color: "var(--navy)" }}>🔒 Your Privacy is Protected</p>
          <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--slate)" }}>
            You may submit reports anonymously. Personal details are only shared with authorised officers.
            Investigation details, evidence, and officer information are never shown in public tracking.
          </p>
        </div>
      </div>
    </div>
  );

  return dashboardContent;
}
