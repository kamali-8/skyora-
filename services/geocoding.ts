import type {
  LocationResult,
  OpenMeteoGeocodingItem,
  OpenMeteoGeocodingResponse,
} from "@/types/weather";

const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";

function normalizeLocation(item: OpenMeteoGeocodingItem): LocationResult | null {
  if (
    typeof item.id !== "number" ||
    typeof item.name !== "string" ||
    !item.name.trim() ||
    typeof item.latitude !== "number" ||
    !Number.isFinite(item.latitude) ||
    typeof item.longitude !== "number" ||
    !Number.isFinite(item.longitude)
  ) {
    return null;
  }

  return {
    id: item.id,
    name: item.name.trim(),
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: typeof item.timezone === "string" && item.timezone.trim() ? item.timezone.trim() : "auto",
    country: typeof item.country === "string" && item.country.trim() ? item.country.trim() : "Unknown region",
    countryCode: typeof item.country_code === "string" ? item.country_code : undefined,
    admin1: typeof item.admin1 === "string" && item.admin1.trim() ? item.admin1.trim() : undefined,
    admin2: typeof item.admin2 === "string" && item.admin2.trim() ? item.admin2.trim() : undefined,
    elevation: typeof item.elevation === "number" && Number.isFinite(item.elevation) ? item.elevation : undefined,
    population: typeof item.population === "number" && Number.isFinite(item.population) ? item.population : undefined,
  };
}

export async function searchLocations(
  query: string,
  signal?: AbortSignal
): Promise<LocationResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const url = new URL(GEOCODING_API_URL);
  url.searchParams.set("name", trimmed);
  url.searchParams.set("count", "8");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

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
    throw new Error("Unable to reach the location search service. Check your connection and try again.");
  }

  if (!response.ok) {
    throw new Error(`Location search failed (HTTP ${response.status}). Please try again.`);
  }

  let data: OpenMeteoGeocodingResponse;
  try {
    data = (await response.json()) as OpenMeteoGeocodingResponse;
  } catch {
    throw new Error("Received an unexpected response while searching for locations.");
  }

  if (data.error) {
    throw new Error(data.reason || "Location search returned an error.");
  }

  if (!Array.isArray(data.results)) {
    return [];
  }

  const seen = new Set<string>();
  const locations: LocationResult[] = [];

  for (const item of data.results) {
    const normalized = normalizeLocation(item);
    if (!normalized) continue;
    const dedupeKey = `${normalized.name.toLowerCase()}|${(normalized.admin1 ?? "").toLowerCase()}|${normalized.country.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    locations.push(normalized);
  }

  return locations;
}
