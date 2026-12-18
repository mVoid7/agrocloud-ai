import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import {
  evaluateSensorThresholdAndCreateAlert,
  readDemoDb,
  writeDemoDb,
} from "@/lib/demo-store";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { SensorType } from "@/lib/types";
import { uid } from "@/lib/utils";

const registerSensorSchema = z.object({
  farm_id: z.string().min(1),
  field_id: z.string().optional().nullable(),
  name: z.string().min(2).max(100),
  sensor_type: z.enum([
    "Soil Moisture",
    "Soil Temperature",
    "Air Temperature",
    "Humidity",
    "Rainfall",
    "Light Intensity",
  ]),
  min_threshold: z.number(),
  max_threshold: z.number(),
});

const UNIT_MAP: Record<SensorType, string> = {
  "Soil Moisture": "%",
  "Soil Temperature": "°C",
  "Air Temperature": "°C",
  Humidity: "%",
  Rainfall: "mm",
  "Light Intensity": "lux",
};

function generateRealisticDelta(sensorType: SensorType, prev: number): number {
  const jitter = (Math.random() - 0.48) * 3.2;
  if (sensorType === "Soil Moisture") {
    return Number(Math.max(12, Math.min(95, prev + jitter)).toFixed(1));
  }
  if (sensorType === "Air Temperature" || sensorType === "Soil Temperature") {
    return Number(Math.max(10, Math.min(44, prev + jitter * 0.6)).toFixed(1));
  }
  if (sensorType === "Humidity") {
    return Number(Math.max(20, Math.min(98, prev + jitter)).toFixed(1));
  }
  if (sensorType === "Rainfall") {
    return Number(Math.max(0, Math.min(90, prev + (Math.random() - 0.5) * 4)).toFixed(1));
  }
  return Number(Math.max(500, Math.min(95000, prev + (Math.random() - 0.5) * 3500)).toFixed(0));
}

