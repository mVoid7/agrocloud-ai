import { NextRequest, NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { readDemoDb } from "@/lib/demo-store";
import { computeIrrigationRecommendation } from "@/lib/engines/irrigation";
import { fetchOpenMeteoWeather } from "@/lib/engines/weather";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const farmIdFilter = searchParams.get("farmId") || "all";

  let db = readDemoDb();
  if (!session.isDemo) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const [farms, fields, crops, activities, expenses, sensors, readings, alerts, mandi] =
        await Promise.all([
          supabase.from("farms").select("*"),
          supabase.from("fields").select("*"),
          supabase.from("crop_records").select("*"),
          supabase.from("farming_activities").select("*").order("activity_date", { ascending: false }),
          supabase.from("farm_expenses").select("*"),
          supabase.from("sensors").select("*"),
          supabase.from("sensor_readings").select("*").order("recorded_at", { ascending: true }).limit(60),
          supabase.from("sensor_alerts").select("*").order("created_at", { ascending: false }),
          supabase.from("mandi_prices").select("*"),
        ]);

      db = {
        ...db,
        farms: farms.data ?? [],
        fields: fields.data ?? [],
        crop_records: crops.data ?? [],
        farming_activities: activities.data ?? [],
        farm_expenses: expenses.data ?? [],
        sensors: sensors.data ?? [],
        sensor_readings: readings.data ?? [],
        sensor_alerts: alerts.data ?? [],
        mandi_prices: (mandi.data && mandi.data.length > 0) ? mandi.data : db.mandi_prices,
      };
    }
  }

  const filterByFarm = <T extends { farm_id?: string | null }>(arr: T[]) =>
    farmIdFilter === "all" ? arr : arr.filter((i) => i.farm_id === farmIdFilter);

  const farms =
    farmIdFilter === "all" ? db.farms : db.farms.filter((f) => f.id === farmIdFilter);
  const fields = filterByFarm(db.fields);
  const crops = filterByFarm(db.crop_records);
  const activities = filterByFarm(db.farming_activities);
  const expenses = filterByFarm(db.farm_expenses);
  const sensors = filterByFarm(db.sensors);
  const alerts = filterByFarm(db.sensor_alerts);

  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount_inr), 0);
  const estimatedYieldValue = crops.reduce((s, c) => s + Number(c.estimated_revenue_inr), 0);
  const avgHealth =
    fields.length > 0
      ? Math.round(fields.reduce((s, f) => s + Number(f.health_score ?? 80), 0) / fields.length)
      : 85;

  const moistureSensors = sensors.filter((s) => s.sensor_type === "Soil Moisture");
  const avgMoisture =
    moistureSensors.length > 0
      ? Number(
          (
            moistureSensors.reduce((s, sen) => s + Number(sen.last_value ?? 45), 0) /
            moistureSensors.length
          ).toFixed(1)
        )
      : 45;

  const primaryFarm = farms[0] ?? db.farms[0];
  const weather = await fetchOpenMeteoWeather(
    primaryFarm?.latitude ?? 12.5841,
    primaryFarm?.longitude ?? 77.0439,
    primaryFarm?.location ?? "Mandya, Karnataka"
  );

  const primaryCrop = crops[0];
  const irrigation = computeIrrigationRecommendation({
    soilMoisturePercent: avgMoisture,
    cropName: primaryCrop?.crop_name ?? "Tomato",
    growthStage: primaryCrop?.growth_stage ?? "Vegetative",
    rainProbabilityPercent: weather.rain_probability_percent,
    recentRainfallMm: weather.precipitation_mm,
    temperatureC: weather.temperature_c,
  });

  // Expense breakdown by category
  const expenseByCategoryMap: Record<string, number> = {};
  for (const exp of expenses) {
    expenseByCategoryMap[exp.category] =
      (expenseByCategoryMap[exp.category] ?? 0) + Number(exp.amount_inr);
  }
  const expenseByCategory = Object.entries(expenseByCategoryMap).map(([name, value]) => ({
    name,
    value,
  }));

  // Crop distribution
  const cropDistMap: Record<string, number> = {};
  for (const c of crops) {
    const fld = db.fields.find((f) => f.id === c.field_id);
    cropDistMap[c.crop_name] = (cropDistMap[c.crop_name] ?? 0) + Number(fld?.area_acres ?? 1);
  }
  const cropDistribution = Object.entries(cropDistMap).map(([name, acres]) => ({
    name,
    acres,
  }));

  const topMandi = [...db.mandi_prices].sort(
    (a, b) => Number(b.modal_price_inr) - Number(a.modal_price_inr)
  )[0];

  return NextResponse.json({
    isDemo: session.isDemo,
    kpis: {
      totalFarms: farms.length,
      totalFields: fields.length,
      activeCrops: crops.filter((c) => c.status === "Active").length,
      avgSoilMoisture: avgMoisture,
      totalExpenses,
      estimatedYieldValue,
      estimatedProfit: estimatedYieldValue - totalExpenses,
      farmHealth: avgHealth,
      unreadAlerts: alerts.filter((a) => !a.is_read).length,
    },
    farms: db.farms,
    fields,
    crops,
    activities: activities.slice(0, 6),
    alerts: alerts.slice(0, 5),
    sensors,
    sensorReadings: db.sensor_readings.slice(-24),
    weather,
    irrigation,
    topMandi,
    charts: {
      expenseByCategory,
      cropDistribution,
    },
  });
}
