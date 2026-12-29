"use client";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { LayoutDashboard, Users, UserPlus, FileText, ArrowRight, UserCircle, Settings, UserRoundSearch, Car, Award } from "lucide-react";
import { useUserName } from "@/lib/useSessionUser";

export default function PreventiveLayout({ children }: { children: React.ReactNode }) {
  const userName = useUserName("Preventive Officer");
  const navItems = [
    { labelKey:"dashboard", label:"Dashboard",           href:"/preventive",           icon:LayoutDashboard },
    { labelKey:"criminals", label:"Criminal Database",   href:"/preventive/criminals", icon:Users           },
    { labelKey:"register",  label:"File Crime Report",   href:"/preventive/register",  icon:UserPlus        },
    { labelKey:"reports",   label:"Crime Reports",       href:"/preventive/reports",   icon:FileText        },
    { labelKey:"missingReview", label:"Missing-Person Review", href:"/preventive/missing-persons", icon:UserRoundSearch },
    { labelKey:"trafficReview", label:"Traffic Report Review", href:"/preventive/traffic-reports", icon:Car },
    { labelKey:"nominationReview", label:"Officer Nomination Review", href:"/preventive/nominations", icon:Award },
    { labelKey:"forward",   label:"Forward to Detective",href:"/preventive/forward",   icon:ArrowRight      },
    { labelKey:"profile",   label:"My Profile",          href:"/preventive/profile",   icon:UserCircle      },
    { labelKey:"settings",  label:"Settings",            href:"/preventive/settings",  icon:Settings        },
  ];
  const metaMap: Record<string, { title: string; breadcrumb: string[] }> = {
    "/preventive":           { title:"Dashboard",           breadcrumb:["Preventive Police","Dashboard"]           },
    "/preventive/criminals": { title:"Criminal Database",   breadcrumb:["Preventive Police","Criminal Database"]   },
    "/preventive/register":  { title:"File Crime Report",   breadcrumb:["Preventive Police","File Crime Report"]   },
    "/preventive/reports":   { title:"Crime Reports",       breadcrumb:["Preventive Police","Crime Reports"]       },
    "/preventive/missing-persons": { title:"Missing-Person Review", breadcrumb:["Preventive Police","Missing-Person Review"] },
    "/preventive/traffic-reports": { title:"Traffic Report Review", breadcrumb:["Preventive Police","Traffic Report Review"] },
    "/preventive/nominations": { title:"Officer Nomination Review", breadcrumb:["Preventive Police","Officer Nomination Review"] },
    "/preventive/forward":   { title:"Forward to Detective",breadcrumb:["Preventive Police","Forward to Detective"]},
    "/preventive/profile":   { title:"My Profile",          breadcrumb:["Preventive Police","My Profile"]          },
    "/preventive/settings":  { title:"Settings",            breadcrumb:["Preventive Police","Settings"]            },
  };
  return (
    <DashboardShell navItems={navItems} roleLabel="Preventive Police" userName={userName}
      userRole="Police Officer I" profileHref="/preventive/profile"
      settingsHref="/preventive/settings"
      metaMap={metaMap} fallbackMeta={{ title:"Preventive Police", breadcrumb:["Preventive Police"] }}>
      {children}
    </DashboardShell>
  );
}
