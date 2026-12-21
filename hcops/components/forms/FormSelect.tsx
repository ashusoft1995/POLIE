"use client";
import { Children, cloneElement, isValidElement, ReactNode, SelectHTMLAttributes, forwardRef } from "react";
import { ChevronDown, AlertCircle, CheckCircle } from "lucide-react";
import FormField from "./FormField";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

interface Option {
  value: string | number;
  label: string;
}

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  options?: Option[];
  placeholder?: string;
  success?: boolean;
}

const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(({
  label,
  error,
  hint,
  required,
  options = [],
  placeholder,
  success,
  disabled,
  className = "",
  children,
  ...props
}, ref) => {
  const { lang } = useTheme();
  const localizedChildren = Children.map(children, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child) || child.type !== "option") return child;
    const optionLabel = child.props.children;
    return typeof optionLabel === "string"
      ? cloneElement(child, undefined, localizeUiLabel(optionLabel, lang))
      : child;
  });

  return (
    <FormField label={label} error={error} hint={hint} required={required} disabled={disabled}>
      <div className="relative">
        <select
          ref={ref}
          disabled={disabled}
          className={`w-full text-sm transition-all px-3 py-2.5 rounded-lg focus:outline-none font-medium appearance-none
            border border-[var(--border)] bg-[var(--input-bg)] text-[var(--navy)]
            focus:border-[var(--green)] focus:ring-2 focus:ring-[var(--green)]/20
            hover:border-[var(--green-light)] placeholder-[var(--muted)]
            ${disabled ? "bg-[var(--input-disabled)] text-[var(--muted)] cursor-not-allowed" : ""}
            ${error ? "border-red-500 focus:ring-2 focus:ring-red-500/20" : ""}
            ${success && !error ? "border-green-500 focus:ring-2 focus:ring-green-500/20" : ""}
            pr-9 ${className}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {localizeUiLabel(placeholder, lang)}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {localizeUiLabel(opt.label, lang)}
            </option>
          ))}
          {localizedChildren}
        </select>

        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none" />

        {error && (
          <AlertCircle size={16} className="absolute right-9 top-1/2 -translate-y-1/2 text-red-500" />
        )}

        {success && !error && (
          <CheckCircle size={16} className="absolute right-9 top-1/2 -translate-y-1/2 text-green-500" />
        )}
      </div>
    </FormField>
  );
});

FormSelect.displayName = "FormSelect";

export default FormSelect;
