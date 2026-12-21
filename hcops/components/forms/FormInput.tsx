"use client";
import { InputHTMLAttributes, useState, forwardRef } from "react";
import { Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react";
import FormField from "./FormField";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  icon?: React.ReactNode;
  variant?: "outlined" | "filled" | "underline";
  success?: boolean;
  showPasswordToggle?: boolean;
}

const FormInput = forwardRef<HTMLInputElement, FormInputProps>(({
  label,
  error,
  hint,
  required,
  icon,
  variant = "outlined",
  success,
  showPasswordToggle,
  type = "text",
  disabled,
  className = "",
  placeholder,
  ...props
}, ref) => {
  const { lang } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  const baseClass = `w-full text-sm transition-all px-3 py-2.5 rounded-lg focus:outline-none font-medium
    ${disabled ? "bg-[var(--input-disabled)] text-[var(--muted)] cursor-not-allowed" : ""}
    ${error ? "border-red-500 focus:ring-2 focus:ring-red-500/20" : ""}
    ${success && !error ? "border-green-500 focus:ring-2 focus:ring-green-500/20" : ""}
  `;

  const variantClass = {
    outlined: `border border-[var(--border)] bg-[var(--input-bg)] text-[var(--navy)]
      focus:border-[var(--green)] focus:ring-2 focus:ring-[var(--green)]/20
      hover:border-[var(--green-light)] placeholder-[var(--muted)]`,
    filled: `border-0 bg-[var(--surface2)] text-[var(--navy)] rounded-lg
      focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--green)]/20
      placeholder-[var(--muted)]`,
    underline: `border-0 border-b-2 border-[var(--border)] bg-transparent text-[var(--navy)]
      focus:border-b-[var(--green)] rounded-none px-0 py-2
      placeholder-[var(--muted)] focus:ring-0`,
  };

  return (
    <FormField label={label} error={error} hint={hint} required={required} disabled={disabled}>
      <div className="relative flex items-center">
        {icon && (
          <div className="absolute left-3 text-[var(--muted)] pointer-events-none flex-shrink-0">
            {icon}
          </div>
        )}
        
        <input
          ref={ref}
          type={inputType}
          disabled={disabled}
          className={`${baseClass} ${variantClass[variant]} ${icon ? "pl-9" : ""} ${className}`}
          {...props}
          placeholder={placeholder ? localizeUiLabel(placeholder, lang) : undefined}
        />

        {isPassword && showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-2 flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--muted)] hover:text-[var(--navy)] transition-colors"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}

        {error && (
          <AlertCircle size={16} className="absolute right-3 text-red-500 flex-shrink-0" />
        )}

        {success && !error && (
          <CheckCircle size={16} className="absolute right-3 text-green-500 flex-shrink-0" />
        )}
      </div>
    </FormField>
  );
});

FormInput.displayName = "FormInput";

export default FormInput;
