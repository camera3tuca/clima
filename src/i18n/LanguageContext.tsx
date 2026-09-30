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
    const saved = localStorage.getItem(STORAGE_KEY) as SupportedLanguage | null;
    if (saved && translations[saved]) {
      return saved;
    }

    const navLang = (navigator.language || navigator.languages?.[0] || 'pt').toLowerCase();
    if (navLang.startsWith('en')) return 'en';
    if (navLang.startsWith('es')) return 'es';
    if (navLang.startsWith('fr')) return 'fr';
    if (navLang.startsWith('de')) return 'de';
    if (navLang.startsWith('it')) return 'it';
    if (navLang.startsWith('ja')) return 'ja';
    if (navLang.startsWith('zh')) return 'zh';
    if (navLang.startsWith('pt')) return 'pt';
  } catch (e) {
    console.warn('Could not detect browser language:', e);
  }
  return 'pt';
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
