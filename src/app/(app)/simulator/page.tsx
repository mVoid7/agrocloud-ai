"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Sliders } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { runFarmSimulation } from "@/lib/engines/agriculture-ai";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Label,
  Select,
} from "@/components/ui/primitives";

const INITIAL_SIM = {
  cropType: "Tomato",
  farmAreaAcres: 4,
  soilMoisture: 42,
  temperatureC: 30,
  rainfallMm: 5,
  irrigationMm: 12,
  fertilizerKgPerAcre: 65,
};

export default function SimulatorPage() {
  const { t } = useApp();
  const [sim, setSim] = useState(INITIAL_SIM);

  const result = useMemo(() => runFarmSimulation(sim), [sim]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{t.nav.simulator}</h1>
            <Badge variant="info">Interactive What-If Model</Badge>
          </div>
          <p className="text-sm text-slate-500">
            Adjust soil moisture, weather, irrigation, and fertilizer inputs to see transparent
            simulated effects on crop health and yield.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setSim(INITIAL_SIM)}>
          <RotateCcw className="h-4 w-4" /> Reset Simulation
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-emerald-700" />
              Simulation Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Crop Type</Label>
                <Select
                  value={sim.cropType}
                  onChange={(e) => setSim({ ...sim, cropType: e.target.value })}
                >
                  <option value="Tomato">Tomato</option>
                  <option value="Paddy (Rice)">Paddy (Rice)</option>
                  <option value="Ragi (Finger Millet)">Ragi (Finger Millet)</option>
                  <option value="Onion">Onion</option>
                  <option value="Maize">Maize</option>
                </Select>
              </div>
              <div>
                <Label>Farm Area: {sim.farmAreaAcres} Acres</Label>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={sim.farmAreaAcres}
                  onChange={(e) => setSim({ ...sim, farmAreaAcres: Number(e.target.value) })}
                  className="w-full accent-emerald-700"
                />
              </div>
            </div>

            <div>
              <Label>Initial Soil Moisture: {sim.soilMoisture}%</Label>
              <input
                type="range"
                min={10}
                max={90}
                value={sim.soilMoisture}
                onChange={(e) => setSim({ ...sim, soilMoisture: Number(e.target.value) })}
                className="w-full accent-emerald-700"
              />
            </div>

            <div>
              <Label>Air Temperature: {sim.temperatureC}°C</Label>
              <input
                type="range"
                min={10}
                max={44}
                value={sim.temperatureC}
                onChange={(e) => setSim({ ...sim, temperatureC: Number(e.target.value) })}
                className="w-full accent-emerald-700"
              />
            </div>

            <div>
              <Label>Rainfall: {sim.rainfallMm} mm</Label>
              <input
                type="range"
                min={0}
                max={80}
                value={sim.rainfallMm}
                onChange={(e) => setSim({ ...sim, rainfallMm: Number(e.target.value) })}
                className="w-full accent-emerald-700"
              />
            </div>

            <div>
              <Label>Applied Irrigation: {sim.irrigationMm} mm</Label>
              <input
                type="range"
                min={0}
                max={60}
                value={sim.irrigationMm}
                onChange={(e) => setSim({ ...sim, irrigationMm: Number(e.target.value) })}
                className="w-full accent-emerald-700"
              />
            </div>

            <div>
              <Label>Fertilizer Application: {sim.fertilizerKgPerAcre} kg/acre</Label>
              <input
                type="range"
                min={0}
                max={150}
                value={sim.fertilizerKgPerAcre}
                onChange={(e) => setSim({ ...sim, fertilizerKgPerAcre: Number(e.target.value) })}
                className="w-full accent-emerald-700"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Simulated Farm Outcome</CardTitle>
            <Badge
              variant={
                result.crop_health_score >= 80
                  ? "success"
                  : result.crop_health_score >= 60
                  ? "warning"
                  : "danger"
              }
            >
              Health Score: {result.crop_health_score}/100
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Water Stress Risk</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">
                  {result.water_stress_risk}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Growth Conditions</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">
                  {result.growth_conditions}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Est. Yield Change</div>
                <div
                  className={`text-lg font-bold mt-0.5 ${
                    result.estimated_yield_change_percent >= 0
                      ? "text-emerald-700"
                      : "text-red-600"
                  }`}
                >
                  {result.estimated_yield_change_percent >= 0 ? "+" : ""}
                  {result.estimated_yield_change_percent}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div className="text-xs text-slate-500">Fertilizer Efficiency</div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">
                  {result.fertilizer_efficiency_percent}%
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 text-sm text-slate-700">
              <div>
                <strong>Additional Irrigation Needed:</strong> {result.irrigation_required_mm} mm
              </div>
              <p className="text-xs text-slate-600 mt-1">{result.summary}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
