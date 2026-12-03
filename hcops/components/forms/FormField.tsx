"use client";
import { ReactNode } from "react";
import { motion } from "framer-motion";

interface FormFieldProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

export default function FormField({
  label,
  error,
  hint,
  required,
  disabled,
  children,
  className = "",
}: FormFieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className={`text-sm font-semibold flex items-center gap-1 ${
          disabled ? "text-[var(--muted)]" : "text-[var(--navy)]"
        }`}>
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className={disabled ? "opacity-50 pointer-events-none" : ""}>
        {children}
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="text-xs text-red-500 font-medium flex items-center gap-1"
        >
          ⚠️ {error}
        </motion.p>
      )}

      {hint && !error && (
        <p className="text-xs text-[var(--muted)]">{hint}</p>
      )}
    </div>
  );
}
