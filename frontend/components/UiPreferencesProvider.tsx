"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark";
type Language = "th" | "en";

type UiPreferencesContextValue = {
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  toggleLanguage: () => void;
};

const THEME_STORAGE_KEY = "bro-downloader-theme";
const LANGUAGE_STORAGE_KEY = "bro-downloader-language";

const UiPreferencesContext = createContext<UiPreferencesContextValue | null>(null);

const applyThemeToDocument = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
};

export function UiPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [language, setLanguage] = useState<Language>("th");

  useEffect(() => {
    applyThemeToDocument(theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  const value = useMemo<UiPreferencesContextValue>(
    () => ({
      theme,
      language,
      toggleTheme: () => setTheme((current) => (current === "light" ? "dark" : "light")),
      toggleLanguage: () => setLanguage((current) => (current === "th" ? "en" : "th")),
    }),
    [theme, language]
  );

  return <UiPreferencesContext.Provider value={value}>{children}</UiPreferencesContext.Provider>;
}

export const useUiPreferences = () => {
  const context = useContext(UiPreferencesContext);
  if (!context) {
    throw new Error("useUiPreferences must be used within UiPreferencesProvider");
  }
  return context;
};
