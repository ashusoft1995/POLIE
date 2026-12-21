"use client";
import { TextareaHTMLAttributes, useState, forwardRef } from "react";
import FormField from "./FormField";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  showCharCount?: boolean;
  variant?: "outlined" | "filled";
}

const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(({
  label,
  error,
  hint,
  required,
  showCharCount,
  variant = "outlined",
  disabled,
  maxLength,
  value,
  className = "",
  placeholder,
  ...props
}, ref) => {
  const { lang } = useTheme();
  const [charCount, setCharCount] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCharCount(e.target.value.length);
    props.onChange?.(e);
  };

  const variantClass = {
    outlined: `border border-[var(--border)] bg-[var(--input-bg)] text-[var(--navy)]
      focus:border-[var(--green)] focus:ring-2 focus:ring-[var(--green)]/20
      hover:border-[var(--green-light)] placeholder-[var(--muted)]`,
    filled: `border-0 bg-[var(--surface2)] text-[var(--navy)]
      focus:bg-[var(--surface)] focus:ring-2 focus:ring-[var(--green)]/20
      placeholder-[var(--muted)]`,
  };

  return (
    <FormField label={label} error={error} hint={hint} required={required} disabled={disabled}>
      <div>
        <textarea
          ref={ref}
          disabled={disabled}
          maxLength={maxLength}
          value={value}
          onChange={handleChange}
          className={`w-full text-sm transition-all px-3 py-2.5 rounded-lg focus:outline-none font-medium resize-none
            ${disabled ? "bg-[var(--input-disabled)] text-[var(--muted)] cursor-not-allowed" : ""}
            ${error ? "border-red-500 focus:ring-2 focus:ring-red-500/20" : ""}
            ${variantClass[variant]} ${className}`}
          {...props}
          placeholder={placeholder ? localizeUiLabel(placeholder, lang) : undefined}
        />

        {showCharCount && maxLength && (
          <p className={`text-xs mt-1.5 ${charCount > maxLength * 0.9 ? "text-amber-600" : "text-[var(--muted)]"}`}>
            {charCount} / {maxLength} characters
          </p>
        )}
      </div>
    </FormField>
  );
});

FormTextarea.displayName = "FormTextarea";

export default FormTextarea;
