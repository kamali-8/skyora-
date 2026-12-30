"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { CurrentWeather } from "@/components/CurrentWeather";
import { HourlyForecast } from "@/components/HourlyForecast";
import { Navbar } from "@/components/Navbar";
import { SearchBar } from "@/components/SearchBar";
import { WeatherDetails } from "@/components/WeatherDetails";
import { WeeklyForecast } from "@/components/WeeklyForecast";
import { fetchWeatherForecast } from "@/services/weather";
import type { LocationResult, TemperatureUnit, WeatherData } from "@/types/weather";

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

function DashboardSkeleton() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Loading forecast">
      {/* Hero skeleton */}
      <div className="h-[290px] rounded-3xl bg-slate-200/80 sm:h-[310px] dark:bg-[#101f37]" />

      {/* Hourly skeleton */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 dark:border-[#1e2f4a] dark:bg-[#0f1c32]">
        <div className="mb-4 h-4 w-36 rounded-md bg-slate-200 dark:bg-[#1c2e4a]" />
        <div className="flex gap-2.5 overflow-hidden">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[132px] w-[92px] shrink-0 rounded-2xl bg-slate-100 dark:bg-[#162742]"
            />
          ))}
        </div>
      </div>

      {/* Bottom split skeleton */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="h-[430px] rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-7 dark:border-[#1e2f4a] dark:bg-[#0f1c32]">
          <div className="mb-4 h-4 w-32 rounded-md bg-slate-200 dark:bg-[#1c2e4a]" />
          <div className="space-y-3">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div key={idx} className="h-11 rounded-xl bg-slate-100 dark:bg-[#162742]" />
            ))}
          </div>
        </div>

        <div className="h-[430px] rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-5 dark:border-[#1e2f4a] dark:bg-[#0f1c32]">
          <div className="mb-4 h-4 w-32 rounded-md bg-slate-200 dark:bg-[#1c2e4a]" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="h-[88px] rounded-2xl bg-slate-100 dark:bg-[#162742]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [selectedLocation, setSelectedLocation] = useState<LocationResult>(DEFAULT_LOCATION);
  const [isDefaultLocation, setIsDefaultLocation] = useState(true);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<TemperatureUnit>("celsius");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const searchInputRef = useRef<HTMLInputElement>(null);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Sync theme and unit preference from client state / localStorage on mount
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");

    try {
      const savedUnit = localStorage.getItem("skyora-unit");
      if (savedUnit === "celsius" || savedUnit === "fahrenheit") {
        setUnit(savedUnit);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const loadForecast = useCallback(
    async (location: LocationResult, mode: "initial" | "refresh" = "initial") => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const currentRequestId = ++requestIdRef.current;

      if (mode === "refresh") {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const forecast = await fetchWeatherForecast(location, controller.signal);
        if (currentRequestId !== requestIdRef.current) return;
        setWeatherData(forecast);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        if (currentRequestId !== requestIdRef.current) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load weather forecast right now. Please try again."
        );
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    []
  );

  // Load initial default location forecast
  useEffect(() => {
    void loadForecast(DEFAULT_LOCATION, "initial");
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [loadForecast]);

  function handleSelectLocation(location: LocationResult) {
    setSelectedLocation(location);
    setIsDefaultLocation(false);
    void loadForecast(location, "initial");
  }

  function handleRefresh() {
    void loadForecast(selectedLocation, weatherData ? "refresh" : "initial");
  }

  function handleUnitChange(nextUnit: TemperatureUnit) {
    setUnit(nextUnit);
    try {
      localStorage.setItem("skyora-unit", nextUnit);
    } catch {
      // Ignore storage access errors
    }
  }

  function handleThemeToggle() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    try {
      localStorage.setItem("skyora-theme", nextTheme);
    } catch {
      // Ignore storage access errors
    }
  }

  function handleSearchFocus() {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 120);
  }

  return (
    <div id="top" className="flex min-h-screen flex-col">
      <Navbar
        unit={unit}
        onUnitChange={handleUnitChange}
        theme={theme}
        onThemeToggle={handleThemeToggle}
        onSearchFocus={handleSearchFocus}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-6 sm:px-6 sm:pt-7 lg:px-8">
        {/* Prominent search bar row */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            inputRef={searchInputRef}
            onSelectLocation={handleSelectLocation}
          />
          <p className="hidden text-xs font-medium text-slate-500 lg:block dark:text-slate-400">
            Every forecast. Clearly understood.
          </p>
        </div>

        {/* Inline error banner when existing forecast stays visible during failed refresh */}
        {error && weatherData && !isLoading && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-100 dark:hover:bg-rose-500/25"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
              Retry
            </button>
          </div>
        )}

        {/* Loading state */}
        {isLoading && <DashboardSkeleton />}

        {/* Full error state when no data is loaded */}
        {!isLoading && error && !weatherData && (
          <section
            role="alert"
            className="mx-auto my-8 max-w-xl rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-xs dark:border-[#1e2f4a] dark:bg-[#0f1c32]"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
              <AlertCircle className="h-6 w-6" strokeWidth={1.9} />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#0f1f38] dark:text-slate-100">
              Forecast unavailable
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{error}</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRefresh}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0f1f38] px-4 text-sm font-semibold text-white transition hover:bg-[#193052] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:bg-sky-500 dark:text-[#081120] dark:hover:bg-sky-400"
              >
                <RefreshCw className="h-4 w-4" strokeWidth={2} />
                Try again
              </button>
              <button
                type="button"
                onClick={handleSearchFocus}
                className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-[#223554] dark:bg-[#142540] dark:text-slate-200 dark:hover:bg-[#1a2f52]"
              >
                Search another city
              </button>
            </div>
          </section>
        )}

        {/* Active forecast dashboard */}
        {!isLoading && weatherData && (
          <div className="space-y-5">
            <CurrentWeather
              key={weatherData.location.id}
              data={weatherData}
              unit={unit}
              isDefaultLocation={isDefaultLocation}
              isRefreshing={isRefreshing}
              onRefresh={handleRefresh}
            />

            <HourlyForecast items={weatherData.hourly} unit={unit} />

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <WeeklyForecast items={weatherData.daily} unit={unit} />
              </div>
              <div className="lg:col-span-5">
                <WeatherDetails data={weatherData} />
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-auto border-t border-slate-200/80 bg-white/60 dark:border-[#1a2a42] dark:bg-[#081120]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-slate-500 sm:flex-row sm:px-6 sm:text-left lg:px-8 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold tracking-[0.06em] text-[#0f1f38] dark:text-slate-200">
              SKYORA
            </span>
            <span aria-hidden="true">·</span>
            <span>Every forecast. Clearly understood.</span>
          </div>
          <p className="max-w-lg sm:text-right">
            Forecast data powered by{" "}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-sky-700 underline decoration-sky-500/30 underline-offset-2 transition hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-300"
            >
              Open-Meteo
            </a>
            . Values represent model-based forecasts, not guaranteed observations.
          </p>
        </div>
      </footer>
    </div>
  );
}
