"use client";
import { useState } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";

interface SearchBarProps {
  onSearch: (query: string) => void;
  onGeolocate: (lat: number, lon: number) => void;
  loading: boolean;
}

export default function SearchBar({ onSearch, onGeolocate, loading }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  }

  function handleGeolocate() {
    setGeoError("");
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        onGeolocate(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setGeoLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("Location access denied. Please allow location in your browser.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setGeoError("Location information is unavailable.");
        } else {
          setGeoError("Location request timed out. Please try again.");
        }
      },
      { timeout: 10000 }
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40"
            size={18}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="City, zip code, or coordinates (lat,lon)…"
            className="w-full pl-11 pr-4 py-3.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 backdrop-blur-sm focus:outline-none focus:border-white/50 focus:bg-white/15 transition-all text-sm"
            disabled={loading}
          />
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="px-5 py-3.5 bg-white/20 hover:bg-white/30 border border-white/20 rounded-xl text-white font-medium text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed backdrop-blur-sm"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : "Search"}
        </button>
        <button
          type="button"
          onClick={handleGeolocate}
          disabled={loading || geoLoading}
          title="Use my current location"
          className="px-4 py-3.5 bg-white/20 hover:bg-white/30 border border-white/20 rounded-xl text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed backdrop-blur-sm"
        >
          {geoLoading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <MapPin size={18} />
          )}
        </button>
      </form>

      {geoError && (
        <p className="mt-2 text-sm text-red-300 text-center">{geoError}</p>
      )}
    </div>
  );
}