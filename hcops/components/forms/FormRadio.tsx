"use client";
import { InputHTMLAttributes, forwardRef } from "react";

interface Option {
  value: string | number;
  label: string;
  description?: string;
}

interface FormRadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  label?: string;
  options: Option[];
  value?: string | number;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  direction?: "row" | "column";
  onChange?: (value: string | number) => void;
}

const FormRadio = forwardRef<HTMLFieldSetElement, FormRadioProps>(({
  label,
  options,
  value,
  error,
  hint,
  required,
  disabled,
  direction = "column",
  onChange,
  ...props
}, ref) => {
  return (
    <fieldset ref={ref} disabled={disabled} className={disabled ? "opacity-50 pointer-events-none" : ""}>
      {label && (
        <legend className="text-sm font-semibold text-[var(--navy)] mb-2.5 flex items-center gap-1">
          {label}
          {required && <span className="text-red-500">*</span>}
        </legend>
      )}

      <div className={`flex ${direction === "row" ? "flex-row gap-4" : "flex-col gap-2.5"}`}>
        {options.map((opt) => (
          <div key={opt.value} className="flex items-start gap-2.5">
            <div className="relative mt-1">
              <input
                type="radio"
                name={props.name}
                value={opt.value}
                checked={value === opt.value}
                onChange={(e) => onChange?.(e.target.value)}
                className="sr-only peer"
              />
              <div className={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center
                border-[var(--border)] bg-[var(--input-bg)]
                peer-checked:bg-[var(--green)] peer-checked:border-[var(--green)]
                peer-focus:ring-2 peer-focus:ring-[var(--green)]/20
                peer-hover:border-[var(--green-light)]
                ${error ? "border-red-500" : ""}`}
              >
                <div className="w-2 h-2 rounded-full bg-white opacity-0 peer-checked:opacity-100 transition-opacity" />
              </div>
            </div>

            <div className="flex-1">
              <label className="text-sm font-semibold text-[var(--navy)] cursor-pointer">
                {opt.label}
              </label>
              {opt.description && (
                <p className="text-xs text-[var(--slate)] mt-0.5">{opt.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <p className="text-xs text-red-500 font-medium mt-2">⚠️ {error}</p>
      )}

      {hint && !error && (
        <p className="text-xs text-[var(--muted)] mt-2">{hint}</p>
      )}
    </fieldset>
  );
});

FormRadio.displayName = "FormRadio";

export default FormRadio;
