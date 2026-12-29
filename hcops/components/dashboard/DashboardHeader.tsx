"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, Bell, Search, LogOut, ChevronDown, Languages,
  Sun, Moon, UserCircle,
  X, Settings, FileText, Calendar, Scale, AlertTriangle, UserCheck, RefreshCw, CheckCircle2,
} from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import { languages, localizeUiLabel, translations } from "@/lib/i18n";
import type { Lang } from "@/lib/i18n";
import { crimeReportApi, missingPersonApi, trafficApi, nominationApi, leaveApi, courtReferralApi, casesApi, employeeRecordApi, profileApi, citizenReportsApi } from "@/lib/api-client";
import type { CitizenReportStatus } from "@/lib/api-client";
import type { NavItem } from "@/components/dashboard/Sidebar";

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

interface MissingPersonNotificationReport {
  id: number;
  status: string;
  missingPersonName: string;
  reportedAt: string;
  caseNumber?: string;
}

interface CrimeReportNotificationRecord {
  id: number;
  crimeType: string;
  incidentLocation: string;
  citizenNumber?: string | null;
  submittedAt: string;
  isUrgent: boolean;
  status: string;
}

interface TrafficReportNotificationRecord {
  id: number;
  reportNumber: string;
  status: string;
  incidentType: string;
  location: string;
  submittedAt: string;
  injuredCount?: number;
  fatalitiesCount?: number;
}

interface NominationNotificationRecord {
  id: number;
  nominationNumber: string;
  officerName: string;
  department: string;
  status: string;
  submittedAt: string;
}

interface CaseAssignmentNotificationRecord {
  id: number;
  caseNumber: string;
  title: string;
  assignedAt?: string | null;
  createdAt: string;
  closureRequestedAt?: string | null;
  assignedDetective?: { fullName?: string | null } | null;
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
  } catch (error) {
    console.error("Failed to save notification read state.", error);
  }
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
  onRequestLogout: () => void;
  profileHref?: string;
  settingsHref?: string;
  navItems: NavItem[];
}

