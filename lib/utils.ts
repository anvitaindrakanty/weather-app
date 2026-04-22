export function formatTime(unix: number, timezone: number): string {
  const date = new Date((unix + timezone) * 1000);
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${minutes} ${ampm}`;
}

export function formatDay(unix: number): string {
  const date = new Date(unix * 1000);
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export function windDirection(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

export function getWeatherBackground(description: string, icon: string): string {
  const isNight = icon.endsWith("n");
  const desc = description.toLowerCase();

  if (desc.includes("thunder")) return isNight ? "from-gray-900 via-yellow-950 to-gray-900" : "from-gray-700 via-yellow-900 to-gray-800";
  if (desc.includes("snow")) return isNight ? "from-slate-800 via-blue-950 to-slate-900" : "from-blue-100 via-slate-200 to-blue-200";
  if (desc.includes("rain") || desc.includes("drizzle")) return isNight ? "from-slate-900 via-blue-950 to-slate-900" : "from-slate-500 via-blue-700 to-slate-600";
  if (desc.includes("cloud")) return isNight ? "from-gray-900 via-slate-800 to-gray-900" : "from-slate-400 via-gray-500 to-slate-500";
  if (desc.includes("mist") || desc.includes("fog")) return isNight ? "from-gray-800 via-slate-700 to-gray-900" : "from-gray-300 via-slate-400 to-gray-400";
  if (isNight) return "from-indigo-950 via-blue-950 to-slate-950";
  return "from-sky-400 via-blue-500 to-indigo-500";
}