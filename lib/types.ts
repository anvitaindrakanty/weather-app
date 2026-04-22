export interface WeatherData {
  name: string;
  country: string;
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  wind_deg: number;
  visibility: number;
  description: string;
  icon: string;
  sunrise: number;
  sunset: number;
  timezone: number;
  clouds: number;
  lat: number;
  lon: number;
}

export interface ForecastItem {
  dt: number;
  temp_min: number;
  temp_max: number;
  description: string;
  icon: string;
  humidity: number;
  wind_speed: number;
  pop: number;
}

export interface ApiError {
  message: string;
  code?: number;
}

// ─── CRUD Types ────────────────────────────────────────────────────────────────

export interface SavedSearch {
  id: string;            // unique UUID
  query: string;         // what the user typed (or "GPS")
  label: string;         // user-editable friendly name
  locationName: string;  // e.g. "Detroit, US"
  lat: number;
  lon: number;
  temp: number;
  description: string;
  icon: string;
  savedAt: string;       // ISO date string
  notes: string;         // user can add freeform notes
}