"use client";
import { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";
import i18n, { type Lang } from "./i18n";
import { preferencesApi } from "@/lib/api-client";

interface ThemeCtx {
  dark: boolean;
  toggleDark: () => void;
  lang: Lang;
  setLang: (l: Lang) => void;
}

const Ctx = createContext<ThemeCtx>({
  dark: false,
  toggleDark: () => {},
  lang: "en",
  setLang: () => {},
});

function isLang(value: unknown): value is Lang {
  return value === "en" || value === "am";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false);
  const [lang, setLangState] = useState<Lang>("en");
  const darkTouchedRef = useRef(false);
  const langTouchedRef = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem("hcops_dark");
    const savedLang = localStorage.getItem("hcops_lang");
    if (saved === "1") setDark(true);
    if (isLang(savedLang)) {
      setLangState(savedLang);
      void i18n.changeLanguage(savedLang);
    } else {
      void i18n.changeLanguage("en");
    }

    let active = true;
    const loadPreferences = () => {
      if (!sessionStorage.getItem("hcops_token")) return;
      preferencesApi.get().then(preferences => {
        if (!active) return;
        if (!darkTouchedRef.current && typeof preferences.darkMode === "boolean") {
          setDark(preferences.darkMode);
        }
        if (!langTouchedRef.current && isLang(preferences.language)) {
          setLangState(preferences.language);
          localStorage.setItem("hcops_lang", preferences.language);
          void i18n.changeLanguage(preferences.language);
        }
      }).catch(error => {
        console.error("Could not load saved appearance preferences.", error);
      });
    };

    loadPreferences();
    window.addEventListener("hcops:session-updated", loadPreferences);
    return () => {
      active = false;
      window.removeEventListener("hcops:session-updated", loadPreferences);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("hcops_dark", dark ? "1" : "0");
  }, [dark]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function toggleDark() {
    darkTouchedRef.current = true;
    setDark((d) => !d);
  }

  function setLang(l: Lang) {
    langTouchedRef.current = true;
    setLangState(l);
    localStorage.setItem("hcops_lang", l);
    void i18n.changeLanguage(l);
  }

  return (
    <Ctx.Provider value={{ dark, toggleDark, lang, setLang }}>
      {children}
    </Ctx.Provider>
  );
}

export function useTheme() { return useContext(Ctx); }
