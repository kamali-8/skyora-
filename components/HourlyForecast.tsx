"use client";

import { memo, useRef } from "react";
import { ChevronLeft, ChevronRight, Droplets, Wind } from "lucide-react";
import type { HourlyForecastItem, TemperatureUnit } from "@/types/weather";
import { formatHourlyLabel, formatRainProbability, formatWindSpeed } from "@/utils/formatters";
import { formatTemperature } from "@/utils/temperature";
import { getWeatherCodeInfo } from "@/utils/weatherCodes";
import { WeatherIcon } from "./WeatherIcon";

interface HourlyForecastProps {
  items: HourlyForecastItem[];
  unit: TemperatureUnit;
}

export const HourlyForecast = memo(function HourlyForecast({ items, unit }: HourlyForecastProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollByAmount(direction: "left" | "right") {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  }

  return (
    <section
      aria-label="24-hour forecast"
      className="skyora-fade-in rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03),0_10px_28px_-16px_rgba(15,23,42,0.08)] sm:p-6 dark:border-[#1e2f4a] dark:bg-[#0f1c32] dark:shadow-none"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[#0f1f38] dark:text-slate-100">
            Hourly forecast
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Next 24 hours in location local time · Forecast values
          </p>
        </div>

        <div className="hidden items-center gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount("left")}
            aria-label="Scroll hourly forecast left"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-sky-300 hover:bg-slate-50 hover:text-[#0f1f38] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-[#223554] dark:text-slate-400 dark:hover:border-sky-500/50 dark:hover:bg-[#152642] dark:hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount("right")}
            aria-label="Scroll hourly forecast right"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-sky-300 hover:bg-slate-50 hover:text-[#0f1f38] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-[#223554] dark:text-slate-400 dark:hover:border-sky-500/50 dark:hover:bg-[#152642] dark:hover:text-white"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500 dark:border-[#223554] dark:text-slate-400">
          Hourly forecast data is unavailable for this location.
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="skyora-scroll -mx-1 flex gap-2.5 overflow-x-auto px-1 pb-2.5"
        >
          {items.map((item) => {
            const label = formatHourlyLabel(item.time, item.isCurrentHour);
            const condition = getWeatherCodeInfo(item.weatherCode);
            const tempText = formatTemperature(item.temperature, unit);
            const rainText = formatRainProbability(item.rainProbability);
            const windText = formatWindSpeed(item.windSpeed);

            return (
              <div
                key={item.time}
                title={`${condition.label} · Wind ${windText}`}
                className={`flex w-[92px] shrink-0 flex-col items-center rounded-2xl border px-3 py-3.5 text-center transition duration-150 ${
                  item.isCurrentHour
                    ? "border-sky-500/40 bg-[#0f1f38] text-white shadow-sm dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-white"
                    : "border-slate-100 bg-slate-50/75 text-[#0f1f38] hover:border-sky-200 hover:bg-sky-50/40 dark:border-[#1c2e4a] dark:bg-[#13223b] dark:text-slate-100 dark:hover:border-sky-500/35 dark:hover:bg-[#172947]"
                }`}
              >
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    item.isCurrentHour
                      ? "text-sky-200 dark:text-sky-300"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {label}
                </span>

                <div className="my-3 flex h-8 w-8 items-center justify-center">
                  <WeatherIcon
                    code={item.weatherCode}
                    isDay={item.isDay}
                    monochrome={item.isCurrentHour}
                    strokeWidth={1.8}
                    className={`h-6 w-6 ${item.isCurrentHour ? "text-sky-100" : ""}`}
                  />
                </div>

                <span className="text-base font-semibold tabular-nums">
                  {tempText === "Unavailable" ? "N/A" : tempText}
                </span>

                <div
                  className={`mt-2 inline-flex items-center gap-1 text-[11px] font-medium tabular-nums ${
                    item.isCurrentHour
                      ? "text-sky-200"
                      : item.rainProbability !== null && item.rainProbability >= 30
                      ? "text-sky-600 dark:text-sky-400"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                  aria-label={`Precipitation probability: ${rainText}`}
                >
                  <Droplets className="h-3 w-3 shrink-0" strokeWidth={2} />
                  {rainText === "Unavailable" ? "—" : rainText}
                </div>

                <div
                  className={`mt-1 inline-flex items-center gap-1 text-[10px] font-medium tabular-nums ${
                    item.isCurrentHour
                      ? "text-white/65"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  <Wind className="h-2.5 w-2.5 shrink-0" strokeWidth={2} />
                  {item.windSpeed === null ? "—" : `${Math.round(item.windSpeed)}`}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
});
