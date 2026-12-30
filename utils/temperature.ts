import type { TemperatureUnit } from "@/types/weather";

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function convertTemperature(
  celsius: number | null | undefined,
  unit: TemperatureUnit
): number | null {
  if (celsius === null || celsius === undefined || !Number.isFinite(celsius)) {
    return null;
  }
  return unit === "fahrenheit" ? celsiusToFahrenheit(celsius) : celsius;
}

export function formatTemperature(
  celsius: number | null | undefined,
  unit: TemperatureUnit,
  options?: { showUnit?: boolean; decimals?: number }
): string {
  const converted = convertTemperature(celsius, unit);
  if (converted === null) {
    return "Unavailable";
  }
  const decimals = options?.decimals ?? 0;
  const rounded = decimals === 0 ? Math.round(converted) : Number(converted.toFixed(decimals));
  const displayNumber = Object.is(rounded, -0) ? 0 : rounded;
  if (options?.showUnit) {
    return `${displayNumber}°${unit === "fahrenheit" ? "F" : "C"}`;
  }
  return `${displayNumber}°`;
}
