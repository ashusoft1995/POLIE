"use client";
import type { ReactNode } from "react";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

interface DashboardHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}

export default function DashboardHero({
  eyebrow,
  title,
  description,
  children,
}: DashboardHeroProps) {
  const { lang } = useTheme();
  return (
    <div className="card relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--green)] to-[var(--green-dark)] px-5 py-4 text-white shadow-xl hover-lift border-0">
      <div className="pointer-events-none absolute -top-10 -right-10 w-52 h-52 rounded-full bg-white/5" />
      <div className="pointer-events-none absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/5" />
      <div className="relative">
        <p className="text-blue-100 text-xs font-medium mb-0.5">{localizeUiLabel(eyebrow, lang)}</p>
        <h2 className="text-xl font-extrabold leading-tight">{localizeUiLabel(title, lang)}</h2>
        <p className="text-blue-100 text-xs mt-1 max-w-md">{localizeUiLabel(description, lang)}</p>
        {children}
      </div>
    </div>
  );
}
