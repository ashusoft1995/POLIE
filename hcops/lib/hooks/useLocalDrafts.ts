import { useCallback, useEffect, useState } from "react";
import type { Draft } from "@/components/formSections";
import { createDraft, loadDrafts, persistDraft, removeDraft } from "@/lib/drafts";

export function useLocalDrafts<T extends Record<string, any>>(
  formType: string,
  title: string,
  totalFields: number,
  values: T,
  setValues: (values: T) => void,
  enabled = true
) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | undefined>();

  useEffect(() => {
    setDrafts(loadDrafts(formType));
  }, [formType]);

  const saveDraft = useCallback(() => {
    const hasData = Object.values(values).some((value) =>
      typeof value === "boolean" ? value : String(value ?? "").trim().length > 0
    );
    if (!hasData) return undefined;

    const draft = createDraft(formType, values, totalFields, title, activeDraftId);
    persistDraft(formType, draft);
    setActiveDraftId(draft.id);
    setDrafts((current) => [draft, ...current.filter((item) => item.id !== draft.id)]);
    return draft;
  }, [activeDraftId, formType, title, totalFields, values]);

  useEffect(() => {
    if (!enabled) return;
    const timer = window.setTimeout(saveDraft, 500);
    return () => window.clearTimeout(timer);
  }, [enabled, saveDraft, values]);

  const resumeDraft = useCallback((draft: Draft) => {
    if (draft.data) setValues(draft.data as T);
    setActiveDraftId(draft.id);
  }, [setValues]);

  const deleteDraft = useCallback((id: string) => {
    removeDraft(formType, id);
    setDrafts((current) => current.filter((draft) => draft.id !== id));
    if (activeDraftId === id) setActiveDraftId(undefined);
  }, [activeDraftId, formType]);

  const clearDraft = useCallback(() => {
    if (activeDraftId) removeDraft(formType, activeDraftId);
    setDrafts(loadDrafts(formType));
    setActiveDraftId(undefined);
  }, [activeDraftId, formType]);

  const startNew = useCallback(() => {
    setActiveDraftId(undefined);
  }, []);

  return { drafts, activeDraftId, saveDraft, resumeDraft, deleteDraft, clearDraft, startNew };
}
