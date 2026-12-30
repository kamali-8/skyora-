import type {
  DailyForecastItem,
  HourlyForecastItem,
  LocationResult,
  OpenMeteoForecastResponse,
  WeatherData,
} from "@/types/weather";

const FORECAST_API_URL = "https://api.open-meteo.com/v1/forecast";
const FORECAST_CACHE_TTL_MS = 5 * 60 * 1000;
const FORECAST_CACHE_MAX_SIZE = 40;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const forecastCache = new Map<string, CacheEntry<WeatherData>>();

function getLocationCacheKey(location: LocationResult): string {
  return `${location.latitude.toFixed(2)},${location.longitude.toFixed(2)},${location.timezone || "auto"}`;
}

function setBoundedForecastCache(key: string, value: WeatherData): void {
  if (forecastCache.has(key)) {
    forecastCache.delete(key);
  } else if (forecastCache.size >= FORECAST_CACHE_MAX_SIZE) {
    const oldestKey = forecastCache.keys().next().value;
    if (oldestKey !== undefined) {
      forecastCache.delete(oldestKey);
    }
  }
  forecastCache.set(key, {
    value,
    expiresAt: Date.now() + FORECAST_CACHE_TTL_MS,
  });
}

export function getCachedWeatherForecast(location: LocationResult): WeatherData | null {
  const key = getLocationCacheKey(location);
  const entry = forecastCache.get(key);
  if (!entry) {
    return null;
  }
  if (Date.now() > entry.expiresAt) {
    forecastCache.delete(key);
    return null;
  }
  // Preserve requested location display metadata if matched by coordinates
  return {
    ...entry.value,
    location: {
      ...location,
      timezone: entry.value.timezone,
    },
  };
}

function toFiniteNumber(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  return value;
}

function toBooleanFlag(value: unknown): boolean | null {
  if (value === 1 || value === true) return true;
  if (value === 0 || value === false) return false;
  return null;
}

function toStringOrNull(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }
  return value.trim();
}

function getArrayNumber(arr: Array<number | null> | undefined, index: number): number | null {
  if (!Array.isArray(arr) || index < 0 || index >= arr.length) {
    return null;
  }
  return toFiniteNumber(arr[index]);
}

function getArrayString(arr: Array<string | null> | undefined, index: number): string | null {
  if (!Array.isArray(arr) || index < 0 || index >= arr.length) {
    return null;
  }
  return toStringOrNull(arr[index]);
}

function getHourPrefix(isoLocal: string | null): string | null {
  if (!isoLocal || !isoLocal.includes("T")) {
    return null;
  }
  return isoLocal.slice(0, 13);
}

