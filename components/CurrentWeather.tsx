"use client";

import { memo, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Clock, Droplets, MapPin, RefreshCw } from "lucide-react";
import type { TemperatureUnit, WeatherData } from "@/types/weather";
import {
  formatCityDateTime,
  formatLastUpdated,
  formatLocationSubtitle,
  formatPrecipitationAmount,
  formatRainProbability,
} from "@/utils/formatters";
import { formatTemperature } from "@/utils/temperature";
import { getWeatherCodeInfo, getWeatherThemeClass } from "@/utils/weatherCodes";
import { WeatherIcon } from "./WeatherIcon";

interface CurrentWeatherProps {
  data: WeatherData;
  unit: TemperatureUnit;
  isDefaultLocation: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export const CurrentWeather = memo(function CurrentWeather({
  data,
  unit,
  isDefaultLocation,
  isRefreshing,
  onRefresh,
}: CurrentWeatherProps) {
  const [now, setNow] = useState<Date>(() => new Date(data.fetchedAt));

  useEffect(() => {
    setNow(new Date());
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [data.fetchedAt]);

  const { current, location, daily, timezone } = data;
  const condition = getWeatherCodeInfo(current.weatherCode);
  const themeKey = getWeatherThemeClass(current.weatherCode, current.isDay);
  const today = daily[0];
  const locationSubtitle = formatLocationSubtitle(location);
  const { dateText, timeText } = formatCityDateTime(now, timezone);
  const lastUpdated = formatLastUpdated(data.fetchedAt, timezone);

  const isSnowLightText = themeKey === "snowy";
  const subtlePillClass = isSnowLightText
    ? "bg-[#0f2540]/8 border-[#0f2540]/12 text-[#0f2540]/85 dark:bg-white/12 dark:border-white/18 dark:text-white/90"
    : "bg-white/12 border-white/18 text-white/95";

  const mutedTextClass = isSnowLightText
    ? "text-[#2c4a6e] dark:text-white/75"
    : "text-white/75";

  const dividerClass = isSnowLightText
    ? "border-[#0f2540]/12 dark:border-white/15"
    : "border-white/16";

  const temperatureDisplay = formatTemperature(current.temperature, unit);
  const feelsLikeDisplay = formatTemperature(current.feelsLike, unit, { showUnit: true });
  const highDisplay = formatTemperature(today?.tempMax, unit);
  const lowDisplay = formatTemperature(today?.tempMin, unit);
  const precipAmountDisplay = formatPrecipitationAmount(current.precipitation);
  const todayRainProbDisplay = formatRainProbability(today?.rainProbability);

  return (
    <section
      aria-label="Current weather overview"
      className={`skyora-hero-${themeKey} skyora-fade-in relative overflow-hidden rounded-3xl px-6 py-7 shadow-[0_20px_50px_-24px_rgba(12,24,44,0.38)] sm:px-8 sm:py-8 lg:px-10 lg:py-9`}
    >
      {/* Subtle top row: Location + Status/Refresh */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${subtlePillClass}`}
            >
              <MapPin className="h-3 w-3 shrink-0" strokeWidth={2} />
              {isDefaultLocation ? "Default location · Live forecast" : "Live forecast"}
            </span>
            {current.isDay !== null && (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${subtlePillClass}`}
              >
                {current.isDay ? "Daytime" : "Nighttime"}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {location.name}
          </h1>
          {locationSubtitle && (
            <p className={`mt-1 text-sm font-medium sm:text-[15px] ${mutedTextClass}`}>
              {locationSubtitle}
            </p>
          )}
          <div className={`mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] ${mutedTextClass}`}>
            <span>{dateText}</span>
            <span aria-hidden="true">•</span>
            <span className="tabular-nums font-medium">{timeText}</span>
            {data.timezoneAbbreviation && (
              <span className="opacity-80">{data.timezoneAbbreviation}</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className={`inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-xl border px-3 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-60 ${subtlePillClass} hover:bg-white/20`}
          aria-label="Refresh forecast"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            strokeWidth={2}
          />
          {isRefreshing ? "Updating" : "Refresh"}
        </button>
      </div>

      {/* Main temperature & condition focal area */}
      <div className="mt-7 flex flex-col gap-6 sm:mt-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-5 sm:gap-6">
          <div
            className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border sm:h-24 sm:w-24 ${subtlePillClass}`}
          >
            <WeatherIcon
              code={current.weatherCode}
              isDay={current.isDay}
              monochrome
              strokeWidth={1.6}
              className="h-12 w-12 sm:h-14 sm:w-14"
            />
          </div>

          <div>
            <div className="flex items-start leading-none">
              <span className="tabular-nums text-6xl font-semibold tracking-tight sm:text-7xl lg:text-[84px]">
                {temperatureDisplay === "Unavailable" ? "—" : temperatureDisplay}
              </span>
              {temperatureDisplay !== "Unavailable" && (
                <span className={`ml-1 mt-2 text-2xl font-medium sm:text-3xl ${mutedTextClass}`}>
                  {unit === "fahrenheit" ? "F" : "C"}
                </span>
              )}
            </div>
            {temperatureDisplay === "Unavailable" && (
              <p className={`mt-1 text-xs font-medium ${mutedTextClass}`}>
                Temperature unavailable
              </p>
            )}
            <p className="mt-2 text-base font-semibold sm:text-lg">
              {condition.label}
            </p>
          </div>
        </div>

        {/* High / Low & Feels-like compact stats */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:flex-col sm:items-end sm:gap-2">
          <div className="text-sm font-medium">
            <span className={mutedTextClass}>Feels like </span>
            <span className="tabular-nums font-semibold">{feelsLikeDisplay}</span>
          </div>
          <div className="flex items-center gap-4 text-sm font-semibold tabular-nums">
            <span className="inline-flex items-center gap-1">
              <ArrowUp className="h-3.5 w-3.5 opacity-80" strokeWidth={2.2} />
              <span className={`text-xs font-medium ${mutedTextClass}`}>H:</span>
              {highDisplay}
            </span>
            <span className="inline-flex items-center gap-1">
              <ArrowDown className="h-3.5 w-3.5 opacity-80" strokeWidth={2.2} />
              <span className={`text-xs font-medium ${mutedTextClass}`}>L:</span>
              {lowDisplay}
            </span>
          </div>
        </div>
      </div>

      {/* Subtle footer metadata strip */}
      <div
        className={`mt-7 flex flex-col gap-2.5 border-t pt-4 text-xs sm:flex-row sm:items-center sm:justify-between ${dividerClass} ${mutedTextClass}`}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5">
            <Droplets className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            Precipitation amount:{" "}
            <strong className="font-semibold tabular-nums text-current">
              {precipAmountDisplay}
            </strong>
          </span>
          <span className="hidden opacity-50 sm:inline">|</span>
          <span>
            Today&apos;s rain chance:{" "}
            <strong className="font-semibold tabular-nums text-current">
              {todayRainProbDisplay}
            </strong>
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 tabular-nums">
          <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
          Updated {lastUpdated} local time
        </div>
      </div>
    </section>
  );
});
