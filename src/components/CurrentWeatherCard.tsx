import React from 'react';
import { 
  Droplets, 
  Wind, 
  Gauge, 
  Eye, 
  Cloud, 
  Sunrise, 
  Sunset, 
  ArrowUp, 
  ArrowDown, 
  Compass
} from 'lucide-react';
import { CurrentWeather, WeatherLocation } from '../types/weather';
import { getWindDirection } from '../services/weatherService';

interface CurrentWeatherCardProps {
  weather: CurrentWeather;
  location: WeatherLocation;
  tempUnit: 'C' | 'F';
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  weather,
  location,
  tempUnit,
}) => {
  const convertTemp = (celsius: number) => {
    if (tempUnit === 'F') {
      return ((celsius * 9) / 5 + 32).toFixed(1);
    }
    return celsius.toFixed(1);
  };

  const unitLabel = `°${tempUnit}`;

  const sunrise = new Date(weather.sys.sunrise * 1000).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const sunset = new Date(weather.sys.sunset * 1000).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const windDir = getWindDirection(weather.wind.deg || 0);
  const windKmh = (weather.wind.speed * 3.6).toFixed(1);
  const visibilityKm = (weather.visibility / 1000).toFixed(1);

  // Daylight progress calculation
  const nowSec = Math.floor(Date.now() / 1000);
  const dayLength = weather.sys.sunset - weather.sys.sunrise;
  const daylightPassed = Math.max(0, Math.min(dayLength, nowSec - weather.sys.sunrise));
  const daylightPercent = dayLength > 0 ? Math.round((daylightPassed / dayLength) * 100) : 50;

  const desc = weather.weather[0]?.description
    ? weather.weather[0].description.charAt(0).toUpperCase() + weather.weather[0].description.slice(1)
    : 'Céu Limpo';

  const iconCode = weather.weather[0]?.icon || '01d';
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;

  return (
    <section className="space-y-4" id="current-weather-section">
      {/* Hero Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 via-slate-850 to-slate-900 border border-slate-700/70 p-6 lg:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Main Info */}
          <div className="text-center md:text-left space-y-2">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-500/20">
                Clima Atual em Tempo Real
              </span>
              <span className="text-xs text-slate-400">
                Atualizado: {new Date(weather.dt * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <h2 className="text-2xl lg:text-3xl font-bold text-slate-100 flex items-center justify-center md:justify-start gap-2">
              {location.city || weather.name}
              <span className="text-sm font-normal text-slate-400">
                ({location.country || weather.sys.country})
              </span>
            </h2>

            <div className="flex items-baseline justify-center md:justify-start gap-3 pt-2">
              <span className="text-5xl lg:text-6xl font-extrabold tracking-tight text-white">
                {convertTemp(weather.main.temp)}
                <span className="text-3xl lg:text-4xl text-sky-400 font-semibold">{unitLabel}</span>
              </span>
              <div className="text-sm text-slate-300 flex flex-col">
                <span>Sensação: <strong className="text-white">{convertTemp(weather.main.feels_like)}{unitLabel}</strong></span>
                <span className="text-xs text-slate-400 capitalize">{desc}</span>
              </div>
            </div>

            {/* Min & Max */}
            <div className="flex items-center justify-center md:justify-start gap-4 pt-1 text-sm font-medium">
              <span className="flex items-center gap-1 text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-lg border border-rose-500/20">
                <ArrowUp className="w-3.5 h-3.5" />
                Máx: {convertTemp(weather.main.temp_max)}{unitLabel}
              </span>
              <span className="flex items-center gap-1 text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-lg border border-blue-500/20">
                <ArrowDown className="w-3.5 h-3.5" />
                Mín: {convertTemp(weather.main.temp_min)}{unitLabel}
              </span>
            </div>
          </div>

          {/* Weather Icon Illustration */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative">
              <img
                src={iconUrl}
                alt={desc}
                className="w-32 h-32 lg:w-40 lg:h-40 drop-shadow-2xl filter object-contain animate-pulse"
                style={{ animationDuration: '4s' }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://openweathermap.org/img/wn/02d@4x.png';
                }}
              />
            </div>
            <p className="text-sm font-semibold text-slate-200 capitalize -mt-2">{desc}</p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Humidity */}
        <div className="rounded-xl bg-slate-800/80 border border-slate-700/60 p-3.5 flex flex-col justify-between hover:border-slate-600 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Umidade</span>
            <Droplets className="w-4 h-4 text-sky-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-100">{weather.main.humidity}%</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {weather.main.humidity > 70 ? 'Úmido' : weather.main.humidity < 40 ? 'Seco' : 'Confortável'}
            </div>
          </div>
        </div>

        {/* Wind */}
        <div className="rounded-xl bg-slate-800/80 border border-slate-700/60 p-3.5 flex flex-col justify-between hover:border-slate-600 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Vento</span>
            <Wind className="w-4 h-4 text-teal-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-100">
              {weather.wind.speed.toFixed(1)} <span className="text-xs font-normal text-slate-400">m/s</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
              <Compass className="w-3 h-3 text-teal-400" />
              <span>{windDir} ({windKmh} km/h)</span>
            </div>
          </div>
        </div>

        {/* Pressure */}
        <div className="rounded-xl bg-slate-800/80 border border-slate-700/60 p-3.5 flex flex-col justify-between hover:border-slate-600 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Pressão</span>
            <Gauge className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-100">
              {weather.main.pressure} <span className="text-xs font-normal text-slate-400">hPa</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {weather.main.pressure >= 1013 ? 'Alta Pressão' : 'Baixa Pressão'}
            </div>
          </div>
        </div>

        {/* Visibility */}
        <div className="rounded-xl bg-slate-800/80 border border-slate-700/60 p-3.5 flex flex-col justify-between hover:border-slate-600 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Visibilidade</span>
            <Eye className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-100">
              {visibilityKm} <span className="text-xs font-normal text-slate-400">km</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {Number(visibilityKm) >= 10 ? 'Excelente' : 'Reduzida'}
            </div>
          </div>
        </div>

        {/* Clouds */}
        <div className="rounded-xl bg-slate-800/80 border border-slate-700/60 p-3.5 flex flex-col justify-between hover:border-slate-600 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Nuvens</span>
            <Cloud className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-slate-100">{weather.clouds.all}%</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {weather.clouds.all < 20 ? 'Ensolarado' : weather.clouds.all < 60 ? 'Parcial' : 'Nublado'}
            </div>
          </div>
        </div>

        {/* Sun Cycle */}
        <div className="rounded-xl bg-slate-800/80 border border-slate-700/60 p-3.5 flex flex-col justify-between hover:border-slate-600 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-1">
            <span className="text-xs font-medium">Sol</span>
            <div className="flex items-center gap-1 text-amber-400">
              <Sunrise className="w-3.5 h-3.5" />
              <Sunset className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
              <span>{sunrise}</span>
              <span className="text-slate-400">→</span>
              <span>{sunset}</span>
            </div>
            {/* Sun progress bar */}
            <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, daylightPercent))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
