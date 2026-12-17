import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  CurrentWeather, 
  ForecastResponse, 
  ProcessedForecastRow, 
  DailySummary, 
  WeatherLocation 
} from './types/weather';
import { 
  detectUserLocation, 
  fetchCurrentWeather, 
  fetchForecastWeather, 
  processForecastData, 
  getStoredApiKey,
  getStoredLastLocation,
  getInitialWeatherData
} from './services/weatherService';
import { Header } from './components/Header';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { SatelliteMapSection } from './components/SatelliteMapSection';
import { ProIntelligenceSection } from './components/ProIntelligenceSection';
import { ChartsSection } from './components/ChartsSection';
import { RawDataTable } from './components/RawDataTable';
import { WhatsAppModal } from './components/WhatsAppModal';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { ApkExportModal } from './components/ApkExportModal';
import { WalkthroughModal } from './components/WalkthroughModal';
import { RateAppModal } from './components/RateAppModal';
import { PlayStoreReviewCard } from './components/PlayStoreReviewCard';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { shouldShowReviewPrompt } from './services/inAppReviewService';
import { isNativeAndroidBillingAvailable, restorePlayPurchases } from './services/playBillingService';
import { MobileNavBar, MobileTab } from './components/MobileNavBar';
import { InstallPwaPrompt } from './components/InstallPwaPrompt';
import { ScienceBitLogo } from './components/ScienceBitLogo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { RefreshCw, AlertTriangle, ShieldCheck, Star, HelpCircle } from 'lucide-react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';

const INITIAL_LOCATION: WeatherLocation = {
  city: 'Goiânia',
  region: 'Goiás',
  country: 'Brasil',
  latitude: -16.6869,
  longitude: -49.2648,
  success: true,
};

