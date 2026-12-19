"use client";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar, { NavItem } from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import ChatAssistant from "@/components/dashboard/ChatAssistant";
import SessionTimeoutDialog from "@/components/ui/SessionTimeoutDialog";
import { useSessionTimeout } from "@/lib/useSessionTimeout";
import { isSessionAlive, logoutAndRedirect } from "@/lib/session";
import { useTheme } from "@/lib/theme-context";
import { localizeUiLabel } from "@/lib/i18n";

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
  const pathname = usePathname();
  const router   = useRouter();
  const { lang } = useTheme();
  const meta     = metaMap[pathname] ?? fallbackMeta;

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
        />
      </div>

      {/* ── Right column ── */}
      <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
        <div className="shrink-0 sticky top-0 z-40 bg-[var(--topbar-bg)]">
          <DashboardHeader
            pageTitle={localizeUiLabel(meta.title, lang)}
            breadcrumb={roleLabel === "Citizen" ? undefined : meta.breadcrumb.map(label => localizeUiLabel(label, lang))}
            userName={displayName}
            userRole={userRole}
            onMenuClick={() => setMobileOpen(true)}
            profileHref={profileHref}
            settingsHref={settingsHref}
            navItems={navItems}
          />
        </div>
        <main className="dashboard-main flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 md:p-6">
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
    </div>
  );
}
