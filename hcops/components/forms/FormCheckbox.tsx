"use client";
import { InputHTMLAttributes, forwardRef } from "react";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

interface FormCheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  description?: string;
}

const FormCheckbox = forwardRef<HTMLInputElement, FormCheckboxProps>(({
  label,
  error,
  hint,
  description,
  disabled,
  className = "",
  id,
  ...props
}, ref) => {
  const { lang } = useTheme();
  const inputId = id ?? (typeof label === "string" ? `checkbox-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}` : undefined);
  return (
    <div className={`flex items-start gap-2.5 ${disabled ? "opacity-50 pointer-events-none" : ""} ${className}`}>
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        disabled={disabled}
        className={`mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[var(--green)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)] ${error ? "outline outline-2 outline-red-500" : ""}`}
        {...props}
      />

      <div className="flex-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-semibold text-[var(--navy)] cursor-pointer">
            {localizeUiLabel(label, lang)}
          </label>
        )}
        
        {description && (
          <p className="text-xs text-[var(--slate)] mt-0.5">{localizeUiLabel(description, lang)}</p>
        )}

        {error && (
          <p className="text-xs text-red-500 font-medium mt-0.5">⚠️ {localizeUiLabel(error, lang)}</p>
        )}

        {hint && !error && (
          <p className="text-xs text-[var(--muted)] mt-0.5">{localizeUiLabel(hint, lang)}</p>
        )}
      </div>
    </div>
  );
});

FormCheckbox.displayName = "FormCheckbox";

export default FormCheckbox;