export async function fetchWeatherForecast(
  location: LocationResult,
  signal?: AbortSignal,
  options?: { bypassCache?: boolean }
): Promise<WeatherData> {
  const cacheKey = getLocationCacheKey(location);
  if (!options?.bypassCache) {
    const cached = getCachedWeatherForecast(location);
    if (cached) {
      return cached;
    }
  }

  const url = new URL(FORECAST_API_URL);
  url.searchParams.set("latitude", String(location.latitude));
  url.searchParams.set("longitude", String(location.longitude));
  url.searchParams.set(
    "current",
    [
      "temperature_2m",
      "apparent_temperature",
      "weather_code",
      "relative_humidity_2m",
      "wind_speed_10m",
      "wind_direction_10m",
      "pressure_msl",
      "cloud_cover",
      "precipitation",
      "is_day",
    ].join(",")
  );
  url.searchParams.set(
    "hourly",
    [
      "temperature_2m",
      "weather_code",
      "precipitation_probability",
      "wind_speed_10m",
      "is_day",
    ].join(",")
  );
  url.searchParams.set(
    "daily",
    [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_probability_max",
      "sunrise",
      "sunset",
      "uv_index_max",
    ].join(",")
  );
  url.searchParams.set("temperature_unit", "celsius");
  url.searchParams.set("wind_speed_unit", "kmh");
  url.searchParams.set("precipitation_unit", "mm");
  url.searchParams.set("timezone", location.timezone || "auto");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("forecast_hours", "24");

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method: "GET",
      signal,
      headers: {
        Accept: "application/json",
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }
    throw new Error("Unable to reach the weather forecast service. Check your connection and try again.");
  }

  if (!response.ok) {
    throw new Error(`Weather forecast request failed (HTTP ${response.status}). Please try again.`);
  }

  let data: OpenMeteoForecastResponse;
  try {
    data = (await response.json()) as OpenMeteoForecastResponse;
  } catch {
    throw new Error("Received an unreadable response from the weather forecast service.");
  }

  if (data.error) {
    throw new Error(data.reason || "Weather service reported an error for this location.");
  }

  if (!data.current || typeof data.current !== "object") {
    throw new Error("Weather response is missing current forecast data.");
  }

  const resolvedTimezone =
    typeof data.timezone === "string" && data.timezone.trim()
      ? data.timezone.trim()
      : location.timezone !== "auto"
      ? location.timezone
      : "UTC";

  const currentTime = toStringOrNull(data.current.time);
  const currentHourPrefix = getHourPrefix(currentTime);

  const hourlyTimes = Array.isArray(data.hourly?.time) ? data.hourly.time : [];
  let startIndex = 0;
  if (currentHourPrefix) {
    const matchIndex = hourlyTimes.findIndex((t) => getHourPrefix(t) === currentHourPrefix);
    if (matchIndex >= 0) {
      startIndex = matchIndex;
    }
  }

  const hourly: HourlyForecastItem[] = hourlyTimes
    .slice(startIndex, startIndex + 24)
    .map((time, offset) => {
      const idx = startIndex + offset;
      return {
        time,
        temperature: getArrayNumber(data.hourly?.temperature_2m, idx),
        weatherCode: getArrayNumber(data.hourly?.weather_code, idx),
        rainProbability: getArrayNumber(data.hourly?.precipitation_probability, idx),
        windSpeed: getArrayNumber(data.hourly?.wind_speed_10m, idx),
        isDay: toBooleanFlag(data.hourly?.is_day?.[idx]),
        isCurrentHour: offset === 0 && currentHourPrefix !== null && getHourPrefix(time) === currentHourPrefix,
      };
    });

  const dailyTimes = Array.isArray(data.daily?.time) ? data.daily.time : [];
  const daily: DailyForecastItem[] = dailyTimes.slice(0, 7).map((date, idx) => ({
    date,
    weatherCode: getArrayNumber(data.daily?.weather_code, idx),
    tempMax: getArrayNumber(data.daily?.temperature_2m_max, idx),
    tempMin: getArrayNumber(data.daily?.temperature_2m_min, idx),
    rainProbability: getArrayNumber(data.daily?.precipitation_probability_max, idx),
    sunrise: getArrayString(data.daily?.sunrise, idx),
    sunset: getArrayString(data.daily?.sunset, idx),
    uvIndexMax: getArrayNumber(data.daily?.uv_index_max, idx),
  }));

  const result: WeatherData = {
    location: {
      ...location,
      timezone: resolvedTimezone,
    },
    timezone: resolvedTimezone,
    timezoneAbbreviation: toStringOrNull(data.timezone_abbreviation),
    utcOffsetSeconds: toFiniteNumber(data.utc_offset_seconds),
    fetchedAt: new Date().toISOString(),
    current: {
      time: currentTime,
      temperature: toFiniteNumber(data.current.temperature_2m),
      feelsLike: toFiniteNumber(data.current.apparent_temperature),
      weatherCode: toFiniteNumber(data.current.weather_code),
      relativeHumidity: toFiniteNumber(data.current.relative_humidity_2m),
      windSpeed: toFiniteNumber(data.current.wind_speed_10m),
      windDirection: toFiniteNumber(data.current.wind_direction_10m),
      pressure: toFiniteNumber(data.current.pressure_msl),
      cloudCover: toFiniteNumber(data.current.cloud_cover),
      precipitation: toFiniteNumber(data.current.precipitation),
      isDay: toBooleanFlag(data.current.is_day),
    },
    hourly,
    daily,
  };

  setBoundedForecastCache(cacheKey, result);
  return result;
}
