'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getTranslation, TranslationKey } from './i18n';
import { SUPPORTED_LANGUAGES } from './languages';

const STORAGE_KEY = 'rti_preferred_lang';
const DEFAULT_LANG = 'en';

interface LanguageContextValue {
  lang: string;
  setLang: (code: string) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: DEFAULT_LANG,
  setLang: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<string>(DEFAULT_LANG);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      setLangState(saved);
    }
    setMounted(true);
  }, []);

  const setLang = useCallback((code: string) => {
    if (SUPPORTED_LANGUAGES.some((l) => l.code === code)) {
      setLangState(code);
      localStorage.setItem(STORAGE_KEY, code);
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return getTranslation(lang, key);
    },
    [lang]
  );

  // Prevent hydration mismatch — render with English until client reads localStorage
  const contextLang = mounted ? lang : DEFAULT_LANG;
  const contextT = useCallback(
    (key: TranslationKey): string => getTranslation(contextLang, key),
    [contextLang]
  );

  return (
    <LanguageContext.Provider value={{ lang: contextLang, setLang, t: contextT }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
