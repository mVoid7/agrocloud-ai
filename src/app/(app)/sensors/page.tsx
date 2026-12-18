"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Upload,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/providers/AppProvider";
import type { Farm, Sensor, SensorReading, SensorType } from "@/lib/types";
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

const SENSOR_TYPES: SensorType[] = [
  "Soil Moisture",
  "Soil Temperature",
  "Air Temperature",
  "Humidity",
  "Rainfall",
  "Light Intensity",
];

export default function SensorsPage() {
  const { t, selectedFarmId } = useApp();
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [readings, setReadings] = useState<SensorReading[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedSensorId, setSelectedSensorId] = useState<string>("");
  const [autoSim, setAutoSim] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [manualValue, setManualValue] = useState("");
  const [csvStatus, setCsvStatus] = useState("");

  const [newSensor, setNewSensor] = useState({
    farm_id: "",
    name: "",
    sensor_type: "Soil Moisture" as SensorType,
    min_threshold: 35,
    max_threshold: 85,
  });

  const loadData = useCallback(async () => {
    const [senRes, farmRes] = await Promise.all([
      fetch("/api/sensors", { cache: "no-store" }),
      fetch("/api/farms", { cache: "no-store" }),
    ]);
    if (senRes.ok) {
      const data = await senRes.json();
      setSensors(data.sensors ?? []);
      setReadings(data.readings ?? []);
      if (!selectedSensorId && data.sensors?.[0]) {
        setSelectedSensorId(data.sensors[0].id);
      }
    }
    if (farmRes.ok) {
      const fdata = await farmRes.json();
      setFarms(fdata.farms ?? []);
      if (fdata.farms?.[0]) {
        setNewSensor((p) => ({ ...p, farm_id: p.farm_id || fdata.farms[0].id }));
      }
    }
  }, [selectedSensorId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const runTick = useCallback(async () => {
    const res = await fetch("/api/sensors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "simulate_tick" }),
    });
    if (res.ok) {
      const data = await res.json();
      setSensors(data.sensors ?? []);
      setReadings(data.readings ?? []);
    }
  }, []);

  useEffect(() => {
    if (!autoSim) return;
    const id = setInterval(() => {
      runTick();
    }, 5000);
    return () => clearInterval(id);
  }, [autoSim, runTick]);

  const toggleSensor = async (sensorId: string) => {
    await fetch("/api/sensors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle", sensorId }),
    });
    await loadData();
  };

  const registerSensor = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/sensors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "register", data: newSensor }),
    });
    if (res.ok) {
      setShowRegister(false);
      setNewSensor((p) => ({ ...p, name: "" }));
      await loadData();
    }
  };

  const submitManualEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSensorId || !manualValue) return;
    await fetch("/api/sensors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "manual_entry",
        sensorId: selectedSensorId,
        value: Number(manualValue),
      }),
    });
    setManualValue("");
    await loadData();
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSensorId) return;
    const text = await file.text();
    const res = await fetch("/api/sensors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "csv_upload",
        sensorId: selectedSensorId,
        csvText: text,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCsvStatus(`Error: ${data.error}`);
    } else {
      setCsvStatus(
        `Imported ${data.imported} readings (${data.abnormalCount} abnormal alerts triggered).`
      );
      await loadData();
    }
    e.target.value = "";
  };

  const visibleSensors =
    selectedFarmId === "all"
      ? sensors
      : sensors.filter((s) => s.farm_id === selectedFarmId);

  const activeSensor =
    visibleSensors.find((s) => s.id === selectedSensorId) ?? visibleSensors[0];

  const chartData = readings
    .filter((r) => r.sensor_id === activeSensor?.id)
    .map((r) => ({
      time: new Date(r.recorded_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      value: r.value,
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{t.nav.sensors}</h1>
            <Badge variant="info">{t.simulatedBadge}</Badge>
          </div>
          <p className="text-sm text-slate-500">
            Virtual agricultural IoT telemetry — clearly labeled simulated sensor streams, manual
            entry, CSV import, and threshold alerting.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={runTick}>
            <RefreshCw className="h-4 w-4" /> Generate Reading Tick
          </Button>
          <Button
            size="sm"
            variant={autoSim ? "danger" : "primary"}
            onClick={() => setAutoSim(!autoSim)}
          >
            {autoSim ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {autoSim ? "Stop Auto-Sim (5s)" : "Start Auto-Sim"}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setShowRegister(!showRegister)}>
            <Plus className="h-4 w-4" /> Register Sensor
          </Button>
        </div>
      </div>

      {showRegister && (
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <CardTitle>Register Virtual IoT Sensor</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={registerSensor} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <div>
                <Label>Farm</Label>
                <Select
                  value={newSensor.farm_id}
                  onChange={(e) => setNewSensor({ ...newSensor, farm_id: e.target.value })}
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Sensor Name</Label>
                <Input
                  required
                  value={newSensor.name}
                  onChange={(e) => setNewSensor({ ...newSensor, name: e.target.value })}
                  placeholder="V-IoT Moisture E1"
                />
              </div>
              <div>
                <Label>Type</Label>
                <Select
                  value={newSensor.sensor_type}
                  onChange={(e) =>
                    setNewSensor({ ...newSensor, sensor_type: e.target.value as SensorType })
                  }
                >
                  {SENSOR_TYPES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Min Threshold</Label>
                <Input
                  type="number"
                  value={newSensor.min_threshold}
                  onChange={(e) =>
                    setNewSensor({ ...newSensor, min_threshold: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>Max Threshold</Label>
                <Input
                  type="number"
                  value={newSensor.max_threshold}
                  onChange={(e) =>
                    setNewSensor({ ...newSensor, max_threshold: Number(e.target.value) })
                  }
                />
              </div>
              <div className="sm:col-span-5 flex gap-2">
                <Button type="submit">{t.common.save}</Button>
                <Button type="button" variant="outline" onClick={() => setShowRegister(false)}>
                  {t.common.cancel}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Sensor Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleSensors.map((sensor) => (
          <Card
            key={sensor.id}
            onClick={() => setSelectedSensorId(sensor.id)}
            className={`cursor-pointer transition-all ${
              activeSensor?.id === sensor.id ? "ring-2 ring-emerald-600" : "hover:border-slate-300"
            }`}
          >
            <CardContent className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">{sensor.sensor_type}</span>
                <Badge
                  variant={
                    sensor.status === "Alert"
                      ? "danger"
                      : sensor.status === "Online"
                      ? "success"
                      : "default"
                  }
                >
                  {sensor.status}
                </Badge>
              </div>
              <div className="flex items-baseline justify-between">
                <div className="text-2xl font-bold text-slate-900">
                  {sensor.last_value}
                  <span className="text-sm font-normal text-slate-500 ml-1">{sensor.unit}</span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSensor(sensor.id);
                  }}
                >
                  {sensor.is_simulating ? "Pause" : "Start"}
                </Button>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium text-slate-700">{sensor.name}</span>
                <span>
                  Safe: {sensor.min_threshold}–{sensor.max_threshold}
                  {sensor.unit}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart + Manual Entry + CSV Upload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-700" />
              {activeSensor ? `${activeSensor.name} (${activeSensor.sensor_type})` : "Sensor Chart"}
            </CardTitle>
            <Badge variant="info">Simulated Telemetry</Badge>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Manual Sensor Reading</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={submitManualEntry} className="space-y-3">
                <div>
                  <Label>Target Sensor</Label>
                  <Select
                    value={activeSensor?.id ?? ""}
                    onChange={(e) => setSelectedSensorId(e.target.value)}
                  >
                    {visibleSensors.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.unit})
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>Value ({activeSensor?.unit})</Label>
                  <Input
                    type="number"
                    step="0.1"
                    required
                    value={manualValue}
                    onChange={(e) => setManualValue(e.target.value)}
                    placeholder="e.g., 22.5"
                  />
                </div>
                <Button type="submit" className="w-full" size="sm">
                  Record Reading
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-4 w-4 text-emerald-700" />
                CSV Sensor Upload
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <p className="text-xs text-slate-500">
                Upload a CSV file with header <code>value,timestamp</code> (e.g.,{" "}
                <code>26.5,2026-12-18T10:00:00Z</code>). Out-of-range values trigger alerts.
              </p>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvUpload}
                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
              />
              {csvStatus && (
                <p className="text-xs font-medium text-emerald-700">{csvStatus}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
