export interface WeatherLocation {
  city: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  success: boolean;
}

export interface CurrentWeather {
  coord: { lon: number; lat: number };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
    sea_level?: number;
    grnd_level?: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  clouds: {
    all: number;
  };
  rain?: {
    '1h'?: number;
    '3h'?: number;
  };
  dt: number;
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

export interface ForecastItem {
  dt: number;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    sea_level?: number;
    grnd_level?: number;
    humidity: number;
    temp_kf?: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  clouds: {
    all: number;
  };
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  visibility: number;
  pop: number;
  rain?: {
    '3h': number;
  };
  sys: {
    pod: string;
  };
  dt_txt: string;
}

export interface ForecastResponse {
  cod: string;
  message: number;
  cnt: number;
  list: ForecastItem[];
  city: {
    id: number;
    name: string;
    coord: {
      lat: number;
      lon: number;
    };
    country: string;
    population: number;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
}

export interface ProcessedForecastRow {
  datetime: string;
  dateStr: string;
  displayDate: string;
  timeStr: string;
  temp: number;
  temp_max: number;
  temp_min: number;
  feels_like: number;
  humidity: number;
  pressure: number;
  clouds: number;
  wind_speed: number;
  wind_deg: number;
  description: string;
  rain: number;
  pop: number;
  icon: string;
}

export interface DailySummary {
  date: string;
  displayDate: string;
  dayOfWeek: string;
  temp_avg: number;
  temp_max: number;
  temp_min: number;
  rain_total: number;
  humidity_avg: number;
  wind_speed_avg: number;
  clouds_avg: number;
  dominantDescription: string;
  dominantIcon: string;
}
