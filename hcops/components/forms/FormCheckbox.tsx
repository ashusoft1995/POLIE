"use client";
import { InputHTMLAttributes, forwardRef } from "react";
import { Check } from "lucide-react";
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
      <div className="relative mt-1">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />
        <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center
          border-[var(--border)] bg-[var(--input-bg)]
          peer-checked:bg-[var(--green)] peer-checked:border-[var(--green)]
          peer-focus:ring-2 peer-focus:ring-[var(--green)]/20
          peer-hover:border-[var(--green-light)]
          ${error ? "border-red-500" : ""}`}
        >
          <Check size={14} className="text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
        </div>
      </div>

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
