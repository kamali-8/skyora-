import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  HelpCircle,
  Moon,
  Sun,
} from "lucide-react";
import { getWeatherCodeInfo } from "@/utils/weatherCodes";

interface WeatherIconProps {
  code: number | null | undefined;
  isDay?: boolean | null;
  className?: string;
  strokeWidth?: number;
  monochrome?: boolean;
}

export function WeatherIcon({
  code,
  isDay = true,
  className = "h-6 w-6",
  strokeWidth = 1.75,
  monochrome = false,
}: WeatherIconProps) {
  if (code === null || code === undefined || !Number.isFinite(code)) {
    return (
      <HelpCircle
        className={`${className} ${monochrome ? "" : "text-slate-400 dark:text-slate-500"}`}
        strokeWidth={strokeWidth}
        aria-hidden="true"
      />
    );
  }

  const info = getWeatherCodeInfo(code);
  const night = isDay === false;

  switch (info.category) {
    case "sunny":
      return night ? (
        <Moon
          className={`${className} ${monochrome ? "" : "text-sky-300 dark:text-sky-200"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      ) : (
        <Sun
          className={`${className} ${monochrome ? "" : "text-amber-500 dark:text-amber-400"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "partly-cloudy":
      return night ? (
        <CloudMoon
          className={`${className} ${monochrome ? "" : "text-slate-400 dark:text-sky-200"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      ) : (
        <CloudSun
          className={`${className} ${monochrome ? "" : "text-sky-500 dark:text-sky-300"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "cloudy":
      return (
        <Cloud
          className={`${className} ${monochrome ? "" : "text-slate-500 dark:text-slate-300"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "fog":
      return (
        <CloudFog
          className={`${className} ${monochrome ? "" : "text-slate-400 dark:text-slate-300"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "drizzle":
      return (
        <CloudDrizzle
          className={`${className} ${monochrome ? "" : "text-sky-500 dark:text-sky-300"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "rain":
      return (
        <CloudRain
          className={`${className} ${monochrome ? "" : "text-sky-600 dark:text-sky-400"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "snow":
      return (
        <CloudSnow
          className={`${className} ${monochrome ? "" : "text-sky-400 dark:text-sky-200"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    case "thunderstorm":
      return (
        <CloudLightning
          className={`${className} ${monochrome ? "" : "text-indigo-500 dark:text-indigo-300"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
    default:
      return (
        <Cloud
          className={`${className} ${monochrome ? "" : "text-slate-500 dark:text-slate-300"}`}
          strokeWidth={strokeWidth}
          aria-hidden="true"
        />
      );
  }
}
