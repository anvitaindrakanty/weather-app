import { Droplets } from "lucide-react";
import { ForecastItem } from "@/lib/types";
import { formatDay } from "@/lib/utils";
import WeatherIcon from "./WeatherIcon";

interface ForecastCardProps {
  item: ForecastItem;
}

export default function ForecastCard({ item }: ForecastCardProps) {
  return (
    <div className="flex flex-col items-center gap-2 p-4 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm hover:bg-white/15 transition-all min-w-[110px]">
      <span className="text-white/60 text-xs font-medium">{formatDay(item.dt)}</span>
      <div className="flex justify-center text-white drop-shadow-md my-1">
        <WeatherIcon code={item.icon} size={42} strokeWidth={1.5} />
      </div>
      <span className="text-white/70 text-xs capitalize text-center leading-tight">
        {item.description}
      </span>
      <div className="text-sm font-semibold text-white">
        {item.temp_max}° / <span className="text-white/50 font-normal">{item.temp_min}°</span>
      </div>
      {item.pop > 0 && (
        <div className="flex items-center gap-1 text-blue-300 text-xs">
          <Droplets size={12} />
          {item.pop}%
        </div>
      )}
    </div>
  );
}