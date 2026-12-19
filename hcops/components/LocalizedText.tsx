"use client";

import { localizeUiLabel } from "@/lib/i18n";
import { useTheme } from "@/lib/theme-context";

export default function LocalizedText({ text }: { text: string }) {
  const { lang } = useTheme();
  return <>{localizeUiLabel(text, lang)}</>;
}