const AppContent: React.FC = () => {
  const { t, language, currentLanguageInfo, formatDate, formatTime } = useLanguage();
  
  // Use cached location or default location immediately
  const initialLoc = getStoredLastLocation() || INITIAL_LOCATION;
  const initialData = getInitialWeatherData(initialLoc, currentLanguageInfo.openWeatherLang, currentLanguageInfo.locale);

  const [currentLocation, setCurrentLocation] = useState<WeatherLocation>(initialLoc);
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather>(initialData.current);
  const [, setForecastResponse] = useState<ForecastResponse | null>(null);
  const [forecastRows, setForecastRows] = useState<ProcessedForecastRow[]>(initialData.rows);
  const [dailySummaries, setDailySummaries] = useState<DailySummary[]>(initialData.daily);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isMock, setIsMock] = useState<boolean>(true);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(() => new Date());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Mobile Navigation & Monetization State
  const [activeMobileTab, setActiveMobileTab] = useState<MobileTab>('overview');
  const [isProUser, setIsProUser] = useState<boolean>(() => {
    return localStorage.getItem('weather_pro_user') === 'true';
  });

  // Modals
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(() => {
    try {
      const fullUrl = (window.location.pathname + window.location.hash + window.location.search).toLowerCase();
      return fullUrl.includes('privac');
    } catch {
      return false;
    }
  });
  const [isApkModalOpen, setIsApkModalOpen] = useState<boolean>(() => {
    try {
      const search = window.location.search || '';
      const params = new URLSearchParams(search);
      return (
        params.get('ads') === 'true' ||
        params.get('ads') === '1' ||
        params.get('apk') === '1' ||
        params.get('zip') === '1' ||
        params.get('download') === '1' ||
        params.get('export') === '1'
      );
    } catch {
      return false;
    }
  });
  const [isWalkthroughOpen, setIsWalkthroughOpen] = useState(false);
  const [isRateAppOpen, setIsRateAppOpen] = useState(false);

  // Listen to hash / url changes for #privacidade or #privacy
  useEffect(() => {
    const handleUrlCheck = () => {
      const fullUrl = (window.location.pathname + window.location.hash + window.location.search).toLowerCase();
      if (fullUrl.includes('privac')) {
        setIsPrivacyModalOpen(true);
      }
    };
    window.addEventListener('hashchange', handleUrlCheck);
    window.addEventListener('popstate', handleUrlCheck);
    return () => {
      window.removeEventListener('hashchange', handleUrlCheck);
      window.removeEventListener('popstate', handleUrlCheck);
    };
  }, []);

  // Smart In-App Review trigger: after 45 seconds of app usage, gently offer review if eligible
  useEffect(() => {
    const timer = setTimeout(() => {
      if (shouldShowReviewPrompt()) {
        setIsRateAppOpen(true);
      }
    }, 45000);
    return () => clearTimeout(timer);
  }, []);

  // Verify real Google Play Billing entitlement on native Android startup
  useEffect(() => {
    if (!isNativeAndroidBillingAvailable()) return;
    let cancelled = false;
    restorePlayPurchases().then((result) => {
      if (!cancelled && !result.error) {
        setIsProUser(result.isPro);
        localStorage.setItem('weather_pro_user', String(result.isPro));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const apiKey = getStoredApiKey();

  const handleUpgradeToPro = (target?: boolean) => {
    const next = target !== undefined ? target : true;
    setIsProUser(next);
    localStorage.setItem('weather_pro_user', String(next));
  };

  // Load weather data for a given location, using the active language
  const loadWeatherData = useCallback(
    async (location: WeatherLocation, langOverride?: string, localeOverride?: string) => {
      setIsLoading(true);
      setErrorMessage(null);

      const targetLang = langOverride || currentLanguageInfo.openWeatherLang;
      const targetLocale = localeOverride || currentLanguageInfo.locale;

      try {
        const key = getStoredApiKey();
        const [currentRes, forecastRes] = await Promise.all([
          fetchCurrentWeather(location.latitude, location.longitude, key, location.city, targetLang),
          fetchForecastWeather(location.latitude, location.longitude, key, location.city, targetLang),
        ]);

        setCurrentWeather(currentRes.data);
        setForecastResponse(forecastRes.data);
        setIsMock(currentRes.isMock || forecastRes.isMock);

        const processed = processForecastData(forecastRes.data, targetLocale);
        setForecastRows(processed.rows);
        setDailySummaries(processed.daily);
        setLastUpdated(new Date());
      } catch (err: any) {
        console.error('Error loading weather data, maintaining safe UI state:', err);
        // Fallback: ensure UI is never blank
        setCurrentWeather((prev) => prev || initialData.current);
      } finally {
        setIsLoading(false);
      }
    },
    [currentLanguageInfo, initialData.current]
  );

  // Initial location detection on mount without blocking initial UI
  useEffect(() => {
    let isCancelled = false;
    async function init() {
      try {
        const loc = await detectUserLocation();
        if (!isCancelled) {
          setCurrentLocation(loc);
          await loadWeatherData(loc);
        }
      } catch (e) {
        console.warn('Location detection fallback triggered:', e);
        if (!isCancelled) {
          await loadWeatherData(initialLoc);
        }
      }
    }
    init();
    return () => {
      isCancelled = true;
    };
  }, []);

  // When language changes, re-fetch weather so descriptions match the new language
  const prevLangRef = useRef(language);
  useEffect(() => {
    if (prevLangRef.current !== language) {
      prevLangRef.current = language;
      loadWeatherData(currentLocation, currentLanguageInfo.openWeatherLang, currentLanguageInfo.locale);
    }
  }, [language, currentLocation, currentLanguageInfo, loadWeatherData]);

  const handleSelectLocation = (loc: WeatherLocation) => {
    setCurrentLocation(loc);
    loadWeatherData(loc);
  };

  const handleDetectLocation = async () => {
    setIsLoading(true);
    const loc = await detectUserLocation();
    setCurrentLocation(loc);
    await loadWeatherData(loc);
  };

  const handleRefresh = () => {
    loadWeatherData(currentLocation);
  };

  const handleToggleUnit = () => {
    setTempUnit((prev) => (prev === 'C' ? 'F' : 'C'));
  };

  const handleMobileTabSelect = (tab: MobileTab) => {
    setActiveMobileTab(tab);
    if (tab === 'whatsapp') {
      setIsWhatsAppOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-sky-500/30 pb-16 md:pb-0">
      {/* PWA Install Prompt Banner */}
      <InstallPwaPrompt />

      {/* Header */}
      <Header
        currentLocation={currentLocation}
        onSelectLocation={handleSelectLocation}
        onDetectLocation={handleDetectLocation}
        onRefresh={handleRefresh}
        isLoading={isLoading}
        isMock={isMock}
        hasApiKey={Boolean(apiKey)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenWhatsApp={() => setIsWhatsAppOpen(true)}
        tempUnit={tempUnit}
        onToggleUnit={handleToggleUnit}
        lastUpdated={lastUpdated}
        isProUser={isProUser}
        onOpenProModal={() => setIsProModalOpen(true)}
        onOpenRateApp={() => setIsRateAppOpen(true)}
        onOpenWalkthrough={() => setIsWalkthroughOpen(true)}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-5 space-y-6">
        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={handleRefresh}
              className="font-semibold underline hover:text-rose-200 ml-3 text-xs cursor-pointer"
            >
              {t.common.retry}
            </button>
          </div>
        )}

        {/* Loading Spinner Skeleton */}
        {isLoading && !currentWeather && (
          <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-sky-400 animate-spin" />
            <p className="text-sm text-slate-400 font-medium">{t.common.loading}</p>
          </div>
        )}

        {/* Current Weather Card with true day Max and Min */}
        {currentWeather && (
          <div className={activeMobileTab !== 'overview' ? 'hidden md:block' : ''}>
            <CurrentWeatherCard
              weather={currentWeather}
              location={currentLocation}
              tempUnit={tempUnit}
              todaySummary={dailySummaries.length > 0 ? dailySummaries[0] : null}
              forecastRows={forecastRows}
            />
          </div>
        )}

        {/* Featured Google Play In-App Review Showcase */}
        {currentWeather && (
          <div className={activeMobileTab !== 'overview' ? 'hidden md:block' : ''}>
            <PlayStoreReviewCard onOpenDirectModal={() => setIsRateAppOpen(true)} />
          </div>
        )}

        {/* Satellite Imagery & Live Radar */}
        {currentWeather && (
          <div className={activeMobileTab !== 'satellite' && activeMobileTab !== 'overview' ? 'hidden md:block' : ''}>
            <SatelliteMapSection
              location={currentLocation}
              apiKey={apiKey}
              isProUser={isProUser}
              onOpenProModal={() => setIsProModalOpen(true)}
            />
          </div>
        )}

        {/* PRO Weather Intelligence Hub (14-Day AI, Agro, Outdoor, Storm Siren) */}
        {currentWeather && (
          <div className={activeMobileTab !== 'overview' ? 'hidden md:block' : ''}>
            <ProIntelligenceSection
              isProUser={isProUser}
              onOpenProModal={() => setIsProModalOpen(true)}
              currentWeather={currentWeather}
              dailySummaries={dailySummaries}
              tempUnit={tempUnit}
              cityName={currentLocation.city}
            />
          </div>
        )}

        {/* Analytics Charts Section */}
        {forecastRows.length > 0 && (
          <div className={activeMobileTab !== 'charts' && activeMobileTab !== 'overview' ? 'hidden md:block' : ''}>
            <ChartsSection
              rows={forecastRows}
              daily={dailySummaries}
              tempUnit={tempUnit}
            />
          </div>
        )}

        {/* Raw Data & CSV Export */}
        {forecastRows.length > 0 && (
          <div className={activeMobileTab !== 'data' && activeMobileTab !== 'overview' ? 'hidden md:block' : ''}>
            <RawDataTable
              rows={forecastRows}
              daily={dailySummaries}
              tempUnit={tempUnit}
              cityName={currentLocation.city}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/60 py-6 px-4 text-xs text-slate-400 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5">
                <img src="./icon-192.png" alt="Clima PRO - ScienceBit" className="w-4 h-4 rounded object-cover" />
                <strong>{t.header.title} {t.header.proBadge}</strong> • v2.5 Global
              </span>
              <button
                onClick={() => setIsPrivacyModalOpen(true)}
                className="text-slate-400 hover:text-sky-400 underline ml-2 flex items-center gap-1 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.common.privacyTerms}</span>
              </button>

              <button
                onClick={() => setIsRateAppOpen(true)}
                className="text-amber-400 hover:text-amber-300 font-semibold ml-2 flex items-center gap-1 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span>{t.header.rateApp}</span>
              </button>

              <button
                onClick={() => setIsWalkthroughOpen(true)}
                className="text-sky-400 hover:text-sky-300 font-medium ml-2 flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{t.header.tour}</span>
              </button>
            </div>
            <div className="hidden sm:block text-slate-700">•</div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-xs">{t.common.developedBy}:</span>
              <ScienceBitLogo theme="dark" size="sm" showComputer={true} />
            </div>
            <div className="hidden sm:block text-slate-700">•</div>
            <div className="flex items-center">
              <button
                onClick={() => setIsApkModalOpen(true)}
                title="Abrir painel de download do ZIP e arquivos da loja"
                className="text-slate-500 hover:text-sky-400 hover:underline font-mono text-xs cursor-pointer transition-colors"
              >
                v1.8
              </button>
            </div>
          </div>
          <div className="text-slate-500 text-xs">
            {lastUpdated
              ? `${t.common.lastSync}: ${formatDate(lastUpdated)} ${formatTime(lastUpdated)}`
              : t.common.loading}
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Action Button - (62) 94263-2021 */}
      <WhatsAppFloatingButton />

      {/* Native Mobile Bottom Nav Bar */}
      <MobileNavBar
        activeTab={activeMobileTab}
        onSelectTab={handleMobileTabSelect}
        isProUser={isProUser}
        onOpenProModal={() => setIsProModalOpen(true)}
      />

      {/* WhatsApp Modal */}
      <WhatsAppModal
        isOpen={isWhatsAppOpen}
        onClose={() => {
          setIsWhatsAppOpen(false);
          if (activeMobileTab === 'whatsapp') {
            setActiveMobileTab('overview');
          }
        }}
        current={currentWeather}
        daily={dailySummaries}
        cityName={currentLocation.city}
        country={currentLocation.country || 'Brasil'}
      />

      {/* API Settings Modal */}
      <ApiSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onKeySaved={() => loadWeatherData(currentLocation)}
        onOpenRateApp={() => setIsRateAppOpen(true)}
        onOpenWalkthrough={() => setIsWalkthroughOpen(true)}
      />

      {/* PRO Subscription Modal */}
      <SubscriptionModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
        isProUser={isProUser}
        onUpgradeToPro={handleUpgradeToPro}
      />

      {/* Privacy Policy Modal */}
      <PrivacyPolicyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
        isDevMode={false}
      />

      {/* APK & Google Play Assistant Modal */}
      <ApkExportModal
        isOpen={isApkModalOpen}
        onClose={() => setIsApkModalOpen(false)}
      />

      {/* Dynamic Walkthrough Modal */}
      <WalkthroughModal
        isOpen={isWalkthroughOpen}
        onClose={() => setIsWalkthroughOpen(false)}
        onOpenPlayStoreRating={() => {
          setIsWalkthroughOpen(false);
          setIsRateAppOpen(true);
        }}
      />

      {/* Rate Your App Modal */}
      <RateAppModal
        isOpen={isRateAppOpen}
        onClose={() => setIsRateAppOpen(false)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ErrorBoundary>
  );
};
