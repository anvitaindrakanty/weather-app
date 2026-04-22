import { 
  Sun, 
  Moon, 
  CloudSun, 
  CloudMoon, 
  Cloud, 
  Cloudy, 
  CloudRain, 
  CloudDrizzle,
  CloudLightning, 
  Snowflake, 
  CloudFog 
} from "lucide-react";

interface WeatherIconProps {
  code: string;
  className?: string;
  size?: number | string;
  strokeWidth?: number;
}

export default function WeatherIcon({ code, className = "", size = 24, strokeWidth = 2 }: WeatherIconProps) {
  // Map OpenWeatherMap icon codes to Lucide icons
  const id = code.slice(0, 2);
  const isNight = code.endsWith("n");

  switch (id) {
    case "01": // clear sky
      return isNight ? <Moon size={size} strokeWidth={strokeWidth} className={className} /> : <Sun size={size} strokeWidth={strokeWidth} className={className} />;
    case "02": // few clouds
      return isNight ? <CloudMoon size={size} strokeWidth={strokeWidth} className={className} /> : <CloudSun size={size} strokeWidth={strokeWidth} className={className} />;
    case "03": // scattered clouds
    case "04": // broken clouds
      return <Cloudy size={size} strokeWidth={strokeWidth} className={className} />;
    case "09": // shower rain
      return <CloudDrizzle size={size} strokeWidth={strokeWidth} className={className} />;
    case "10": // rain
      return <CloudRain size={size} strokeWidth={strokeWidth} className={className} />;
    case "11": // thunderstorm
      return <CloudLightning size={size} strokeWidth={strokeWidth} className={className} />;
    case "13": // snow
      return <Snowflake size={size} strokeWidth={strokeWidth} className={className} />;
    case "50": // mist/fog
      return <CloudFog size={size} strokeWidth={strokeWidth} className={className} />;
    default:
      return <Cloud size={size} strokeWidth={strokeWidth} className={className} />;
  }
}
