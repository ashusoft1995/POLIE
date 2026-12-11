import type { Draft } from "@/components/formSections";

export function draftStorageKey(formType: string) {
  return `hcops_drafts_${formType}`;
}

export function loadDrafts(formType: string): Draft[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = JSON.parse(localStorage.getItem(draftStorageKey(formType)) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

export function persistDraft(formType: string, draft: Draft) {
  if (typeof window === "undefined") return;
  try {
    const drafts = loadDrafts(formType).filter((item) => item.id !== draft.id);
    localStorage.setItem(draftStorageKey(formType), JSON.stringify([draft, ...drafts]));
  } catch {}
}

export function removeDraft(formType: string, id: string) {
  if (typeof window === "undefined") return;
  try {
    const drafts = loadDrafts(formType).filter((item) => item.id !== id);
    localStorage.setItem(draftStorageKey(formType), JSON.stringify(drafts));
  } catch {}
}

export function createDraft(
  formType: string,
  data: Record<string, any>,
  totalFields: number,
  title: string,
  id?: string
): Draft {
  const fieldsFilled = Object.values(data).filter((value) =>
    typeof value === "boolean" ? value : String(value ?? "").trim().length > 0
  ).length;

  return {
    id: id || `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    formType,
    savedAt: new Date().toISOString(),
    progress: Math.min(100, Math.round((fieldsFilled / totalFields) * 100)),
    fieldsFilled,
    totalFields,
    data: { ...data },
  };
}
