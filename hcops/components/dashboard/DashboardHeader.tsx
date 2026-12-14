"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, Bell, Search, LogOut, ChevronDown,
  Sun, Moon, Languages, UserCircle,
  X, Settings, FileText, Calendar, Scale, AlertTriangle, UserCheck,
} from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import { languages, translations } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { crimeReportApi, leaveApi, courtReferralApi, casesApi, employeeRecordApi } from "@/lib/api-client";
import { logoutAndRedirect } from "@/lib/session";

interface Notification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  color: "green" | "yellow" | "pink" | "blue";
  icon: typeof FileText;
  href?: string;
}

const colorDot: Record<string, string> = {
  green: "bg-[var(--green)]",
  yellow: "bg-[var(--yellow)]",
  pink: "bg-[var(--pink)]",
  blue: "bg-blue-500",
};

const SEEN_NOTIFICATIONS_KEY = "hcops_seen_notifs";

function readSeenNotificationIds(): Set<string> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(SEEN_NOTIFICATIONS_KEY) || "[]");
    return new Set(Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

function saveSeenNotificationIds(ids: Iterable<string>) {
  try {
    localStorage.setItem(SEEN_NOTIFICATIONS_KEY, JSON.stringify([...ids]));
  } catch { }
}

function timeAgo(iso: string): string {
  const ts = new Date(iso).getTime();
  if (!iso || Number.isNaN(ts)) return "recently";
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

interface Props {
  pageTitle: string;
  breadcrumb?: string[];
  userName: string;
  userRole: string;
  onMenuClick: () => void;
  profileHref?: string;
  settingsHref?: string;
}

export default function DashboardHeader({
  pageTitle, breadcrumb, userName, userRole,
  onMenuClick, profileHref = "#", settingsHref,
}: Props) {
  const router = useRouter();
  const { dark, toggleDark, lang, setLang } = useTheme();
  const tr = translations[lang];

  const [profileOpen, setProfileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [activeNotification, setActiveNotification] = useState<Notification | null>(null);
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [searchVal, setSearchVal] = useState("");
  const isCitizen = profileHref === "/citizen/profile";
  const notifOpenRef = useRef(false);

  const unread = notifs.filter(n => !n.read).length;

  function closeAll() {
    setProfileOpen(false);
    setLangOpen(false);
    notifOpenRef.current = false;
    setNotifOpen(false);
  }

  function markAllRead() {
    setNotifs(ns => ns.map(n => ({ ...n, read: true })));
    const seenIds = readSeenNotificationIds();
    notifs.forEach(n => seenIds.add(n.id));
    saveSeenNotificationIds(seenIds);
  }

  const fetchNotifications = useCallback(async () => {
    const items: Notification[] = [];
    const token = typeof window !== "undefined" ? sessionStorage.getItem("hcops_token") : null;
    if (!token || isCitizen) { setNotifs(items); return; }

    let role = "";
    try {
      role = String(JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}").role ?? "").toUpperCase();
    } catch { }

    const canSeeStaffApprovals = role === "POLICE_HEAD";
    const canSeeCrimeReports = role === "POLICE_HEAD" || role === "DETECTIVE" || role === "PREVENTIVE";
    const canSeeLeaves = role === "POLICE_HEAD" || role === "HR";
    const canSeeCourtReferrals = role === "POLICE_HEAD" || role === "DETECTIVE";
    const canSeeClosureReviews = role === "POLICE_HEAD" || role === "DETECTIVE";

    if (canSeeStaffApprovals) {
      try {
        const staff = await employeeRecordApi.getAll();
        staff
          .filter((s) => s.employmentStatus === "PENDING_APPROVAL")
          .slice(0, 3)
          .forEach((s) => {
            items.push({
              id: `emp-${s.id}`,
              title: "Staff Registration Pending",
              body: `HR registered ${s.fullName} (${s.badgeNumber} · ${s.department}) for approval.`,
              time: timeAgo(s.createdAt),
              read: false,
              color: "blue",
              icon: UserCheck,
              href: `/police-head/staff-approvals?open=${s.id}`,
            });
          });
      } catch { }
    }
    if (canSeeCrimeReports) {
      try {
        const reports = await crimeReportApi.getByStatus("PENDING");
        reports.slice(0, 3).forEach((r: any) => {
          items.push({ id: `cr-${r.id}`, title: "New Crime Report", body: `${(r.crimeType ?? "").replace(/_/g, " ")} at ${r.incidentLocation} (Citizen ID ${r.citizenNumber ?? "Unlinked"}).`, time: timeAgo(r.submittedAt), read: false, color: r.isUrgent ? "pink" : "yellow", icon: FileText, href: `/preventive/criminals?open=${r.id}` });
        });
      } catch { }
    }
    if (canSeeLeaves) {
      try {
        const leaves = await leaveApi.getByStatus("PENDING");
        leaves.slice(0, 2).forEach((l: any) => {
          items.push({ id: `lr-${l.id}`, title: "Leave Request", body: `${l.employee?.fullName ?? "An officer"} requested ${(l.leaveType ?? "").toLowerCase()} leave (${l.numberOfDays} days).`, time: timeAgo(l.requestedAt), read: false, color: "yellow", icon: Calendar, href: `/hr/leave?open=${l.id}` });
        });
      } catch { }
    }
    if (canSeeCourtReferrals) {
      try {
        const referrals = await courtReferralApi.getAll();
        (referrals as any[]).filter(r => r.status === "PENDING_APPROVAL").slice(0, 2).forEach((r: any) => {
          items.push({ id: `ref-${r.id}`, title: "Court Referral Pending", body: `${r.submittedByDetective?.fullName ?? "A detective"} submitted referral ${r.referralNumber} for review.`, time: timeAgo(r.submittedAt), read: false, color: "blue", icon: Scale, href: `/police-head/referrals?open=${r.id}` });
        });
      } catch { }
    }
    if (canSeeClosureReviews) {
      try {
        const cc = await casesApi.getByStatus("PENDING_CLOSURE_REVIEW");
        cc.slice(0, 2).forEach((c: any) => {
          items.push({ id: `cs-${c.id}`, title: "Closure Request", body: `Case ${c.caseNumber} "${c.title}" is awaiting closure approval.`, time: timeAgo(c.createdAt), read: false, color: "green", icon: AlertTriangle, href: `/police-head/closure-review?open=${c.id}` });
        });
      } catch { }
    }

    const seen = new Set<string>();
    const unique = items.filter(n => { if (seen.has(n.id)) return false; seen.add(n.id); return true; }).slice(0, 8);
    const seenIds = readSeenNotificationIds();
    if (notifOpenRef.current) {
      unique.forEach(n => seenIds.add(n.id));
      saveSeenNotificationIds(seenIds);
    }
    setNotifs(prev => {
      const readMap = new Map(prev.map(n => [n.id, n.read]));
      return unique.map(n => ({ ...n, read: seenIds.has(n.id) || readMap.get(n.id) || false }));
    });
  }, [isCitizen]);

  useEffect(() => {
    fetchNotifications();
    const iv = setInterval(fetchNotifications, 60_000);
    return () => clearInterval(iv);
  }, [fetchNotifications]);

  const initials = userName.split(" ").map(w => w[0]).slice(0, 2).join("");

  // Read avatar from localStorage — works for all roles
  const [headerAvatar, setHeaderAvatar] = useState<string | null>(null);
  useEffect(() => {
    const ALL_KEYS = [
      "hcops_citizen_avatar",
      "hcops_profile_detective",
      "hcops_profile_hr",
      "hcops_profile_traffic",
      "hcops_profile_preventive",
      "hcops_profile_policehead",
      "hcops_profile_sysadmin",
      "hcops_profile_avatar",
    ];
    function loadAvatar() {
      for (const key of ALL_KEYS) {
        try {
          const v = localStorage.getItem(key);
          if (v && v.startsWith("data:image")) { setHeaderAvatar(v); return; }
        } catch { }
      }
      setHeaderAvatar(null);
    }
    loadAvatar();
    window.addEventListener("storage", loadAvatar);
    return () => window.removeEventListener("storage", loadAvatar);
  }, []);

  return (
    <>
      <div className="bg-gradient-to-r from-[var(--green)] to-[var(--green-dark)] h-1 w-full" />

      <header className="sticky top-0 z-30 bg-[var(--topbar-bg)] border-b border-[var(--border)] shadow-sm transition-colors duration-300">
        <div className="flex items-center gap-1 px-3 h-14">

          {/* Hamburger */}
          <button onClick={onMenuClick} aria-label="Open menu"
            className="lg:hidden p-2 rounded-xl text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors shrink-0">
            <Menu size={19} />
          </button>

          {/* Logo — removed from header, lives in sidebar only */}

          {/* Title */}
          <div className="flex-1 min-w-0 px-1">
            {breadcrumb && breadcrumb.length > 0 && (
              <nav className="hidden sm:flex items-center gap-1 text-[10px] text-[var(--muted)] mb-0.5">
                {breadcrumb.map((crumb, i) => (
                  <span key={i} className="flex items-center gap-1">
                    {i > 0 && <span className="opacity-30">/</span>}
                    <span className={i === breadcrumb.length - 1 ? "text-[var(--green)] font-semibold" : ""}>{crumb}</span>
                  </span>
                ))}
              </nav>
            )}
            <h1 className="text-sm font-bold text-[var(--navy)] truncate">{pageTitle}</h1>
          </div>

          {/* Search — desktop only */}
          <div className="hidden md:flex items-center gap-2 bg-[var(--input-bg)] border border-[var(--border)] rounded-xl px-3 h-8 w-44 focus-within:border-[var(--green)] focus-within:ring-2 focus-within:ring-[var(--green)]/20 transition-all shrink-0">
            <Search size={13} className="text-[var(--muted)] shrink-0" />
            <input type="search" value={searchVal} onChange={e => setSearchVal(e.target.value)}
              placeholder="Search…" suppressHydrationWarning
              className="bg-transparent text-xs text-[var(--navy)] placeholder-[var(--muted)] outline-none w-full" />
            {searchVal && <button onClick={() => setSearchVal("")} className="text-[var(--muted)]"><X size={12} /></button>}
          </div>

          {/* Dark toggle */}
          <button onClick={toggleDark} aria-label={dark ? "Light mode" : "Dark mode"}
            className="p-2 rounded-xl text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors shrink-0">
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {/* Language picker — desktop only */}
          <div className="relative hidden sm:block shrink-0">
            <button onClick={() => { closeAll(); setLangOpen(o => !o); }}
              className="flex items-center gap-1 p-2 rounded-xl text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors">
              <Languages size={17} />
              <span className="text-[11px] font-bold uppercase">{lang}</span>
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.div initial={{ opacity: 0, y: 5, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 5, scale: 0.97 }}
                  transition={{ duration: 0.13 }}
                  className="absolute right-0 top-full mt-1.5 w-36 bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-xl py-1 z-50">
                  {languages.map(l => (
                    <button key={l.code} onClick={() => { setLang(l.code as Lang); setLangOpen(false); }}
                      className={`flex items-center justify-between w-full px-3 py-2 text-xs transition-colors
                        ${lang === l.code ? "bg-[var(--green-light)] text-[var(--green-dark)] font-semibold" : "text-[var(--charcoal)] hover:bg-[var(--surface2)]"}`}>
                      <span>{l.native}</span>
                      <span className="text-[10px] text-[var(--muted)]">{l.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Notifications Bell ───────────────────────── */}
          <div className="relative shrink-0">
            <button onClick={() => {
              const opening = !notifOpen;
              closeAll();
              notifOpenRef.current = opening;
              setNotifOpen(opening);
              if (opening) markAllRead();
            }}
              aria-label="Notifications" aria-expanded={notifOpen}
              className="relative p-2 rounded-xl text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors">
              <Bell size={17} />
              {unread > 0 && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[var(--pink)] text-white text-[8px] font-black flex items-center justify-center">
                  {unread > 9 ? "9+" : unread}
                </motion.span>
              )}
            </button>

            <AnimatePresence>
              {notifOpen && (
                <>
                  {/* Full-screen backdrop on mobile, partial on desktop */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => { notifOpenRef.current = false; setNotifOpen(false); }}
                    aria-hidden="true"
                  />

                  {/* Panel — FIXED on mobile so it never clips */}
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className={[
                      /* shared */
                      "bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-2xl z-50 overflow-hidden",
                      /* mobile: fixed, small width, anchored to right side */
                      "fixed right-2 top-16 w-72",
                      /* tablet+: absolute right-aligned, slightly wider */
                      "sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-80",
                    ].join(" ")}
                    style={{ maxHeight: "calc(100vh - 80px)" }}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border)]">
                      <div>
                        <p className="text-sm font-bold text-[var(--navy)]">Notifications</p>
                        <p className="text-[10px] text-[var(--muted)]">{unread} unread</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={fetchNotifications} className="text-[11px] text-[var(--muted)] hover:text-[var(--green)]">Refresh</button>
                        <button onClick={markAllRead} className="text-[11px] font-semibold text-[var(--green)] hover:underline">Mark read</button>
                        <button onClick={() => { notifOpenRef.current = false; setNotifOpen(false); }} className="p-1 text-[var(--muted)] hover:text-[var(--navy)] rounded-lg ml-1">
                          <X size={14} />
                        </button>
                      </div>
                    </div>

                    {/* List */}
                    <div className="overflow-y-auto divide-y divide-[var(--border)]" style={{ maxHeight: "260px" }}>
                      {notifs.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-[var(--muted)]">No notifications right now.</div>
                      ) : notifs.map(n => {
                        const Icon = n.icon;
                        return (
                          <button key={n.id} type="button"
                            onClick={() => {
                              setNotifs(ns => ns.map(x => x.id === n.id ? { ...x, read: true } : x));
                              const seenIds = readSeenNotificationIds();
                              seenIds.add(n.id);
                              saveSeenNotificationIds(seenIds);
                              notifOpenRef.current = false;
                              setNotifOpen(false);
                              if (n.href && !isCitizen) router.push(n.href);
                              else setActiveNotification(n);
                            }}
                            className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--surface2)] ${!n.read ? "bg-[var(--surface2)]" : ""}`}>
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5
                              ${n.color === "pink" ? "bg-red-100 text-red-500" : n.color === "yellow" ? "bg-amber-100 text-amber-500" : n.color === "blue" ? "bg-blue-100 text-blue-500" : "bg-green-100 text-green-600"}`}>
                              <Icon size={12} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <p className={`text-xs font-semibold truncate ${!n.read ? "text-[var(--navy)]" : "text-[var(--charcoal)]"}`}>{n.title}</p>
                                <span className="text-[9px] text-[var(--green)] font-bold shrink-0 ml-1">{n.href && !isCitizen ? "View" : "Details"}</span>
                              </div>
                              <p className="text-[11px] text-[var(--slate)] leading-relaxed mt-0.5 line-clamp-2">{n.body}</p>
                              <p className="text-[10px] text-[var(--muted)] mt-1">{n.time}</p>
                            </div>
                            {!n.read && <span className={`w-2 h-2 rounded-full mt-2 shrink-0 ${colorDot[n.color]}`} />}
                          </button>
                        );
                      })}
                    </div>

                    <div className="px-4 py-2 border-t border-[var(--border)]">
                      <p className="text-[10px] text-[var(--muted)] text-center">Live updates every 60s</p>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          {/* ── Profile Dropdown ─────────────────────────── */}
          <div className="relative shrink-0">
            <button onClick={() => { closeAll(); setProfileOpen(o => !o); }}
              aria-label="Profile menu" aria-expanded={profileOpen}
              className="flex items-center gap-1.5 px-1.5 py-1 rounded-xl hover:bg-[var(--surface2)] transition-colors">
              <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center text-white text-[11px] font-bold shrink-0 ring-2 ring-[var(--green-light)]"
                style={{ background: headerAvatar ? undefined : "linear-gradient(135deg,var(--green),var(--green-dark))" }}>
                {headerAvatar
                  ? <img src={headerAvatar} alt="avatar" className="w-full h-full object-cover" />
                  : initials}
              </div>
              {/* Name only on desktop */}
              <div className="hidden lg:block text-left max-w-[90px]">
                <p className="text-xs font-bold text-[var(--navy)] leading-tight truncate">{userName}</p>
                <p className="text-[10px] text-[var(--slate)] leading-tight truncate">{userRole}</p>
              </div>
              <ChevronDown size={12} className={`text-[var(--muted)] transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`} />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} aria-hidden="true" />
                  <motion.div
                    initial={{ opacity: 0, y: 5, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 5, scale: 0.97 }}
                    transition={{ duration: 0.13 }}
                    className="absolute right-0 top-full mt-1.5 w-52 bg-[var(--card-bg)] border border-[var(--border)] rounded-2xl shadow-xl z-50 overflow-hidden"
                  >
                    {/* Compact header */}
                    <div className="px-3 py-2.5 bg-gradient-to-br from-[var(--green)] to-[var(--green-dark)] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-full overflow-hidden bg-white/20 flex items-center justify-center text-white font-bold text-xs shrink-0">
                          {headerAvatar
                            ? <img src={headerAvatar} alt="avatar" className="w-full h-full object-cover" />
                            : initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate leading-tight">{userName}</p>
                          <p className="text-[10px] text-green-200 truncate leading-tight">{userRole}</p>
                        </div>
                      </div>
                      <button onClick={() => setProfileOpen(false)} className="p-0.5 hover:bg-white/20 rounded-lg shrink-0">
                        <X size={13} className="text-white" />
                      </button>
                    </div>

                    {/* Menu items — compact */}
                    <div className="py-0.5">
                      <button onClick={() => { setProfileOpen(false); router.push(profileHref); }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-xs text-[var(--charcoal)] hover:bg-[var(--surface2)] transition-colors">
                        <UserCircle size={14} className="text-[var(--slate)] shrink-0" /> My Profile
                      </button>
                      {settingsHref && (
                        <button onClick={() => { setProfileOpen(false); router.push(settingsHref); }}
                          className="flex items-center gap-2 w-full px-3 py-2 text-xs text-[var(--charcoal)] hover:bg-[var(--surface2)] transition-colors">
                          <Settings size={14} className="text-[var(--slate)] shrink-0" /> Settings
                        </button>
                      )}
                    </div>

                    {/* Logout */}
                    <div className="border-t border-[var(--border)] py-0.5">
                      <button onClick={() => { setProfileOpen(false); logoutAndRedirect(); }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors">
                        <LogOut size={14} className="shrink-0" /> {tr.signOut}
                      </button>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

        </div>

      </header>

      <AnimatePresence>
        {activeNotification && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
            onClick={() => setActiveNotification(null)}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-labelledby="notification-detail-title"
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <activeNotification.icon size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Notification</p>
                    <h2 id="notification-detail-title" className="mt-0.5 text-base font-bold text-[var(--navy)]">
                      {activeNotification.title}
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close notification"
                  onClick={() => setActiveNotification(null)}
                  className="rounded-lg p-2 text-[var(--muted)] transition-colors hover:bg-[var(--surface2)] hover:text-[var(--navy)]"
                >
                  <X size={17} />
                </button>
              </div>
              <div className="px-5 py-5">
                <p className="text-sm leading-6 text-[var(--charcoal)]">{activeNotification.body}</p>
                <p className="mt-4 text-xs text-[var(--muted)]">{activeNotification.time}</p>
              </div>
              <div className="border-t border-[var(--border)] px-5 py-4">
                <button
                  type="button"
                  onClick={() => setActiveNotification(null)}
                  className="btn-primary w-full rounded-xl text-sm"
                >
                  Got it
                </button>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
