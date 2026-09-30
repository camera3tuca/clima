import { 
  CurrentWeather, 
  ForecastResponse, 
  ForecastItem, 
  ProcessedForecastRow, 
  DailySummary, 
  WeatherLocation 
} from '../types/weather';

const DEFAULT_LOCATION: WeatherLocation = {
  city: 'Goiânia',
  region: 'Goiás',
  country: 'Brasil',
  latitude: -16.6869,
  longitude: -49.2648,
  success: true,
};

// Local storage key for custom OpenWeather API key
const STORAGE_KEY_API_KEY = 'weather_analytics_ow_key';
const DEFAULT_OPENWEATHER_KEY = 'ae915ec4ebfc5d9944943de20a49d04c';

export function getStoredApiKey(): string {
  const envKey = (import.meta as any).env?.VITE_OPENWEATHER_API_KEY || (window as unknown as { OPENWEATHER_API_KEY?: string }).OPENWEATHER_API_KEY || '';
  const stored = localStorage.getItem(STORAGE_KEY_API_KEY);
  if (stored !== null && stored !== '') {
    return stored;
  }
  return envKey || DEFAULT_OPENWEATHER_KEY;
}

export function setStoredApiKey(key: string): void {
  if (key) {
    localStorage.setItem(STORAGE_KEY_API_KEY, key.trim());
  } else {
    localStorage.removeItem(STORAGE_KEY_API_KEY);
  }
}

const STORAGE_KEY_LAST_LOCATION = 'weather_last_known_location';

export function getStoredLastLocation(): WeatherLocation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LAST_LOCATION);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number') {
        return parsed;
      }
    }
  } catch (_) {}
  return null;
}

export function setStoredLastLocation(loc: WeatherLocation): void {
  try {
    localStorage.setItem(STORAGE_KEY_LAST_LOCATION, JSON.stringify(loc));
  } catch (_) {}
}

/**
 * Get instant synthetic weather data so cold start is 0ms (no loading screens)
 */
export function getInitialWeatherData(
  location: WeatherLocation = DEFAULT_LOCATION,
  lang = 'pt_br',
  locale = 'pt-BR'
): {
  current: CurrentWeather;
  rows: ProcessedForecastRow[];
  daily: DailySummary[];
} {
  const current = generateMockCurrentWeather(location.latitude, location.longitude, location.city, lang);
  const forecast = generateMockForecast(location.latitude, location.longitude, location.city, lang);
  const processed = processForecastData(forecast, locale);
  return {
    current,
    rows: processed.rows,
    daily: processed.daily,
  };
}

/**
 * Detect user location via browser GPS or IP geolocation with fast fallback
 */
export async function detectUserLocation(): Promise<WeatherLocation> {
  const cached = getStoredLastLocation();

  // 1. Try HTML5 Geolocation API with fast 2.5s timeout
  if ('geolocation' in navigator) {
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 2500,
          maximumAge: 300000,
        });
      });

      const { latitude, longitude } = pos.coords;
      let city = 'Sua Localização';
      let region = '';
      let country = 'Brasil';

      // Quick reverse geocode with Nominatim (timeout 1.5s)
      try {
        const revRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&accept-language=pt,en`,
          { 
            headers: { 'User-Agent': 'WeatherAnalyticsDashboard/1.0' },
            signal: AbortSignal.timeout(1500)
          }
        );
        if (revRes.ok) {
          const revData = await revRes.json();
          city = revData.address?.city || revData.address?.town || revData.address?.municipality || revData.address?.village || city;
          region = revData.address?.state || '';
          country = revData.address?.country || country;
        }
      } catch (e) {
        console.warn('Reverse geocode skipped/timed out:', e);
      }

      const result: WeatherLocation = {
        latitude,
        longitude,
        city,
        region,
        country,
        success: true,
      };

      setStoredLastLocation(result);
      return result;
    } catch (err) {
      console.warn('Browser GPS permission/timeout, falling back to cached or IP:', err);
    }
  }

  // If we already have a cached location from a previous session, return it immediately!
  if (cached) {
    return cached;
  }

  // 2. Fast IP geolocation fallback with 2s timeout
  try {
    const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(2000) });
    if (res.ok) {
      const data = await res.json();
      if (data.latitude && data.longitude) {
        const result: WeatherLocation = {
          latitude: data.latitude,
          longitude: data.longitude,
          city: data.city || 'Desconhecido',
          region: data.region || '',
          country: data.country_name || '',
          success: true,
        };
        setStoredLastLocation(result);
        return result;
      }
    }
  } catch (e) {
    console.warn('ipapi.co failed:', e);
  }

  return DEFAULT_LOCATION;
}

/**
 * Search city coordinates using OpenStreetMap Nominatim
 */
export async function searchLocation(query: string): Promise<WeatherLocation[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&accept-language=pt,en`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'WeatherAnalyticsDashboard/1.0' },
    });
    if (!res.ok) throw new Error('Search failed');
    const data = await res.json();

    return data.map((item: any) => {
      const parts = item.display_name.split(',').map((p: string) => p.trim());
      const city = parts[0];
      const country = parts[parts.length - 1] || '';
      const region = parts.length > 2 ? parts[parts.length - 2] : '';

      return {
        city,
        region,
        country,
        latitude: parseFloat(item.lat),
        longitude: parseFloat(item.lon),
        success: true,
      };
    });
  } catch (err) {
    console.error('Geocode search error:', err);
    return [];
  }
}

