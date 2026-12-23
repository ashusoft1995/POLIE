"use client";
import {
  LayoutDashboard, FolderOpen, CheckSquare,
  Users, UserCheck, UserX, BarChart2, Settings, UserCircle, Scale, FileSearch, Award, Car,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { useUserName } from "@/lib/useSessionUser";

export default function PoliceHeadLayout({ children }: { children: React.ReactNode }) {
  const userName = useUserName("Police Head");

  const navItems = [
    { labelKey: "dashboard", label: "Dashboard", href: "/police-head", icon: LayoutDashboard },
    { labelKey: "caseManagement", label: "Case Management", href: "/police-head/cases", icon: FolderOpen },
    { labelKey: "closureReview", label: "Closure Review", href: "/police-head/closure-review", icon: CheckSquare },
    { labelKey: "crimeReports", label: "Crime Reports", href: "/police-head/crime-reports", icon: FileSearch },
    { labelKey: "officerOverview", label: "Officers", href: "/police-head/officers", icon: Users },
    { labelKey: "staffApprovals", label: "Staff Approvals", href: "/police-head/staff-approvals", icon: UserCheck },
    { labelKey: "missingPersons", label: "Missing Persons", href: "/police-head/missing-persons", icon: UserX },
    { labelKey: "trafficReports", label: "Traffic Reports", href: "/police-head/traffic-reports", icon: Car },
    { labelKey: "nominations", label: "Officer Nominations", href: "/police-head/nominations", icon: Award },
    { labelKey: "referrals", label: "Court Referrals", href: "/police-head/referrals", icon: Scale },
    { labelKey: "reports", label: "Reports", href: "/police-head/reports", icon: BarChart2 },
    { labelKey: "settings", label: "Settings", href: "/police-head/settings", icon: Settings },
    { labelKey: "profile", label: "My Profile", href: "/police-head/profile", icon: UserCircle },
  ];

  const metaMap: Record<string, { title: string; breadcrumb: string[] }> = {
    "/police-head": { title: "Dashboard", breadcrumb: ["Police Head", "Dashboard"] },
    "/police-head/cases": { title: "Case Management", breadcrumb: ["Police Head", "Case Management"] },
    "/police-head/closure-review": { title: "Closure Review", breadcrumb: ["Police Head", "Closure Review"] },
    "/police-head/crime-reports": { title: "Crime Reports", breadcrumb: ["Police Head", "Crime Reports"] },
    "/police-head/officers": { title: "Officers", breadcrumb: ["Police Head", "Officers"] },
    "/police-head/staff-approvals": { title: "Staff Approvals", breadcrumb: ["Police Head", "Staff Approvals"] },
    "/police-head/missing-persons": { title: "Missing Persons", breadcrumb: ["Police Head", "Missing Persons"] },
    "/police-head/traffic-reports": { title: "Traffic Reports", breadcrumb: ["Police Head", "Traffic Reports"] },
    "/police-head/nominations": { title: "Officer Nominations", breadcrumb: ["Police Head", "Officer Nominations"] },
    "/police-head/referrals": { title: "Court Referrals", breadcrumb: ["Police Head", "Court Referrals"] },
    "/police-head/reports": { title: "Reports", breadcrumb: ["Police Head", "Reports"] },
    "/police-head/settings": { title: "Settings", breadcrumb: ["Police Head", "Settings"] },
    "/police-head/profile": { title: "My Profile", breadcrumb: ["Police Head", "My Profile"] },
  };

  return (
    <DashboardShell
      navItems={navItems}
      roleLabel="Police Head"
      userName={userName}
      userRole="Head of Police"
      profileHref="/police-head/profile"
      settingsHref="/police-head/settings"
      metaMap={metaMap}
      fallbackMeta={{ title: "Police Head", breadcrumb: ["Police Head"] }}
    >
      {children}
    </DashboardShell>
  );
}
