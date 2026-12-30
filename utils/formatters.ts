import type { LocationResult } from "@/types/weather";

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAY_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/**
 * Formats an Open-Meteo local ISO timestamp (YYYY-MM-DDTHH:mm)
 * without converting through the browser's local timezone.
 */
export function formatLocalTime(isoLocal: string | null | undefined): string {
  if (!isoLocal || !isoLocal.includes("T")) {
    return "Unavailable";
  }
  const [, timePart] = isoLocal.split("T");
  if (!timePart) {
    return "Unavailable";
  }
  const [hourStr, minuteStr] = timePart.split(":");
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return "Unavailable";
  }
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${String(minute).padStart(2, "0")} ${suffix}`;
}

/**
 * Formats an hourly slot time like "2 PM", or "Now" if flagged as the current hour.
 */
export function formatHourlyLabel(isoLocal: string, isCurrentHour: boolean): string {
  if (isCurrentHour) {
    return "Now";
  }
  if (!isoLocal.includes("T")) {
    return "Unavailable";
  }
  const [, timePart] = isoLocal.split("T");
  const hour = Number(timePart?.split(":")[0]);
  if (!Number.isFinite(hour)) {
    return "Unavailable";
  }
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour} ${suffix}`;
}

/**
 * Formats an Open-Meteo YYYY-MM-DD date string deterministically using UTC day math.
 */
export function formatForecastDay(
  dateStr: string | null | undefined,
  index: number
): { dayLabel: string; dateLabel: string; fullDay: string } {
  if (!dateStr) {
    return { dayLabel: "Unavailable", dateLabel: "", fullDay: "Unavailable" };
  }
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return { dayLabel: "Unavailable", dateLabel: "", fullDay: "Unavailable" };
  }
  const [year, month, day] = parts;
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const weekdayIdx = utcDate.getUTCDay();
  const monthLabel = MONTH_SHORT[month - 1] ?? "";
  const fullDay = WEEKDAY_LONG[weekdayIdx] ?? "Unavailable";
  const dayLabel = index === 0 ? "Today" : index === 1 ? "Tomorrow" : WEEKDAY_SHORT[weekdayIdx] ?? "Unavailable";
  return {
    dayLabel,
    dateLabel: `${monthLabel} ${day}`,
    fullDay,
  };
}

/**
 * Formats the live current date and time inside the selected city's IANA timezone.
 */
export function formatCityDateTime(date: Date, timezone: string): {
  dateText: string;
  timeText: string;
} {
  try {
    const dateFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "long",
      month: "long",
      day: "numeric",
    });
    const timeFormatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return {
      dateText: dateFormatter.format(date),
      timeText: timeFormatter.format(date),
    };
  } catch {
    return {
      dateText: date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
      timeText: date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
    };
  }
}

export function formatCompassDirection(degrees: number | null | undefined): string {
  if (degrees === null || degrees === undefined || !Number.isFinite(degrees)) {
    return "Unavailable";
  }
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const normalized = ((degrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return directions[idx];
}

export function formatWindSpeed(kmh: number | null | undefined): string {
  if (kmh === null || kmh === undefined || !Number.isFinite(kmh)) {
    return "Unavailable";
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatHumidity(percent: number | null | undefined): string {
  if (percent === null || percent === undefined || !Number.isFinite(percent)) {
    return "Unavailable";
  }
  return `${Math.round(percent)}%`;
}

export function formatPressure(hpa: number | null | undefined): string {
  if (hpa === null || hpa === undefined || !Number.isFinite(hpa)) {
    return "Unavailable";
  }
  return `${Math.round(hpa)} hPa`;
}

export function formatCloudCover(percent: number | null | undefined): string {
  if (percent === null || percent === undefined || !Number.isFinite(percent)) {
    return "Unavailable";
  }
  return `${Math.round(percent)}%`;
}

export function formatPrecipitationAmount(mm: number | null | undefined): string {
  if (mm === null || mm === undefined || !Number.isFinite(mm)) {
    return "Unavailable";
  }
  return `${Number(mm.toFixed(1))} mm`;
}

export function formatRainProbability(percent: number | null | undefined): string {
  if (percent === null || percent === undefined || !Number.isFinite(percent)) {
    return "Unavailable";
  }
  return `${Math.round(percent)}%`;
}

export function getUvCategory(uv: number | null | undefined): string {
  if (uv === null || uv === undefined || !Number.isFinite(uv)) {
    return "Unavailable";
  }
  if (uv < 3) return "Low";
  if (uv < 6) return "Moderate";
  if (uv < 8) return "High";
  if (uv < 11) return "Very high";
  return "Extreme";
}

export function formatUvIndex(uv: number | null | undefined): string {
  if (uv === null || uv === undefined || !Number.isFinite(uv)) {
    return "Unavailable";
  }
  return Number(uv.toFixed(1)).toString();
}

export function formatLocationSubtitle(location: LocationResult): string {
  const parts: string[] = [];
  if (location.admin1 && location.admin1.toLowerCase() !== location.name.toLowerCase()) {
    parts.push(location.admin1);
  }
  if (location.country) {
    parts.push(location.country);
  }
  return parts.join(", ");
}

export function formatLastUpdated(isoUtc: string, timezone: string): string {
  try {
    const parsed = new Date(isoUtc);
    if (Number.isNaN(parsed.getTime())) {
      return "Unavailable";
    }
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(parsed);
  } catch {
    return "Unavailable";
  }
}
