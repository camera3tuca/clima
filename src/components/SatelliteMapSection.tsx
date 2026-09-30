import React, { useEffect, useRef, useState, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Layers,
  Play,
  Pause,
  RotateCcw,
  Cloud,
  CloudRain,
  Eye,
  Maximize2,
  Minimize2,
  Compass,
  Radio,
  Sliders,
  Thermometer,
  Wind,
  Gauge,
  Satellite as SatelliteIcon,
  Sun
} from 'lucide-react';
import { WeatherLocation } from '../types/weather';
import { useLanguage } from '../i18n/LanguageContext';

interface SatelliteMapSectionProps {
  location: WeatherLocation;
  apiKey: string;
}

type LayerType = 
  | 'satellite_ir' 
  | 'radar' 
  | 'owm_clouds' 
  | 'owm_precipitation' 
  | 'owm_temp' 
  | 'owm_wind' 
  | 'owm_pressure';

type BaseMapType = 'satellite' | 'dark' | 'street';

interface RainViewerData {
  version: string;
  generated: number;
  host: string;
  radar: {
    past: Array<{ time: number; path: string }>;
    nowcast: Array<{ time: number; path: string }>;
  };
  satellite: {
    infrared: Array<{ time: number; path: string }>;
  };
}

export const SatelliteMapSection: React.FC<SatelliteMapSectionProps> = ({
  location,
  apiKey,
}) => {
  const { t, formatTime } = useLanguage();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const weatherTileLayerRef = useRef<L.TileLayer | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // States
  const [baseMap, setBaseMap] = useState<BaseMapType>('satellite');
  const [activeLayer, setActiveLayer] = useState<LayerType>('satellite_ir');
  const [opacity, setOpacity] = useState<number>(0.85);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentFrameIndex, setCurrentFrameIndex] = useState<number>(0);
  const [frames, setFrames] = useState<Array<{ time: number; path: string }>>([]);
  const [rainViewerData, setRainViewerData] = useState<RainViewerData | null>(null);
  const [isLoadingFrames, setIsLoadingFrames] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [animationSpeed, setAnimationSpeed] = useState<number>(1000); // ms per frame

  // Fetch RainViewer radar & satellite frames
  useEffect(() => {
    let isMounted = true;
    async function fetchRainViewer() {
      setIsLoadingFrames(true);
      try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (res.ok) {
          const data: RainViewerData = await res.json();
          if (isMounted) {
            setRainViewerData(data);
          }
        }
      } catch (err) {
        console.warn('Erro ao carregar dados do RainViewer:', err);
      } finally {
        if (isMounted) setIsLoadingFrames(false);
      }
    }

    fetchRainViewer();
    const interval = setInterval(fetchRainViewer, 300000); // refresh every 5 min
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Update available frames based on layer
  useEffect(() => {
    if (!rainViewerData) return;

    if (activeLayer === 'radar' || (activeLayer === 'owm_precipitation' && !apiKey)) {
      const allRadar = [...(rainViewerData.radar?.past || []), ...(rainViewerData.radar?.nowcast || [])];
      setFrames(allRadar);
      setCurrentFrameIndex(allRadar.length > 0 ? (rainViewerData.radar?.past?.length ? rainViewerData.radar.past.length - 1 : 0) : 0);
    } else if (activeLayer === 'satellite_ir' || (activeLayer === 'owm_clouds' && !apiKey)) {
      const allSat = rainViewerData.satellite?.infrared || [];
      setFrames(allSat);
      setCurrentFrameIndex(allSat.length > 0 ? allSat.length - 1 : 0);
    } else {
      setFrames([]);
      setIsPlaying(false);
    }
  }, [activeLayer, rainViewerData, apiKey]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    try {
      if ((mapContainerRef.current as any)._leaflet_id) {
        (mapContainerRef.current as any)._leaflet_id = undefined;
      }

      // Fix default marker icon issues in Leaflet with bundlers
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const map = L.map(mapContainerRef.current, {
        center: [location.latitude, location.longitude],
        zoom: 6,
        zoomControl: false,
        attributionControl: false,
      });

      // Custom dark / satellite basemap
      const baseLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          maxZoom: 18,
          attribution: 'Esri, Maxar, Earthstar Geographics',
        }
      ).addTo(map);

      baseTileLayerRef.current = baseLayer;

      // Custom city marker
      const customIcon = L.divIcon({
        className: 'custom-weather-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="w-8 h-8 rounded-full bg-sky-500/30 border-2 border-sky-400 flex items-center justify-center animate-ping absolute"></div>
            <div class="w-7 h-7 rounded-full bg-sky-600 border-2 border-white shadow-lg flex items-center justify-center text-white text-xs font-bold z-10">
              📍
            </div>
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([location.latitude, location.longitude], { icon: customIcon }).addTo(map);
      marker.bindPopup(`
        <div style="color: #0f172a; font-family: sans-serif; padding: 4px;">
          <strong style="font-size: 14px;">${location.city}</strong><br/>
          <span style="font-size: 12px; color: #64748b;">${location.region ? location.region + ', ' : ''}${location.country}</span>
        </div>
      `);
      markerRef.current = marker;

      mapInstanceRef.current = map;
    } catch (err) {
      console.warn('Leaflet map initialization skipped or caught:', err);
    }

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (_) {}
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update base map layer when changed
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (baseTileLayerRef.current) {
      mapInstanceRef.current.removeLayer(baseTileLayerRef.current);
    }

    let url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
    let attribution = 'Esri';

    if (baseMap === 'dark') {
      url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
      attribution = '© OpenStreetMap contributors © CARTO';
    } else if (baseMap === 'street') {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = '© OpenStreetMap contributors';
    }

    const newBase = L.tileLayer(url, {
      maxZoom: 18,
      subdomains: 'abcd',
      attribution,
    }).addTo(mapInstanceRef.current);

    // Ensure base layer is at the bottom
    newBase.bringToBack();
    baseTileLayerRef.current = newBase;
  }, [baseMap]);

  // Update weather overlay tile layer
  const updateWeatherOverlay = useCallback(() => {
    if (!mapInstanceRef.current) return;

    if (weatherTileLayerRef.current) {
      mapInstanceRef.current.removeLayer(weatherTileLayerRef.current);
      weatherTileLayerRef.current = null;
    }

    let tileUrl = '';

    if (activeLayer === 'satellite_ir' || (activeLayer === 'owm_clouds' && !apiKey)) {
      if (frames.length > 0 && frames[currentFrameIndex]) {
        const frame = frames[currentFrameIndex];
        const host = rainViewerData?.host || 'https://tilecache.rainviewer.com';
        tileUrl = `${host}${frame.path}/256/{z}/{x}/{y}/0/0_0.png`;
      }
    } else if (activeLayer === 'radar' || (activeLayer === 'owm_precipitation' && !apiKey)) {
      if (frames.length > 0 && frames[currentFrameIndex]) {
        const frame = frames[currentFrameIndex];
        const host = rainViewerData?.host || 'https://tilecache.rainviewer.com';
        tileUrl = `${host}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`;
      }
    } else if (apiKey) {
      const owmLayerMap: Record<string, string> = {
        owm_clouds: 'clouds_new',
        owm_precipitation: 'precipitation_new',
        owm_temp: 'temp_new',
        owm_wind: 'wind_new',
        owm_pressure: 'pressure_new',
      };
      const owmCode = owmLayerMap[activeLayer] || 'clouds_new';
      tileUrl = `https://tile.openweathermap.org/map/${owmCode}/{z}/{x}/{y}.png?appid=${apiKey}`;
    }

    if (tileUrl) {
      const overlay = L.tileLayer(tileUrl, {
        opacity: opacity,
        zIndex: 10,
        maxZoom: 18,
      }).addTo(mapInstanceRef.current);

      weatherTileLayerRef.current = overlay;
    }
  }, [activeLayer, frames, currentFrameIndex, rainViewerData, apiKey, opacity]);

  useEffect(() => {
    updateWeatherOverlay();
  }, [updateWeatherOverlay]);

  // Update opacity dynamically without re-creating layer
  useEffect(() => {
    if (weatherTileLayerRef.current) {
      weatherTileLayerRef.current.setOpacity(opacity);
    }
  }, [opacity]);

  // Sync map center and marker when location changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setView([location.latitude, location.longitude], mapInstanceRef.current.getZoom() || 6, {
      animate: true,
    });

    if (markerRef.current) {
      markerRef.current.setLatLng([location.latitude, location.longitude]);
      markerRef.current.setPopupContent(`
        <div style="color: #0f172a; font-family: sans-serif; padding: 4px;">
          <strong style="font-size: 14px;">${location.city}</strong><br/>
          <span style="font-size: 12px; color: #64748b;">${location.region ? location.region + ', ' : ''}${location.country}</span>
        </div>
      `);
    }
  }, [location.latitude, location.longitude, location.city, location.region, location.country]);

  // Animation Loop for Satellite / Radar
  useEffect(() => {
    if (!isPlaying || frames.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentFrameIndex((prev) => (prev + 1) % frames.length);
    }, animationSpeed);

    return () => clearInterval(timer);
  }, [isPlaying, frames.length, animationSpeed]);

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([location.latitude, location.longitude], 7, { animate: true });
    }
  };

  const handleToggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);
  };

  const currentTimestamp = frames[currentFrameIndex]?.time
    ? formatTime(frames[currentFrameIndex].time * 1000)
    : null;

  return (
    <section
      className={`rounded-2xl bg-slate-800/80 border border-slate-700/60 shadow-xl overflow-hidden transition-all ${
        isFullscreen ? 'fixed inset-4 z-50 flex flex-col bg-slate-900 border-sky-500/40' : 'space-y-0'
      }`}
      id="satellite-map-section"
    >
      {/* Header Bar */}
      <div className="p-4 lg:p-5 bg-slate-800/90 border-b border-slate-700/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30">
              <SatelliteIcon className="w-4 h-4" />
            </span>
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              {t.satellite.title}
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {t.satellite.nowcast}
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {t.satellite.subtitle}
          </p>
        </div>

        {/* Quick controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Base map style selector */}
          <div className="flex items-center bg-slate-900/80 p-1 rounded-xl border border-slate-700/60 text-xs">
            <button
              onClick={() => setBaseMap('satellite')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                baseMap === 'satellite'
                  ? 'bg-sky-500 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SatelliteIcon className="w-3 h-3" />
              <span>{t.satellite.satelliteBase}</span>
            </button>
            <button
              onClick={() => setBaseMap('dark')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                baseMap === 'dark'
                  ? 'bg-sky-500 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t.satellite.darkBase}</span>
            </button>
            <button
              onClick={() => setBaseMap('street')}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                baseMap === 'street'
                  ? 'bg-sky-500 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t.satellite.streetBase}</span>
            </button>
          </div>

          {/* Re-center button */}
          <button
            onClick={handleRecenter}
            title={t.header.currentGpsLocation}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4" />
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Sair' : 'Tela Cheia'}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Layer Navigation Tabs */}
      <div className="px-4 py-2.5 bg-slate-850 border-b border-slate-700/50 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveLayer('satellite_ir')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'satellite_ir'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <SatelliteIcon className="w-3.5 h-3.5" />
            <span>{t.satellite.satelliteIr}</span>
          </button>

          <button
            onClick={() => setActiveLayer('radar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'radar'
                ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            <span>{t.satellite.radarRain}</span>
          </button>

          <button
            onClick={() => setActiveLayer('owm_clouds')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'owm_clouds'
                ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
                : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{t.satellite.cloudsOwm}</span>
          </button>

          <button
            onClick={() => setActiveLayer('owm_precipitation')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'owm_precipitation'
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/20'
                : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{t.satellite.precipOwm}</span>
          </button>

          <button
            onClick={() => setActiveLayer('owm_temp')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'owm_temp'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>{t.satellite.tempOwm}</span>
          </button>

          <button
            onClick={() => setActiveLayer('owm_wind')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'owm_wind'
                ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>{t.satellite.windOwm}</span>
          </button>
        </div>

        {/* Opacity slider */}
        <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1 rounded-lg border border-slate-700/60">
          <Sliders className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400">Opacidade:</span>
          <input
            type="range"
            min="0.2"
            max="1"
            step="0.05"
            value={opacity}
            onChange={(e) => setOpacity(parseFloat(e.target.value))}
            className="w-20 accent-sky-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
          />
          <span className="font-mono text-slate-300 w-8 text-right">{Math.round(opacity * 100)}%</span>
        </div>
      </div>

      {/* Map Canvas */}
      <div className="relative w-full flex-1 min-h-[420px] lg:min-h-[480px]">
        <div ref={mapContainerRef} className="w-full h-full min-h-[420px] lg:min-h-[480px] z-0" />

        {/* Floating Animation Bar for Satellite & Radar */}
        {(activeLayer === 'satellite_ir' || activeLayer === 'radar' || (activeLayer === 'owm_precipitation' && !apiKey) || (activeLayer === 'owm_clouds' && !apiKey)) && frames.length > 0 && (
          <div className="absolute bottom-4 left-4 right-4 md:left-6 md:right-auto md:w-96 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3 shadow-2xl z-[400] text-xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-7 h-7 rounded-lg bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center shadow-md transition-colors"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                </button>
                <button
                  onClick={() => setCurrentFrameIndex(0)}
                  title="Reiniciar Animação"
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <span className="font-semibold text-slate-200">
                  {activeLayer === 'radar' || activeLayer === 'owm_precipitation' ? 'Loop do Radar' : 'Loop de Satélite'}
                </span>
              </div>

              {currentTimestamp && (
                <span className="font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-300 font-bold">
                  {currentTimestamp}
                </span>
              )}
            </div>

            {/* Scrubber slider */}
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max={frames.length - 1}
                value={currentFrameIndex}
                onChange={(e) => {
                  setIsPlaying(false);
                  setCurrentFrameIndex(parseInt(e.target.value, 10));
                }}
                className="w-full accent-sky-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 font-mono whitespace-nowrap">
                {currentFrameIndex + 1}/{frames.length}
              </span>
            </div>
          </div>
        )}

        {/* Legend Overlay */}
        <div className="absolute top-4 right-4 bg-slate-900/85 backdrop-blur-md border border-slate-700/80 rounded-xl p-2.5 shadow-xl z-[400] text-[11px] text-slate-300 pointer-events-none space-y-1.5 hidden sm:block">
          <div className="font-semibold text-slate-200">
            {activeLayer === 'radar' ? 'Intensidade de Precipitação (dBZ)' : 'Intensidade / Cobertura'}
          </div>
          {activeLayer === 'radar' || activeLayer === 'owm_precipitation' ? (
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[10px]">Leve</span>
              <div className="h-2 w-28 rounded bg-gradient-to-r from-sky-400 via-emerald-400 via-amber-400 to-rose-600" />
              <span className="text-slate-400 text-[10px]">Forte</span>
            </div>
          ) : activeLayer === 'owm_temp' ? (
            <div className="flex items-center gap-1">
              <span className="text-blue-400 text-[10px]">-20°C</span>
              <div className="h-2 w-28 rounded bg-gradient-to-r from-blue-500 via-emerald-400 via-yellow-400 to-rose-600" />
              <span className="text-rose-400 text-[10px]">+40°C</span>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <span className="text-slate-400 text-[10px]">Limpo</span>
              <div className="h-2 w-28 rounded bg-gradient-to-r from-slate-700 via-slate-400 to-white" />
              <span className="text-white text-[10px]">Denso</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
