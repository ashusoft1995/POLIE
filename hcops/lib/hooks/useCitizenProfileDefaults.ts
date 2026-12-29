"use client";

import { useEffect } from "react";
import { profileApi } from "@/lib/api-client";

type ProfileFieldMap = Record<string, string>;
type SetValues<T extends Record<string, any>> = (
  updater: T | ((current: T) => T),
) => void;

export function useCitizenProfileDefaults<T extends Record<string, any>>(
  showForm: boolean,
  setValues: SetValues<T>,
  fieldMap: ProfileFieldMap,
  enabled = true,
) {
  useEffect(() => {
    if (!showForm || !enabled) return;

    let cancelled = false;
    void profileApi
      .get()
      .then((profile) => {
        if (cancelled) return;
        setValues((current) => {
          const next = { ...current } as Record<string, unknown>;
          for (const [formField, profileField] of Object.entries(fieldMap)) {
            if (String(next[formField] ?? "").trim()) continue;
            const value = profile[profileField as keyof typeof profile];
            if (typeof value === "string" && value.trim()) {
              next[formField] = value.trim();
            }
          }
          return next as T;
        });
      })
      .catch(() => {
        if (cancelled) return;
        try {
          const sessionUser = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
          setValues((current) => {
            const next = { ...current } as Record<string, unknown>;
            for (const [formField, profileField] of Object.entries(fieldMap)) {
              if (String(next[formField] ?? "").trim()) continue;
                const value = profileField === "name"
                  ? sessionUser.fullName ?? sessionUser.name
                  : sessionUser[profileField];
              if (typeof value === "string" && value.trim()) {
                next[formField] = value.trim();
              }
            }
            return next as T;
          });
        } catch {
          // Profile defaults are optional; users can still enter them manually.
        }
      });

    return () => {
      cancelled = true;
    };
  }, [showForm, setValues, fieldMap, enabled]);
}
