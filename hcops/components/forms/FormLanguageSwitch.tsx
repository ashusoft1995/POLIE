"use client";

import { useTheme } from "@/lib/theme-context";
import { localizeUiLabel } from "@/lib/i18n";

export default function FormLanguageSwitch() {
  const { lang, setLang } = useTheme();

  return (
    <div className="flex items-center justify-end gap-1 text-xs" role="group" aria-label={localizeUiLabel("Form language", lang)}>
      {([
        ["en", "English"],
        ["am", "አማርኛ"],
      ] as const).map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={lang === value}
          onClick={() => setLang(value)}
          className={`rounded-md px-2.5 py-1.5 font-semibold transition-colors ${
            lang === value
              ? "bg-[var(--green)] text-white"
              : "text-[var(--slate)] hover:bg-[var(--surface2)]"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
