"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Props = { children: ReactNode };
const memoryCache = new Map<string, string>();
const CACHE_PREFIX = "kamukten-translation-en:v2:";

function collectText(node: ReactNode, output: Set<string>) {
  Children.forEach(node, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      const value = String(child);
      if (value.trim()) output.add(value);
    } else if (isValidElement<{ children?: ReactNode }>(child)) {
      collectText(child.props.children, output);
    }
  });
}

function translateTree(
  node: ReactNode,
  translations: Record<string, string>,
): ReactNode {
  return Children.map(node, (child) => {
    if (typeof child === "string" || typeof child === "number")
      return translations[String(child)] ?? child;
    if (
      isValidElement<{ children?: ReactNode }>(child) &&
      child.props.children !== undefined
    ) {
      return cloneElement(child as ReactElement<{ children?: ReactNode }>, {
        children: translateTree(child.props.children, translations),
      });
    }
    return child;
  });
}

export default function TranslatedContent({ children }: Props) {
  const { language, isLanguageReady } = useLanguage();
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [translationFailed, setTranslationFailed] = useState(false);

  const sourceTexts = useMemo(() => {
    const values = new Set<string>();
    collectText(children, values);
    return [...values];
  }, [children]);
  const sourceKey = sourceTexts.join("\u0001");

  useEffect(() => {
    let cancelled = false;
    if (!isLanguageReady || language !== "en") {
      return;
    }

    async function run() {
      const results: Record<string, string> = {};
      const pending: string[] = [];
      for (const text of sourceTexts) {
        let cached: string | null = memoryCache.get(text) ?? null;
        if (!cached) {
          try {
            cached = localStorage.getItem(`${CACHE_PREFIX}${text}`);
          } catch {
            cached = null;
          }
        }
        if (cached) {
          results[text] = cached;
          memoryCache.set(text, cached);
        } else pending.push(text);
      }

      setTranslations(results);
      setTranslationFailed(false);
      if (pending.length === 0) return;

      try {
        // Batch request reduces Gemini calls and avoids one request per text node.
        for (let start = 0; start < pending.length; start += 40) {
          const batch = pending.slice(start, start + 40);
          const response = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ texts: batch }),
          });
          const data = await response.json();
          if (!response.ok || !data.translations)
            throw new Error(data.error || "Translation failed");
          Object.assign(results, data.translations as Record<string, string>);
          for (const [original, translated] of Object.entries(
            data.translations as Record<string, string>,
          )) {
            memoryCache.set(original, translated);
            try {
              localStorage.setItem(`${CACHE_PREFIX}${original}`, translated);
            } catch {
              /* storage may be unavailable */
            }
          }
          if (cancelled) return;
          setTranslations({ ...results });
        }
      } catch (error) {
        console.error("Gagal menerjemahkan konten:", error);
        if (!cancelled) setTranslationFailed(true);
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [language, isLanguageReady, sourceKey]);

  if (!isLanguageReady || language !== "en") return <>{children}</>;
  if (translationFailed && Object.keys(translations).length === 0)
    return <>{children}</>;
  return <>{translateTree(children, translations)}</>;
}
