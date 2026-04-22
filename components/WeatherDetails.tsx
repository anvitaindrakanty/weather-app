import { WeatherData } from "@/lib/types";
import { Droplets, Wind, Gauge, Eye } from "lucide-react";

interface WeatherDetailsProps {
  weather: WeatherData;
}

export default function WeatherDetails({ weather }: WeatherDetailsProps) {
  const details = [
    {
      title: "Humidity",
      value: `${Math.round(weather.humidity)}%`,
      icon: <Droplets size={20} className="text-white/70" />,
    },
    {
      title: "Wind",
      value: `${Math.round(weather.wind_speed)} m/s`,
      icon: <Wind size={20} className="text-white/70" />,
    },
    {
      title: "Pressure",
      value: `${weather.pressure} hPa`,
      icon: <Gauge size={20} className="text-white/70" />,
    },
    {
      title: "Visibility",
      value: `${(weather.visibility / 1000).toFixed(1)} km`,
      icon: <Eye size={20} className="text-white/70" />,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
      {details.map((item, i) => (
        <div
          key={i}
          className="bg-white/10 backdrop-blur-md rounded-2xl p-4 flex flex-col items-center justify-center text-center border border-white/10 shadow-sm"
        >
          <div className="mb-2 bg-white/10 p-2 rounded-full">{item.icon}</div>
          <span className="text-white/60 text-xs font-medium uppercase tracking-wider mb-1">
            {item.title}
          </span>
          <span className="text-white font-semibold text-lg">{item.value}</span>
        </div>
      ))}
    </div>
  );
}
