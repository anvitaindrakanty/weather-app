import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  const apiKey = process.env.WEATHER_API_KEY || process.env.NEXT_PUBLIC_WEATHER_API_KEY || process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: "Configuration error: API key missing" }, { status: 500 });
  }

  let url = "";

  if (lat && lon) {
    url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=imperial`;
  } else if (q) {
    url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(q)}&appid=${apiKey}&units=imperial`;
  } else {
    return NextResponse.json({ error: "Missing query parameter" }, { status: 400 });
  }

  try {
    let res = await fetch(url);
    let rawData = await res.json();

    // If q is all digits (e.g. a zip/pin code) and the primary `q=` query failed,
    // fallback to using OWM's `zip=` parameter which handles postal codes better in some cases.
    if (!res.ok && q && /^[a-zA-Z0-9\s]+$/.test(q)) {
       // if it failed, let's try the zip endpoint just in case it's a numeric/mixed postal code
       if (/^\d+$/.test(q.trim())) {
         let zipUrl = `https://api.openweathermap.org/data/2.5/weather?zip=${encodeURIComponent(q)}&appid=${apiKey}&units=imperial`;
         let zipRes = await fetch(zipUrl);
         if (zipRes.ok) {
           res = zipRes;
           rawData = await zipRes.json();
         }
       }
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: rawData.message ? `City/Location not found (${rawData.message})` : "Failed to fetch weather" },
        { status: res.status }
      );
    }

    // Map OWM response to WeatherData interface
    const weatherData = {
      name: rawData.name,
      country: rawData.sys?.country || "",
      temp: rawData.main?.temp || 0,
      feels_like: rawData.main?.feels_like || 0,
      temp_min: rawData.main?.temp_min || 0,
      temp_max: rawData.main?.temp_max || 0,
      humidity: rawData.main?.humidity || 0,
      pressure: rawData.main?.pressure || 0,
      wind_speed: rawData.wind?.speed || 0,
      wind_deg: rawData.wind?.deg || 0,
      visibility: rawData.visibility || 0,
      description: rawData.weather?.[0]?.description || "",
      icon: rawData.weather?.[0]?.icon || "",
      sunrise: rawData.sys?.sunrise || 0,
      sunset: rawData.sys?.sunset || 0,
      timezone: rawData.timezone || 0,
      clouds: rawData.clouds?.all || 0,
      lat: rawData.coord?.lat || 0,
      lon: rawData.coord?.lon || 0,
    };

    // Fetch the 5-day forecast to find the true daily high and low for "Today"
    // OpenWeatherMap's Current Weather API temp_min/temp_max often just returns the variance 
    // at a specific moment across a city, rather than the daily minimum and maximum.
    try {
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${weatherData.lat}&lon=${weatherData.lon}&appid=${apiKey}&units=imperial`;
      const forecastRes = await fetch(forecastUrl);
      if (forecastRes.ok) {
        const forecastData = await forecastRes.json();
        
        // Find chunks belonging to the current day
        if (forecastData.list && forecastData.list.length > 0) {
          const todayStr = (forecastData.list[0].dt_txt as string).split(" ")[0];
          let dailyMin = weatherData.temp_min;
          let dailyMax = weatherData.temp_max;

          for (const item of forecastData.list) {
            const dStr = (item.dt_txt as string).split(" ")[0];
            if (dStr === todayStr) {
               if (item.main.temp_min < dailyMin) dailyMin = item.main.temp_min;
               if (item.main.temp_max > dailyMax) dailyMax = item.main.temp_max;
            }
          }
          
          weatherData.temp_min = dailyMin;
          weatherData.temp_max = dailyMax;
        }
      }
    } catch (forecastErr) {
      // It's non-critical, we proceed with current weather min/max if it fails
      console.error("Failed to fetch forecast bounds:", forecastErr);
    }

    // Round the values for a cleaner UI display
    weatherData.temp = Math.round(weatherData.temp);
    weatherData.feels_like = Math.round(weatherData.feels_like);
    weatherData.temp_min = Math.round(weatherData.temp_min);
    weatherData.temp_max = Math.round(weatherData.temp_max);

    return NextResponse.json(weatherData);
  } catch (error) {
    console.error("Weather fetch error:", error);
    return NextResponse.json({ error: "Internal server error connecting to OpenWeather" }, { status: 500 });
  }
}
