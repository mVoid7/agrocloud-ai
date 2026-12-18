"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Bot,
  CloudSun,
  Droplets,
  HeartPulse,
  IndianRupee,
  Layers,
  Sprout,
  Store,
  Tractor,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/providers/AppProvider";
import type {
  CropRecord,
  FarmingActivity,
  IrrigationRecommendation,
  MandiPrice,
  SensorAlert,
  SensorReading,
  WeatherData,
} from "@/lib/types";
import { formatDate, formatINR } from "@/lib/utils";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

interface DashboardPayload {
  isDemo: boolean;
  kpis: {
    totalFarms: number;
    totalFields: number;
    activeCrops: number;
    avgSoilMoisture: number;
    totalExpenses: number;
    estimatedYieldValue: number;
    estimatedProfit: number;
    farmHealth: number;
    unreadAlerts: number;
  };
  crops: CropRecord[];
  activities: FarmingActivity[];
  alerts: SensorAlert[];
  sensorReadings: SensorReading[];
  weather: WeatherData;
  irrigation: IrrigationRecommendation;
  topMandi: MandiPrice;
  charts: {
    expenseByCategory: { name: string; value: number }[];
    cropDistribution: { name: string; acres: number }[];
  };
}

const PIE_COLORS = ["#15803d", "#10b981", "#0284c7", "#f59e0b", "#6366f1"];

export default function DashboardPage() {
  const { t, selectedFarmId } = useApp();
  const [data, setData] = useState<DashboardPayload | null>(null);

  const loadDashboard = useCallback(async () => {
    const res = await fetch(`/api/dashboard?farmId=${selectedFarmId}`, {
      cache: "no-store",
    });
    if (res.ok) {
      setData(await res.json());
    }
  }, [selectedFarmId]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (!data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse" />
        ))}
      </div>
    );
  }

  const { kpis, weather, irrigation, topMandi, charts } = data;

  const sensorChartData = data.sensorReadings.slice(-12).map((r) => ({
    time: new Date(r.recorded_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    value: r.value,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.dashboard.title}</h1>
          <p className="text-sm text-slate-500">{t.dashboard.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/farms">
            <Button size="sm" variant="outline">
              + {t.farms.addFarm}
            </Button>
          </Link>
          <Link href="/ai-assistant">
            <Button size="sm">
              <Bot className="h-4 w-4" /> Ask AI Assistant
            </Button>
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">{t.dashboard.totalFarms}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.totalFarms}</p>
              <p className="text-[11px] text-slate-400">
                {kpis.totalFields} {t.dashboard.totalFields}
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Tractor className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">{t.dashboard.activeCrops}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.activeCrops}</p>
              <p className="text-[11px] text-emerald-700 font-medium">
                {t.dashboard.farmHealth}: {kpis.farmHealth}%
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Sprout className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">{t.dashboard.soilMoisture}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.avgSoilMoisture}%</p>
              <p className="text-[11px] text-sky-700 font-medium">Simulated Virtual IoT</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center">
              <Droplets className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">{t.dashboard.currentWeather}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{weather.temperature_c}°C</p>
              <p className="text-[11px] text-slate-500">
                {weather.condition} • Rain {weather.rain_probability_percent}%
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <CloudSun className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">{t.dashboard.farmExpenses}</p>
              <p className="text-xl font-bold text-slate-900 mt-1">
                {formatINR(kpis.totalExpenses)}
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <IndianRupee className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">{t.dashboard.estimatedYield}</p>
              <p className="text-xl font-bold text-emerald-700 mt-1">
                {formatINR(kpis.estimatedYieldValue)}
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">{t.dashboard.activeAlerts}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.unreadAlerts}</p>
              <Link href="/alerts" className="text-[11px] text-emerald-700 hover:underline">
                {t.common.viewAll}
              </Link>
            </div>
            <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">{t.dashboard.marketSummary}</p>
              <p className="text-lg font-bold text-slate-900 mt-1">
                {topMandi ? `${topMandi.crop_name}: ${formatINR(topMandi.modal_price_inr)}` : "-"}
              </p>
              <p className="text-[11px] text-slate-400">
                {topMandi ? `${topMandi.market_name} (Demo)` : ""}
              </p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Store className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Irrigation Advisory + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-l-4 border-l-emerald-600">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-emerald-700" />
              {t.dashboard.irrigationRec}
            </CardTitle>
            <Badge variant={irrigation.recommended ? "warning" : "success"}>
              {irrigation.recommended ? "Irrigate" : "Hold / Adequate"}
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-slate-700">{irrigation.reason}</p>
            <div className="flex flex-wrap gap-4 text-xs text-slate-600 pt-1">
              <span>
                Water Needed:{" "}
                <strong>{irrigation.water_requirement_liters_per_acre.toLocaleString("en-IN")} L/acre</strong>
              </span>
              <span>
                Risk: <strong>{irrigation.water_stress_risk}</strong>
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-slate-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HeartPulse className="h-4 w-4 text-emerald-700" />
              {t.dashboard.aiInsights}
            </CardTitle>
            <Badge variant="info">Rule-Based Summary</Badge>
          </CardHeader>
          <CardContent className="space-y-1.5 text-xs text-slate-700">
            <p>
              • Est. Net Profit across selected farms:{" "}
              <strong className="text-emerald-700">{formatINR(kpis.estimatedProfit)}</strong>.
            </p>
            <p>
              • {kpis.unreadAlerts > 0 ? `${kpis.unreadAlerts} active alerts require review in the Alert Center.` : "All virtual IoT sensors are operating within safe thresholds."}
            </p>
            <p>
              • Best demo mandi rate right now: {topMandi?.crop_name} at {topMandi?.market_name} (
              {formatINR(topMandi?.modal_price_inr ?? 0)}/qtl).
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.monthlyExpenses}</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.expenseByCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Amount (₹)" fill="#15803d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.cropDistribution}</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.cropDistribution}
                  dataKey="acres"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {charts.cropDistribution.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-700" />
              {t.dashboard.sensorTrends}
            </CardTitle>
            <Badge variant="info">Simulated</Badge>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sensorChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#059669" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.weatherTrend}</CardTitle>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weather.daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="temp_max" name="Max °C" stroke="#f59e0b" fill="#fef3c7" />
                <Area type="monotone" dataKey="rain_probability" name="Rain %" stroke="#0284c7" fill="#e0f2fe" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Crop Growth Progress + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-emerald-700" />
              Crop Growth Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.crops.map((c) => (
              <div key={c.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {c.crop_name} ({c.growth_stage})
                  </span>
                  <span className="text-slate-500">{c.progress_percent}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${c.progress_percent}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.recentActivities}</CardTitle>
            <Link href="/farms" className="text-xs text-emerald-700 hover:underline">
              {t.common.viewAll}
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100">
            {data.activities.map((a) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-slate-900">{a.activity_type}</span>
                  <p className="text-slate-500 line-clamp-1">{a.notes}</p>
                </div>
                <span className="text-slate-400 shrink-0 ml-2">{formatDate(a.activity_date)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
