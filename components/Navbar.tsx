"use client";

import { memo } from "react";
import { Moon, Search, Sun } from "lucide-react";
import type { TemperatureUnit } from "@/types/weather";

interface NavbarProps {
  unit: TemperatureUnit;
  onUnitChange: (unit: TemperatureUnit) => void;
  theme: "light" | "dark";
  onThemeToggle: () => void;
  onSearchFocus: () => void;
}

export const Navbar = memo(function Navbar({
  unit,
  onUnitChange,
  theme,
  onThemeToggle,
  onSearchFocus,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#f4f7fb]/90 backdrop-blur-md transition-colors dark:border-[#1c2d47]/90 dark:bg-[#081120]/88">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl"
          aria-label="SKYORA home"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f1f38] to-[#0284c7] shadow-sm transition-transform duration-200 group-hover:scale-[1.03] dark:from-[#0ea5e9] dark:to-[#0369a1]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 text-white"
              aria-hidden="true"
            >
              <circle cx="15.5" cy="8.5" r="3" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M4.5 16.5C4.5 13.7386 6.73858 11.5 9.5 11.5C11.9086 11.5 13.9191 13.2035 14.3955 15.4744C14.7453 15.1782 15.1977 15 15.6914 15C16.8283 15 17.75 15.9217 17.75 17.0586C17.75 17.2094 17.7338 17.3563 17.7031 17.4978C17.619 17.8842 17.281 18.1667 16.8856 18.1667H6.2C5.26112 18.1667 4.5 17.4055 4.5 16.4667V16.5Z"
                fill="currentColor"
                fillOpacity="0.92"
              />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-bold tracking-[0.08em] text-[#0f1f38] dark:text-slate-100">
              SKYORA
            </div>
            <div className="hidden text-[11px] font-medium tracking-[0.01em] text-slate-500 sm:block dark:text-slate-400">
              Weather Intelligence
            </div>
          </div>
        </a>

        {/* Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onSearchFocus}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 shadow-xs transition hover:border-sky-300 hover:text-[#0f1f38] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 sm:px-3 dark:border-[#1e2f4a] dark:bg-[#0f1c32] dark:text-slate-300 dark:hover:border-sky-500/50 dark:hover:text-white"
            aria-label="Focus city search"
          >
            <Search className="h-3.5 w-3.5 text-slate-400 dark:text-slate-400" strokeWidth={2} />
            <span className="hidden md:inline">Search</span>
          </button>

          {/* Temperature unit toggle */}
          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-xs dark:border-[#1e2f4a] dark:bg-[#0f1c32]"
          >
            <button
              type="button"
              onClick={() => onUnitChange("celsius")}
              aria-pressed={unit === "celsius"}
              className={`h-full rounded-[9px] px-2.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                unit === "celsius"
                  ? "bg-[#0f1f38] text-white shadow-xs dark:bg-sky-500 dark:text-[#081120]"
                  : "text-slate-500 hover:text-[#0f1f38] dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => onUnitChange("fahrenheit")}
              aria-pressed={unit === "fahrenheit"}
              className={`h-full rounded-[9px] px-2.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                unit === "fahrenheit"
                  ? "bg-[#0f1f38] text-white shadow-xs dark:bg-sky-500 dark:text-[#081120]"
                  : "text-slate-500 hover:text-[#0f1f38] dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              °F
            </button>
          </div>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={onThemeToggle}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-sky-300 hover:text-[#0f1f38] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-[#1e2f4a] dark:bg-[#0f1c32] dark:text-slate-300 dark:hover:border-sky-500/50 dark:hover:text-white"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" strokeWidth={1.9} />
            ) : (
              <Moon className="h-4 w-4 text-slate-600" strokeWidth={1.9} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
});
