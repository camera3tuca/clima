import React, { useState, useEffect, useCallback } from 'react';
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
  getStoredApiKey 
} from './services/weatherService';
import { Header } from './components/Header';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { SatelliteMapSection } from './components/SatelliteMapSection';
import { ChartsSection } from './components/ChartsSection';
import { RawDataTable } from './components/RawDataTable';
import { WhatsAppModal } from './components/WhatsAppModal';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { ApkExportModal } from './components/ApkExportModal';
import { WalkthroughModal } from './components/WalkthroughModal';
import { RateAppModal } from './components/RateAppModal';
import { MobileNavBar, MobileTab } from './components/MobileNavBar';
import { InstallPwaPrompt } from './components/InstallPwaPrompt';
import { ScienceBitLogo } from './components/ScienceBitLogo';
import { RefreshCw, AlertTriangle, ShieldCheck, Crown, Star, HelpCircle } from 'lucide-react';

const INITIAL_LOCATION: WeatherLocation = {
  city: 'Goiânia',
  region: 'Goiás',
  country: 'Brasil',
  latitude: -16.6869,
  longitude: -49.2648,
  success: true,
};

export const App: React.FC = () => {
  const [currentLocation, setCurrentLocation] = useState<WeatherLocation>(INITIAL_LOCATION);
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [forecastResponse, setForecastResponse] = useState<ForecastResponse | null>(null);
  const [forecastRows, setForecastRows] = useState<ProcessedForecastRow[]>([]);
  const [dailySummaries, setDailySummaries] = useState<DailySummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMock, setIsMock] = useState<boolean>(false);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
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
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isApkModalOpen, setIsApkModalOpen] = useState(false);
  const [isWalkthroughOpen, setIsWalkthroughOpen] = useState(false);
  const [isRateAppOpen, setIsRateAppOpen] = useState(false);

  const apiKey = getStoredApiKey();

  const handleUpgradeToPro = () => {
    setIsProUser(true);
    localStorage.setItem('weather_pro_user', 'true');
  };

  // Load weather data for a given location
  const loadWeatherData = useCallback(
    async (location: WeatherLocation) => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const key = getStoredApiKey();
        const [currentRes, forecastRes] = await Promise.all([
          fetchCurrentWeather(location.latitude, location.longitude, key, location.city),
          fetchForecastWeather(location.latitude, location.longitude, key, location.city),
        ]);

        setCurrentWeather(currentRes.data);
        setForecastResponse(forecastRes.data);
        setIsMock(currentRes.isMock || forecastRes.isMock);

        const processed = processForecastData(forecastRes.data);
        setForecastRows(processed.rows);
        setDailySummaries(processed.daily);
        setLastUpdated(new Date());
      } catch (err: any) {
        console.error('Error loading weather data:', err);
        setErrorMessage('Não foi possível carregar os dados meteorológicos.');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Initial location detection on mount
  useEffect(() => {
    async function init() {
      setIsLoading(true);
      const loc = await detectUserLocation();
      setCurrentLocation(loc);
      await loadWeatherData(loc);
    }
    init();
  }, [loadWeatherData]);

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
        onOpenApkModal={() => setIsApkModalOpen(true)}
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
              className="font-semibold underline hover:text-rose-200 ml-3 text-xs"
            >
              Tentar Novamente
            </button>
          </div>
        )}

        {/* Loading Spinner Skeleton */}
        {isLoading && !currentWeather && (
          <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-sky-400 animate-spin" />
            <p className="text-sm text-slate-400 font-medium">Carregando dados meteorológicos...</p>
          </div>
        )}

        {/* Current Weather Card (visible on desktop or mobile overview tab) */}
        {currentWeather && (
          <div className={activeMobileTab !== 'overview' ? 'hidden md:block' : ''}>
            <CurrentWeatherCard
              weather={currentWeather}
              location={currentLocation}
              tempUnit={tempUnit}
            />
          </div>
        )}

        {/* Satellite Imagery & Live Radar */}
        {currentWeather && (
          <div className={activeMobileTab !== 'satellite' && activeMobileTab !== 'overview' ? 'hidden md:block' : ''}>
            <SatelliteMapSection
              location={currentLocation}
              apiKey={apiKey}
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
              <span>🌦️ <strong>Clima & Radar PRO</strong> • Versão 2.4</span>
              <button
                onClick={() => setIsPrivacyModalOpen(true)}
                className="text-slate-400 hover:text-sky-400 underline ml-2 flex items-center gap-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Privacidade & Termos</span>
              </button>

              <button
                onClick={() => setIsRateAppOpen(true)}
                className="text-amber-400 hover:text-amber-300 font-semibold ml-2 flex items-center gap-1 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span>Avaliar App</span>
              </button>

              <button
                onClick={() => setIsWalkthroughOpen(true)}
                className="text-sky-400 hover:text-sky-300 font-medium ml-2 flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Tour</span>
              </button>
            </div>
            <div className="hidden sm:block text-slate-700">•</div>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Desenvolvido por:</span>
              <ScienceBitLogo theme="dark" size="sm" />
            </div>
          </div>
          <div className="text-slate-500 text-xs">
            {lastUpdated
              ? `Última sincronização: ${lastUpdated.toLocaleDateString('pt-BR')} às ${lastUpdated.toLocaleTimeString('pt-BR')}`
              : 'Sincronizando...'}
          </div>
        </div>
      </footer>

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
