export type TemperatureUnit = "celsius" | "fahrenheit";

export type WeatherCategory =
  | "sunny"
  | "partly-cloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "thunderstorm";

export interface LocationResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
  country: string;
  countryCode?: string;
  admin1?: string;
  admin2?: string;
  elevation?: number;
  population?: number;
}

export interface CurrentWeatherData {
  time: string | null;
  temperature: number | null;
  feelsLike: number | null;
  weatherCode: number | null;
  relativeHumidity: number | null;
  windSpeed: number | null;
  windDirection: number | null;
  pressure: number | null;
  cloudCover: number | null;
  precipitation: number | null;
  isDay: boolean | null;
}

export interface HourlyForecastItem {
  time: string;
  temperature: number | null;
  weatherCode: number | null;
  rainProbability: number | null;
  windSpeed: number | null;
  isDay: boolean | null;
  isCurrentHour: boolean;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number | null;
  tempMax: number | null;
  tempMin: number | null;
  rainProbability: number | null;
  sunrise: string | null;
  sunset: string | null;
  uvIndexMax: number | null;
}

export interface WeatherData {
  location: LocationResult;
  timezone: string;
  timezoneAbbreviation: string | null;
  utcOffsetSeconds: number | null;
  fetchedAt: string;
  current: CurrentWeatherData;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
}

export interface OpenMeteoGeocodingItem {
  id?: number;
  name?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  country?: string;
  country_code?: string;
  admin1?: string;
  admin2?: string;
  elevation?: number;
  population?: number;
}

export interface OpenMeteoGeocodingResponse {
  results?: OpenMeteoGeocodingItem[];
  error?: boolean;
  reason?: string;
}

export interface OpenMeteoForecastResponse {
  latitude?: number;
  longitude?: number;
  utc_offset_seconds?: number;
  timezone?: string;
  timezone_abbreviation?: string;
  error?: boolean;
  reason?: string;
  current?: {
    time?: string;
    temperature_2m?: number | null;
    apparent_temperature?: number | null;
    weather_code?: number | null;
    relative_humidity_2m?: number | null;
    wind_speed_10m?: number | null;
    wind_direction_10m?: number | null;
    pressure_msl?: number | null;
    cloud_cover?: number | null;
    precipitation?: number | null;
    is_day?: number | null;
  };
  hourly?: {
    time?: string[];
    temperature_2m?: Array<number | null>;
    weather_code?: Array<number | null>;
    precipitation_probability?: Array<number | null>;
    wind_speed_10m?: Array<number | null>;
    is_day?: Array<number | null>;
  };
  daily?: {
    time?: string[];
    weather_code?: Array<number | null>;
    temperature_2m_max?: Array<number | null>;
    temperature_2m_min?: Array<number | null>;
    precipitation_probability_max?: Array<number | null>;
    sunrise?: Array<string | null>;
    sunset?: Array<string | null>;
    uv_index_max?: Array<number | null>;
  };
}
