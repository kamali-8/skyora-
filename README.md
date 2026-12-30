# SKYORA

**Every forecast. Clearly understood.**

SKYORA is a modern, responsive weather forecasting web application built with Next.js (App Router), React, TypeScript, Tailwind CSS, and Open-Meteo APIs. Search for any city worldwide to view real-time forecasts, 24-hour outlooks, 7-day forecasts, and detailed atmospheric metrics in a clean, condition-adaptive interface.

## Features

- **Worldwide City Search** — Debounced geocoding search with city, region/state, and country suggestions, keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`), clear control, loading/empty/error states, and stale-request cancellation.
- **Current Weather Overview** — Condition-adaptive hero panel (sunny, cloudy, rainy, thunderstorm, snowy, night) displaying local date and time in the selected city's timezone, temperature, condition description, feels-like temperature, daily high/low, precipitation amount (`mm`), today's rain probability (`%`), refresh control, and last-updated timestamp.
- **24-Hour Hourly Forecast** — Horizontally scrollable next 24 hours in location local time with a highlighted current hour (`Now`), weather icon, temperature, rain probability, and wind speed.
- **7-Day Forecast** — Daily highs, lows, weather conditions, rain probabilities, and proportional weekly temperature range bars.
- **Weather Details** — Atmospheric metric cards for humidity, wind speed and compass direction, sea-level pressure, cloud cover, daily max UV index, current precipitation amount, sunrise, and sunset.
- **Unit & Theme Controls** — Instant Celsius (`°C`) / Fahrenheit (`°F`) conversion and light / dark theme switching with persisted preferences.
- **Performance Optimizations** — Server-rendered initial default forecast (London) with a fast fallback timeout, `forecast_hours=24` slim hourly payloads, in-memory TTL caching (5 min forecasts, 10 min geocoding), `preconnect`/`dns-prefetch` hints, and memoized UI components.
- **Reliability & Data Integrity** — Strict response validation, timezone-safe local timestamp formatting, separation of precipitation amount (`mm`) from probability (`%`), and missing values preserved as `null` and rendered as `"Unavailable"` rather than zero.

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/)
- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs)

No backend server, database, API keys, or authentication are required.

## Project Structure

```text
app/
  globals.css          # Tailwind v4 setup, dark variant, and adaptive hero themes
  layout.tsx           # Root layout, font loading, metadata, and preconnect hints
  page.tsx             # Server Component fetching initial default forecast with fallback
components/
  CurrentWeather.tsx   # Adaptive current-weather hero panel
  HourlyForecast.tsx   # Scrollable 24-hour forecast strip
  Navbar.tsx           # Navigation bar with unit and theme toggles
  SearchBar.tsx        # Debounced global city search with keyboard navigation
  WeatherDashboard.tsx # Client dashboard shell managing state and caching
  WeatherDetails.tsx   # Atmospheric metrics and sunrise/sunset cards
  WeatherIcon.tsx      # Day/night-aware WMO weather-code icon mapping
  WeeklyForecast.tsx   # 7-day forecast list with temperature range bars
services/
  geocoding.ts         # Open-Meteo geocoding client with in-memory TTL cache
  weather.ts           # Open-Meteo forecast client with in-memory TTL cache
types/
  weather.ts           # TypeScript interfaces for API responses and app data
utils/
  formatters.ts        # Timezone-safe date, time, and metric formatters
  temperature.ts       # Celsius/Fahrenheit conversion helpers
  weatherCodes.ts      # WMO weather-code mappings and theme classes
```

## Getting Started

### Prerequisites

- Node.js 18.18+ (tested with Node.js 22)
- npm

### Installation

```bash
git clone https://github.com/kamali-8/skyora-.git
cd skyora-
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint |

## Data Attribution & Disclaimer

Weather and location data are provided by [Open-Meteo](https://open-meteo.com/). Displayed values represent model-based forecasts, not guaranteed observations.

## License

This project is open source and available for portfolio and educational use.
