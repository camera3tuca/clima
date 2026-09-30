import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  MapPin, 
  Navigation, 
  RefreshCw, 
  Key, 
  Share2, 
  AlertTriangle, 
  Check,
  Globe,
  Crown,
  Smartphone,
  Star,
  HelpCircle
} from 'lucide-react';
import { WeatherLocation } from '../types/weather';
import { searchLocation } from '../services/weatherService';
import { ScienceBitLogo } from './ScienceBitLogo';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '../i18n/LanguageContext';

interface HeaderProps {
  currentLocation: WeatherLocation;
  onSelectLocation: (loc: WeatherLocation) => void;
  onDetectLocation: () => void;
  onRefresh: () => void;
  isLoading: boolean;
  isMock: boolean;
  hasApiKey: boolean;
  onOpenSettings: () => void;
  onOpenWhatsApp: () => void;
  tempUnit: 'C' | 'F';
  onToggleUnit: () => void;
  lastUpdated: Date | null;
  isProUser: boolean;
  onOpenProModal: () => void;
  onOpenApkModal?: () => void;
  onOpenRateApp?: () => void;
  onOpenWalkthrough?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLocation,
  onSelectLocation,
  onDetectLocation,
  onRefresh,
  isLoading,
  isMock,
  hasApiKey,
  onOpenSettings,
  onOpenWhatsApp,
  tempUnit,
  onToggleUnit,
  isProUser,
  onOpenProModal,
  onOpenApkModal,
  onOpenRateApp,
  onOpenWalkthrough,
}) => {
  const { t, language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<WeatherLocation[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setIsSearching(true);
        const results = await searchLocation(searchQuery);
        setSuggestions(results);
        setIsSearching(false);
        setShowDropdown(true);
      } else {
        setSuggestions([]);
        setShowDropdown(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery, language]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (loc: WeatherLocation) => {
    onSelectLocation(loc);
    setSearchQuery('');
    setShowDropdown(false);
  };

  return (
    <header className="bg-slate-800/80 backdrop-blur-md border-b border-slate-700/60 sticky top-0 z-30 px-4 lg:px-8 py-3 shadow-lg">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3.5">
        {/* Brand & Location Indicator */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-sky-500 flex items-center justify-center shadow-md shadow-orange-500/20">
              <span className="text-xl">🌦️</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg text-slate-100 tracking-tight flex items-center gap-1.5">
                  {t.header.title}
                  <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-300 border border-amber-500/40">
                    {t.header.proBadge}
                  </span>
                </h1>
                <div className="hidden sm:flex items-center pl-2.5 border-l border-slate-700/80">
                  <ScienceBitLogo theme="dark" size="sm" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="font-medium text-slate-300 truncate max-w-[200px]">
                  {currentLocation.city}
                  {currentLocation.region ? `, ${currentLocation.region}` : ''}
                </span>
                {currentLocation.country && (
                  <span className="text-slate-400">({currentLocation.country})</span>
                )}
                <span className="sm:hidden text-slate-600">•</span>
                <span className="sm:hidden text-[10px] text-sky-400 font-bold tracking-wider">
                  SCIENCEBIT
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-1.5">
            {/* Language Picker on Mobile */}
            <LanguageSelector compact />

            {onOpenApkModal && (
              <button
                id="mobile-apk-btn"
                onClick={onOpenApkModal}
                title={t.header.exportApk}
                className="p-2 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/30 transition-colors"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            )}
            <button
              id="mobile-pro-btn"
              onClick={onOpenProModal}
              title={t.header.upgradePro}
              className="p-2 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors"
            >
              <Crown className="w-4 h-4" />
            </button>
            <button
              id="mobile-detect-btn"
              onClick={onDetectLocation}
              disabled={isLoading}
              title={t.header.useGps}
              className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors"
            >
              <Navigation className={`w-4 h-4 ${isLoading ? 'animate-pulse text-sky-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Search Bar with Autocomplete */}
        <div className="relative w-full md:max-w-md" ref={dropdownRef}>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
            <input
              id="city-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.length >= 2 && setShowDropdown(true)}
              placeholder={t.header.searchPlaceholder}
              className="w-full pl-10 pr-10 py-2 rounded-xl bg-slate-900/90 border border-slate-700 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 text-sm text-slate-100 placeholder-slate-400 outline-none transition-all"
            />
            {isSearching ? (
              <RefreshCw className="w-4 h-4 absolute right-3.5 text-slate-400 animate-spin" />
            ) : (
              <button
                id="gps-locate-btn"
                onClick={onDetectLocation}
                title={t.header.useGps}
                className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-sky-400 hover:bg-slate-800 transition-colors"
              >
                <Navigation className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1.5 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
              {suggestions.length > 0 ? (
                <ul className="py-1 divide-y divide-slate-700/50">
                  {suggestions.map((item, idx) => (
                    <li key={`${item.latitude}-${item.longitude}-${idx}`}>
                      <button
                        onClick={() => handleSelect(item)}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-200 hover:bg-sky-500/15 hover:text-sky-300 flex items-center gap-2.5 transition-colors"
                      >
                        <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                        <div>
                          <span className="font-semibold text-slate-100">{item.city}</span>
                          <span className="text-xs text-slate-400 ml-1.5">
                            {[item.region, item.country].filter(Boolean).join(', ')}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-3 text-center text-xs text-slate-400">
                  {t.header.searchNoResults} "{searchQuery}"
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="hidden md:flex items-center gap-2.5">
          {/* Language Selector Dropdown */}
          <LanguageSelector />

          {/* Temperature Unit Toggle */}
          <button
            id="unit-toggle-btn"
            onClick={onToggleUnit}
            title={tempUnit === 'C' ? 'Alternar para Fahrenheit' : 'Switch to Celsius'}
            className="flex items-center rounded-lg bg-slate-900 border border-slate-700 p-1 text-xs font-semibold cursor-pointer"
          >
            <span className={`px-2 py-1 rounded ${tempUnit === 'C' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
              °C
            </span>
            <span className={`px-2 py-1 rounded ${tempUnit === 'F' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
              °F
            </span>
          </button>

          {/* PRO Upgrade Button */}
          <button
            id="pro-upgrade-btn"
            onClick={onOpenProModal}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isProUser
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:brightness-110 shadow-md shadow-amber-500/20'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>{isProUser ? t.header.proActive : t.header.upgradePro}</span>
          </button>

          {/* APK & Google Play Assistant */}
          {onOpenApkModal && (
            <button
              id="apk-export-btn"
              onClick={onOpenApkModal}
              title={t.header.exportApk}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-200 font-semibold text-xs transition-all shadow-sm cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 text-sky-400" />
              <span>{t.header.exportApk}</span>
            </button>
          )}

          {/* WhatsApp / Social Report Generator */}
          <button
            id="whatsapp-report-btn"
            onClick={onOpenWhatsApp}
            title={t.header.whatsappReport}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-emerald-50 font-medium text-xs shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{t.header.whatsappReport}</span>
          </button>

          {/* API Key Modal Button */}
          <button
            id="api-settings-btn"
            onClick={onOpenSettings}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              hasApiKey && !isMock
                ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-300 hover:bg-amber-500/25'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>{hasApiKey && !isMock ? t.header.apiOk : t.header.apiConfig}</span>
            {hasApiKey && !isMock ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-3 h-3 text-amber-400" />
            )}
          </button>

          {/* Rate App Button (Google Play) */}
          {onOpenRateApp && (
            <button
              id="rate-app-header-btn"
              onClick={onOpenRateApp}
              title={t.header.rateApp}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 font-semibold text-xs transition-all shadow-sm cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{t.header.rateApp}</span>
            </button>
          )}

          {/* Walkthrough / Tour Button */}
          {onOpenWalkthrough && (
            <button
              id="tour-app-header-btn"
              onClick={onOpenWalkthrough}
              title={t.header.tour}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-slate-100 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-sky-400" />
            </button>
          )}

          {/* Refresh Button */}
          <button
            id="refresh-btn"
            onClick={onRefresh}
            disabled={isLoading}
            title={t.header.refreshTooltip}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-slate-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Demo / Mock Warning Banner */}
      {isMock && (
        <div className="max-w-7xl mx-auto mt-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-xs text-amber-300">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{t.header.demoWarning}</span>
          </div>
          <button
            onClick={onOpenSettings}
            className="font-semibold underline hover:text-amber-200 ml-2 whitespace-nowrap cursor-pointer"
          >
            {t.header.insertKey}
          </button>
        </div>
      )}
    </header>
  );
};
