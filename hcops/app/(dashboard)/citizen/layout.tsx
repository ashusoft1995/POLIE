"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  LayoutDashboard, AlertCircle, Car,
  UserX, Award, Search, UserCircle, MapPin,
} from "lucide-react";

export default function CitizenLayout({ children }: { children: React.ReactNode }) {
  const [userName, setUserName] = useState("Citizen");
  const pathname = usePathname();
  const servicePage = [
    "/citizen/report",
    "/citizen/traffic",
    "/citizen/missing",
    "/citizen/nomination",
  ].includes(pathname);

  useEffect(() => {
    try {
      const sessionUser = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
      if (sessionUser.fullName?.trim()) setUserName(sessionUser.fullName.trim());
      if (sessionUser.username?.trim()) setUserName(sessionUser.fullName?.trim() || sessionUser.username.trim());
      const scope = encodeURIComponent(
        sessionUser.id?.toString() || sessionUser.email?.trim().toLowerCase() || sessionUser.username?.trim() || "citizen"
      );
      const saved = localStorage.getItem(`hcops_citizen_profile:${scope}`);
      if (saved) {
        const profile = JSON.parse(saved);
        if (profile?.name?.trim()) {
          setUserName(profile.name.trim());
        }
      }
    } catch { }
  }, []);

  const navItems = [
    { labelKey: "dashboard", label: "Citizen Services", href: "/citizen", icon: LayoutDashboard },
    { labelKey: "report", label: "Report Crime", href: "/citizen/report", icon: AlertCircle },
    { labelKey: "traffic", label: "Traffic Incident", href: "/citizen/traffic", icon: Car },
    { labelKey: "missing", label: "Missing Person", href: "/citizen/missing", icon: UserX },
    { labelKey: "nomination", label: "Nominate Officer", href: "/citizen/nomination", icon: Award },
    { labelKey: "track", label: "Track Report", href: "/citizen/track", icon: Search },
    { labelKey: "profile", label: "My Profile", href: "/citizen/profile", icon: UserCircle },
  ];

  const metaMap: Record<string, { title: string; breadcrumb: string[] }> = {
    "/citizen": { title: "Citizen Services", breadcrumb: ["Citizen", "Services"] },
    "/citizen/report": { title: "Report a Crime", breadcrumb: ["Citizen", "Report Crime"] },
    "/citizen/traffic": { title: "Traffic Incident", breadcrumb: ["Citizen", "Traffic Incident"] },
    "/citizen/missing": { title: "Missing Person", breadcrumb: ["Citizen", "Missing Person"] },
    "/citizen/nomination": { title: "Nominate Officer", breadcrumb: ["Citizen", "Nominate Officer"] },
    "/citizen/track": { title: "Track Your Report", breadcrumb: ["Citizen", "Track Report"] },
    "/citizen/profile": { title: "My Profile", breadcrumb: ["Citizen", "My Profile"] },
  };

  return (
    <DashboardShell
      navItems={navItems}
      roleLabel="Citizen"
      userName={userName}
      userRole="Public Services"
      profileHref="/citizen/profile"
      metaMap={metaMap}
      fallbackMeta={{ title: "Citizen Services", breadcrumb: ["Citizen"] }}
    >
      {servicePage && (
        <div
          role="note"
          className="mb-4 flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs text-blue-900"
        >
          <MapPin size={15} className="mt-0.5 shrink-0" />
          <p>
            When Hossana boundary verification is enabled, submitting this service requests your current device location.
            Browser GPS can be spoofed and does not prove identity or residence. If you cannot verify, contact Hossana City Police for manual review; for emergencies call{" "}
            <a href="tel:911" className="font-semibold underline underline-offset-2">911</a>.
          </p>
        </div>
      )}
      {children}
    </DashboardShell>
  );
}