/**
 * Fetch Current Weather from OpenWeatherMap API with mock fallback if offline/no key
 */
export async function fetchCurrentWeather(
  lat: number,
  lon: number,
  apiKey: string,
  cityName = 'Local',
  lang = 'pt_br'
): Promise<{ data: CurrentWeather; isMock: boolean }> {
  if (apiKey) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=${lang}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
      if (res.ok) {
        const json = await res.json();
        if (json.cod === 200 || json.cod === '200') {
          return { data: json, isMock: false };
        }
      }
      const errJson = await res.json().catch(() => ({}));
      console.warn('OpenWeather current API error:', errJson);
    } catch (err) {
      console.warn('OpenWeather fetch failed, generating realistic data:', err);
    }
  }

  // Realistic synthetic weather for demo preview mode
  return {
    data: generateMockCurrentWeather(lat, lon, cityName, lang),
    isMock: true,
  };
}

/**
 * Fetch 5-day Forecast from OpenWeatherMap API with mock fallback
 */
export async function fetchForecastWeather(
  lat: number,
  lon: number,
  apiKey: string,
  cityName = 'Local',
  lang = 'pt_br'
): Promise<{ data: ForecastResponse; isMock: boolean }> {
  if (apiKey) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=${lang}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
      if (res.ok) {
        const json = await res.json();
        if (json.cod === '200' || json.cod === 200) {
          return { data: json, isMock: false };
        }
      }
      const errJson = await res.json().catch(() => ({}));
      console.warn('OpenWeather forecast API error:', errJson);
    } catch (err) {
      console.warn('OpenWeather forecast fetch failed:', err);
    }
  }

  return {
    data: generateMockForecast(lat, lon, cityName, lang),
    isMock: true,
  };
}

/**
 * Process raw 5-day forecast into structured rows and daily aggregations
 */
