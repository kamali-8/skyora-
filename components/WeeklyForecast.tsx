import { memo, useMemo } from "react";
import { Droplets } from "lucide-react";
import type { DailyForecastItem, TemperatureUnit } from "@/types/weather";
import { formatForecastDay, formatRainProbability } from "@/utils/formatters";
import { formatTemperature } from "@/utils/temperature";
import { getWeatherCodeInfo } from "@/utils/weatherCodes";
import { WeatherIcon } from "./WeatherIcon";

interface WeeklyForecastProps {
  items: DailyForecastItem[];
  unit: TemperatureUnit;
}

export const WeeklyForecast = memo(function WeeklyForecast({ items, unit }: WeeklyForecastProps) {
  const { weekMin, weekMax, weekSpan } = useMemo(() => {
    const validMins = items
      .map((d) => d.tempMin)
      .filter((v): v is number => v !== null && Number.isFinite(v));
    const validMaxs = items
      .map((d) => d.tempMax)
      .filter((v): v is number => v !== null && Number.isFinite(v));

    const min = validMins.length > 0 ? Math.min(...validMins) : null;
    const max = validMaxs.length > 0 ? Math.max(...validMaxs) : null;
    const span = min !== null && max !== null && max > min ? max - min : 1;
    return { weekMin: min, weekMax: max, weekSpan: span };
  }, [items]);

  return (
    <section
      aria-label="7-day forecast"
      className="skyora-fade-in rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03),0_10px_28px_-16px_rgba(15,23,42,0.08)] sm:p-6 dark:border-[#1e2f4a] dark:bg-[#0f1c32] dark:shadow-none"
    >
      <div className="mb-4">
        <h2 className="text-base font-semibold tracking-tight text-[#0f1f38] dark:text-slate-100">
          7-day forecast
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Daily highs, lows, and maximum precipitation probability
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500 dark:border-[#223554] dark:text-slate-400">
          7-day forecast data is unavailable for this location.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-[#1b2d47]">
          {items.map((day, index) => {
            const { dayLabel, dateLabel } = formatForecastDay(day.date, index);
            const condition = getWeatherCodeInfo(day.weatherCode);
            const minText = formatTemperature(day.tempMin, unit);
            const maxText = formatTemperature(day.tempMax, unit);
            const rainText = formatRainProbability(day.rainProbability);

            const hasRange =
              weekMin !== null &&
              weekMax !== null &&
              day.tempMin !== null &&
              day.tempMax !== null;

            const leftPercent = hasRange
              ? Math.max(0, Math.min(100, ((day.tempMin! - weekMin!) / weekSpan) * 100))
              : 0;
            const widthPercent = hasRange
              ? Math.max(8, Math.min(100 - leftPercent, ((day.tempMax! - day.tempMin!) / weekSpan) * 100))
              : 0;

            return (
              <li
                key={day.date}
                className="group grid grid-cols-[minmax(82px,1.1fr)_36px_minmax(0,1.2fr)_auto] items-center gap-3 rounded-xl px-1.5 py-3.5 transition hover:bg-slate-50/80 sm:grid-cols-[minmax(96px,1.1fr)_38px_minmax(0,1.4fr)_56px_minmax(130px,1.4fr)] sm:gap-4 sm:px-2.5 dark:hover:bg-white/[0.025]"
              >
                {/* Day & Date */}
                <div className="min-w-0">
                  <div
                    className={`truncate text-sm font-semibold ${
                      index === 0
                        ? "text-sky-700 dark:text-sky-300"
                        : "text-[#0f1f38] dark:text-slate-100"
                    }`}
                  >
                    {dayLabel}
                  </div>
                  <div className="truncate text-xs text-slate-400 dark:text-slate-500">
                    {dateLabel}
                  </div>
                </div>

                {/* Weather Icon */}
                <div className="flex items-center justify-center">
                  <WeatherIcon
                    code={day.weatherCode}
                    isDay
                    strokeWidth={1.8}
                    className="h-6 w-6"
                  />
                </div>

                {/* Condition */}
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-600 sm:text-sm dark:text-slate-300">
                    {condition.shortLabel}
                  </p>
                  <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-sky-600 sm:hidden dark:text-sky-400">
                    <Droplets className="h-3 w-3 shrink-0" strokeWidth={2} />
                    <span className="tabular-nums">
                      {rainText === "Unavailable" ? "—" : rainText}
                    </span>
                  </div>
                </div>

                {/* Rain probability (sm+) */}
                <div
                  className={`hidden items-center justify-end gap-1 text-xs font-medium tabular-nums sm:flex ${
                    day.rainProbability !== null && day.rainProbability >= 30
                      ? "text-sky-600 dark:text-sky-400"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                  title="Maximum precipitation probability"
                >
                  <Droplets className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                  <span>{rainText === "Unavailable" ? "—" : rainText}</span>
                </div>

                {/* Min / Range bar / Max */}
                <div className="flex items-center justify-end gap-2.5">
                  <span className="w-8 text-right text-xs font-medium tabular-nums text-slate-400 sm:text-sm dark:text-slate-500">
                    {minText === "Unavailable" ? "—" : minText}
                  </span>

                  <div className="relative hidden h-1.5 w-20 overflow-hidden rounded-full bg-slate-100 sm:block dark:bg-[#1a2c4a]">
                    {hasRange && (
                      <div
                        className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 to-[#0284c7] dark:from-sky-400 dark:to-sky-200"
                        style={{
                          left: `${leftPercent}%`,
                          width: `${widthPercent}%`,
                        }}
                      />
                    )}
                  </div>

                  <span className="w-8 text-right text-sm font-semibold tabular-nums text-[#0f1f38] dark:text-slate-100">
                    {maxText === "Unavailable" ? "—" : maxText}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
});
