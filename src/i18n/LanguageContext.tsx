import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { SupportedLanguage, LanguageInfo, TranslationDictionary } from './types';
import { SUPPORTED_LANGUAGES, translations } from './translations';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
  currentLanguageInfo: LanguageInfo;
  availableLanguages: LanguageInfo[];
  formatDate: (date: Date | number, options?: Intl.DateTimeFormatOptions) => string;
  formatTime: (date: Date | number) => string;
  getLocalizedWindDir: (degrees: number) => string;
}

const STORAGE_KEY = 'clima_radar_app_language';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function detectBrowserLanguage(): SupportedLanguage {
  try {
    // 1. If user previously chose a language in settings, respect their choice
    const saved = localStorage.getItem(STORAGE_KEY) as SupportedLanguage | null;
    if (saved && translations[saved]) {
      return saved;
    }

    // 2. Collect all candidate language tags from the environment
    // Checks navigator.languages (array of preferred languages), navigator.language,
    // and older browser/Android webview properties (userLanguage, browserLanguage)
    const candidates: string[] = [];
    if (Array.isArray(navigator.languages)) {
      candidates.push(...navigator.languages);
    }
    if (navigator.language) {
      candidates.push(navigator.language);
    }
    const navAny = navigator as Record<string, any>;
    if (navAny.userLanguage) candidates.push(navAny.userLanguage);
    if (navAny.browserLanguage) candidates.push(navAny.browserLanguage);
    if (navAny.systemLanguage) candidates.push(navAny.systemLanguage);

    // 3. Scan candidates in order of user's priority
    for (const raw of candidates) {
      if (!raw || typeof raw !== 'string') continue;
      const lower = raw.trim().toLowerCase();

      // Check Portuguese (pt, pt-BR, pt-PT)
      if (lower.startsWith('pt')) return 'pt';
      // Check English (en, en-US, en-GB, en-AU, etc.)
      if (lower.startsWith('en')) return 'en';
      // Check Spanish (es, es-ES, es-MX, es-AR, etc.)
      if (lower.startsWith('es')) return 'es';
      // Check French (fr, fr-FR, fr-CA, etc.)
      if (lower.startsWith('fr')) return 'fr';
      // Check German (de, de-DE, de-AT, de-CH)
      if (lower.startsWith('de')) return 'de';
      // Check Italian (it, it-IT)
      if (lower.startsWith('it')) return 'it';
      // Check Japanese (ja, ja-JP)
      if (lower.startsWith('ja')) return 'ja';
      // Check Chinese (zh, zh-CN, zh-TW, etc.)
      if (lower.startsWith('zh')) return 'zh';
    }
  } catch (e) {
    console.warn('Could not detect device language:', e);
  }

  // 4. Default to English for international users if no match found
  return 'en';
}

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(detectBrowserLanguage);

  const setLanguage = (newLang: SupportedLanguage) => {
    if (translations[newLang]) {
      setLanguageState(newLang);
      try {
        localStorage.setItem(STORAGE_KEY, newLang);
      } catch (e) {
        console.warn('Could not save language to storage:', e);
      }
    }
  };

  const currentLanguageInfo = useMemo(() => {
    return SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];
  }, [language]);

  const t = useMemo(() => {
    return translations[language] || translations.pt;
  }, [language]);

  // Synchronize html lang attribute
  useEffect(() => {
    try {
      document.documentElement.lang = currentLanguageInfo.locale;
    } catch (e) {
      // ignore in tests
    }
  }, [currentLanguageInfo]);

  const formatDate = (date: Date | number, options?: Intl.DateTimeFormatOptions): string => {
    const d = typeof date === 'number' ? new Date(date) : date;
    return d.toLocaleDateString(currentLanguageInfo.locale, options);
  };

  const formatTime = (date: Date | number): string => {
    const d = typeof date === 'number' ? new Date(date) : date;
    return d.toLocaleTimeString(currentLanguageInfo.locale, {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getLocalizedWindDir = (degrees: number): string => {
    const val = Math.floor((degrees / 22.5) + 0.5) % 16;
    const dirs = t.weather.windDirections;
    // 16 cardinal points mapped to translated cardinal names
    const dirMap = [
      dirs.N,
      `${dirs.N}-${dirs.NE}`,
      dirs.NE,
      `${dirs.E}-${dirs.NE}`,
      dirs.E,
      `${dirs.E}-${dirs.SE}`,
      dirs.SE,
      `${dirs.S}-${dirs.SE}`,
      dirs.S,
      `${dirs.S}-${dirs.SW}`,
      dirs.SW,
      `${dirs.W}-${dirs.SW}`,
      dirs.W,
      `${dirs.W}-${dirs.NW}`,
      dirs.NW,
      `${dirs.N}-${dirs.NW}`,
    ];
    return dirMap[val] || dirs.N;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        currentLanguageInfo,
        availableLanguages: SUPPORTED_LANGUAGES,
        formatDate,
        formatTime,
        getLocalizedWindDir,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
