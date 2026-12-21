"use client";
import { useState, useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar, { NavItem } from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ChatAssistant from "@/components/dashboard/ChatAssistant";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import SessionTimeoutDialog from "@/components/ui/SessionTimeoutDialog";
import { useSessionTimeout } from "@/lib/useSessionTimeout";
import { isSessionAlive, logoutAndRedirect } from "@/lib/session";
import { useTheme } from "@/lib/theme-context";
import { localizeUiLabel, translations } from "@/lib/i18n";

interface Meta { title: string; breadcrumb: string[] }

interface Props {
  children:     React.ReactNode;
  navItems:     NavItem[];
  roleLabel:    string;
  userName:     string;
  userRole:     string;
  profileHref:  string;
  settingsHref?: string;
  metaMap:      Record<string, Meta>;
  fallbackMeta: Meta;
}

export default function DashboardShell({
  children, navItems, roleLabel, userName, userRole,
  profileHref, settingsHref, metaMap, fallbackMeta,
}: Props) {
  const [mobileOpen,       setMobileOpen]       = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mounted,          setMounted]          = useState(false);
  const [authorized,       setAuthorized]       = useState(true);
  const [displayName,      setDisplayName]      = useState(userName);
  const [welcomeNotice,    setWelcomeNotice]    = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const pathname = usePathname();
  const router   = useRouter();
  const { lang } = useTheme();
  const copy     = translations[lang];
  const meta     = metaMap[pathname] ?? fallbackMeta;

  useEffect(() => {
    if (sessionStorage.getItem("hcops_welcome_back") !== "1") return;
    const timer = window.setTimeout(() => {
      sessionStorage.removeItem("hcops_welcome_back");
      setWelcomeNotice(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!welcomeNotice) return;
    const timer = window.setTimeout(() => setWelcomeNotice(false), 2000);
    return () => window.clearTimeout(timer);
  }, [welcomeNotice]);

  useEffect(() => {
    function loadProfileName() {
      let savedName = "";

      try {
        const sessionUser = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
        const citizenScope = encodeURIComponent(
          sessionUser.id?.toString()
          || sessionUser.email?.trim().toLowerCase()
          || sessionUser.username?.trim()
          || "citizen"
        );
        const profileKeyMap: Record<string, string> = {
          "/detective/profile": "hcops_profile_detective",
          "/hr/profile": "hcops_profile_hr",
          "/traffic/profile": "hcops_profile_traffic",
          "/preventive/profile": "hcops_profile_preventive",
          "/police-head/profile": "hcops_profile_policehead",
          "/system-admin/profile": "hcops_profile_sysadmin",
        };
        const staffKey = profileKeyMap[profileHref];
        const keys = profileHref === "/citizen/profile"
          ? [`hcops_citizen_profile:${citizenScope}`, "hcops_citizen_profile"]
          : staffKey ? [`profile:${staffKey}`] : [];

        for (const key of keys) {
          if (!key) continue;
          const saved = localStorage.getItem(key);
          if (!saved) continue;
          const profile = JSON.parse(saved);
          if (profile?.name?.trim()) {
            savedName = profile.name.trim();
            break;
          }
        }

        if (!savedName) {
          savedName = sessionUser.fullName?.trim()
            || sessionUser.name?.trim()
            || sessionUser.username?.trim()
            || "";
        }
      } catch { }

      setDisplayName(savedName || userName);
    }

    loadProfileName();
    window.addEventListener("storage", loadProfileName);
    window.addEventListener("profile-updated", loadProfileName);
    return () => {
      window.removeEventListener("storage", loadProfileName);
      window.removeEventListener("profile-updated", loadProfileName);
    };
  }, [userName, profileHref]);

  // ── Session timeout ────────────────────────────────────────────
  const { showWarning, secondsLeft, extendSession, logoutNow } = useSessionTimeout();

  // ── Hydration guard ────────────────────────────────────────────
  useEffect(() => { setMounted(true); }, []);

  function requestLogout() {
    setMobileOpen(false);
    setLogoutConfirmOpen(true);
  }

  function confirmLogout() {
    setLogoutConfirmOpen(false);
    logoutAndRedirect();
  }

  // ── Back-button prevention after logout ───────────────────────
  useEffect(() => {
    if (!mounted) return;
    if (!isSessionAlive()) {
      setAuthorized(false);
      logoutAndRedirect();
      return;
    }
    window.history.pushState(null, "", window.location.href);
    const onPop = () => {
      if (!isSessionAlive()) {
        setAuthorized(false);
        logoutAndRedirect();
      } else {
        window.history.pushState(null, "", window.location.href);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [mounted, router]);

  if (mounted && !authorized) return null;

  return (
    <div className="dashboard-shell flex bg-[var(--page-bg)] overflow-hidden">
      {welcomeNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-4 z-[80] flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800 shadow-lg dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
        >
          <CheckCircle2 size={19} className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span className="font-semibold">{copy.welcomeBack}, {displayName}</span>
          <button
            type="button"
            onClick={() => setWelcomeNotice(false)}
            aria-label={copy.close}
            className="rounded-md p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* ── Sidebar ── */}
      <div className={`hidden lg:flex flex-col shrink-0 h-full overflow-y-auto sticky top-0 z-30 transition-all duration-300
        ${mounted && sidebarCollapsed ? "w-16" : "w-56"}`}>
        <Sidebar
          items={navItems}
          roleLabel={localizeUiLabel(roleLabel, lang)}
          userName={displayName}
          userRole={userRole}
          profileHref={profileHref}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
          collapsed={mounted ? sidebarCollapsed : false}
          onCollapse={setSidebarCollapsed}
          onRequestLogout={requestLogout}
        />
      </div>

      {/* Mobile drawer */}
      <div className="lg:hidden">
        <Sidebar
          items={navItems}
          roleLabel={roleLabel}
          userName={displayName}
          userRole={userRole}
          profileHref={profileHref}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
          collapsed={false}
          onRequestLogout={requestLogout}
        />
      </div>

      {/* ── Right column ── */}
      <div className="flex flex-col flex-1 min-w-0 min-h-0 h-full overflow-hidden">
        <div className="shrink-0 sticky top-0 z-40 bg-[var(--topbar-bg)]">
          <DashboardHeader
            pageTitle={localizeUiLabel(meta.title, lang)}
            breadcrumb={roleLabel === "Citizen" ? undefined : meta.breadcrumb.map(label => localizeUiLabel(label, lang))}
            userName={displayName}
            userRole={userRole}
            onMenuClick={() => setMobileOpen(true)}
            onRequestLogout={requestLogout}
            profileHref={profileHref}
            settingsHref={settingsHref}
            navItems={navItems}
          />
        </div>
        <main className="dashboard-main min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 md:p-6">
          {children}
        </main>
      </div>

      <ChatAssistant />

      {/* ── Session timeout warning dialog ── */}
      <SessionTimeoutDialog
        show={showWarning}
        secondsLeft={secondsLeft}
        onExtend={extendSession}
        onLogout={logoutNow}
      />
      <ConfirmDialog
        open={logoutConfirmOpen}
        title={copy.logoutConfirmTitle}
        message={copy.logoutConfirmMessage}
        confirmLabel={copy.logout}
        cancelLabel={copy.cancel}
        confirmTone="primary"
        onConfirm={confirmLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </div>
  );
}
