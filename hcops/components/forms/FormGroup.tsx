"use client";
import { ReactNode } from "react";
import { motion } from "framer-motion";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

interface FormGroupProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  twoColumn?: boolean;
}

export default function FormGroup({
  title,
  description,
  children,
  className = "",
  twoColumn = false,
}: FormGroupProps) {
  const { lang } = useTheme();
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      viewport={{ once: true, margin: "-50px" }}
      className={`space-y-4 p-5 rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--page-bg)] to-[var(--surface2)]/30 ${className}`}
    >
      {/* Header */}
      {(title || description) && (
        <div className="pb-3 border-b border-[var(--border)]">
          {title && (
            <h3 className="text-sm font-bold text-[var(--navy)] uppercase tracking-wide">
              {localizeUiLabel(title, lang)}
            </h3>
          )}
          {description && (
            <p className="text-xs text-[var(--slate)] mt-1">{localizeUiLabel(description, lang)}</p>
          )}
        </div>
      )}

      {/* Fields grid */}
      <div className={`grid gap-4 ${twoColumn ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
        {children}
      </div>
    </motion.section>
  );
}
