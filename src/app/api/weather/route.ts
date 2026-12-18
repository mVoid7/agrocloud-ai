import { NextRequest, NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { readDemoDb } from "@/lib/demo-store";
import { computeIrrigationRecommendation } from "@/lib/engines/irrigation";
import { fetchOpenMeteoWeather } from "@/lib/engines/weather";

export async function GET(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get("lat") ?? 12.5841);
  const lon = Number(searchParams.get("lon") ?? 77.0439);
  const location = searchParams.get("location") ?? "Mandya, Karnataka";
  const crop = searchParams.get("crop") ?? "Tomato";
  const stage = searchParams.get("stage") ?? "Fruiting";

  const weather = await fetchOpenMeteoWeather(lat, lon, location);

  let soilMoisture = 38;
  let recentRain = weather.precipitation_mm;

  if (session.isDemo) {
    const db = readDemoDb();
    const moistureSensors = db.sensors.filter((s) => s.sensor_type === "Soil Moisture");
    if (moistureSensors.length > 0) {
      soilMoisture =
        moistureSensors.reduce((sum, s) => sum + Number(s.last_value ?? 45), 0) /
        moistureSensors.length;
    }
    const rainSensor = db.sensors.find((s) => s.sensor_type === "Rainfall");
    if (rainSensor) {
      recentRain = Math.max(recentRain, Number(rainSensor.last_value ?? 0));
    }
  }

  const overrideMoisture = searchParams.get("moisture");
  if (overrideMoisture !== null && Number.isFinite(Number(overrideMoisture))) {
    soilMoisture = Number(overrideMoisture);
  }

  const recommendation = computeIrrigationRecommendation({
    soilMoisturePercent: soilMoisture,
    cropName: crop,
    growthStage: stage,
    rainProbabilityPercent: weather.rain_probability_percent,
    recentRainfallMm: recentRain,
    temperatureC: weather.temperature_c,
  });

  return NextResponse.json({
    weather,
    soilMoistureUsed: Number(soilMoisture.toFixed(1)),
    recommendation,
  });
}
