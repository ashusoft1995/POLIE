"use client";

import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

export interface ReviewSection {
  title: string;
  fields: Array<{ label: string; value: string }>;
}

export default function FormReviewSummary({ sections }: { sections: ReviewSection[] }) {
  const { lang } = useTheme();
  return (
    <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-3">
      <div>
        <h3 className="text-sm font-bold text-[var(--navy)]">{localizeUiLabel("Review & submit", lang)}</h3>
        <p className="mt-0.5 text-xs text-[var(--muted)]">{localizeUiLabel("Check your details before sending this form.", lang)}</p>
      </div>
      {sections.map(section => (
        <section key={section.title} className="space-y-1.5">
          <h4 className="border-b border-[var(--border)] pb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--slate)]">
            {localizeUiLabel(section.title, lang)}
          </h4>
          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {section.fields.map(field => (
              <div key={field.label} className="min-w-0">
                <dt className="text-[10px] text-[var(--muted)]">{localizeUiLabel(field.label, lang)}</dt>
                <dd className="break-words text-xs font-medium text-[var(--charcoal)]">{field.value || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