export async function GET() {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.isDemo) {
    const db = readDemoDb();
    return NextResponse.json({
      sensors: db.sensors,
      readings: db.sensor_readings.slice(-80),
      alerts: db.sensor_alerts,
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "DB error" }, { status: 500 });

  const [senRes, readRes, alertRes] = await Promise.all([
    supabase.from("sensors").select("*").order("created_at", { ascending: false }),
    supabase.from("sensor_readings").select("*").order("recorded_at", { ascending: true }).limit(120),
    supabase.from("sensor_alerts").select("*").order("created_at", { ascending: false }).limit(40),
  ]);

  return NextResponse.json({
    sensors: senRes.data ?? [],
    readings: readRes.data ?? [],
    alerts: alertRes.data ?? [],
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const action = body?.action as string | undefined;

  if (session.isDemo) {
    const db = readDemoDb();

    if (action === "register") {
      const parsed = registerSensorSchema.safeParse(body.data);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });

      const unit = UNIT_MAP[parsed.data.sensor_type];
      const initialVal = Number(
        ((parsed.data.min_threshold + parsed.data.max_threshold) / 2).toFixed(1)
      );

      const sensor = {
        id: uid("sen"),
        user_id: session.userId,
        ...parsed.data,
        unit,
        is_simulating: true,
        is_simulated: true,
        status: "Online" as const,
        last_value: initialVal,
        last_reading_at: new Date().toISOString(),
      };
      db.sensors.unshift(sensor);
      db.sensor_readings.push({
        id: uid("sr"),
        user_id: session.userId,
        sensor_id: sensor.id,
        value: initialVal,
        unit,
        source: "virtual_simulation",
        is_abnormal: false,
        recorded_at: new Date().toISOString(),
      });
      writeDemoDb(db);
      return NextResponse.json({ ok: true, sensor });
    }

    if (action === "toggle") {
      const sensorId = body.sensorId as string;
      const sensor = db.sensors.find((s) => s.id === sensorId);
      if (!sensor) return NextResponse.json({ error: "Sensor not found" }, { status: 404 });
      sensor.is_simulating = !sensor.is_simulating;
      sensor.status = sensor.is_simulating ? "Online" : "Paused";
      writeDemoDb(db);
      return NextResponse.json({ ok: true, sensor });
    }

    if (action === "simulate_tick") {
      let alertsCreated = 0;
      const now = new Date().toISOString();
      for (const sensor of db.sensors) {
        if (!sensor.is_simulating) continue;
        const nextVal = generateRealisticDelta(sensor.sensor_type, sensor.last_value ?? 50);
        sensor.last_value = nextVal;
        sensor.last_reading_at = now;
        const isAbnormal = evaluateSensorThresholdAndCreateAlert(db, sensor, nextVal);
        if (isAbnormal) alertsCreated++;
        db.sensor_readings.push({
          id: uid("sr"),
          user_id: session.userId,
          sensor_id: sensor.id,
          value: nextVal,
          unit: sensor.unit,
          source: "virtual_simulation",
          is_abnormal: isAbnormal,
          recorded_at: now,
        });
      }
      if (db.sensor_readings.length > 200) {
        db.sensor_readings = db.sensor_readings.slice(-200);
      }
      writeDemoDb(db);
      return NextResponse.json({
        ok: true,
        alertsCreated,
        sensors: db.sensors,
        readings: db.sensor_readings.slice(-80),
        alerts: db.sensor_alerts,
      });
    }

    if (action === "manual_entry") {
      const sensorId = body.sensorId as string;
      const value = Number(body.value);
      if (!sensorId || !Number.isFinite(value)) {
        return NextResponse.json({ error: "Valid sensorId and numeric value required" }, { status: 400 });
      }
      const sensor = db.sensors.find((s) => s.id === sensorId);
      if (!sensor) return NextResponse.json({ error: "Sensor not found" }, { status: 404 });

      const now = new Date().toISOString();
      sensor.last_value = value;
      sensor.last_reading_at = now;
      const isAbnormal = evaluateSensorThresholdAndCreateAlert(db, sensor, value);

      db.sensor_readings.push({
        id: uid("sr"),
        user_id: session.userId,
        sensor_id: sensor.id,
        value,
        unit: sensor.unit,
        source: "manual_entry",
        is_abnormal: isAbnormal,
        recorded_at: now,
      });
      writeDemoDb(db);
      return NextResponse.json({ ok: true, isAbnormal, sensor, alerts: db.sensor_alerts });
    }

    if (action === "csv_upload") {
      const sensorId = body.sensorId as string;
      const csvText = String(body.csvText ?? "");
      const sensor = db.sensors.find((s) => s.id === sensorId);
      if (!sensor) return NextResponse.json({ error: "Sensor not found" }, { status: 404 });

      const lines = csvText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length < 2) {
        return NextResponse.json(
          { error: "CSV must contain a header row (value,timestamp) and at least 1 data row." },
          { status: 400 }
        );
      }

      const header = lines[0].toLowerCase();
      if (!header.includes("value")) {
        return NextResponse.json(
          { error: "Invalid CSV header: must include a 'value' column." },
          { status: 400 }
        );
      }

      let imported = 0;
      let abnormalCount = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        const num = Number(cols[0]);
        if (!Number.isFinite(num)) {
          return NextResponse.json(
            { error: `Invalid numeric value on CSV line ${i + 1}: "${cols[0]}"` },
            { status: 400 }
          );
        }
        const recordedAt =
          cols[1] && !Number.isNaN(Date.parse(cols[1]))
            ? new Date(cols[1]).toISOString()
            : new Date().toISOString();

        const isAbnormal = evaluateSensorThresholdAndCreateAlert(db, sensor, num);
        if (isAbnormal) abnormalCount++;
        sensor.last_value = num;
        sensor.last_reading_at = recordedAt;

        db.sensor_readings.push({
          id: uid("sr"),
          user_id: session.userId,
          sensor_id: sensor.id,
          value: num,
          unit: sensor.unit,
          source: "csv_upload",
          is_abnormal: isAbnormal,
          recorded_at: recordedAt,
        });
        imported++;
      }

      writeDemoDb(db);
      return NextResponse.json({
        ok: true,
        imported,
        abnormalCount,
        sensors: db.sensors,
        readings: db.sensor_readings.slice(-80),
        alerts: db.sensor_alerts,
      });
    }

    return NextResponse.json({ error: "Invalid sensor action" }, { status: 400 });
  }

  // Supabase mode
  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "DB error" }, { status: 500 });

  if (action === "register") {
    const parsed = registerSensorSchema.safeParse(body.data);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });
    const unit = UNIT_MAP[parsed.data.sensor_type];
    const initialVal = Number(
      ((parsed.data.min_threshold + parsed.data.max_threshold) / 2).toFixed(1)
    );
    const { data, error } = await supabase
      .from("sensors")
      .insert({
        user_id: session.userId,
        ...parsed.data,
        unit,
        is_simulating: true,
        is_simulated: true,
        status: "Online",
        last_value: initialVal,
        last_reading_at: new Date().toISOString(),
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, sensor: data });
  }

  return NextResponse.json({ ok: true });
}
