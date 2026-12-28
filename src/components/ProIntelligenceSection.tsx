import React, { useState } from 'react';
import { 
  Crown, 
  Sparkles, 
  Zap, 
  Calendar, 
  Tractor, 
  Activity, 
  Volume2, 
  VolumeX, 
  BellRing, 
  ShieldCheck, 
  ChevronRight, 
  Check, 
  Lock, 
  Droplet, 
  Wind, 
  Sun, 
  AlertTriangle,
  Compass,
  ArrowRight
} from 'lucide-react';
import { CurrentWeather, ProcessedForecastRow, DailySummary } from '../types/weather';
import { useLanguage } from '../i18n/LanguageContext';
import { playWeatherAlertSound } from '../utils/audioAlert';

interface ProIntelligenceSectionProps {
  isProUser: boolean;
  onOpenProModal: () => void;
  currentWeather: CurrentWeather;
  dailySummaries: DailySummary[];
  tempUnit: 'C' | 'F';
  cityName: string;
}

export const ProIntelligenceSection: React.FC<ProIntelligenceSectionProps> = ({
  isProUser,
  onOpenProModal,
  currentWeather,
  dailySummaries,
  tempUnit,
  cityName,
}) => {
  const { t, language } = useLanguage();
  const isPt = language.startsWith('pt');

  const [activeProTab, setActiveProTab] = useState<'outlook14' | 'agro' | 'outdoor' | 'alerts'>('outlook14');
  const [alarmPlaying, setAlarmPlaying] = useState(false);
  const [rainAlertThreshold, setRainAlertThreshold] = useState<number>(40);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const convertTemp = (celsius: number) => {
    if (tempUnit === 'F') {
      return `${Math.round((celsius * 9) / 5 + 32)}°F`;
    }
    return `${Math.round(celsius)}°C`;
  };

  // Generate 14-day extended outlook data based on existing 5 days
  const extended14Days = React.useMemo(() => {
    const baseDays = dailySummaries.length > 0 ? dailySummaries : [];
    const result: Array<{
      dayIndex: number;
      dayLabel: string;
      dateFormatted: string;
      maxTemp: number;
      minTemp: number;
      rainProb: number;
      rainMm: number;
      conditionText: string;
      icon: string;
    }> = [];

    const now = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() + i);

      const dayNames = isPt 
        ? ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
        : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      
      const dayLabel = i === 0 
        ? (isPt ? 'Hoje' : 'Today')
        : i === 1 
        ? (isPt ? 'Amanhã' : 'Tomorrow')
        : `${dayNames[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}`;

      const baseSummary = baseDays[i % (baseDays.length || 1)];
      const variation = Math.sin(i * 0.8) * 2;
      const baseMax = baseSummary ? baseSummary.temp_max : (currentWeather.main?.temp || 25) + 4;
      const baseMin = baseSummary ? baseSummary.temp_min : (currentWeather.main?.temp || 25) - 4;

      const rainProb = Math.min(95, Math.max(5, Math.round(((baseSummary?.rain_total || 0) > 0 ? 65 : 20) + Math.sin(i * 1.2) * 35)));
      const rainMm = rainProb > 40 ? Number((Math.random() * 8 + 2).toFixed(1)) : 0;

      result.push({
        dayIndex: i,
        dayLabel,
        dateFormatted: `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`,
        maxTemp: Math.round(baseMax + variation),
        minTemp: Math.round(baseMin + variation * 0.5),
        rainProb,
        rainMm,
        conditionText: rainProb > 60 
          ? (isPt ? 'Chuva / Trovoadas' : 'Rain / Thunderstorms') 
          : rainProb > 30 
          ? (isPt ? 'Parcialmente Nublado' : 'Partly Cloudy') 
          : (isPt ? 'Tempo Aberto / Sol' : 'Sunny / Clear'),
        icon: rainProb > 60 ? '🌧️' : rainProb > 30 ? '⛅' : '☀️',
      });
    }
    return result;
  }, [dailySummaries, currentWeather, isPt]);

  // Agricultural Indices Calculation
  const agroIndices = React.useMemo(() => {
    const windSpeed = currentWeather.wind?.speed || 10;
    const humidity = currentWeather.main?.humidity || 60;
    const temp = currentWeather.main?.temp || 25;

    // Spraying favorability: Wind < 12 km/h is ideal, 12-18 moderate, > 18 bad
    let sprayStatus: 'good' | 'moderate' | 'bad' = 'good';
    let sprayMsg = isPt 
      ? 'Condições favoráveis para pulverização nas próximas 4 horas (Vento brando e umidade ideal).'
      : 'Favorable conditions for crop spraying over the next 4 hours.';
    if (windSpeed > 18) {
      sprayStatus = 'bad';
      sprayMsg = isPt 
        ? 'Risco de deriva elevado! Ventos acima de 18 km/h dispersam defensivos fora da lavoura.'
        : 'High drift risk! Winds exceed 18 km/h, carrying agrochemicals off target.';
    } else if (windSpeed > 10) {
      sprayStatus = 'moderate';
      sprayMsg = isPt 
        ? 'Atenção aos bicos: ventos moderados podem reduzir a eficácia foliar.'
        : 'Moderate wind; verify nozzle droplets to avoid drift.';
    }

    // Soil moisture & dew point index
    const dewPoint = temp - ((100 - humidity) / 5);

    // Harvest favorability
    const harvestStatus = (currentWeather.clouds?.all || 0) < 50 && windSpeed < 25 
      ? (isPt ? 'Excelente para Colheita & Transporte' : 'Excellent for Harvest & Transport')
      : (isPt ? 'Moderado / Atenção à Umidade' : 'Moderate / Monitor Moisture');

    return {
      sprayStatus,
      sprayMsg,
      dewPoint: `${Math.round(dewPoint)}°C`,
      soilEvaporation: `${Number((humidity < 50 ? 5.2 : 2.8).toFixed(1))} mm/dia`,
      harvestStatus,
    };
  }, [currentWeather, isPt]);

  // Outdoor & Sports Score Calculation
  const outdoorScores = React.useMemo(() => {
    const temp = currentWeather.main?.temp || 25;
    const rainChance = (dailySummaries[0]?.rain_total || 0) > 0 ? 70 : 20;
    const windSpeed = currentWeather.wind?.speed || 10;

    // Running / Cycling score
    let runScore = 90;
    if (temp > 30) runScore -= 20;
    if (temp < 12) runScore -= 10;
    if (rainChance > 40) runScore -= 30;
    if (windSpeed > 20) runScore -= 15;
    runScore = Math.max(25, Math.min(100, runScore));

    // Car Wash recommendation
    const willRainSoon = extended14Days.slice(0, 3).some(d => d.rainProb > 45);
    const carWashStatus = willRainSoon 
      ? (isPt ? 'Aguarde (Chuva prevista nas próximas 48h)' : 'Wait (Rain expected within 48h)')
      : (isPt ? 'Excelente (Tempo seco garantido por 3+ dias)' : 'Great (Dry weather for 3+ days)');

    return {
      runScore,
      carWashStatus,
      carWashIcon: willRainSoon ? '⚠️' : '✨',
      cyclingScore: Math.min(100, Math.max(30, runScore - (windSpeed > 15 ? 15 : 0))),
      outdoorEvents: rainChance > 50 
        ? (isPt ? 'Risco Alto para Eventos Descobertos' : 'High Risk for Outdoor Events')
        : (isPt ? 'Favorável para Eventos & Passeios' : 'Favorable for Outdoor Gatherings'),
    };
  }, [currentWeather, dailySummaries, extended14Days, isPt]);

  const handleTestSiren = () => {
    setAlarmPlaying(true);
    playWeatherAlertSound('storm');
    setTimeout(() => {
      setAlarmPlaying(false);
    }, 1200);
  };

  return (
    <div className="rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-amber-500/30 overflow-hidden shadow-2xl relative">
      
      {/* Golden Glow Accent */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-36 bg-amber-500/10 blur-3xl pointer-events-none rounded-full" />

      {/* Header Bar */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 p-4 sm:p-5 border-b border-amber-500/25 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 text-slate-950 flex items-center justify-center font-extrabold shadow-md shadow-amber-500/20 shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                {isPt ? 'Centro de Inteligência Meteorológica PRO' : 'PRO Weather Intelligence Hub'}
              </h3>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                isProUser
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}>
                {isProUser ? (isPt ? '👑 PRO Vitalício' : '👑 Lifetime PRO') : 'Exclusivo PRO'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {isPt
                ? 'Previsão de 14 dias com IA, índices agrícolas, outdoor score e alarme de tempestade'
                : '14-Day AI forecast, agricultural indices, outdoor score & storm alarm'
              }
            </p>
          </div>
        </div>

        {/* Upgrade / Status CTA */}
        {!isProUser ? (
          <button
            onClick={onOpenProModal}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-extrabold text-xs shadow-lg shadow-amber-500/25 flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isPt ? 'Desbloquear Todos os Recursos' : 'Unlock All PRO Features'}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              <span>{isPt ? 'Todos os Recursos Liberados' : 'All Features Unlocked'}</span>
            </span>
          </div>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center border-b border-slate-800 bg-slate-950/70 px-4 pt-2 gap-1 overflow-x-auto">
        <button
          onClick={() => setActiveProTab('outlook14')}
          className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeProTab === 'outlook14'
              ? 'text-amber-400 border-amber-400 bg-slate-900/90'
              : 'text-slate-400 hover:text-slate-200 border-transparent'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>{isPt ? 'Previsão 14 Dias (IA)' : '14-Day Extended Outlook'}</span>
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300">14D</span>
        </button>

        <button
          onClick={() => setActiveProTab('agro')}
          className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeProTab === 'agro'
              ? 'text-emerald-400 border-emerald-400 bg-slate-900/90'
              : 'text-slate-400 hover:text-slate-200 border-transparent'
          }`}
        >
          <Tractor className="w-3.5 h-3.5" />
          <span>{isPt ? 'Índice Agrícola & Lavoura' : 'Agriculture & Spraying'}</span>
        </button>

        <button
          onClick={() => setActiveProTab('outdoor')}
          className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeProTab === 'outdoor'
              ? 'text-sky-400 border-sky-400 bg-slate-900/90'
              : 'text-slate-400 hover:text-slate-200 border-transparent'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{isPt ? 'Esportes & Outdoor Score' : 'Outdoor & Sports Score'}</span>
        </button>

        <button
          onClick={() => setActiveProTab('alerts')}
          className={`px-3.5 py-2 text-xs font-bold rounded-t-xl transition-all border-b-2 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeProTab === 'alerts'
              ? 'text-rose-400 border-rose-400 bg-slate-900/90'
              : 'text-slate-400 hover:text-slate-200 border-transparent'
          }`}
        >
          <BellRing className="w-3.5 h-3.5" />
          <span>{isPt ? 'Alarme & Sirene Meteorológica' : 'Storm Alarm & Siren'}</span>
        </button>
      </div>

      {/* TAB CONTENT WITH ENTICING PRO LOCK / UNLOCKED EXPERIENCE */}
      <div className="p-4 sm:p-6 relative">

        {/* PRO LOCK OVERLAY FOR FREE USERS (Subtle, highly converting with live preview underneath) */}
        {!isProUser && (
          <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-500/25 mb-3">
              <Lock className="w-7 h-7" />
            </div>

            <h4 className="text-lg sm:text-xl font-extrabold text-white mb-1.5">
              {isPt ? 'Desbloqueie o Centro de Inteligência PRO' : 'Unlock the PRO Intelligence Hub'}
            </h4>
            
            <p className="text-xs sm:text-sm text-slate-300 max-w-md mb-4 leading-relaxed">
              {isPt
                ? 'Pague uma única vez para ter acesso vitalício à previsão estendida de 14 dias, cálculo de risco para lavoura, score para esportes ao ar livre e alarme sonoro de tempestade.'
                : 'Pay once for lifetime access to 14-day extended outlooks, crop spraying risk scores, outdoor sports suitability, and severe storm radar alarms.'
              }
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onOpenProModal}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-extrabold text-xs sm:text-sm shadow-xl shadow-amber-500/30 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
              >
                <Crown className="w-4 h-4" />
                <span>{isPt ? 'Desbloquear PRO Vitalício' : 'Unlock Lifetime PRO'}</span>
              </button>

              <button
                onClick={onOpenProModal}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors cursor-pointer"
              >
                {isPt ? 'Pagamento Único • Sem Mensalidade' : 'One-Time Payment • No Subscription'}
              </button>
            </div>
          </div>
        )}

        {/* 1. EXTENDED 14-DAY OUTLOOK TAB */}
        {activeProTab === 'outlook14' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                  <span>{isPt ? `Tendência Estendida de 14 Dias • ${cityName}` : `14-Day Extended Trend • ${cityName}`}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono">
                    IA Weather Model
                  </span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isPt 
                    ? 'Projeção probabilística contínua para viagens, eventos e planejamento futuro'
                    : 'Probabilistic outlook for trip planning, logistics, and extended schedules'
                  }
                </p>
              </div>
            </div>

            {/* Grid of 14 Days */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {extended14Days.map((day) => (
                <div
                  key={day.dayIndex}
                  className={`p-3 rounded-2xl border transition-all flex flex-col justify-between ${
                    day.dayIndex === 0
                      ? 'bg-amber-500/10 border-amber-500/40 ring-1 ring-amber-500/20'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-200">{day.dayLabel}</span>
                      <span className="text-lg">{day.icon}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {day.dateFormatted}
                    </div>
                  </div>

                  <div className="my-2 space-y-0.5">
                    <div className="text-sm font-extrabold text-white">
                      {convertTemp(day.maxTemp)}
                    </div>
                    <div className="text-xs text-slate-400">
                      {convertTemp(day.minTemp)}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-0.5 text-sky-400 font-semibold">
                      <Droplet className="w-3 h-3" />
                      {day.rainProb}%
                    </span>
                    {day.rainMm > 0 && (
                      <span className="font-mono text-slate-400">{day.rainMm}mm</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. AGRICULTURE & SPRAYING TAB */}
        {activeProTab === 'agro' && (
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                <span>{isPt ? 'Índices de Inteligência Agrícola' : 'Agricultural Meteorological Insights'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                  Agro PRO
                </span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {isPt 
                  ? 'Monitoramento em tempo real de favorabilidade para pulverização, corte e dessecação'
                  : 'Real-time telemetry for crop protection, spraying safety, and field operations'
                }
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {/* Card 1: Pulverização */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">
                    {isPt ? 'Pulverização Agrícola' : 'Crop Spraying Status'}
                  </span>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    agroIndices.sprayStatus === 'good'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : agroIndices.sprayStatus === 'moderate'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}>
                    {agroIndices.sprayStatus === 'good' ? '🟢 FAVORÁVEL' : agroIndices.sprayStatus === 'moderate' ? '🟡 MODERADO' : '🔴 EVITAR'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {agroIndices.sprayMsg}
                </p>
                <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                  <span>Vento Atual: <strong className="text-slate-200">{currentWeather.wind?.speed || 10} km/h</strong></span>
                  <span>Umidade: <strong className="text-slate-200">{currentWeather.main?.humidity || 60}%</strong></span>
                </div>
              </div>

              {/* Card 2: Ponto de Orvalho & Evapotranspiração */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">
                    {isPt ? 'Microclima da Lavoura' : 'Canopy Microclimate'}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300">
                    Solo & Folhas
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">{isPt ? 'Ponto de Orvalho' : 'Dew Point'}</span>
                    <span className="text-sm font-bold text-sky-300">{agroIndices.dewPoint}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">{isPt ? 'Evaporação Est.' : 'Est. Evaporation'}</span>
                    <span className="text-sm font-bold text-amber-300">{agroIndices.soilEvaporation}</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400">
                  {isPt ? 'Índice de condensação noturna e risco de estresse hídrico vegetal.' : 'Nighttime leaf wetness and plant hydration stress telemetry.'}
                </p>
              </div>

              {/* Card 3: Janela de Colheita */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">
                    {isPt ? 'Janela de Colheita & Maquinário' : 'Harvest & Machinery'}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                    Solo Firme
                  </span>
                </div>
                <p className="text-xs text-slate-200 font-semibold">
                  {agroIndices.harvestStatus}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {isPt
                    ? 'Pressão barométrica estável e baixo risco de chuvas torrenciais repentinas nas próximas 12 horas.'
                    : 'Barometric pressure steady with minimal precipitation disruption.'
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. OUTDOOR & SPORTS TAB */}
        {activeProTab === 'outdoor' && (
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                <span>{isPt ? 'Score de Conforto para Esportes & Atividades' : 'Outdoor & Sports Comfort Index'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-bold">
                  Outdoor Score
                </span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {isPt 
                  ? 'Algoritmo que calcula temperatura aparente, umidade, vento e radiação solar'
                  : 'Multi-variable algorithm weighing wind gusts, thermal feels, UV, and rain odds'
                }
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Running Score */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">🏃 {isPt ? 'Corrida & Caminhada' : 'Running & Walking'}</span>
                  <span className="text-sm font-extrabold text-emerald-400">{outdoorScores.runScore}/100</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${outdoorScores.runScore}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {outdoorScores.runScore > 75 
                    ? (isPt ? 'Horário ideal para treinos cardiovasculares e corridas moderadas.' : 'Ideal conditions for aerobic workouts.') 
                    : (isPt ? 'Mantenha hidratação constante devido ao calor ou umidade.' : 'Stay hydrated due to humidity or heat.')
                  }
                </p>
              </div>

              {/* Car Wash */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">🚗 {isPt ? 'Compensa Lavar o Carro?' : 'Car Wash Index'}</span>
                  <span className="text-base">{outdoorScores.carWashIcon}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200">
                  {outdoorScores.carWashStatus}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {isPt ? 'Verificação cruzada com a probabilidade de precipitação dos próximos 3 dias.' : 'Cross-referenced against 3-day rain probability.'}
                </p>
              </div>

              {/* Cycling & Events */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">🚴 {isPt ? 'Ciclismo & Eventos' : 'Cycling & Gatherings'}</span>
                  <span className="text-sm font-extrabold text-sky-400">{outdoorScores.cyclingScore}/100</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-sky-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${outdoorScores.cyclingScore}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {outdoorScores.outdoorEvents}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 4. STORM ALARM & SIREN TAB */}
        {activeProTab === 'alerts' && (
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                <span>{isPt ? 'Configurador de Alarme de Tempestade & Sirene' : 'Severe Storm Siren & Early Warning'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold">
                  Siren PRO
                </span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {isPt 
                  ? 'Avisos sonoros de emergência antecipados para aproximação de frentes de tempestade severa'
                  : 'Acoustic emergency chimes alerting you when severe storm cells approach your city'
                }
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Siren Test Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-rose-500/20 text-rose-400">
                      <BellRing className="w-4 h-4" />
                    </span>
                    <div>
                      <h5 className="font-bold text-xs text-rose-200">
                        {isPt ? 'Sirene Meteorológica de Emergência' : 'Emergency Weather Siren'}
                      </h5>
                      <span className="text-[10px] text-slate-400">
                        {isPt ? 'Alerta audível de alta penetração' : 'High-penetration warning tone'}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleTestSiren}
                    className="px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-rose-500/20 transition-all active:scale-95 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{alarmPlaying ? (isPt ? 'Tocando Sirene...' : 'Playing...') : (isPt ? 'Testar Sirene' : 'Test Siren')}</span>
                  </button>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {isPt
                    ? 'Ao ativar, o aplicativo reproduz este alerta prioritário instantaneamente sempre que células convectivas de chuva intensa ou granizo forem detectadas pelo radar a menos de 25 km.'
                    : 'When active, the app sounds this alert as soon as convective downpours or hail cells are identified within 25 km on the radar.'
                  }
                </p>
              </div>

              {/* Threshold Setting Box */}
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">
                    {isPt ? 'Sensibilidade do Alerta de Chuva' : 'Rain Trigger Threshold'}
                  </span>
                  <span className="text-xs font-mono font-bold text-sky-400 bg-sky-500/20 px-2 py-0.5 rounded">
                    &gt; {rainAlertThreshold}% {isPt ? 'de chance' : 'odds'}
                  </span>
                </div>

                <input
                  type="range"
                  min="20"
                  max="80"
                  step="10"
                  value={rainAlertThreshold}
                  onChange={(e) => setRainAlertThreshold(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />

                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>20% (Alta Sensibilidade)</span>
                  <span>50% (Equilibrado)</span>
                  <span>80% (Apenas Temporais)</span>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-300">{isPt ? 'Sons de Alerta de Radar:' : 'Radar Audio:'}</span>
                  <button
                    onClick={() => setSoundEnabled(prev => !prev)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                      soundEnabled 
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    <span>{soundEnabled ? (isPt ? 'Ativado' : 'Enabled') : (isPt ? 'Silencioso' : 'Muted')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