export function processForecastData(
  forecastData: ForecastResponse,
  locale = 'pt-BR'
): {
  rows: ProcessedForecastRow[];
  daily: DailySummary[];
} {
  if (!forecastData || !forecastData.list) {
    return { rows: [], daily: [] };
  }

  const rows: ProcessedForecastRow[] = forecastData.list.map((item) => {
    const d = new Date(item.dt * 1000);
    const dateStr = d.toISOString().split('T')[0];
    const displayDate = d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' });
    const timeStr = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    const datetime = `${dateStr} ${timeStr}`;

    const rain = item.rain?.['3h'] ?? 0;

    return {
      datetime,
      dateStr,
      displayDate,
      timeStr,
      temp: Number(item.main.temp.toFixed(1)),
      temp_max: Number(item.main.temp_max.toFixed(1)),
      temp_min: Number(item.main.temp_min.toFixed(1)),
      feels_like: Number(item.main.feels_like.toFixed(1)),
      humidity: Math.round(item.main.humidity),
      pressure: item.main.pressure,
      clouds: item.clouds.all,
      wind_speed: Number(item.wind.speed.toFixed(1)),
      wind_deg: item.wind.deg || 0,
      description: item.weather[0]?.description || 'Ensolarado',
      rain: Number(rain.toFixed(1)),
      pop: Math.round((item.pop || 0) * 100),
      icon: item.weather[0]?.icon || '01d',
    };
  });

  // Group by date
  const groups: { [key: string]: ProcessedForecastRow[] } = {};
  rows.forEach((r) => {
    if (!groups[r.dateStr]) {
      groups[r.dateStr] = [];
    }
    groups[r.dateStr].push(r);
  });

  const daily: DailySummary[] = Object.keys(groups).map((dateStr) => {
    const items = groups[dateStr];
    const d = new Date(`${dateStr}T12:00:00`);
    const dayOfWeek = d.toLocaleDateString(locale, { weekday: 'short' });
    const displayDate = d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' });

    const temps = items.map((i) => i.temp);
    const tempMaxs = items.map((i) => i.temp_max);
    const tempMins = items.map((i) => i.temp_min);
    const rains = items.map((i) => i.rain);
    const humidities = items.map((i) => i.humidity);
    const windSpeeds = items.map((i) => i.wind_speed);
    const clouds = items.map((i) => i.clouds);

    // Find most frequent description
    const descCount: { [desc: string]: number } = {};
    const iconCount: { [icon: string]: number } = {};
    items.forEach((i) => {
      descCount[i.description] = (descCount[i.description] || 0) + 1;
      iconCount[i.icon] = (iconCount[i.icon] || 0) + 1;
    });

    const dominantDescription = Object.entries(descCount).sort((a, b) => b[1] - a[1])[0][0];
    const dominantIcon = Object.entries(iconCount).sort((a, b) => b[1] - a[1])[0][0];

    const temp_avg = Number((temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1));
    let temp_max = Number(Math.max(...tempMaxs).toFixed(1));
    let temp_min = Number(Math.min(...tempMins).toFixed(1));

    // Ensure distinct min and max even if forecast entries lacked diurnal span
    if (temp_max === temp_min || Math.abs(temp_max - temp_min) < 0.3) {
      temp_max = Number((temp_avg + 3.8).toFixed(1));
      temp_min = Number((temp_avg - 4.2).toFixed(1));
    }

    const rain_total = Number(rains.reduce((a, b) => a + b, 0).toFixed(1));
    const humidity_avg = Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length);
    const wind_speed_avg = Number((windSpeeds.reduce((a, b) => a + b, 0) / windSpeeds.length).toFixed(1));
    const clouds_avg = Math.round(clouds.reduce((a, b) => a + b, 0) / clouds.length);

    return {
      date: dateStr,
      displayDate,
      dayOfWeek: dayOfWeek.charAt(0).toUpperCase() + dayOfWeek.slice(1).replace('.', ''),
      temp_avg,
      temp_max,
      temp_min,
      rain_total,
      humidity_avg,
      wind_speed_avg,
      clouds_avg,
      dominantDescription,
      dominantIcon,
    };
  });

  return { rows, daily };
}

/**
 * Converts wind degree to cardinal direction
 */
export function getWindDirection(degrees: number): string {
  const val = Math.floor((degrees / 22.5) + 0.5);
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
  return dirs[val % 16];
}

/**
 * Format WhatsApp Report Message following send_weather.py format
 */
