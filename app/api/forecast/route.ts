import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  const apiKey = process.env.WEATHER_API_KEY || process.env.NEXT_PUBLIC_WEATHER_API_KEY || process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "Configuration error: API key missing" }, { status: 500 });
  }

  if (!lat || !lon) {
    return NextResponse.json({ error: "Missing lat/lon parameters" }, { status: 400 });
  }

  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=imperial`;

  try {
    const res = await fetch(url);
    const rawData = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: rawData.message || "Failed to fetch forecast" },
        { status: res.status }
      );
    }

    // OWM forecast returns 3-hour chunks for 5 days.
    // We group them by day (YYYY-MM-DD) to find the true daily high and low.
    const dailyMap = new Map();

    for (const item of rawData.list || []) {
      const dateText = item.dt_txt as string;
      const dateStr = dateText.split(" ")[0]; // "YYYY-MM-DD"

      if (!dailyMap.has(dateStr)) {
        dailyMap.set(dateStr, {
          dt: item.dt, // store the first timestamp of the day
          temp_min: item.main?.temp_min || 0,
          temp_max: item.main?.temp_max || 0,
          description: item.weather?.[0]?.description || "",
          icon: item.weather?.[0]?.icon || "",
          humidity: item.main?.humidity || 0,
          wind_speed: item.wind?.speed || 0,
          pop: item.pop || 0,
        });
      } else {
        const existing = dailyMap.get(dateStr);
        // Find absolute min and max bounds for the day
        if (item.main.temp_min < existing.temp_min) existing.temp_min = item.main.temp_min;
        if (item.main.temp_max > existing.temp_max) existing.temp_max = item.main.temp_max;
        
        // Midday (around 12:00:00) gives the most representative weather description/icon for the day
        if (dateText.includes("12:00:00")) {
          existing.description = item.weather?.[0]?.description || existing.description;
          existing.icon = item.weather?.[0]?.icon || existing.icon;
          existing.humidity = item.main?.humidity || existing.humidity;
          existing.wind_speed = item.wind?.speed || existing.wind_speed;
          existing.pop = Math.max(existing.pop, item.pop || 0);
        }
      }
    }

    // Convert map to array and return up to 5 days, skip the first if it's already over or if we just want 5 days
    // Usually, the first day is "Today", so returning 5 days from today is fine.
    const dailyForecasts = Array.from(dailyMap.values()).slice(0, 5).map(day => ({
      ...day,
      temp_min: Math.round(day.temp_min),
      temp_max: Math.round(day.temp_max),
      pop: Math.round(day.pop * 100) // pop is typically 0 to 1, convert to percentage
    }));

    return NextResponse.json(dailyForecasts);
  } catch (error) {
    console.error("Forecast fetch error:", error);
    return NextResponse.json({ error: "Internal server error connecting to OpenWeather" }, { status: 500 });
  }
}
