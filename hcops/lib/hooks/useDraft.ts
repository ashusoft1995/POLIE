"use client";
import { useCallback, useEffect, useRef } from "react";

/**
 * useDraft — auto-saves form values to localStorage and restores them.
 *
 * Usage:
 *   const { saveDraft, restoreDraft, clearDraft } = useDraft("hcops_draft_traffic");
 */
export function useDraft(storageKey: string) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Save values immediately */
  const saveDraft = useCallback((values: Record<string, any>) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        values,
        savedAt: new Date().toISOString(),
      }));
    } catch {}
  }, [storageKey]);

  /** Debounced auto-save (500ms after last change) */
  const autoSave = useCallback((values: Record<string, any>) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => saveDraft(values), 500);
  }, [saveDraft]);

  /** Restore saved draft — returns null if nothing saved */
  const restoreDraft = useCallback((): { values: Record<string, any>; savedAt: string } | null => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, [storageKey]);

  /** Clear after successful submission */
  const clearDraft = useCallback(() => {
    try { localStorage.removeItem(storageKey); } catch {}
  }, [storageKey]);

  /** Check if draft exists */
  const hasDraft = useCallback((): boolean => {
    try { return !!localStorage.getItem(storageKey); } catch { return false; }
  }, [storageKey]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return { saveDraft, autoSave, restoreDraft, clearDraft, hasDraft };
}
