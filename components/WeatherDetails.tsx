import { memo } from "react";
import {
  Cloud,
  Droplets,
  Gauge,
  Navigation,
  Sun,
  Sunrise,
  Sunset,
  Umbrella,
  Wind,
} from "lucide-react";
import type { WeatherData } from "@/types/weather";
import {
  formatCloudCover,
  formatCompassDirection,
  formatHumidity,
  formatLocalTime,
  formatPrecipitationAmount,
  formatPressure,
  formatUvIndex,
  formatWindSpeed,
  getUvCategory,
} from "@/utils/formatters";

interface WeatherDetailsProps {
  data: WeatherData;
}

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  helper?: React.ReactNode;
}

function MetricCard({ icon, label, value, helper }: MetricCardProps) {
  const isUnavailable = value === "Unavailable";
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50/75 p-4 transition duration-150 hover:border-sky-200 hover:bg-sky-50/30 dark:border-[#1c2e4a] dark:bg-[#13223b] dark:hover:border-sky-500/35 dark:hover:bg-[#162846]">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-sky-600 shadow-xs ring-1 ring-slate-200/70 dark:bg-[#0f1c32] dark:text-sky-400 dark:ring-[#213452]">
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-3.5">
        <div
          className={`tabular-nums tracking-tight ${
            isUnavailable
              ? "text-sm font-medium text-slate-400 dark:text-slate-500"
              : "text-xl font-semibold text-[#0f1f38] dark:text-slate-100"
          }`}
        >
          {value}
        </div>
        {helper && (
          <p className="mt-1 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {helper}
          </p>
        )}
      </div>
    </div>
  );
}

export const WeatherDetails = memo(function WeatherDetails({ data }: WeatherDetailsProps) {
  const { current, daily } = data;
  const today = daily[0];

  const humidity = formatHumidity(current.relativeHumidity);
  const windSpeed = formatWindSpeed(current.windSpeed);
  const compass = formatCompassDirection(current.windDirection);
  const windHelper =
    compass === "Unavailable"
      ? "Direction unavailable"
      : `${compass} (${Math.round(current.windDirection ?? 0)}°)`;
  const pressure = formatPressure(current.pressure);
  const cloudCover = formatCloudCover(current.cloudCover);
  const uvValue = formatUvIndex(today?.uvIndexMax);
  const uvCategory = getUvCategory(today?.uvIndexMax);
  const sunrise = formatLocalTime(today?.sunrise);
  const sunset = formatLocalTime(today?.sunset);
  const precipitation = formatPrecipitationAmount(current.precipitation);

  return (
    <section
      aria-label="Weather details"
      className="skyora-fade-in rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03),0_10px_28px_-16px_rgba(15,23,42,0.08)] sm:p-6 dark:border-[#1e2f4a] dark:bg-[#0f1c32] dark:shadow-none"
    >
      <div className="mb-4">
        <h2 className="text-base font-semibold tracking-tight text-[#0f1f38] dark:text-slate-100">
          Weather details
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Atmospheric metrics &amp; daylight schedule
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          icon={<Droplets className="h-4 w-4" strokeWidth={1.9} />}
          label="Humidity"
          value={humidity}
          helper={
            current.relativeHumidity === null
              ? undefined
              : current.relativeHumidity >= 70
              ? "Humid air"
              : current.relativeHumidity <= 30
              ? "Dry air"
              : "Comfortable"
          }
        />

        <MetricCard
          icon={<Wind className="h-4 w-4" strokeWidth={1.9} />}
          label="Wind"
          value={windSpeed}
          helper={
            current.windDirection === null ? (
              "Direction unavailable"
            ) : (
              <span className="inline-flex items-center gap-1">
                <Navigation
                  className="h-3 w-3 shrink-0 text-sky-600 dark:text-sky-400"
                  strokeWidth={2.2}
                  style={{ transform: `rotate(${current.windDirection}deg)` }}
                  aria-hidden="true"
                />
                {windHelper}
              </span>
            )
          }
        />

        <MetricCard
          icon={<Gauge className="h-4 w-4" strokeWidth={1.9} />}
          label="Pressure"
          value={pressure}
          helper="Sea-level (MSL)"
        />

        <MetricCard
          icon={<Cloud className="h-4 w-4" strokeWidth={1.9} />}
          label="Cloud cover"
          value={cloudCover}
          helper={
            current.cloudCover === null
              ? undefined
              : current.cloudCover >= 80
              ? "Mostly overcast"
              : current.cloudCover <= 20
              ? "Mostly clear"
              : "Partial clouds"
          }
        />

        <MetricCard
          icon={<Sun className="h-4 w-4" strokeWidth={1.9} />}
          label="UV index"
          value={uvValue}
          helper={today?.uvIndexMax === null || today?.uvIndexMax === undefined ? undefined : `Daily max · ${uvCategory}`}
        />

        <MetricCard
          icon={<Umbrella className="h-4 w-4" strokeWidth={1.9} />}
          label="Precipitation"
          value={precipitation}
          helper="Current amount (mm)"
        />

        <MetricCard
          icon={<Sunrise className="h-4 w-4" strokeWidth={1.9} />}
          label="Sunrise"
          value={sunrise}
          helper="Local time"
        />

        <MetricCard
          icon={<Sunset className="h-4 w-4" strokeWidth={1.9} />}
          label="Sunset"
          value={sunset}
          helper="Local time"
        />
      </div>
    </section>
  );
});