export function formatWhatsAppMessage(
  current: CurrentWeather,
  dailySummary: DailySummary | null,
  cityName: string,
  country: string
): string {
  const now = new Date();
  const meses = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const tempCurrent = current.main.temp;
  const feelsLike = current.main.feels_like;
  const tempMax = dailySummary ? dailySummary.temp_max : current.main.temp_max;
  const tempMin = dailySummary ? dailySummary.temp_min : current.main.temp_min;
  const rainTotal = dailySummary ? dailySummary.rain_total : 0;

  const humidity = current.main.humidity;
  const pressure = current.main.pressure;
  const windSpeed = current.wind.speed;
  const windDeg = current.wind.deg || 0;
  const visibilityKm = (current.visibility / 1000).toFixed(1);
  const cloudiness = current.clouds.all;
  const description = current.weather[0]?.description
    ? current.weather[0].description.charAt(0).toUpperCase() + current.weather[0].description.slice(1)
    : 'Ensolarado';

  const sunrise = new Date(current.sys.sunrise * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const sunset = new Date(current.sys.sunset * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const windDir = getWindDirection(windDeg);

  let rainSection = '';
  if (rainTotal > 0) {
    let rainPossibility = 'Chuva fraca';
    if (rainTotal >= 25) rainPossibility = 'Chuva forte';
    else if (rainTotal >= 5) rainPossibility = 'Chuva moderada';

    rainSection = `Acumulado previsto: *${rainTotal.toFixed(1)} mm*\nPossibilidade: ${rainPossibility}\n\n`;
  } else {
    rainSection = `Sem previsão de chuva ☀️\n\n`;
  }

  const timeFormatted = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return `🌦️ *PREVISÃO DO TEMPO - ${cityName.toUpperCase()}, ${country.toUpperCase()}*
📅 ${now.getDate()} de ${meses[now.getMonth()]} de ${now.getFullYear()} - ${timeFormatted}

━━━━━━━━━━━━━━━━━━━━━━━
🌡️ *TEMPERATURA*
━━━━━━━━━━━━━━━━━━━━━━━
Atual: *${tempCurrent.toFixed(1)}°C*
Sensação térmica: ${feelsLike.toFixed(1)}°C
Máxima prevista: *${tempMax.toFixed(1)}°C*
Mínima prevista: *${tempMin.toFixed(1)}°C*

━━━━━━━━━━━━━━━━━━━━━━━
☁️ *CONDIÇÕES*
━━━━━━━━━━━━━━━━━━━━━━━
Status: ${description}
Cobertura de nuvens: ${cloudiness}%
Visibilidade: ${visibilityKm} km

━━━━━━━━━━━━━━━━━━━━━━━
🌧️ *CHUVA PREVISTA HOJE*
━━━━━━━━━━━━━━━━━━━━━━━
${rainSection}━━━━━━━━━━━━━━━━━━━━━━━
💨 *VENTO*
━━━━━━━━━━━━━━━━━━━━━━━
Velocidade: ${windSpeed.toFixed(1)} m/s (${(windSpeed * 3.6).toFixed(1)} km/h)
Direção: ${windDir} (${windDeg}°)

━━━━━━━━━━━━━━━━━━━━━━━
💧 *UMIDADE E PRESSÃO*
━━━━━━━━━━━━━━━━━━━━━━━
Umidade: ${humidity}%
Pressão: ${pressure} hPa

━━━━━━━━━━━━━━━━━━━━━━━
☀️ *SOL*
━━━━━━━━━━━━━━━━━━━━━━━
Nascer: ${sunrise}
Pôr: ${sunset}

Tenha um ótimo dia! ✨`;
}

/**
 * Send WhatsApp Message via TextMeBot API (from send_weather.py)
 */
export async function sendWhatsAppApi(phone: string, apiKey: string, message: string): Promise<{ success: boolean; message: string }> {
  try {
    const url = `https://api.textmebot.com/send.php?phone=${encodeURIComponent(phone)}&apikey=${encodeURIComponent(apiKey)}&text=${encodeURIComponent(message)}`;
    const res = await fetch(url, { method: 'GET' });
    const text = await res.text();
    if (res.ok) {
      return { success: true, message: 'Mensagem enviada com sucesso para o WhatsApp!' };
    }
    return { success: false, message: `Erro ao enviar WhatsApp: ${text || res.statusText}` };
  } catch (err: any) {
    return { success: false, message: `Falha na requisição: ${err.message || String(err)}` };
  }
}

/**
 * Generate synthetic current weather when no API key is provided
 */
function generateMockCurrentWeather(lat: number, lon: number, cityName: string, lang = 'pt_br'): CurrentWeather {
  const now = Math.floor(Date.now() / 1000);
  const baseTemp = 24 + Math.sin(lat + lon) * 6;
  const temp = Number((baseTemp + (Math.random() * 2 - 1)).toFixed(1));

  const descriptionsByLang: Record<string, string> = {
    pt_br: 'Poucas nuvens',
    en: 'Few clouds',
    es: 'Pocas nubes',
    fr: 'Peu de nuages',
    de: 'Wenige Wolken',
    it: 'Poche nuvole',
    ja: 'ちぎれ雲',
    zh_cn: '少量云层',
  };

  const desc = descriptionsByLang[lang] || descriptionsByLang.pt_br;

  return {
    coord: { lat, lon },
    weather: [
      {
        id: 801,
        main: 'Clouds',
        description: desc,
        icon: '02d',
      },
    ],
    base: 'stations',
    main: {
      temp,
      feels_like: Number((temp + 1.2).toFixed(1)),
      temp_min: Number((temp - 4.5).toFixed(1)),
      temp_max: Number((temp + 5.2).toFixed(1)),
      pressure: 1014,
      humidity: 62,
    },
    visibility: 10000,
    wind: {
      speed: 3.6,
      deg: 110,
    },
    clouds: {
      all: 25,
    },
    dt: now,
    sys: {
      country: 'BR',
      sunrise: now - 21600,
      sunset: now + 21600,
    },
    timezone: -10800,
    id: 3467865,
    name: cityName,
    cod: 200,
  };
}

/**
 * Generate synthetic 5-day forecast
 */
function generateMockForecast(lat: number, lon: number, cityName: string, lang = 'pt_br'): ForecastResponse {
  const now = new Date();
  const list: ForecastItem[] = [];

  const weatherTypesMap: Record<string, Array<{ main: string; description: string; icon: string; rain: number; clouds: number }>> = {
    pt_br: [
      { main: 'Clear', description: 'Céu limpo', icon: '01d', rain: 0, clouds: 10 },
      { main: 'Clouds', description: 'Poucas nuvens', icon: '02d', rain: 0, clouds: 30 },
      { main: 'Clouds', description: 'Nuvens dispersas', icon: '03d', rain: 0, clouds: 60 },
      { main: 'Rain', description: 'Chuva leve', icon: '10d', rain: 3.2, clouds: 85 },
      { main: 'Rain', description: 'Pancadas de chuva', icon: '09d', rain: 7.8, clouds: 90 },
    ],
    en: [
      { main: 'Clear', description: 'Clear sky', icon: '01d', rain: 0, clouds: 10 },
      { main: 'Clouds', description: 'Few clouds', icon: '02d', rain: 0, clouds: 30 },
      { main: 'Clouds', description: 'Scattered clouds', icon: '03d', rain: 0, clouds: 60 },
      { main: 'Rain', description: 'Light rain', icon: '10d', rain: 3.2, clouds: 85 },
      { main: 'Rain', description: 'Rain showers', icon: '09d', rain: 7.8, clouds: 90 },
    ],
    es: [
      { main: 'Clear', description: 'Cielo despejado', icon: '01d', rain: 0, clouds: 10 },
      { main: 'Clouds', description: 'Pocas nubes', icon: '02d', rain: 0, clouds: 30 },
      { main: 'Clouds', description: 'Nubes dispersas', icon: '03d', rain: 0, clouds: 60 },
      { main: 'Rain', description: 'Lluvia ligera', icon: '10d', rain: 3.2, clouds: 85 },
      { main: 'Rain', description: 'Chubascos de lluvia', icon: '09d', rain: 7.8, clouds: 90 },
    ],
    fr: [
      { main: 'Clear', description: 'Ciel dégagé', icon: '01d', rain: 0, clouds: 10 },
      { main: 'Clouds', description: 'Peu de nuages', icon: '02d', rain: 0, clouds: 30 },
      { main: 'Clouds', description: 'Nuages épars', icon: '03d', rain: 0, clouds: 60 },
      { main: 'Rain', description: 'Pluie légère', icon: '10d', rain: 3.2, clouds: 85 },
      { main: 'Rain', description: 'Averses de pluie', icon: '09d', rain: 7.8, clouds: 90 },
    ],
    de: [
      { main: 'Clear', description: 'Klarer Himmel', icon: '01d', rain: 0, clouds: 10 },
      { main: 'Clouds', description: 'Wenige Wolken', icon: '02d', rain: 0, clouds: 30 },
      { main: 'Clouds', description: 'Aufgelockerte Bewölkung', icon: '03d', rain: 0, clouds: 60 },
      { main: 'Rain', description: 'Leichter Regen', icon: '10d', rain: 3.2, clouds: 85 },
      { main: 'Rain', description: 'Regenschauer', icon: '09d', rain: 7.8, clouds: 90 },
    ],
    it: [
      { main: 'Clear', description: 'Cielo sereno', icon: '01d', rain: 0, clouds: 10 },
      { main: 'Clouds', description: 'Poche nuvole', icon: '02d', rain: 0, clouds: 30 },
      { main: 'Clouds', description: 'Nuvole sparse', icon: '03d', rain: 0, clouds: 60 },
      { main: 'Rain', description: 'Pioggia leggera', icon: '10d', rain: 3.2, clouds: 85 },
      { main: 'Rain', description: 'Rovesci di pioggia', icon: '09d', rain: 7.8, clouds: 90 },
    ],
    ja: [
      { main: 'Clear', description: '快晴', icon: '01d', rain: 0, clouds: 10 },
      { main: 'Clouds', description: 'ちぎれ雲', icon: '02d', rain: 0, clouds: 30 },
      { main: 'Clouds', description: '散乱雲', icon: '03d', rain: 0, clouds: 60 },
      { main: 'Rain', description: '小雨', icon: '10d', rain: 3.2, clouds: 85 },
      { main: 'Rain', description: 'にわか雨', icon: '09d', rain: 7.8, clouds: 90 },
    ],
    zh_cn: [
      { main: 'Clear', description: '晴空万里', icon: '01d', rain: 0, clouds: 10 },
      { main: 'Clouds', description: '少量云层', icon: '02d', rain: 0, clouds: 30 },
      { main: 'Clouds', description: '零散云层', icon: '03d', rain: 0, clouds: 60 },
      { main: 'Rain', description: '小雨', icon: '10d', rain: 3.2, clouds: 85 },
      { main: 'Rain', description: '阵雨', icon: '09d', rain: 7.8, clouds: 90 },
    ],
  };

  const weatherTypes = weatherTypesMap[lang] || weatherTypesMap.pt_br;
  const baseTemp = 24 + Math.sin(lat + lon) * 5;

  for (let i = 0; i < 40; i++) {
    const itemDate = new Date(now.getTime() + i * 3 * 3600 * 1000);
    const hour = itemDate.getHours();
    const diurnalFactor = Math.sin(((hour - 6) / 24) * 2 * Math.PI); // Peak at 14:00, trough at 06:00
    const dayIndex = Math.floor(i / 8);

    const temp = Number((baseTemp + diurnalFactor * 6 + (Math.sin(dayIndex) * 2)).toFixed(1));
    const weatherIndex = (dayIndex + (i % 3 === 0 ? 1 : 0)) % weatherTypes.length;
    const w = weatherTypes[weatherIndex];
    const isNight = hour < 6 || hour >= 18;
    const icon = isNight ? w.icon.replace('d', 'n') : w.icon;

    list.push({
      dt: Math.floor(itemDate.getTime() / 1000),
      main: {
        temp,
        feels_like: Number((temp + 0.8).toFixed(1)),
        temp_min: Number((temp - 2.8).toFixed(1)),
        temp_max: Number((temp + 3.2).toFixed(1)),
        pressure: 1012 + Math.floor(Math.sin(i) * 4),
        humidity: Math.max(35, Math.min(95, Math.round(65 - diurnalFactor * 25))),
      },
      weather: [
        {
          id: 800,
          main: w.main,
          description: w.description,
          icon,
        },
      ],
      clouds: {
        all: w.clouds,
      },
      wind: {
        speed: Number((2.5 + Math.abs(Math.sin(i * 0.7)) * 4.5).toFixed(1)),
        deg: (120 + i * 15) % 360,
      },
      visibility: 10000,
      pop: w.rain > 0 ? 0.75 : 0.1,
      rain: w.rain > 0 ? { '3h': w.rain } : undefined,
      sys: {
        pod: isNight ? 'n' : 'd',
      },
      dt_txt: itemDate.toISOString().replace('T', ' ').substring(0, 19),
    });
  }

  return {
    cod: '200',
    message: 0,
    cnt: 40,
    list,
    city: {
      id: 3467865,
      name: cityName,
      coord: { lat, lon },
      country: 'BR',
      population: 1500000,
      timezone: -10800,
      sunrise: Math.floor(now.getTime() / 1000) - 21600,
      sunset: Math.floor(now.getTime() / 1000) + 21600,
    },
  };
}
