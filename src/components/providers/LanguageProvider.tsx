"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Language = "id" | "en";

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  isLanguageReady: boolean;
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Penting: nilai awal harus sama pada server dan browser.
  const [language, setLanguageState] = useState<Language>("id");
  const [isLanguageReady, setIsLanguageReady] = useState(false);

  // localStorage hanya dibaca setelah render/hidrasi pertama selesai.
  useEffect(() => {
    try {
      const savedLanguage = window.localStorage.getItem("site-language");

      if (savedLanguage === "id" || savedLanguage === "en") {
        setLanguageState(savedLanguage);
      }
    } catch (error) {
      console.warn("Tidak dapat membaca bahasa tersimpan:", error);
    } finally {
      setIsLanguageReady(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((nextLanguage: Language) => {
    setLanguageState(nextLanguage);

    try {
      window.localStorage.setItem("site-language", nextLanguage);
    } catch (error) {
      console.warn("Tidak dapat menyimpan pilihan bahasa:", error);
    }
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