export default function DashboardHeader({
  pageTitle, breadcrumb, userName, userRole,
  onMenuClick, onRequestLogout, profileHref = "#", settingsHref, navItems,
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
  const [searchOpen, setSearchOpen] = useState(false);
  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const isCitizen = profileHref === "/citizen/profile";
  const notifOpenRef = useRef(false);

  const unread = notifs.filter(n => !n.read).length;
  const searchQuery = searchVal.trim().toLocaleLowerCase();
  const searchResults = searchQuery
    ? navItems.filter((item) =>
        [item.label, item.labelKey, item.href]
          .some((value) => localizeUiLabel(value, lang).toLocaleLowerCase().includes(searchQuery))
      ).slice(0, 6)
    : [];

  function openSearchResult(href: string) {
    router.push(href);
    setSearchVal("");
    setSearchOpen(false);
  }

  useEffect(() => {
    if (!searchOpen) return;
    function closeSearchOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !searchWrapperRef.current?.contains(event.target)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeSearchOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeSearchOnOutsideClick);
  }, [searchOpen]);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (activeNotification) setActiveNotification(null);
      else {
        setProfileOpen(false);
        setLangOpen(false);
        notifOpenRef.current = false;
        setNotifOpen(false);
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeNotification]);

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
    if (!token) { setNotifs(items); return; }

    if (isCitizen) {
      try {
        const reports = await citizenReportsApi.getMine();
        reports
          .filter(report => !["PENDING", "ACTIVE"].includes(report.status.toUpperCase()))
          .slice(0, 8)
          .forEach((report: CitizenReportStatus) => {
            const status = report.status.toUpperCase();
            const statusLabel = status.replace(/_/g, " ").toLowerCase();
            const isComplete = ["APPROVED", "AWARDED", "RESOLVED", "CLOSED", "FOUND_SAFE"].includes(status);
            const isRejected = ["REJECTED", "FOUND_DECEASED"].includes(status);
            const isForwarded = status === "ASSIGNED";
            const title = isForwarded
              ? "Case Forwarded"
              : ["APPROVED", "AWARDED"].includes(status)
                ? "Case Approved"
                : ["RESOLVED", "CLOSED", "FOUND_SAFE"].includes(status)
                  ? "Report Completed"
                  : isRejected ? "Report Status Rejected" : "Report Status Updated";
            items.push({
              id: `citizen-report-${report.referenceNumber}-${status}`,
              title,
              body: isForwarded
                ? `Your ${report.type.toLowerCase()} ${report.referenceNumber} has been forwarded to an officer.`
                : `Your ${report.type.toLowerCase()} ${report.referenceNumber} status is now ${statusLabel}.`,
              time: timeAgo(report.submittedAt),
              read: false,
              color: isRejected ? "pink" : isComplete ? "green" : isForwarded ? "blue" : "yellow",
              icon: isRejected ? AlertTriangle : isComplete ? CheckCircle2 : FileText,
            });
          });

        const seenIds = readSeenNotificationIds();
        if (notifOpenRef.current) {
          items.forEach(item => seenIds.add(item.id));
          saveSeenNotificationIds(seenIds);
        }
        setNotifs(previous => {
          const previousRead = new Map(previous.map(item => [item.id, item.read]));
          return items.map(item => ({
            ...item,
            read: seenIds.has(item.id) || previousRead.get(item.id) || false,
          }));
        });
      } catch (error) {
        console.error("Could not load citizen report status notifications.", error);
      }
      return;
    }

    let role = "";
    let userId: number | null = null;
    try {
      const user = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
      role = String(user.role ?? "").toUpperCase();
      userId = user.id ? Number(user.id) : null;
    } catch (error) {
      console.error("Failed to parse dashboard user session.", error);
    }

    const canSeeStaffApprovals = role === "POLICE_HEAD";
    const canSeeCrimeReports = role === "POLICE_HEAD" || role === "PREVENTIVE";
    const canSeeMissingReports = role === "POLICE_HEAD" || role === "DETECTIVE" || role === "PREVENTIVE";
    const canSeeTrafficReports = role === "POLICE_HEAD" || role === "PREVENTIVE";
    const canSeeLeaves = role === "POLICE_HEAD" || role === "HR";
    const canSeeCourtReferrals = role === "POLICE_HEAD" || role === "DETECTIVE";
    const canSeeClosureReviews = role === "POLICE_HEAD" || role === "DETECTIVE";

    if (role === "DETECTIVE" && userId) {
      try {
        const assignedCases = await casesApi.getByDetective(userId) as CaseAssignmentNotificationRecord[];
        assignedCases
          .sort((a, b) =>
            new Date(b.assignedAt ?? b.createdAt).getTime() -
            new Date(a.assignedAt ?? a.createdAt).getTime()
          )
          .slice(0, 3)
          .forEach((caseItem) => {
            const assignedAt = caseItem.assignedAt ?? caseItem.createdAt;
            items.push({
              id: `case-assigned-${caseItem.id}-${assignedAt}`,
              title: "New Case Assigned",
              body: `Case ${caseItem.caseNumber} "${caseItem.title}" has been assigned to you.`,
              time: timeAgo(assignedAt),
              read: false,
              color: "blue",
              icon: FileText,
              href: `/detective/cases?open=${caseItem.id}`,
            });
          });
      } catch (error) {
        console.error("Could not load detective case assignment notifications.", error);
      }
    }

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
      } catch (error) {
        console.error("Could not load pending staff approval notifications.", error);
      }
    }
    if (canSeeCrimeReports) {
      try {
        const reportStatus = role === "POLICE_HEAD" ? "UNDER_REVIEW" : "PENDING";
        const reports = await crimeReportApi.getByStatus(reportStatus) as CrimeReportNotificationRecord[];
        reports.slice(0, 3).forEach((r) => {
          items.push({ id: `cr-${r.id}-${r.status}`, title: role === "POLICE_HEAD" ? "Crime Report Reviewed" : "New Crime Report", body: `${(r.crimeType ?? "").replace(/_/g, " ")} at ${r.incidentLocation} (Citizen ID ${r.citizenNumber ?? "Unlinked"}).`, time: timeAgo(r.submittedAt), read: false, color: r.isUrgent ? "pink" : "yellow", icon: FileText, href: role === "POLICE_HEAD" ? `/police-head/crime-reports?open=${r.id}` : `/preventive/reports` });
        });
      } catch (error) {
        console.error("Could not load crime report notifications.", error);
      }
    }
    if (canSeeTrafficReports) {
      try {
        const reportStatus = role === "POLICE_HEAD" ? "UNDER_REVIEW" : "PENDING";
        const reports = await trafficApi.getByStatus(reportStatus) as TrafficReportNotificationRecord[];
        reports.slice(0, 3).forEach((report) => {
          const incident = report.incidentType?.replace(/_/g, " ") || "Traffic incident";
          const impact = [
            report.fatalitiesCount ? `${report.fatalitiesCount} fatalities` : "",
            report.injuredCount ? `${report.injuredCount} injured` : "",
          ].filter(Boolean).join(", ");
          items.push({
            id: `traffic-${report.id}-${report.status}`,
            title: role === "POLICE_HEAD" ? "Traffic Report Ready for Assignment" : "New Traffic Report",
            body: `${report.reportNumber}: ${incident} at ${report.location} — ${report.status.replace(/_/g, " ")}${impact ? ` (${impact})` : ""}.`,
            time: timeAgo(report.submittedAt),
            read: false,
            color: report.fatalitiesCount ? "pink" : "yellow",
            icon: AlertTriangle,
            href: role === "POLICE_HEAD" ? `/police-head/traffic-reports?open=${report.id}` : "/preventive/traffic-reports",
          });
        });
      } catch (error) {
        console.error("Could not load traffic report notifications.", error);
      }
    }
    if (canSeeMissingReports) {
      try {
        const user = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
        const reports: MissingPersonNotificationReport[] = role === "POLICE_HEAD" || role === "PREVENTIVE"
          ? await missingPersonApi.getAll()
          : user.id ? await missingPersonApi.getByOfficer(Number(user.id)) : [];
        reports
          .filter((report) => role === "DETECTIVE"
            || (role === "PREVENTIVE" && report.status === "ACTIVE")
            || (role === "POLICE_HEAD" && report.status === "REVIEWED"))
          .slice(0, 3)
          .forEach((report) => {
            items.push({
              id: `missing-${report.id}-${report.status}`,
              title: role === "POLICE_HEAD" ? "Missing-Person Report Ready for Assignment" : role === "PREVENTIVE" ? "New Missing-Person Report" : "Missing-Person Assignment",
              body: `${report.caseNumber ? `${report.caseNumber}: ` : ""}${report.missingPersonName} — ${report.status.replace(/_/g, " ")}.`,
              time: timeAgo(report.reportedAt),
              read: false,
              color: "yellow",
              icon: AlertTriangle,
              href: role === "POLICE_HEAD" ? `/police-head/missing-persons?open=${report.id}` : role === "PREVENTIVE" ? "/preventive/missing-persons" : "/detective/missing-persons",
            });
          });
      } catch (error) {
        console.error("Failed to load missing-person notifications.", error);
      }
    }
    if (role === "PREVENTIVE" || role === "POLICE_HEAD") {
      try {
        const status = role === "PREVENTIVE" ? "PENDING" : "UNDER_REVIEW";
        const nominations = await nominationApi.getByStatus(status) as NominationNotificationRecord[];
        nominations.slice(0, 3).forEach((nomination) => {
          items.push({
            id: `nomination-${nomination.id}-${nomination.status}`,
            title: role === "PREVENTIVE" ? "New Officer Nomination" : "Officer Nomination Ready for Decision",
            body: `${nomination.nominationNumber}: ${nomination.officerName} (${nomination.department}) — ${nomination.status.replace(/_/g, " ")}.`,
            time: timeAgo(nomination.submittedAt),
            read: false,
            color: role === "PREVENTIVE" ? "yellow" : "blue",
            icon: UserCheck,
            href: role === "PREVENTIVE" ? "/preventive/nominations" : `/police-head/nominations?open=${nomination.id}`,
          });
        });
      } catch (error) {
        console.error("Could not load officer nomination notifications.", error);
      }
    }
    if (canSeeLeaves) {
      try {
        const leaves = await leaveApi.getByStatus("PENDING");
        leaves.slice(0, 2).forEach((l: any) => {
          items.push({ id: `lr-${l.id}`, title: "Leave Request", body: `${l.employee?.fullName ?? "An officer"} requested ${(l.leaveType ?? "").toLowerCase()} leave (${l.numberOfDays} days).`, time: timeAgo(l.requestedAt), read: false, color: "yellow", icon: Calendar, href: `/hr/leave?open=${l.id}` });
        });
      } catch (error) {
        console.error("Could not load leave request notifications.", error);
      }
    }
    if (canSeeCourtReferrals) {
      try {
        const referrals = await courtReferralApi.getAll();
        (referrals as any[]).filter(r => r.status === "PENDING_APPROVAL").slice(0, 3).forEach((r: any) => {
          items.push({ id: `ref-${r.id}`, title: "Court Referral Pending", body: `${r.submittedByDetective?.fullName ?? "A detective"} submitted referral ${r.referralNumber} for case ${r.caseEntity?.caseNumber ?? "unknown"} for review.`, time: timeAgo(r.submittedAt), read: false, color: "blue", icon: Scale, href: role === "POLICE_HEAD" ? `/police-head/referrals?open=${r.id}` : "/detective/referrals" });
        });
      } catch (error) {
        console.error("Could not load court referral notifications.", error);
      }
    }
    if (canSeeClosureReviews) {
      try {
        const closureRequests = await casesApi.getByStatus("PENDING_CLOSURE_REVIEW") as CaseAssignmentNotificationRecord[];
        closureRequests
          .sort((a, b) => new Date(b.closureRequestedAt ?? b.createdAt).getTime() - new Date(a.closureRequestedAt ?? a.createdAt).getTime())
          .slice(0, 3)
          .forEach((caseItem) => {
            const requestedAt = caseItem.closureRequestedAt ?? caseItem.createdAt;
            items.push({
              id: `closure-${caseItem.id}-${requestedAt}`,
              title: "Closure Request Pending",
              body: `Case ${caseItem.caseNumber} "${caseItem.title}" was submitted by ${caseItem.assignedDetective?.fullName ?? "the assigned detective"} for closure review.`,
              time: timeAgo(requestedAt),
              read: false,
              color: "green",
              icon: AlertTriangle,
              href: role === "POLICE_HEAD" ? `/police-head/closure-review?open=${caseItem.id}` : "/detective/closure",
            });
        });
      } catch (error) {
        console.error("Could not load closure review notifications.", error);
      }
    }

    const seen = new Set<string>();
    const unique = items.filter(n => { if (seen.has(n.id)) return false; seen.add(n.id); return true; }).slice(0, 20);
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
    void fetchNotifications();
    const iv = setInterval(() => void fetchNotifications(), 30_000);
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void fetchNotifications();
    };
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      clearInterval(iv);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [fetchNotifications]);

  const initials = userName.split(" ").map(w => w[0]).slice(0, 2).join("");

  const [headerAvatar, setHeaderAvatar] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const loadAvatar = () => {
      profileApi.get()
        .then(profile => { if (active) setHeaderAvatar(profile.avatarDataUrl || null); })
        .catch(() => { if (active) setHeaderAvatar(null); });
    }
    loadAvatar();
    window.addEventListener("profile-avatar-updated", loadAvatar);
    return () => {
      active = false;
      window.removeEventListener("profile-avatar-updated", loadAvatar);
    };
  }, []);

  return (
    <>
      <div className="bg-gradient-to-r from-[var(--green)] to-[var(--green-dark)] h-1 w-full" />

      <header className="sticky top-0 z-30 bg-[var(--topbar-bg)] border-b border-[var(--border)] shadow-sm transition-colors duration-300">
        <div className="flex items-center gap-1 px-3 h-14">

          {/* Hamburger */}
          <button onClick={onMenuClick} aria-label={localizeUiLabel("Open menu", lang)}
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
          <div className="relative hidden md:block w-44 shrink-0" ref={searchWrapperRef}>
            <div className="flex items-center gap-2 bg-[var(--input-bg)] border border-[var(--border)] rounded-xl px-3 h-8 focus-within:border-[var(--green)] focus-within:ring-2 focus-within:ring-[var(--green)]/20 transition-all">
              <Search size={13} className="text-[var(--muted)] shrink-0" />
              <input
                type="search"
                value={searchVal}
                onChange={e => { setSearchVal(e.target.value); setSearchOpen(true); }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={event => {
                  if (event.key === "Escape") setSearchOpen(false);
                  if (event.key === "Enter" && searchResults[0]) openSearchResult(searchResults[0].href);
                }}
                placeholder="Search pages…"
                aria-label="Search pages"
                aria-autocomplete="list"
                aria-expanded={searchOpen && Boolean(searchQuery)}
                aria-controls="dashboard-search-results"
                role="combobox"
                suppressHydrationWarning
                className="bg-transparent text-xs text-[var(--navy)] placeholder-[var(--muted)] outline-none w-full"
              />
              {searchVal && (
                <button type="button" aria-label="Clear search" onClick={() => { setSearchVal(""); setSearchOpen(false); }} className="text-[var(--muted)]">
                  <X size={12} />
                </button>
              )}
            </div>
            {searchOpen && searchQuery && (
              <div id="dashboard-search-results" role="listbox" className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card-bg)] py-1 shadow-xl">
                {searchResults.length ? searchResults.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => openSearchResult(item.href)}
                      className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[var(--charcoal)] hover:bg-[var(--surface2)]"
                    >
                      <Icon size={14} className="shrink-0 text-[var(--muted)]" />
                      <span>{localizeUiLabel(item.label, lang)}</span>
                    </button>
                  );
                }) : (
                  <p className="px-3 py-2 text-xs text-[var(--muted)]">{localizeUiLabel("No matching pages", lang)}</p>
                )}
              </div>
            )}
          </div>

          {/* Refresh all data on the current dashboard page */}
          <button
            type="button"
            onClick={() => window.location.reload()}
            aria-label={localizeUiLabel("Refresh data", lang)}
            title={localizeUiLabel("Refresh data", lang)}
            className="shrink-0 rounded-xl p-2 text-[var(--slate)] transition-colors hover:bg-[var(--surface2)]"
          >
            <RefreshCw size={17} aria-hidden="true" />
          </button>

          {/* Dark toggle */}
          <button onClick={toggleDark} aria-label={localizeUiLabel(dark ? "Light mode" : "Dark mode", lang)}
            className="p-2 rounded-xl text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors shrink-0">
            {dark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          {/* Language picker — desktop only */}
          <div className="relative hidden sm:block shrink-0">
            <button onClick={() => { closeAll(); setLangOpen(o => !o); }}
              aria-label={localizeUiLabel("Select language", lang)}
              className="flex items-center gap-1 p-2 rounded-xl text-[var(--slate)] hover:bg-[var(--surface2)] transition-colors">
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
              aria-label={localizeUiLabel("Notifications", lang)} aria-expanded={notifOpen}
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
              aria-label={localizeUiLabel("Profile menu", lang)} aria-expanded={profileOpen}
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
                          <p className="text-[10px] text-blue-200 truncate leading-tight">{userRole}</p>
                        </div>
                      </div>
                    </div>

                    {/* Menu items — compact */}
                    <div className="py-0.5">
                      <div className="border-b border-[var(--border)] px-3 py-2 sm:hidden">
                        <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                          <Languages size={13} aria-hidden="true" />
                          {localizeUiLabel("Select language", lang)}
                        </p>
                        <div className="grid grid-cols-2 gap-1">
                          {languages.map((language) => (
                            <button
                              key={language.code}
                              type="button"
                              aria-pressed={lang === language.code}
                              onClick={() => { setLang(language.code as Lang); setProfileOpen(false); }}
                              className={`min-h-10 rounded-lg px-2 text-xs font-semibold transition-colors ${
                                lang === language.code
                                  ? "bg-[var(--green-light)] text-[var(--green-dark)]"
                                  : "text-[var(--charcoal)] hover:bg-[var(--surface2)]"
                              }`}
                            >
                              {language.native}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button onClick={() => { setProfileOpen(false); router.push(profileHref); }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-xs text-[var(--charcoal)] hover:bg-[var(--surface2)] transition-colors">
                        <UserCircle size={14} className="text-[var(--slate)] shrink-0" />
                        {localizeUiLabel("My Profile", lang)}
                      </button>
                      {settingsHref && (
                        <button onClick={() => { setProfileOpen(false); router.push(settingsHref); }}
                          className="flex items-center gap-2 w-full px-3 py-2 text-xs text-[var(--charcoal)] hover:bg-[var(--surface2)] transition-colors">
                          <Settings size={14} className="text-[var(--slate)] shrink-0" />
                          {localizeUiLabel("Settings", lang)}
                        </button>
                      )}
                    </div>

                    {/* Logout */}
                    <div className="border-t border-[var(--border)] py-0.5">
                      <button onClick={() => { setProfileOpen(false); onRequestLogout(); }}
                        className="flex items-center gap-2 w-full px-3 py-2 text-xs text-blue-600 hover:bg-blue-50 transition-colors dark:text-blue-400 dark:hover:bg-blue-900/20">
                        <LogOut size={14} className="shrink-0 text-blue-600 dark:text-blue-400" /> {tr.signOut}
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
