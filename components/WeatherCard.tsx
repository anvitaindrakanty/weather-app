import { MapPin, Thermometer } from "lucide-react";
import { WeatherData } from "@/lib/types";
import WeatherIcon from "./WeatherIcon";

interface WeatherCardProps {
  weather: WeatherData;
}

export default function WeatherCard({ weather }: WeatherCardProps) {
  return (
    <div className="w-full max-w-md mx-auto text-center mt-4">
      {/* Location */}
      <div className="flex items-center justify-center gap-1.5 text-white/70 mb-2">
        <MapPin size={15} />
        <span className="text-sm font-medium">
          {weather.name}, {weather.country}
        </span>
        <span className="text-white/40 text-xs ml-1">
          ({weather.lat.toFixed(2)}°, {weather.lon.toFixed(2)}°)
        </span>
      </div>

      {/* Weather Icon SVG */}
      <div className="flex justify-center my-4 drop-shadow-2xl text-white">
        <WeatherIcon code={weather.icon} size={130} strokeWidth={1} />
      </div>

      {/* Temperature */}
      <div className="text-8xl font-black text-white tracking-tighter leading-none">
        {weather.temp}°<span className="text-5xl font-light">F</span>
      </div>

      {/* Description */}
      <p className="text-white/80 text-xl capitalize mt-2 font-light">
        {weather.description}
      </p>

      {/* High / Low / Feels Like */}
      <div className="flex items-center justify-center gap-5 mt-4 text-sm text-white/60">
        <span className="flex items-center gap-1">
          <Thermometer size={14} className="text-red-400" />
          H: <strong className="text-white ml-0.5">{weather.temp_max}°</strong>
        </span>
        <span className="w-px h-4 bg-white/20" />
        <span className="flex items-center gap-1">
          <Thermometer size={14} className="text-blue-400" />
          L: <strong className="text-white ml-0.5">{weather.temp_min}°</strong>
        </span>
        <span className="w-px h-4 bg-white/20" />
        <span>
          Feels <strong className="text-white">{weather.feels_like}°</strong>
        </span>
      </div>
    </div>
  );
}