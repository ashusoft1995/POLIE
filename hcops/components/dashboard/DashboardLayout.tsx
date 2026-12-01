"use client";
import { ReactNode } from "react";
import { User, LogOut, Settings, Bell, Calendar, Award } from "lucide-react";
import { useSessionUser } from "@/lib/useSessionUser";
import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/session";
import Link from "next/link";
import { motion } from "framer-motion";

interface DashboardLayoutProps {
  children: ReactNode;
  roleLabel: string;
  userName?: string;
}

export default function DashboardLayout({
  children,
  roleLabel,
  userName: propUserName,
}: DashboardLayoutProps) {
  const router = useRouter();
  const user = useSessionUser();
  const displayName = propUserName || user?.fullName || user?.name || "Officer";
  const userRole = user?.role || "User";

  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = () => {
    clearSession();
    router.replace("/login");
  };

  // Quick stats for sidebar
  const quickStats = [
    { label: "Profile Views", value: "142", icon: User, color: "text-blue-500" },
    { label: "Notifications", value: "8", icon: Bell, color: "text-amber-500" },
    { label: "Achievements", value: "5", icon: Award, color: "text-green-500" },
    { label: "Last Login", value: "Today", icon: Calendar, color: "text-purple-500" },
  ];

  return (
    <div className="flex gap-0 sm:gap-4 h-screen bg-[var(--page-bg)] overflow-hidden">
      {/* ═════════════════════════════════════════════════
          LEFT SIDEBAR - CARDIFIED WITH PROFILE (Mobile: Hidden unless menu open)
       ═════════════════════════════════════════════════ */}
      <aside className="hidden sm:flex w-80 overflow-y-auto border-r border-[var(--border)] bg-[var(--surface)] p-4 space-y-4 flex-col">

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-5 bg-gradient-to-br from-[var(--green)] to-[var(--green-dark)] text-white hover-lift border-0"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-2xl font-bold border-2 border-white/30 shadow-lg">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{displayName}</p>
              <p className="text-xs text-white/80 truncate">{roleLabel}</p>
              <p className="text-[10px] text-white/60 mt-1 uppercase tracking-wider font-semibold">
                {userRole}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2 mt-4 pt-4 border-t border-white/20">
            <button
              onClick={() => router.push("/settings")}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-white/15 hover:bg-white/25 transition-colors text-xs font-semibold"
            >
              <Settings size={14} /> Settings
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 transition-colors text-xs font-semibold"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </motion.div>

        {/* Quick Stats Cards */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-[var(--navy)] uppercase tracking-wider px-1">
            Quick Stats
          </h3>
          {quickStats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="card p-3 hover:shadow-md transition-shadow hover-lift"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--surface2)] flex items-center justify-center">
                  <stat.icon size={16} className={stat.color} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[var(--slate)] truncate">{stat.label}</p>
                  <p className="text-sm font-bold text-[var(--navy)]">{stat.value}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Menu Shortcuts */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-[var(--navy)] uppercase tracking-wider px-1">
            Quick Links
          </h3>
          {[
            { label: "My Profile", href: "/profile", icon: User },
            { label: "Settings", href: "/settings", icon: Settings },
            { label: "Notifications", href: "/notifications", icon: Bell },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="card p-3 flex items-center gap-3 hover:bg-[var(--green)]/10 hover:border-[var(--green)] transition-colors hover-lift"
            >
              <link.icon size={16} className="text-[var(--green)] shrink-0" />
              <span className="text-sm font-medium text-[var(--navy)]">{link.label}</span>
            </Link>
          ))}
        </div>

        {/* Help Section */}
        <div className="card p-4 bg-blue-50 border-l-4 border-[var(--green)]">
          <p className="text-xs font-bold text-[var(--navy)] mb-2">Need Help?</p>
          <p className="text-xs text-[var(--slate)] mb-3 leading-relaxed">
            Contact support or check the documentation for more information.
          </p>
          <a
            href="#"
            className="text-xs font-semibold text-[var(--green)] hover:underline"
          >
            View Documentation →
          </a>
        </div>
      </aside>

      {/* ═════════════════════════════════════════════════
          MAIN CONTENT - SCROLLABLE RIGHT SIDE (Full width on mobile)
       ═════════════════════════════════════════════════ */}
      <main
        className="flex-1 overflow-y-auto overflow-x-hidden w-full"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(37,99,235,0.3) transparent",
        }}
      >
        <div className="p-3 sm:p-6 space-y-6">
          {/* Wrap children with animated container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {children}
          </motion.div>
        </div>
      </main>

      {/* Webkit scrollbar styling */}
      <style>{`
        aside::-webkit-scrollbar,
        main::-webkit-scrollbar {
          width: 6px;
        }
        aside::-webkit-scrollbar-track,
        main::-webkit-scrollbar-track {
          background: transparent;
        }
        aside::-webkit-scrollbar-thumb,
        main::-webkit-scrollbar-thumb {
          background: rgba(37, 99, 235, 0.3);
          border-radius: 3px;
        }
        aside::-webkit-scrollbar-thumb:hover,
        main::-webkit-scrollbar-thumb:hover {
          background: rgba(37, 99, 235, 0.6);
        }
      `}</style>
    </div>
  );
}
