"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";

type Language = "id" | "en";

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  isLanguageReady: boolean;
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

const listeners = new Set<() => void>();

let languageOverride: Language | null = null;

function getLanguageSnapshot(): Language {
  if (languageOverride) return languageOverride;

  try {
    const saved = window.localStorage.getItem("site-language");

    if (saved === "id" || saved === "en") {
      return saved;
    }
  } catch (error) {
    console.warn("Tidak dapat membaca bahasa tersimpan:", error);
  }

  return "id";
}

function getServerLanguageSnapshot(): Language {
  return "id";
}

function subscribeToLanguage(callback: () => void) {
  listeners.add(callback);

  function handleStorage() {
    languageOverride = null;
    callback();
  }

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getHydrationSnapshot() {
  return true;
}

function getServerHydrationSnapshot() {
  return false;
}

function subscribeToHydration() {
  return () => {};
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    subscribeToLanguage,
    getLanguageSnapshot,
    getServerLanguageSnapshot,
  );

  const isLanguageReady = useSyncExternalStore(
    subscribeToHydration,
    getHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((nextLanguage: Language) => {
    languageOverride = nextLanguage;

    try {
      window.localStorage.setItem("site-language", nextLanguage);
    } catch (error) {
      console.warn("Tidak dapat menyimpan pilihan bahasa:", error);
    }

    listeners.forEach((listener) => listener());
  }, []);

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, isLanguageReady }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage harus digunakan di dalam LanguageProvider");
  }

  return context;
}
