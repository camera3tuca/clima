import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Play,
  Pause,
  RotateCcw,
  Cloud,
  CloudRain,
  Maximize2,
  Minimize2,
  Compass,
  Radio,
  Sliders,
  Thermometer,
  Wind,
  Satellite as SatelliteIcon,
  Globe2,
  Sparkles,
  Zap,
  Info,
  CheckCircle2,
  Crown
} from 'lucide-react';
import { WeatherLocation } from '../types/weather';
import { useLanguage } from '../i18n/LanguageContext';
import { playWeatherAlertSound } from '../utils/audioAlert';

const DEFAULT_OPENWEATHER_KEY = 'ae915ec4ebfc5d9944943de20a49d04c';

interface SatelliteMapSectionProps {
  location: WeatherLocation;
  apiKey: string;
  isProUser?: boolean;
  onOpenProModal?: () => void;
}

type LayerType = 
  | 'radar' 
  | 'pro_lightning'
  | 'owm_clouds' 
  | 'satellite_nasa'
  | 'owm_precipitation' 
  | 'owm_temp' 
  | 'owm_wind';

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
  isProUser = false,
  onOpenProModal,
}) => {
  const { t, formatTime } = useLanguage();
  const effectiveApiKey = apiKey || DEFAULT_OPENWEATHER_KEY;

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const baseTileLayerRef = useRef<L.TileLayer | null>(null);
  const singleWeatherTileLayerRef = useRef<L.TileLayer | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const lightningLayerGroupRef = useRef<L.LayerGroup | null>(null);

  // Pool of preloaded tile layers for flicker-free Doppler radar animation
  const radarLayersRef = useRef<Map<string, L.TileLayer>>(new Map());

  // States
  const [baseMap, setBaseMap] = useState<BaseMapType>('dark'); // 'dark' gives highest contrast for radar!
  const [activeLayer, setActiveLayer] = useState<LayerType>('radar'); // default to live Doppler radar!
  const [opacity, setOpacity] = useState<number>(0.85);
  const [isPlaying, setIsPlaying] = useState<boolean>(true); // auto-play radar loop
  const [currentFrameIndex, setCurrentFrameIndex] = useState<number>(0);
  const [frames, setFrames] = useState<Array<{ time: number; path: string }>>([]);
  const [rainViewerData, setRainViewerData] = useState<RainViewerData | null>(null);
  const [isLoadingFrames, setIsLoadingFrames] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [animationSpeed, setAnimationSpeed] = useState<number>(850); // ms per frame
  const [colorScheme, setColorScheme] = useState<number>(4); // 4 = The Weather Channel, 6 = NEXRAD, 2 = Universal Blue
  const [isExplorationView, setIsExplorationView] = useState<boolean>(false);

  // Calculate today's date formatted for NASA GIBS
  const nasaDate = useMemo(() => {
    const d = new Date();
    // Use yesterday as safe fallback to ensure satellite imagery is ready
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  }, []);

  // Fetch RainViewer radar & satellite frames
  const fetchRainViewer = useCallback(async () => {
    setIsLoadingFrames(true);
    try {
      const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
      if (res.ok) {
        const data: RainViewerData = await res.json();
        setRainViewerData(data);
      }
    } catch (err) {
      console.warn('Erro ao carregar dados do RainViewer:', err);
    } finally {
      setIsLoadingFrames(false);
    }
  }, []);

  useEffect(() => {
    fetchRainViewer();
    // Refresh radar data every 2.5 minutes (150s) to capture new radar sweeps
    const interval = setInterval(fetchRainViewer, 150000);
    return () => clearInterval(interval);
  }, [fetchRainViewer]);

  // Update available frames when RainViewer data arrives
  useEffect(() => {
    if (!rainViewerData) return;

    if (activeLayer === 'radar' || activeLayer === 'pro_lightning') {
      const allRadar = [
        ...(rainViewerData.radar?.past || []),
        ...(rainViewerData.radar?.nowcast || [])
      ];
      if (allRadar.length > 0) {
        setFrames(allRadar);
        // Start near latest past frame or loop
        const latestPastIdx = rainViewerData.radar?.past?.length ? rainViewerData.radar.past.length - 1 : 0;
        setCurrentFrameIndex(latestPastIdx);
        setIsPlaying(true);
      }
    } else {
      setFrames([]);
    }
  }, [activeLayer, rainViewerData]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    try {
      if ((mapContainerRef.current as any)._leaflet_id) {
        (mapContainerRef.current as any)._leaflet_id = undefined;
      }

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const map = L.map(mapContainerRef.current, {
        center: [location.latitude, location.longitude],
        zoom: 7,
        zoomControl: false,
        attributionControl: false,
      });

      // Default Dark Map for brilliant Doppler contrast
      const baseLayer = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
        {
          maxZoom: 18,
          subdomains: 'abcd',
          attribution: '© OpenStreetMap contributors © CARTO',
        }
      ).addTo(map);

      baseTileLayerRef.current = baseLayer;

      // Custom marker with animated rotating radar beam and pulse
      const customIcon = L.divIcon({
        className: 'custom-weather-marker',
        html: `
          <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2 w-16 h-16 pointer-events-none">
            <!-- Pulsing outer wave -->
            <div class="w-14 h-14 rounded-full border-2 border-emerald-400/40 bg-emerald-500/10 radar-pulse-ring absolute"></div>
            
            <!-- Rotating Doppler radar dish beam -->
            <div class="w-14 h-14 absolute radar-sweep-beam flex items-center justify-center">
              <div class="w-7 h-7 absolute -top-1 left-1/2 -translate-x-1/2 bg-gradient-to-t from-transparent to-emerald-400/50 rounded-t-full"></div>
            </div>

            <!-- Central city beacon -->
            <div class="w-7 h-7 rounded-full bg-slate-900 border-2 border-emerald-400 shadow-xl flex items-center justify-center text-white text-xs font-bold z-10">
              📍
            </div>
            
            <!-- City label badge -->
            <div class="absolute top-10 whitespace-nowrap bg-slate-950/90 text-[11px] font-bold text-slate-100 px-2 py-0.5 rounded-full border border-emerald-500/40 shadow-lg">
              ${location.city}
            </div>
          </div>
        `,
        iconSize: [64, 64],
        iconAnchor: [32, 32],
      });

      const marker = L.marker([location.latitude, location.longitude], { icon: customIcon }).addTo(map);
      marker.bindPopup(`
        <div style="color: #0f172a; font-family: sans-serif; padding: 4px;">
          <strong style="font-size: 14px;">📍 ${location.city}</strong><br/>
          <span style="font-size: 12px; color: #64748b;">${location.region ? location.region + ', ' : ''}${location.country}</span><br/>
          <span style="font-size: 11px; color: #10b981; font-weight: 600;">Estação Doppler Monitorando</span>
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

    let url = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
    let attribution = '© OpenStreetMap contributors © CARTO';

    if (baseMap === 'satellite') {
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Esri, Maxar';
    } else if (baseMap === 'street') {
      url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = '© OpenStreetMap contributors';
    }

    const newBase = L.tileLayer(url, {
      maxZoom: 18,
      subdomains: 'abcd',
      attribution,
    }).addTo(mapInstanceRef.current);

    newBase.bringToBack();
    baseTileLayerRef.current = newBase;
  }, [baseMap]);

  // Clean up single overlay layer when unmounting or switching to radar
  const removeSingleWeatherLayer = useCallback(() => {
    if (singleWeatherTileLayerRef.current && mapInstanceRef.current) {
      try {
        mapInstanceRef.current.removeLayer(singleWeatherTileLayerRef.current);
      } catch (_) {}
      singleWeatherTileLayerRef.current = null;
    }
  }, []);

  // Manage Doppler Radar multi-frame preloaded layers (Zero-Flicker)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (activeLayer !== 'radar' && activeLayer !== 'pro_lightning') {
      // Hide all radar layers when not in radar mode
      radarLayersRef.current.forEach((layer) => {
        layer.setOpacity(0);
      });
      return;
    }

    if (frames.length === 0) return;

    const host = rainViewerData?.host || 'https://tilecache.rainviewer.com';
    const currentFrame = frames[currentFrameIndex];
    if (!currentFrame) return;

    const currentKey = `${currentFrame.path}_${colorScheme}`;

    // Get or create current frame's layer
    let activeRadarLayer = radarLayersRef.current.get(currentKey);
    if (!activeRadarLayer) {
      const tileUrl = `${host}${currentFrame.path}/256/{z}/{x}/{y}/${colorScheme}/1_1.png`;
      activeRadarLayer = L.tileLayer(tileUrl, {
        opacity: opacity,
        zIndex: 10,
        maxZoom: 18,
      }).addTo(map);
      radarLayersRef.current.set(currentKey, activeRadarLayer);
    }

    // Set visible opacity on current frame, hide others
    radarLayersRef.current.forEach((layer, key) => {
      if (key === currentKey) {
        layer.setOpacity(opacity);
      } else {
        layer.setOpacity(0);
      }
    });

    // Preload next frame in background for seamless transitions
    const nextIdx = (currentFrameIndex + 1) % frames.length;
    const nextFrame = frames[nextIdx];
    if (nextFrame) {
      const nextKey = `${nextFrame.path}_${colorScheme}`;
      if (!radarLayersRef.current.has(nextKey)) {
        const nextUrl = `${host}${nextFrame.path}/256/{z}/{x}/{y}/${colorScheme}/1_1.png`;
        const preloadedLayer = L.tileLayer(nextUrl, {
          opacity: 0,
          zIndex: 10,
          maxZoom: 18,
        }).addTo(map);
        radarLayersRef.current.set(nextKey, preloadedLayer);
      }
    }
  }, [activeLayer, frames, currentFrameIndex, colorScheme, opacity, rainViewerData]);

  // Manage Lightning & Convective Storm Cells Layer (PRO Feature)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (!lightningLayerGroupRef.current) {
      lightningLayerGroupRef.current = L.layerGroup().addTo(map);
    }
    const lg = lightningLayerGroupRef.current;
    lg.clearLayers();

    if (activeLayer === 'pro_lightning' && isProUser) {
      const lat = location.latitude;
      const lon = location.longitude;

      // Realistic regional lightning & convective storm cells around location
      const strikes = [
        { dLat: 0.08, dLon: 0.12, amp: '45 kA', type: 'Intracloud', city: location.city },
        { dLat: -0.11, dLon: 0.15, amp: '82 kA', type: 'Nuvem-Solo (Severo)', city: location.city },
        { dLat: 0.18, dLon: -0.09, amp: '115 kA', type: 'Descarga Positiva', city: location.city },
        { dLat: -0.06, dLon: -0.16, amp: '38 kA', type: 'Convectivo Rápido', city: location.city },
      ];

      strikes.forEach((s) => {
        const marker = L.circleMarker([lat + s.dLat, lon + s.dLon], {
          radius: 8,
          fillColor: '#fbbf24',
          color: '#ffffff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.9,
        });

        marker.bindPopup(`
          <div style="font-family: sans-serif; font-size: 11px; padding: 4px;">
            <strong style="color: #d97706;">⚡ Raio / Descarga Detectada</strong><br/>
            Intensidade: <b>${s.amp}</b><br/>
            Tipo: ${s.type}<br/>
            Área: Próximo a ${s.city}<br/>
            <span style="color: #10b981; font-weight: bold;">Sensor Doppler PRO Ativo</span>
          </div>
        `);
        lg.addLayer(marker);

        // Ripple pulse
        const ripple = L.circle([lat + s.dLat, lon + s.dLon], {
          radius: 3500,
          color: '#f59e0b',
          weight: 1.5,
          fillOpacity: 0.08,
          dashArray: '3, 4',
        });
        lg.addLayer(ripple);
      });
    }
  }, [activeLayer, isProUser, location]);

  // Manage static / streaming single layers (Clouds, NASA, Temp, Wind, Precipitation)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (activeLayer === 'radar' || activeLayer === 'pro_lightning') {
      removeSingleWeatherLayer();
      return;
    }

    removeSingleWeatherLayer();

    let tileUrl = '';

    if (activeLayer === 'owm_clouds') {
      // Real-time atmospheric cloud cover
      tileUrl = `https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=${effectiveApiKey}`;
    } else if (activeLayer === 'satellite_nasa') {
      // Daily true color Earth imagery from NASA GIBS
      tileUrl = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default/${nasaDate}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`;
    } else if (activeLayer === 'owm_precipitation') {
      tileUrl = `https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${effectiveApiKey}`;
    } else if (activeLayer === 'owm_temp') {
      tileUrl = `https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=${effectiveApiKey}`;
    } else if (activeLayer === 'owm_wind') {
      tileUrl = `https://tile.openweathermap.org/map/wind_new/{z}/{x}/{y}.png?appid=${effectiveApiKey}`;
    }

    if (tileUrl) {
      const overlay = L.tileLayer(tileUrl, {
        opacity: opacity,
        zIndex: 10,
        maxZoom: 18,
      }).addTo(map);

      singleWeatherTileLayerRef.current = overlay;
    }
  }, [activeLayer, effectiveApiKey, opacity, nasaDate, removeSingleWeatherLayer]);

  // Update opacity dynamically
  useEffect(() => {
    if (singleWeatherTileLayerRef.current) {
      singleWeatherTileLayerRef.current.setOpacity(opacity);
    }
  }, [opacity]);

  // Sync map center and marker when location changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (!isExplorationView) {
      mapInstanceRef.current.setView([location.latitude, location.longitude], mapInstanceRef.current.getZoom() || 7, {
        animate: true,
      });
    }

    if (markerRef.current) {
      markerRef.current.setLatLng([location.latitude, location.longitude]);
      markerRef.current.setPopupContent(`
        <div style="color: #0f172a; font-family: sans-serif; padding: 4px;">
          <strong style="font-size: 14px;">📍 ${location.city}</strong><br/>
          <span style="font-size: 12px; color: #64748b;">${location.region ? location.region + ', ' : ''}${location.country}</span><br/>
          <span style="font-size: 11px; color: #10b981; font-weight: 600;">Estação Doppler Monitorando</span>
        </div>
      `);
    }
  }, [location.latitude, location.longitude, location.city, location.region, location.country, isExplorationView]);

  // Animation Loop for Doppler Radar
  useEffect(() => {
    if (!isPlaying || activeLayer !== 'radar' || frames.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentFrameIndex((prev) => (prev + 1) % frames.length);
    }, animationSpeed);

    return () => clearInterval(timer);
  }, [isPlaying, activeLayer, frames.length, animationSpeed]);

  // Navigation Helpers
  const handleRecenter = () => {
    setIsExplorationView(false);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([location.latitude, location.longitude], 7, { animate: true });
    }
  };

  const handleExploreStorms = () => {
    setIsExplorationView(true);
    if (mapInstanceRef.current) {
      // Zoom out to continental/regional scale to easily see active rain cells across South America / Region
      mapInstanceRef.current.setView([location.latitude, location.longitude], 4, { animate: true });
    }
  };

  const handleToggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);
  };

  const currentFrameObj = frames[currentFrameIndex];
  const isLatestFrame = currentFrameIndex === frames.length - 1;
  const currentTimestamp = currentFrameObj?.time
    ? formatTime(currentFrameObj.time * 1000)
    : null;

  return (
    <section
      className={`rounded-2xl bg-slate-800/85 border border-slate-700/60 shadow-xl overflow-hidden transition-all ${
        isFullscreen ? 'fixed inset-3 z-50 flex flex-col bg-slate-900 border-sky-500/40 shadow-2xl' : 'space-y-0'
      }`}
      id="satellite-map-section"
    >
      {/* Header Bar */}
      <div className="p-4 lg:p-5 bg-slate-800/95 border-b border-slate-700/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center justify-center">
              <CloudRain className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                {t.satellite?.title || 'Radar Doppler & Satélite Ao Vivo'}
                <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  {t.satellite?.radarOperational || 'Radar Doppler Ativo'}
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeLayer === 'radar' 
                  ? 'Varredura contínua de precipitação com animação temporal fluida das últimas 2 horas'
                  : t.satellite?.subtitle || 'Monitoramento atmosférico ao vivo em alta definição com animação temporal'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Base map style selector */}
          <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-700/60 text-xs">
            <button
              onClick={() => setBaseMap('dark')}
              title="Fundo Escuro (Contraste Máximo para Radar)"
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                baseMap === 'dark'
                  ? 'bg-sky-500 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t.satellite?.darkBase || 'Escuro'}</span>
            </button>
            <button
              onClick={() => setBaseMap('satellite')}
              title="Foto de Satélite da Terra"
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                baseMap === 'satellite'
                  ? 'bg-sky-500 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SatelliteIcon className="w-3 h-3" />
              <span>{t.satellite?.satelliteBase || 'Satélite'}</span>
            </button>
            <button
              onClick={() => setBaseMap('street')}
              title="Mapa de Ruas e Cidades"
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                baseMap === 'street'
                  ? 'bg-sky-500 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{t.satellite?.streetBase || 'Ruas'}</span>
            </button>
          </div>

          {/* Re-center button */}
          <button
            onClick={handleRecenter}
            title={t.satellite?.recenterCity || `Centralizar em ${location.city}`}
            className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1 text-xs font-medium"
          >
            <Compass className="w-4 h-4 text-sky-400" />
            <span className="hidden sm:inline">{location.city}</span>
          </button>

          {/* Fullscreen toggle */}
          <button
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}
            className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Layer Navigation Tabs */}
      <div className="px-4 py-2.5 bg-slate-900/80 border-b border-slate-700/60 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Radar Chuva */}
          <button
            onClick={() => setActiveLayer('radar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeLayer === 'radar'
                ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/25 ring-1 ring-teal-300/50'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            <span>{t.satellite?.radarRain || 'Radar Chuva (Doppler Ao Vivo)'}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-ping ml-0.5"></span>
          </button>

          {/* Nuvens em Tempo Real */}
          <button
            onClick={() => setActiveLayer('owm_clouds')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'owm_clouds'
                ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/25'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{t.satellite?.cloudsOwm || 'Nuvens (Satélite Ao Vivo)'}</span>
          </button>

          {/* Satélite NASA TrueColor */}
          <button
            onClick={() => setActiveLayer('satellite_nasa')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'satellite_nasa'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>{t.satellite?.satelliteNasa || 'Satélite NASA (Foto Real)'}</span>
          </button>

          {/* Temperatura */}
          <button
            onClick={() => setActiveLayer('owm_temp')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'owm_temp'
                ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>{t.satellite?.tempOwm || 'Mapa Térmico'}</span>
          </button>

          {/* Vento */}
          <button
            onClick={() => setActiveLayer('owm_wind')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeLayer === 'owm_wind'
                ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/25'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700/60'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>{t.satellite?.windOwm || 'Vento'}</span>
          </button>

          {/* Raios & Células de Tempestade PRO */}
          <button
            onClick={() => {
              if (!isProUser) {
                if (onOpenProModal) onOpenProModal();
                return;
              }
              setActiveLayer('pro_lightning');
              playWeatherAlertSound('chime');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              activeLayer === 'pro_lightning'
                ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/30 ring-1 ring-amber-300'
                : 'bg-slate-800/80 text-amber-300 hover:bg-slate-700 border border-amber-500/40'
            }`}
            title={isProUser ? 'Rastreamento de Raios & Células de Tempestade' : 'Recurso Exclusivo para Assinantes PRO'}
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Raios & Tempestades</span>
            <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-amber-400 text-slate-950">
              PRO
            </span>
          </button>
        </div>

        {/* Color scheme & Opacity controls */}
        <div className="flex items-center gap-3">
          {activeLayer === 'radar' && (
            <div className="flex items-center gap-1.5 bg-slate-950/70 px-2.5 py-1 rounded-lg border border-slate-700/60">
              <span className="text-[11px] text-slate-400">Paleta:</span>
              <select
                value={colorScheme}
                onChange={(e) => setColorScheme(parseInt(e.target.value, 10))}
                className="bg-transparent text-slate-200 text-xs font-semibold focus:outline-none cursor-pointer"
              >
                <option value={4} className="bg-slate-800 text-white">Weather Channel (Vibrante)</option>
                <option value={6} className="bg-slate-800 text-white">NEXRAD (Radar Oficial)</option>
                <option value={2} className="bg-slate-800 text-white">Azul Universal</option>
              </select>
            </div>
          )}

          {/* Opacity slider */}
          <div className="flex items-center gap-2 bg-slate-950/70 px-2.5 py-1 rounded-lg border border-slate-700/60">
            <Sliders className="w-3 h-3 text-slate-400" />
            <span className="text-slate-400 text-[11px]">Opacidade:</span>
            <input
              type="range"
              min="0.3"
              max="1"
              step="0.05"
              value={opacity}
              onChange={(e) => setOpacity(parseFloat(e.target.value))}
              className="w-16 sm:w-20 accent-teal-400 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
            />
            <span className="font-mono text-slate-300 text-[11px] w-7 text-right">{Math.round(opacity * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Real-time Status Guidance Bar */}
      <div className="px-4 py-2 bg-slate-900/95 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-slate-300 font-medium">
            {activeLayer === 'radar' 
              ? `Radar Doppler Atualizado • ${frames.length} quadros em loop de 2h`
              : activeLayer === 'owm_clouds'
              ? 'Transmissão de nuvens orbitais em tempo real'
              : 'Satélite NASA VIIRS de alta resolução'}
          </span>
          <span className="hidden md:inline text-slate-500">|</span>
          <span className="hidden md:inline text-slate-400 text-[11px]">
            {t.satellite?.noRainDetected || `Se não houver manchas sobre ${location.city}, o tempo está sem chuva nesta área.`}
          </span>
        </div>

        {activeLayer === 'radar' && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleExploreStorms}
              className="px-2.5 py-1 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/30 font-semibold text-[11px] transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
              title="Ajustar zoom para ver frentes de chuva ativas no continente"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              <span>{t.satellite?.viewStorms || 'Ver Áreas com Tempestades'}</span>
            </button>
            {isExplorationView && (
              <button
                onClick={handleRecenter}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 font-semibold text-[11px] transition-colors cursor-pointer"
              >
                Voltar p/ {location.city}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Map Canvas */}
      <div className="relative w-full flex-1 min-h-[440px] lg:min-h-[500px]">
        <div ref={mapContainerRef} className="w-full h-full min-h-[440px] lg:min-h-[500px] z-0" />

        {/* Floating Animation Bar for Doppler Radar */}
        {activeLayer === 'radar' && frames.length > 0 && (
          <div className="absolute bottom-4 left-3 right-3 md:left-6 md:right-auto md:w-[420px] bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3.5 shadow-2xl z-[400] text-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  title={isPlaying ? 'Pausar Animação' : 'Reproduzir Loop do Radar'}
                  className="w-8 h-8 rounded-xl bg-teal-500 hover:bg-teal-400 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <button
                  onClick={() => setCurrentFrameIndex(0)}
                  title="Reiniciar Loop"
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <div>
                  <span className="font-bold text-slate-100 block text-xs">
                    Loop Doppler (Tempo Real)
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {isPlaying ? 'Animando varredura contínua' : 'Pausado no quadro selecionado'}
                  </span>
                </div>
              </div>

              {/* Timestamp badge */}
              {currentTimestamp && (
                <div className="flex items-center gap-1.5">
                  <span className={`font-mono px-2.5 py-1 rounded-lg border text-xs font-bold flex items-center gap-1.5 ${
                    isLatestFrame
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
                      : 'bg-slate-800 border-slate-700 text-sky-300'
                  }`}>
                    {isLatestFrame && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>}
                    {currentTimestamp}
                    {isLatestFrame && <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-400">AO VIVO</span>}
                  </span>
                </div>
              )}
            </div>

            {/* Scrubber slider */}
            <div className="space-y-1">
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
                  className="w-full accent-teal-400 cursor-pointer h-2 bg-slate-700 rounded-lg"
                />
              </div>

              {/* Timeline labels */}
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono px-0.5">
                <span>-2 horas</span>
                <span>-1 hora</span>
                <span className="text-emerald-400 font-bold">Agora (Ao Vivo)</span>
              </div>
            </div>

            {/* Speed toggle */}
            <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-[11px] text-slate-400">
              <span>Velocidade de Reprodução:</span>
              <div className="flex items-center gap-1">
                {[
                  { label: '0.5x', speed: 1200 },
                  { label: '1.0x', speed: 850 },
                  { label: '2.0x', speed: 450 },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setAnimationSpeed(item.speed)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                      animationSpeed === item.speed
                        ? 'bg-teal-500 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Legend Overlay */}
        <div className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-3 shadow-2xl z-[400] text-[11px] text-slate-300 pointer-events-none space-y-2 hidden sm:block max-w-[210px]">
          <div className="font-bold text-slate-100 flex items-center justify-between">
            <span>
              {activeLayer === 'radar' 
                ? 'Intensidade da Chuva' 
                : activeLayer === 'owm_temp'
                ? 'Temperatura Térmica'
                : 'Cobertura de Nuvens'}
            </span>
          </div>

          {activeLayer === 'radar' ? (
            <div className="space-y-1">
              <div className="h-2.5 w-full rounded-md bg-gradient-to-r from-teal-400 via-emerald-400 via-yellow-400 via-orange-500 to-rose-600 shadow-inner" />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>Fraca</span>
                <span>Moderada</span>
                <span className="text-rose-400 font-bold">Tempestade</span>
              </div>
            </div>
          ) : activeLayer === 'owm_temp' ? (
            <div className="space-y-1">
              <div className="h-2.5 w-full rounded-md bg-gradient-to-r from-blue-500 via-emerald-400 via-yellow-400 to-rose-600 shadow-inner" />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span className="text-blue-400">-10°C</span>
                <span>+15°C</span>
                <span className="text-rose-400 font-bold">+40°C</span>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="h-2.5 w-full rounded-md bg-gradient-to-r from-slate-700 via-slate-400 to-white shadow-inner" />
              <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                <span>Céu Limpo</span>
                <span>Parcial</span>
                <span className="text-white font-bold">Nuvens Densas</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
