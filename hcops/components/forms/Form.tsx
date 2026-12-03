"use client";
import { FormHTMLAttributes, ReactNode } from "react";
import { motion } from "framer-motion";

interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  title?: string;
  description?: string;
  children: ReactNode;
  twoColumn?: boolean;
  layout?: "single" | "two-column" | "centered" | "full-page";
}

export default function Form({
  title,
  description,
  children,
  twoColumn,
  layout = "single",
  className = "",
  ...props
}: FormProps) {
  const layoutClass = {
    single: "max-w-2xl mx-auto",
    "two-column": "max-w-4xl mx-auto",
    centered: "max-w-xl mx-auto flex items-center justify-center min-h-screen",
    "full-page": "w-full h-full",
  };

  const childrenLayoutClass = {
    single: "flex flex-col gap-6",
    "two-column": twoColumn ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "flex flex-col gap-6",
    centered: "flex flex-col gap-6",
    "full-page": "grid grid-cols-1 md:grid-cols-2 gap-8 h-full",
  };

  return (
    <form
      className={`${layoutClass[layout]} p-6 ${className}`}
      noValidate
      {...props}
    >
      {/* Header */}
      {(title || description) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          {title && (
            <h1 className="text-2xl md:text-3xl font-bold text-[var(--navy)] mb-2">
              {title}
            </h1>
          )}
          {description && (
            <p className="text-sm text-[var(--slate)] leading-relaxed">
              {description}
            </p>
          )}
        </motion.div>
      )}

      {/* Fields */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className={childrenLayoutClass[layout]}
      >
        {children}
      </motion.div>
    </form>
  );
}
