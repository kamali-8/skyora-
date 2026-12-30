import type { WeatherCategory } from "@/types/weather";

export interface WeatherCodeInfo {
  label: string;
  shortLabel: string;
  category: WeatherCategory;
}

const WMO_WEATHER_CODES: Record<number, WeatherCodeInfo> = {
  0: { label: "Clear sky", shortLabel: "Clear", category: "sunny" },
  1: { label: "Mainly clear", shortLabel: "Mostly clear", category: "sunny" },
  2: { label: "Partly cloudy", shortLabel: "Partly cloudy", category: "partly-cloudy" },
  3: { label: "Overcast", shortLabel: "Overcast", category: "cloudy" },
  45: { label: "Fog", shortLabel: "Fog", category: "fog" },
  48: { label: "Depositing rime fog", shortLabel: "Rime fog", category: "fog" },
  51: { label: "Light drizzle", shortLabel: "Light drizzle", category: "drizzle" },
  53: { label: "Moderate drizzle", shortLabel: "Drizzle", category: "drizzle" },
  55: { label: "Dense drizzle", shortLabel: "Dense drizzle", category: "drizzle" },
  56: { label: "Light freezing drizzle", shortLabel: "Freezing drizzle", category: "drizzle" },
  57: { label: "Dense freezing drizzle", shortLabel: "Freezing drizzle", category: "drizzle" },
  61: { label: "Slight rain", shortLabel: "Light rain", category: "rain" },
  63: { label: "Moderate rain", shortLabel: "Rain", category: "rain" },
  65: { label: "Heavy rain", shortLabel: "Heavy rain", category: "rain" },
  66: { label: "Light freezing rain", shortLabel: "Freezing rain", category: "rain" },
  67: { label: "Heavy freezing rain", shortLabel: "Heavy freezing rain", category: "rain" },
  71: { label: "Slight snow fall", shortLabel: "Light snow", category: "snow" },
  73: { label: "Moderate snow fall", shortLabel: "Snow", category: "snow" },
  75: { label: "Heavy snow fall", shortLabel: "Heavy snow", category: "snow" },
  77: { label: "Snow grains", shortLabel: "Snow grains", category: "snow" },
  80: { label: "Slight rain showers", shortLabel: "Light showers", category: "rain" },
  81: { label: "Moderate rain showers", shortLabel: "Showers", category: "rain" },
  82: { label: "Violent rain showers", shortLabel: "Heavy showers", category: "rain" },
  85: { label: "Slight snow showers", shortLabel: "Snow showers", category: "snow" },
  86: { label: "Heavy snow showers", shortLabel: "Heavy snow", category: "snow" },
  95: { label: "Thunderstorm", shortLabel: "Thunderstorm", category: "thunderstorm" },
  96: { label: "Thunderstorm with slight hail", shortLabel: "Thunderstorm & hail", category: "thunderstorm" },
  99: { label: "Thunderstorm with heavy hail", shortLabel: "Severe thunderstorm", category: "thunderstorm" },
};

const UNAVAILABLE_INFO: WeatherCodeInfo = {
  label: "Unavailable",
  shortLabel: "Unavailable",
  category: "cloudy",
};

export function getWeatherCodeInfo(code: number | null | undefined): WeatherCodeInfo {
  if (code === null || code === undefined || !Number.isFinite(code)) {
    return UNAVAILABLE_INFO;
  }
  return WMO_WEATHER_CODES[code] ?? {
    label: `Condition (${code})`,
    shortLabel: "Unknown",
    category: "cloudy",
  };
}

export function getWeatherThemeClass(
  code: number | null | undefined,
  isDay: boolean | null | undefined
): string {
  if (isDay === false) {
    return "night";
  }

  const info = getWeatherCodeInfo(code);
  switch (info.category) {
    case "sunny":
      return "sunny";
    case "partly-cloudy":
    case "cloudy":
    case "fog":
      return "cloudy";
    case "drizzle":
    case "rain":
      return "rainy";
    case "snow":
      return "snowy";
    case "thunderstorm":
      return "thunderstorm";
    default:
      return "cloudy";
  }
}
