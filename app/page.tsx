import { WeatherDashboard } from "@/components/WeatherDashboard";
import {
  fetchWeatherForecast,
  getCachedWeatherForecast,
} from "@/services/weather";
import type { LocationResult, WeatherData } from "@/types/weather";

export const dynamic = "force-dynamic";

const DEFAULT_LOCATION: LocationResult = {
  id: 2643743,
  name: "London",
  latitude: 51.50853,
  longitude: -0.12574,
  timezone: "Europe/London",
  country: "United Kingdom",
  countryCode: "GB",
  admin1: "England",
};

const SSR_FETCH_TIMEOUT_MS = 1800;

async function getInitialForecast(): Promise<WeatherData | null> {
  const cached = getCachedWeatherForecast(DEFAULT_LOCATION);
  if (cached) {
    return cached;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SSR_FETCH_TIMEOUT_MS);

  try {
    return await fetchWeatherForecast(DEFAULT_LOCATION, controller.signal);
  } catch {
    // Fall back to client-side fetch if Open-Meteo is slow or unreachable on SSR
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export default async function HomePage() {
  const initialData = await getInitialForecast();

  return (
    <WeatherDashboard
      defaultLocation={DEFAULT_LOCATION}
      initialData={initialData}
    />
  );
}
