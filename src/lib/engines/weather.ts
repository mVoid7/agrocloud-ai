import type { WeatherData, WeatherForecastDay } from "@/lib/types";

function mapWmoCodeToCondition(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Foggy / Mist";
  if (code <= 57) return "Light Drizzle";
  if (code <= 67) return "Moderate Rain";
  if (code <= 77) return "Light Showers";
  if (code <= 82) return "Heavy Rain Showers";
  if (code >= 95) return "Thunderstorm";
  return "Cloudy";
}

export async function fetchOpenMeteoWeather(
  latitude: number,
  longitude: number,
  locationName: string
): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,weather_code&timezone=Asia%2FKolkata&forecast_days=7`;

  try {
    const res = await fetch(url, { next: { revalidate: 900 } });
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const data = await res.json();

    const current = data.current ?? {};
    const dailyRaw = data.daily ?? {};

    const daily: WeatherForecastDay[] = (dailyRaw.time ?? []).map(
      (date: string, idx: number) => ({
        date,
        temp_max: Number(dailyRaw.temperature_2m_max?.[idx] ?? 30),
        temp_min: Number(dailyRaw.temperature_2m_min?.[idx] ?? 20),
        rain_probability: Number(
          dailyRaw.precipitation_probability_max?.[idx] ?? 20
        ),
        precipitation_mm: Number(dailyRaw.precipitation_sum?.[idx] ?? 0),
        condition: mapWmoCodeToCondition(
          Number(dailyRaw.weather_code?.[idx] ?? 1)
        ),
      })
    );

    return {
      location_name: locationName,
      latitude,
      longitude,
      temperature_c: Number(current.temperature_2m ?? 28.5),
      humidity_percent: Number(current.relative_humidity_2m ?? 64),
      wind_speed_kmh: Number(current.wind_speed_10m ?? 11.2),
      rain_probability_percent: daily[0]?.rain_probability ?? 25,
      precipitation_mm: Number(current.precipitation ?? 0),
      condition: mapWmoCodeToCondition(Number(current.weather_code ?? 1)),
      source: "open-meteo",
      fetched_at: new Date().toISOString(),
      daily,
    };
  } catch {
    const today = new Date();
    const daily: WeatherForecastDay[] = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      return {
        date: d.toISOString().slice(0, 10),
        temp_max: 30 + (i % 3),
        temp_min: 20 + (i % 2),
        rain_probability: [20, 35, 65, 45, 15, 10, 25][i],
        precipitation_mm: [0, 1.2, 8.4, 3.0, 0, 0, 0.5][i],
        condition: i === 2 ? "Moderate Rain" : i === 3 ? "Partly Cloudy" : "Clear Sky",
      };
    });

    return {
      location_name: locationName,
      latitude,
      longitude,
      temperature_c: 29.4,
      humidity_percent: 62,
      wind_speed_kmh: 10.8,
      rain_probability_percent: 20,
      precipitation_mm: 0,
      condition: "Partly Cloudy",
      source: "fallback-demo",
      fetched_at: new Date().toISOString(),
      daily,
    };
  }
}
