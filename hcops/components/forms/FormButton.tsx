"use client";
import { ButtonHTMLAttributes, Children, cloneElement, forwardRef, isValidElement, ReactNode } from "react";
import { Loader2, Check, AlertCircle } from "lucide-react";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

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

function localizeChildren(children: ReactNode, lang: "en" | "am"): ReactNode {
  return Children.map(children, (child) => {
    if (typeof child === "string") return localizeUiLabel(child, lang);
    if (isValidElement<{ children?: ReactNode }>(child) && child.props.children) {
      return cloneElement(child, undefined, localizeChildren(child.props.children, lang));
    }
    return child;
  });
}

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
  const { lang } = useTheme();
  // isLoading prop overrides state when true
  const resolvedState: State = isLoading ? "loading" : state;
  const loading = resolvedState === "loading";
  const isSuccess = resolvedState === "success";
  const isError = resolvedState === "error";

  return (
    <button
      ref={ref}
      type="submit"
      disabled={disabled || loading || isSuccess}
      className={`flex items-center justify-center gap-2 transition-all active:scale-[0.98]
        ${variantClass[variant]}
        ${sizeClass[size]}
        ${fullWidth ? "w-full" : ""}
        ${(disabled || loading) ? "opacity-60 cursor-not-allowed" : ""}
        focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--page-bg)]
        ${className}`}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {isSuccess && <Check size={16} />}
      {isError && <AlertCircle size={16} />}
      {!loading && !isSuccess && !isError && icon}

      <span>
        {loading
          ? localizeUiLabel(loadingText, lang)
          : isSuccess
            ? localizeUiLabel("Success!", lang)
            : isError
              ? localizeUiLabel("Error", lang)
              : localizeChildren(children, lang)}
      </span>
    </button>
  );
});

FormButton.displayName = "FormButton";

export default FormButton;
