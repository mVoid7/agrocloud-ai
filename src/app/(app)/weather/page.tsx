"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CloudRain, CloudSun, Droplets, Thermometer, Wind } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/providers/AppProvider";
import type { IrrigationRecommendation, WeatherData } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
} from "@/components/ui/primitives";

const LOCATIONS = [
  { name: "Mandya, Karnataka", lat: 12.5841, lon: 77.0439 },
  { name: "Mysuru, Karnataka", lat: 12.2958, lon: 76.6394 },
  { name: "Bengaluru Rural, Karnataka", lat: 13.1986, lon: 77.7066 },
  { name: "Hubballi, Karnataka", lat: 15.3647, lon: 75.124 },
  { name: "Davanagere, Karnataka", lat: 14.4644, lon: 75.9218 },
];

export default function WeatherPage() {
  const { t } = useApp();
  const [locIdx, setLocIdx] = useState(0);
  const [crop, setCrop] = useState("Tomato");
  const [stage, setStage] = useState("Fruiting");
  const [moistureOverride, setMoistureOverride] = useState<string>("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [soilMoistureUsed, setSoilMoistureUsed] = useState<number>(38);
  const [recommendation, setRecommendation] = useState<IrrigationRecommendation | null>(null);
  const [loading, setLoading] = useState(false);

  const loadWeather = useCallback(async () => {
    setLoading(true);
    const loc = LOCATIONS[locIdx];
    const params = new URLSearchParams({
      lat: String(loc.lat),
      lon: String(loc.lon),
      location: loc.name,
      crop,
      stage,
    });
    if (moistureOverride !== "") {
      params.set("moisture", moistureOverride);
    }
    const res = await fetch(`/api/weather?${params.toString()}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setWeather(data.weather);
      setSoilMoistureUsed(data.soilMoistureUsed);
      setRecommendation(data.recommendation);
    }
    setLoading(false);
  }, [locIdx, crop, stage, moistureOverride]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.weather}</h1>
          <p className="text-sm text-slate-500">
            Live Open-Meteo forecasts paired with transparent rule-based irrigation decision support.
          </p>
        </div>
        {weather && (
          <Badge variant={weather.source === "open-meteo" ? "success" : "warning"}>
            Source: {weather.source === "open-meteo" ? "Open-Meteo Live API" : "Offline Demo Fallback"}
          </Badge>
        )}
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <Label>Farm Location</Label>
            <Select value={locIdx} onChange={(e) => setLocIdx(Number(e.target.value))}>
              {LOCATIONS.map((l, idx) => (
                <option key={l.name} value={idx}>
                  {l.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Crop Type</Label>
            <Select value={crop} onChange={(e) => setCrop(e.target.value)}>
              <option value="Tomato">Tomato</option>
              <option value="Paddy (Rice)">Paddy (Rice)</option>
              <option value="Ragi (Finger Millet)">Ragi (Finger Millet)</option>
              <option value="Onion">Onion</option>
              <option value="Maize">Maize</option>
            </Select>
          </div>
          <div>
            <Label>Growth Stage</Label>
            <Select value={stage} onChange={(e) => setStage(e.target.value)}>
              <option value="Germination">Germination</option>
              <option value="Vegetative">Vegetative</option>
              <option value="Flowering">Flowering</option>
              <option value="Fruiting">Fruiting</option>
              <option value="Maturity">Maturity</option>
            </Select>
          </div>
          <div>
            <Label>Test Soil Moisture % (Optional)</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                min={0}
                max={100}
                value={moistureOverride}
                onChange={(e) => setMoistureOverride(e.target.value)}
                placeholder={`Sensor: ${soilMoistureUsed}%`}
              />
              <Button size="sm" onClick={loadWeather} disabled={loading}>
                Update
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Weather Cards */}
      {weather && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Thermometer className="h-4 w-4 text-amber-500" /> Temperature
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {weather.temperature_c}°C
              </div>
              <div className="text-xs text-slate-500">{weather.condition}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Droplets className="h-4 w-4 text-sky-500" /> Humidity
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {weather.humidity_percent}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <CloudRain className="h-4 w-4 text-blue-600" /> Rain Probability
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {weather.rain_probability_percent}%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Wind className="h-4 w-4 text-slate-500" /> Wind Speed
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {weather.wind_speed_kmh} km/h
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <CloudSun className="h-4 w-4 text-emerald-600" /> Soil Moisture Used
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-1">
                {soilMoistureUsed}%
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Smart Irrigation Recommendation */}
      {recommendation && (
        <Card
          className={`border-l-4 ${
            recommendation.recommended
              ? "border-l-emerald-600 bg-emerald-50/40"
              : "border-l-sky-600 bg-sky-50/40"
          }`}
        >
          <CardHeader>
            <CardTitle className="text-base">
              Smart Irrigation Advisory:{" "}
              <span className={recommendation.recommended ? "text-emerald-700" : "text-sky-700"}>
                {recommendation.recommended ? "IRRIGATION RECOMMENDED" : "DELAY IRRIGATION"}
              </span>
            </CardTitle>
            <Badge
              variant={
                recommendation.water_stress_risk === "Critical" ||
                recommendation.water_stress_risk === "High"
                  ? "danger"
                  : recommendation.water_stress_risk === "Moderate"
                  ? "warning"
                  : "success"
              }
            >
              Water Stress Risk: {recommendation.water_stress_risk}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-slate-700">{recommendation.reason}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg bg-white border border-slate-200 p-3">
                <div className="text-xs text-slate-500">Estimated Water Requirement</div>
                <div className="font-bold text-slate-900">
                  {recommendation.water_requirement_liters_per_acre.toLocaleString("en-IN")} Liters /
                  Acre
                </div>
              </div>
              <div className="rounded-lg bg-white border border-slate-200 p-3">
                <div className="text-xs text-slate-500">Suggested Timing</div>
                <div className="font-bold text-slate-900">{recommendation.suggested_timing}</div>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 pt-1">{recommendation.confidence_label}</p>
          </CardContent>
        </Card>
      )}

      {/* 7-Day Forecast Chart */}
      {weather && (
        <Card>
          <CardHeader>
            <CardTitle>7-Day Temperature & Rain Probability Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weather.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="temp_max"
                  name="Max Temp (°C)"
                  stroke="#f59e0b"
                  fill="#fef3c7"
                />
                <Area
                  type="monotone"
                  dataKey="rain_probability"
                  name="Rain Prob (%)"
                  stroke="#0284c7"
                  fill="#e0f2fe"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
