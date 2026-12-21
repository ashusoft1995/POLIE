"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, LogOut, ChevronLeft, ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { profileApi } from "@/lib/api-client";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

export interface NavItem {
  labelKey: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

interface Props {
  items: NavItem[];
  roleLabel: string;
  userName: string;
  userRole: string;
  profileHref: string;
  mobileOpen: boolean;
  onMobileClose: () => void;
  collapsed?: boolean;
  onCollapse?: (val: boolean) => void;
  onRequestLogout: () => void;
}

function NavLink({
  item,
  collapsed,
  onClick,
}: {
  item: NavItem;
  collapsed: boolean;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const active =
    item.href.endsWith("/police-head") ||
      item.href.endsWith("/hr") ||
      item.href.endsWith("/detective") ||
      item.href.endsWith("/preventive") ||
      item.href.endsWith("/traffic") ||
      item.href.endsWith("/system-admin") ||
      item.href.endsWith("/citizen")
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(item.href + "/");
  const Icon = item.icon;
  const { lang } = useTheme();
  const label = localizeUiLabel(item.label, lang);

  return (
    <Link
      href={item.href}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={`
        relative flex items-center gap-3 rounded-xl text-sm font-bold
        transition-all duration-200 group select-none overflow-hidden
        ${collapsed ? "justify-center px-2 py-2.5" : "px-3 py-2.5"}
        ${active
          ? "bg-[var(--green)] text-white"
          : "text-[var(--sidebar-muted,#94a3b8)] hover:bg-[var(--surface2)] hover:text-[var(--navy)]"
        }
      `}
    >
      {/* Left accent bar on active */}
      {active && !collapsed && (
        <motion.span
          layoutId="sidebar-bar"
          className="absolute left-0 top-1 bottom-1 w-1 rounded-r-full bg-white/60"
          style={{ zIndex: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 36 }}
        />
      )}

      {/* Active dot on collapsed */}
      {active && collapsed && (
        <motion.span
          layoutId="sidebar-dot"
          className="absolute right-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white"
          style={{ zIndex: 1 }}
        />
      )}

      <Icon
        size={17}
        className={`shrink-0 relative z-[2] transition-all duration-150
          ${active ? "text-white" : "group-hover:scale-105 group-active:scale-95"}`}
      />

      {!collapsed && (
        <span className={`truncate relative z-[2] text-xs md:text-sm font-bold ${
          active ? "text-white" : "text-slate-950 dark:text-slate-100"
        }`}>
          {label}
        </span>
      )}

      {/* Tooltip on collapsed */}
      {collapsed && (
        <span className="pointer-events-none absolute left-full ml-2 px-2.5 py-1.5 rounded-lg bg-[var(--navy)] text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50 shadow-xl">
          {label}
        </span>
      )}
    </Link>
  );
}

function SidebarInner({
  items,
  roleLabel,
  userName,
  userRole,
  profileHref,
  collapsed,
  onToggleCollapse,
  onClose,
  onRequestLogout,
}: {
  items: NavItem[];
  roleLabel: string;
  userName: string;
  userRole: string;
  profileHref: string;
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onClose?: () => void;
  onRequestLogout: () => void;
}) {
  const initials = userName.split(" ").map(n => n[0]).slice(0, 2).join("");
  const { lang } = useTheme();
  const [sidebarAvatar, setSidebarAvatar] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadAvatar = () => {
      profileApi.get()
        .then(profile => { if (active) setSidebarAvatar(profile.avatarDataUrl || null); })
        .catch(() => { if (active) setSidebarAvatar(null); });
    }
    loadAvatar();
    window.addEventListener("profile-avatar-updated", loadAvatar);
    return () => {
      active = false;
      window.removeEventListener("profile-avatar-updated", loadAvatar);
    };
  }, []);

