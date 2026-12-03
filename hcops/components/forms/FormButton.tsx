"use client";
import { ButtonHTMLAttributes, forwardRef } from "react";
import { motion } from "framer-motion";
import { Loader2, Check, AlertCircle } from "lucide-react";

type Variant = "primary" | "secondary" | "danger" | "success";
type Size = "sm" | "md" | "lg";
type State = "idle" | "loading" | "success" | "error";

interface FormButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /** Explicit state string — takes precedence when set. */
  state?: State;
  /** Boolean convenience prop — sets state to "loading" when true. */
  isLoading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  loadingText?: string;
}

const variantClass: Record<Variant, string> = {
  primary: `bg-[var(--green)] hover:bg-[var(--green-dark)] text-white
    focus:ring-2 focus:ring-[var(--green)]/30 shadow-md hover:shadow-lg`,
  secondary: `bg-[var(--surface2)] hover:bg-[var(--surface)] text-[var(--navy)]
    border border-[var(--border)] focus:ring-2 focus:ring-[var(--green)]/30`,
  danger: `bg-red-500 hover:bg-red-600 text-white
    focus:ring-2 focus:ring-red-500/30 shadow-md hover:shadow-lg`,
  success: `bg-green-500 hover:bg-green-600 text-white
    focus:ring-2 focus:ring-green-500/30 shadow-md hover:shadow-lg`,
};

const sizeClass: Record<Size, string> = {
  sm: "px-3.5 py-1.5 text-xs font-semibold rounded-lg",
  md: "px-4 py-2.5 text-sm font-semibold rounded-lg",
  lg: "px-5 py-3 text-base font-semibold rounded-xl",
};

const FormButton = forwardRef<HTMLButtonElement, FormButtonProps>(({
  variant = "primary",
  size = "md",
  state = "idle",
  isLoading,
  fullWidth = false,
  icon,
  loadingText = "Loading...",
  disabled,
  className = "",
  children,
  ...props
}, ref) => {
  // isLoading prop overrides state when true
  const resolvedState: State = isLoading ? "loading" : state;
  const loading = resolvedState === "loading";
  const success = resolvedState === "success";
  const error = resolvedState === "error";

  return (
    <motion.button
      ref={ref}
      type="button"
      disabled={disabled || loading || success}
      whileTap={{ scale: loading ? 1 : 0.98 }}
      className={`flex items-center justify-center gap-2 transition-all
        ${variantClass[variant]}
        ${sizeClass[size]}
        ${fullWidth ? "w-full" : ""}
        ${(disabled || loading) ? "opacity-60 cursor-not-allowed" : ""}
        focus:outline-none focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page-bg)]
        ${className}`}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {success && <Check size={16} />}
      {error && <AlertCircle size={16} />}
      {!loading && !success && !error && icon}

      <span>
        {loading ? loadingText : success ? "Success!" : error ? "Error" : children}
      </span>
    </motion.button>
  );
});

FormButton.displayName = "FormButton";

export default FormButton;
