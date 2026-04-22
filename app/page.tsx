"use client";
import { useState, useCallback } from "react";
import SearchBar from "@/components/SearchBar";
import WeatherCard from "@/components/WeatherCard";
import WeatherDetails from "@/components/WeatherDetails";
import ForecastCard from "@/components/ForecastCard";
import ErrorMessage from "@/components/ErrorMessage";
import { WeatherData, ForecastItem } from "@/lib/types";
import { getWeatherBackground } from "@/lib/utils";
import { CloudSun } from "lucide-react";

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string | null>(null);

  // Fetch forecast after we have coordinates
  async function fetchForecast(lat: number, lon: number) {
    try {
      const res = await fetch(`/api/forecast?lat=${lat}&lon=${lon}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Forecast failed");
      setForecast(data);
    } catch {
      // Forecast failing is non-critical — just don't show it
      setForecast([]);
    }
  }

  // Fetch weather by text query
  const handleSearch = useCallback(async (query: string) => {
    setLoading(true);
    setError(null);
    setLastQuery(query);

    try {
      const res = await fetch(`/api/weather?q=${encodeURIComponent(query)}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to fetch weather.");
        setWeather(null);
        setForecast([]);
        return;
      }

      setWeather(data);
      await fetchForecast(data.lat, data.lon);
    } catch {
      setError("Network error. Check your connection and try again.");
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch weather by GPS coordinates
  const handleGeolocate = useCallback(async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    setLastQuery(null);

    try {
      const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to fetch weather for your location.");
        setWeather(null);
        setForecast([]);
        return;
      }

      setWeather(data);
      await fetchForecast(data.lat, data.lon);
    } catch {
      setError("Network error. Check your connection and try again.");
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Dynamic gradient background based on weather
  const bgGradient = weather
    ? getWeatherBackground(weather.description, weather.icon)
    : "from-indigo-950 via-blue-950 to-slate-950";

  return (
    <main
      className={`min-h-screen bg-gradient-to-br ${bgGradient} transition-all duration-1000 ease-in-out`}
    >
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-1">
            <CloudSun size={28} className="text-white/80" />
            <h1 className="text-3xl font-black text-white tracking-tight">WeatherNow</h1>
          </div>
          <p className="text-white/50 text-sm mb-4">Real-time weather anywhere in the world</p>
          <a href="/history" className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/10 px-4 py-1.5 rounded-xl text-white/80 text-sm transition-all hover:text-white">
            View Weather Records
          </a>
        </div>

        {/* Search */}
        <SearchBar
          onSearch={handleSearch}
          onGeolocate={handleGeolocate}
          loading={loading}
        />

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center mt-16">
            <div className="inline-block w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
            <p className="text-white/50 mt-4 text-sm">Fetching weather data…</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <ErrorMessage
            message={error}
            onRetry={lastQuery ? () => handleSearch(lastQuery) : undefined}
          />
        )}

        {/* Weather Results */}
        {weather && !loading && !error && (
          <div className="mt-8 animate-fadeIn">
            {/* Current Weather */}
            <WeatherCard weather={weather} />

            {/* Details Grid */}
            <WeatherDetails weather={weather} />

            {/* 5-Day Forecast */}
            {forecast.length > 0 && (
              <div className="mt-8">
                <h3 className="text-white/60 text-xs uppercase tracking-widest mb-4 text-center">
                  5-Day Forecast
                </h3>
                <div className="flex gap-3 overflow-x-auto pb-2 forecast-scroll justify-start sm:justify-center">
                  {forecast.map((item) => (
                    <ForecastCard key={item.dt} item={item} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!weather && !loading && !error && (
          <div className="text-center mt-20 text-white/30">
            <CloudSun size={56} className="mx-auto mb-4 opacity-40" />
            <p className="text-lg font-light">Search for a city, zip code, or use GPS</p>
            <p className="text-sm mt-1">e.g. "New York", "90210", "48.85,2.35"</p>
          </div>
        )}

        {/* Footer / Info Section */}
        <footer className="text-center mt-16 pt-8 border-t border-white/10">
          <div className="max-w-xl mx-auto mb-6 bg-black/20 p-5 rounded-2xl border border-white/5">
            <h4 className="text-white/70 text-sm font-semibold mb-2">About PM Accelerator</h4>
            <p className="text-white/40 text-xs leading-relaxed">
              The Product Manager Accelerator Program is designed to support PM professionals through every stage of their careers. From students looking for entry-level jobs to Directors looking to take on a leadership role, our program has helped over hundreds of students fulfill their career aspirations.
            </p>
          </div>
          <p className="text-white/30 text-xs">
            Designed by <strong>Anvita</strong> • Powered by OpenWeatherMap
          </p>
        </footer>
      </div>
    </main>
  );
}