  return (
    <div
      className="flex flex-col h-full transition-colors duration-300"
      style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border)" }}
    >
      {/* ── Brand ───────────────────────────────── */}
      <div
        className={`flex items-center border-b transition-all duration-300
          ${collapsed ? "justify-center px-2 py-4" : "gap-3 px-4 py-4"}`}
        style={{ borderColor: "var(--border)" }}
      >
        <div
          className="relative shrink-0 w-9 h-9 rounded-xl overflow-hidden shadow"
          style={{ backgroundColor: "var(--surface2)" }}
        >
          <img
            src="/images/hossana-logo.svg"
            alt="Hossana Police"
            className="w-full h-full object-contain p-0.5"
          />
          <span
            className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2"
            style={{
              backgroundColor: "var(--green)",
              borderColor: "var(--card-bg)",
            }}
          />
        </div>

        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p
              className="text-[13px] font-extrabold leading-tight tracking-tight truncate"
              style={{ color: "var(--navy)" }}
            >
              {localizeUiLabel("Hossana City", lang)}
            </p>
            <p
              className="text-[10px] leading-tight font-medium uppercase tracking-widest"
              style={{ color: "var(--green)" }}
            >
              {localizeUiLabel("Police Station", lang)}
            </p>
          </div>
        )}

        {onClose && (
          <button
            onClick={onClose}
            aria-label={localizeUiLabel("Close menu", lang)}
            className="lg:hidden p-1.5 rounded-lg transition-colors ml-auto"
            style={{ color: "var(--muted)" }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* ── Role badge ──────────────────────────── */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-1">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest border"
            style={{
              backgroundColor: "var(--surface2)",
              borderColor: "var(--border)",
              color: "var(--green)",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: "var(--green)" }}
            />
            {roleLabel}
          </span>
        </div>
      )}

      {/* ── Nav ─────────────────────────────────── */}
      <nav
        aria-label={localizeUiLabel("Sidebar navigation", lang)}
        className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto overscroll-contain"
        style={{ scrollbarWidth: "thin", scrollbarColor: "var(--border) transparent" }}
      >
        {items.map(item => (
          <NavLink
            key={item.href}
            item={item}
            collapsed={collapsed}
            onClick={onClose}
          />
        ))}
      </nav>

      {/* ── Collapse toggle ─────────────────────── */}
      {onToggleCollapse && (
        <div className="px-2 pb-2">
          <button
            onClick={onToggleCollapse}
            aria-label={localizeUiLabel(collapsed ? "Expand sidebar" : "Collapse sidebar", lang)}
            className={`flex items-center gap-2 w-full rounded-xl px-3 py-2 text-xs font-medium transition-colors
              ${collapsed ? "justify-center" : ""}`}
            style={{ color: "var(--muted)" }}
          >
            {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /><span>{localizeUiLabel("Collapse", lang)}</span></>}
          </button>
        </div>
      )}

      {/* ── User + Logout ───────────────────────── */}
      <div
        className="px-2 pb-3 pt-3 space-y-1 border-t"
        style={{ borderColor: "var(--border)" }}
      >
        {collapsed ? (
          <>
            <Link
              href={profileHref}
              onClick={onClose}
              title={`${userName} — ${localizeUiLabel("My Profile", lang)}`}
              className="flex justify-center py-1"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shadow overflow-hidden"
                style={{ background: "linear-gradient(135deg, var(--green), var(--green-dark))" }}
              >
                {sidebarAvatar
                  ? <img src={sidebarAvatar} alt={userName} className="w-full h-full object-cover" />
                  : initials}
              </div>
            </Link>
            <button
              onClick={() => { onClose?.(); onRequestLogout(); }}
              title={localizeUiLabel("Sign Out", lang)}
              className="flex justify-center w-full py-2 rounded-xl transition-colors text-blue-500 hover:bg-blue-500/10 dark:text-blue-400"
            >
              <LogOut size={15} />
            </button>
          </>
        ) : (
          <>
            <Link
              href={profileHref}
              onClick={onClose}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl transition-colors hover:opacity-90"
              style={{ backgroundColor: "var(--surface2)" }}
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 shadow overflow-hidden"
                style={{ background: "linear-gradient(135deg, var(--green), var(--green-dark))" }}
              >
                {sidebarAvatar
                  ? <img src={sidebarAvatar} alt={userName} className="w-full h-full object-cover" />
                  : initials}
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="text-xs font-semibold truncate leading-tight"
                  style={{ color: "var(--navy)" }}
                >
                  {userName}
                </p>
                <p
                  className="text-[10px] truncate leading-tight"
                  style={{ color: "var(--muted)" }}
                >
                  {localizeUiLabel(userRole, lang)}
                </p>
              </div>
            </Link>
            <button
              onClick={() => { onClose?.(); onRequestLogout(); }}
              className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm font-medium text-blue-500 hover:bg-blue-500/10 transition-colors dark:text-blue-400"
            >
              <LogOut size={15} className="shrink-0" />
              <span className="text-xs">{localizeUiLabel("Sign Out", lang)}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Sidebar({
  items,
  roleLabel,
  userName,
  userRole,
  profileHref,
  mobileOpen,
  onMobileClose,
  collapsed = false,
  onCollapse,
  onRequestLogout,
}: Props) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col h-full border-r transition-all duration-300
          ${collapsed ? "w-16" : "w-56"}`}
        style={{
          backgroundColor: "var(--card-bg)",
          borderColor: "var(--border)",
        }}
      >
        <SidebarInner
          items={items}
          roleLabel={roleLabel}
          userName={userName}
          userRole={userRole}
          profileHref={profileHref}
          collapsed={collapsed}
          onToggleCollapse={() => onCollapse?.(!collapsed)}
          onRequestLogout={onRequestLogout}
        />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              onClick={onMobileClose}
              aria-hidden
            />
            <motion.aside
              key="drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 left-0 z-50 w-60 shadow-2xl lg:hidden"
              style={{ backgroundColor: "var(--card-bg)" }}
            >
              <SidebarInner
                items={items}
                roleLabel={roleLabel}
                userName={userName}
                userRole={userRole}
                profileHref={profileHref}
                collapsed={false}
                onClose={onMobileClose}
                onRequestLogout={onRequestLogout}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
