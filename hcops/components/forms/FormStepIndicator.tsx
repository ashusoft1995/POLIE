"use client";

import { Check } from "lucide-react";
import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

interface Props {
  currentStep: number;
  steps: string[];
}

export default function FormStepIndicator({ currentStep, steps }: Props) {
  const { lang } = useTheme();
  return (
    <ol aria-label={localizeUiLabel("Form progress", lang)} className="form-progress-steps grid grid-cols-3 gap-2">
      {steps.map((step, index) => {
        const complete = index < currentStep;
        const active = index === currentStep;
        return (
          <li key={step} aria-current={active ? "step" : undefined} className="min-w-0">
            <div className={`mb-2 h-1 rounded-full ${complete ? "bg-emerald-500" : active ? "bg-blue-600" : "bg-[var(--border)]"}`} />
            <div className="flex items-center gap-1.5">
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                complete ? "bg-emerald-500" : active ? "bg-blue-600" : "bg-slate-300 text-slate-700"
              }`}>
                {complete ? <Check size={12} aria-hidden="true" /> : index + 1}
              </span>
              <span className={`truncate text-[10px] font-semibold sm:text-xs ${
                complete ? "text-emerald-700 dark:text-emerald-400" : active ? "text-blue-700 dark:text-blue-300" : "text-[var(--muted)]"
              }`}>
                {localizeUiLabel(step, lang)}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
