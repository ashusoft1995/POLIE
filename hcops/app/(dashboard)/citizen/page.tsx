"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { User, LogOut, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/session";
import {
  AlertCircle, Car, UserX, Award, Search,
  ArrowRight, Phone, Shield, FileText, Clock,
} from "lucide-react";
import { StaggerParent, StaggerChild } from "@/components/ui/ScrollReveal";
import { SubmissionStatus } from "@/components/formSections";
import type { SubmissionStatusType } from "@/components/formSections";
import DataTable from "@/components/ui/DataTable";

const mockStatuses: SubmissionStatusType[] = [
  {
    caseNumber: "RPT-2024-247",
    title: "Crime Report - Theft",
    status: "under_review",
    submittedDate: new Date(Date.now() - 86400000).toISOString(),
    lastUpdated: new Date().toISOString(),
    notes: "Report is being reviewed by the assigned officer.",
  },
  {
    caseNumber: "TRF-2024-101",
    title: "Traffic Incident - Minor Collision",
    status: "approved",
    submittedDate: new Date(Date.now() - 172800000).toISOString(),
    lastUpdated: new Date().toISOString(),
    notes: "Report documented and filed.",
  },
];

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
  const router = useRouter();

  const handleLogout = () => {
    clearSession();
    router.replace("/login");
  };

  const dashboardContent = (
    <div className="space-y-6">
      {/* Hero banner */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="card relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--green)] to-[var(--green-dark)] p-6 text-white shadow-xl hover-lift border-0"
      >
        <div className="pointer-events-none absolute -top-10 -right-10 w-52 h-52 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/5" />
        <div className="relative">
          <p className="text-blue-100 text-sm font-medium mb-1">Hossana City Police Station</p>
          <h2 className="text-2xl font-extrabold leading-tight">Citizen Services</h2>
          <p className="text-blue-100 text-sm mt-2 max-w-md">
            Report incidents, track your cases, and connect with Hossana Police — safely and securely.
          </p>
          {/* Emergency */}
          <div className="flex items-center gap-2 mt-4 bg-white/15 backdrop-blur-sm rounded-xl px-4 py-2.5 w-fit">
            <Phone size={16} className="shrink-0" />
            <span className="text-sm font-bold">Emergency Hotline:</span>
            <span className="text-xl font-extrabold tracking-widest">911</span>
          </div>
        </div>
      </motion.div>

      {/* ── My Submissions Status ─────────────────── */}
      <div>
        <h3 className="text-sm font-bold mb-3 uppercase tracking-wide px-1 flex items-center gap-2"
          style={{ color: "var(--slate)" }}>
          <span className="w-1 h-4 rounded-full inline-block" style={{ backgroundColor: "var(--green)" }} />
          My Submissions
        </h3>
        <div className="card overflow-hidden">
          <DataTable
            data={mockStatuses}
            columns={[
              { key: "caseNumber", header: "Case #", sortable: true },
              { key: "title", header: "Title", sortable: true },
              {
                key: "status", header: "Status", sortable: true,
                render: (row) => (
                  <span className={`badge text-[11px] ${row.status === "approved" ? "badge-green" :
                      row.status === "rejected" ? "badge-red" :
                        row.status === "action_required" ? "badge-yellow" :
                          "badge-blue"
                    }`}>
                    {String(row.status).replace(/_/g, " ")}
                  </span>
                ),
              },
              {
                key: "submittedDate", header: "Submitted", sortable: true,
                render: (row) => new Date(row.submittedDate).toLocaleDateString(),
              },
              {
                key: "lastUpdated", header: "Updated", sortable: true,
                render: (row) => new Date(row.lastUpdated).toLocaleDateString(),
              },
            ]}
            pageSize={5}
            emptyMessage="No submissions yet"
          />
        </div>
      </div>

      {/* ── Available Services ───────────────────── */}
      <div>
        <h3 className="text-sm font-bold mb-3 uppercase tracking-wide px-1 flex items-center gap-2"
          style={{ color: "var(--slate)" }}>
          <span className="w-1 h-4 rounded-full inline-block" style={{ backgroundColor: "var(--green)" }} />
          Available Services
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
                  <span className={`badge ${s.badge} text-[11px]`}>{s.badgeText}</span>
                </div>

                {/* Text */}
                <h4 className="text-sm font-bold mb-1.5" style={{ color: "var(--navy)" }}>{s.title}</h4>
                <p className="text-xs leading-relaxed flex-1" style={{ color: "var(--slate)" }}>{s.description}</p>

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
                  Access Service <ArrowRight size={14} />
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
          How It Works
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
                <p className="text-xs font-bold mb-1" style={{ color: "var(--navy)" }}>{step.title}</p>
                <p className="text-[11px] leading-relaxed" style={{ color: "var(--slate)" }}>{step.desc}</p>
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

  return (
    <div className="flex gap-0 h-screen bg-[var(--page-bg)] overflow-hidden">
      {/* ═════════════════════════════════════════════════
          CITIZEN TOP BAR
       ═════════════════════════════════════════════════ */}
      <header className="fixed top-0 left-0 right-0 z-30 bg-[var(--topbar-bg)] border-b border-[var(--border)] shadow-sm h-14">
        <div className="flex items-center justify-between px-4 h-full">
          <div>
            <p className="text-xs font-bold text-[var(--slate)] uppercase tracking-wider">Hossana Police</p>
            <p className="text-[11px] text-[var(--slate)]">Citizen Portal</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/citizen/profile")}
              className="p-2 rounded-lg hover:bg-[var(--surface2)] transition-colors text-[var(--slate)] hover:text-[var(--slate)]"
              title="Profile"
            >
              <User size={18} />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-red-100 transition-colors text-red-600 dark:hover:bg-red-900/20"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* ═════════════════════════════════════════════════
          MAIN CONTENT - FULL WIDTH
       ═════════════════════════════════════════════════ */}
      <main
        className="w-full overflow-y-auto mt-14"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(37,99,235,0.3) transparent",
        }}
      >
        <div className="p-4 sm:p-6 max-w-6xl mx-auto">
          {dashboardContent}
        </div>
      </main>

      {/* Webkit scrollbar styling */}
      <style>{`
        main::-webkit-scrollbar {
          width: 6px;
        }
        main::-webkit-scrollbar-track {
          background: transparent;
        }
        main::-webkit-scrollbar-thumb {
          background: rgba(37, 99, 235, 0.3);
          border-radius: 3px;
        }
        main::-webkit-scrollbar-thumb:hover {
          background: rgba(37, 99, 235, 0.6);
        }
      `}</style>
    </div>
  );
}
