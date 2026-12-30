"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { getCachedLocations, searchLocations } from "@/services/geocoding";
import type { LocationResult } from "@/types/weather";
import { formatLocationSubtitle } from "@/utils/formatters";

interface SearchBarProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSelectLocation: (location: LocationResult) => void;
}

export function SearchBar({
  inputRef,
  onSelectLocation,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocationResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const requestIdRef = useRef(0);
  const listboxId = useId();

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Debounced geocoding search with AbortController & request-ID guard
  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length === 0) {
      requestIdRef.current += 1;
      setResults([]);
      setError(null);
      setIsLoading(false);
      setHasSearched(false);
      setActiveIndex(-1);
      return;
    }

    if (trimmed.length < 2) {
      requestIdRef.current += 1;
      setResults([]);
      setError(null);
      setIsLoading(false);
      setHasSearched(false);
      setActiveIndex(-1);
      return;
    }

    const cached = getCachedLocations(trimmed);
    if (cached !== null) {
      requestIdRef.current += 1;
      setResults(cached);
      setError(null);
      setIsLoading(false);
      setHasSearched(true);
      setActiveIndex(cached.length > 0 ? 0 : -1);
      return;
    }

    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      setHasSearched(false);

      try {
        const matches = await searchLocations(trimmed, controller.signal);
        if (currentRequestId !== requestIdRef.current) return;
        setResults(matches);
        setHasSearched(true);
        setActiveIndex(matches.length > 0 ? 0 : -1);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        if (currentRequestId !== requestIdRef.current) return;
        setResults([]);
        setHasSearched(true);
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while searching for cities."
        );
        setActiveIndex(-1);
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleSelect(location: LocationResult) {
    requestIdRef.current += 1;
    onSelectLocation(location);
    setQuery("");
    setResults([]);
    setError(null);
    setHasSearched(false);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
  }

  function handleClear() {
    requestIdRef.current += 1;
    setQuery("");
    setResults([]);
    setError(null);
    setHasSearched(false);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown") {
      if (!isOpen) setIsOpen(true);
      if (results.length > 0) {
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      if (results.length > 0) {
        event.preventDefault();
        setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
      }
      return;
    }

    if (event.key === "Enter") {
      if (isOpen && activeIndex >= 0 && activeIndex < results.length) {
        event.preventDefault();
        handleSelect(results[activeIndex]);
      } else if (results.length > 0 && isOpen) {
        event.preventDefault();
        handleSelect(results[0]);
      }
    }
  }

  const trimmedQuery = query.trim();
  const showDropdown =
    isOpen &&
    trimmedQuery.length > 0 &&
    (trimmedQuery.length < 2 || isLoading || hasSearched || error !== null);

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl">
      <div className="group relative flex items-center">
        <Search
          className="pointer-events-none absolute left-4 h-[18px] w-[18px] text-slate-400 transition-colors group-focus-within:text-sky-600 dark:text-slate-500 dark:group-focus-within:text-sky-400"
          strokeWidth={2}
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (query.trim().length > 0) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search any city in the world..."
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            showDropdown && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
          }
          aria-label="Search for a city"
          className="h-12 w-full rounded-2xl border border-slate-200/90 bg-white pl-11 pr-11 text-[15px] text-[#0f1f38] shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)] placeholder:text-slate-400 transition focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-500/12 dark:border-[#1e2f4a] dark:bg-[#0f1c32] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-500/70 dark:focus:ring-sky-400/12"
        />
        <div className="absolute right-3 flex items-center gap-1">
          {isLoading && (
            <Loader2
              className="h-4 w-4 animate-spin text-sky-600 dark:text-sky-400"
              aria-label="Searching locations"
            />
          )}
          {query.length > 0 && !isLoading && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-slate-500 dark:hover:bg-[#1a2c4a] dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {/* Suggestions dropdown */}
      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-14px_rgba(15,23,42,0.18)] dark:border-[#203352] dark:bg-[#0f1c32] dark:shadow-[0_20px_48px_-14px_rgba(0,0,0,0.65)]"
        >
          {trimmedQuery.length < 2 && (
            <div className="px-4 py-3.5 text-sm text-slate-500 dark:text-slate-400">
              Type at least 2 characters to search worldwide locations.
            </div>
          )}

          {trimmedQuery.length >= 2 && isLoading && results.length === 0 && (
            <div className="flex items-center gap-2.5 px-4 py-3.5 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-sky-600 dark:text-sky-400" />
              Searching locations...
            </div>
          )}

          {trimmedQuery.length >= 2 && !isLoading && error && (
            <div className="px-4 py-3.5 text-sm text-rose-600 dark:text-rose-400">
              {error}
            </div>
          )}

          {trimmedQuery.length >= 2 && !isLoading && !error && hasSearched && results.length === 0 && (
            <div className="px-4 py-4 text-sm text-slate-500 dark:text-slate-400">
              No matching cities found for <span className="font-medium text-[#0f1f38] dark:text-slate-200">&ldquo;{trimmedQuery}&rdquo;</span>. Try a different spelling or city name.
            </div>
          )}

          {results.length > 0 && (
            <ul className="max-h-80 overflow-y-auto py-1.5">
              {results.map((location, index) => {
                const subtitle = formatLocationSubtitle(location);
                const isActive = index === activeIndex;
                return (
                  <li
                    key={location.id}
                    id={`${listboxId}-option-${index}`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelect(location)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition ${
                        isActive
                          ? "bg-sky-50 dark:bg-sky-500/15"
                          : "hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            isActive
                              ? "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300"
                              : "bg-slate-100 text-slate-500 dark:bg-[#162744] dark:text-slate-400"
                          }`}
                        >
                          <MapPin className="h-4 w-4" strokeWidth={1.85} />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#0f1f38] dark:text-slate-100">
                            {location.name}
                          </div>
                          <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {subtitle || "Location"}
                          </div>
                        </div>
                      </div>
                      {location.countryCode && (
                        <span className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-slate-500 dark:border-[#243757] dark:bg-[#15253f] dark:text-slate-300">
                          {location.countryCode}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
