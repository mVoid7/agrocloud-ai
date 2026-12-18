"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Activity, Eye, Layers, MapPin, Plane } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import type { CropRecord, Field, Sensor } from "@/lib/types";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui/primitives";

const FarmLeafletMap = dynamic(() => import("@/components/maps/FarmLeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="h-[420px] w-full rounded-xl bg-slate-100 flex items-center justify-center text-sm text-slate-500">
      Loading OpenStreetMap Digital Twin...
    </div>
  ),
});

export default function DigitalTwinPage() {
  const { t, selectedFarmId } = useApp();
  const [fields, setFields] = useState<Field[]>([]);
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [ndviMode, setNdviMode] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/farms", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/sensors", { cache: "no-store" }).then((r) => r.json()),
    ]).then(([fData, sData]) => {
      const flds = fData.fields ?? [];
      setFields(flds);
      setCrops(fData.crop_records ?? []);
      setSensors(sData.sensors ?? []);
      if (flds[0]) setSelectedFieldId(flds[0].id);
    });
  }, []);

  const visibleFields =
    selectedFarmId === "all"
      ? fields
      : fields.filter((f) => f.farm_id === selectedFarmId);

  const selectedField =
    visibleFields.find((f) => f.id === selectedFieldId) ?? visibleFields[0] ?? null;
  const fieldCrop = crops.find((c) => c.field_id === selectedField?.id);
  const fieldSensors = sensors.filter((s) => s.field_id === selectedField?.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{t.nav.twin}</h1>
            <Badge variant="info">Illustrative Simulation (Not Live Satellite)</Badge>
          </div>
          <p className="text-sm text-slate-500">
            Interactive OpenStreetMap farm twin with NDVI-style vegetation health overlay, virtual
            sensor nodes, and field telemetry.
          </p>
        </div>

        <Button
          size="sm"
          variant={ndviMode ? "primary" : "outline"}
          onClick={() => setNdviMode(!ndviMode)}
        >
          <Eye className="h-4 w-4" />
          {ndviMode ? "NDVI Health Layer: ON" : "NDVI Health Layer: OFF"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-700" />
              Interactive Farm Map & Illustrative Field Plots
            </CardTitle>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-600" /> Healthy
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500 ml-2" /> Watch
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-600 ml-2" /> Stress
            </div>
          </CardHeader>
          <CardContent>
            <FarmLeafletMap
              fields={visibleFields}
              sensors={sensors}
              selectedFieldId={selectedField?.id ?? null}
              onSelectField={setSelectedFieldId}
              ndviMode={ndviMode}
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-700" />
                Select Field Plot
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {visibleFields.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFieldId(f.id)}
                  className={`w-full text-left rounded-lg border px-3 py-2 text-xs transition-colors cursor-pointer ${
                    selectedField?.id === f.id
                      ? "border-emerald-600 bg-emerald-50 text-emerald-950"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>{f.name}</span>
                    <span>{f.health_score}%</span>
                  </div>
                  <div className="text-slate-500">
                    {f.area_acres} Acres • {f.soil_type}
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          {selectedField && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plane className="h-4 w-4 text-emerald-700" />
                  Drone & Field Inspector (Simulated)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Field</span>
                  <span className="font-semibold text-slate-900">{selectedField.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Simulated NDVI Index</span>
                  <span className="font-semibold text-emerald-700">
                    {(0.35 + (selectedField.health_score / 100) * 0.5).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Active Crop</span>
                  <span className="font-semibold text-slate-900">
                    {fieldCrop ? `${fieldCrop.crop_name} (${fieldCrop.growth_stage})` : "Fallow"}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <div className="font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                    <Activity className="h-3.5 w-3.5 text-emerald-700" />
                    Attached Virtual Sensors ({fieldSensors.length})
                  </div>
                  {fieldSensors.length === 0 ? (
                    <p className="text-slate-400">No sensors assigned to this plot.</p>
                  ) : (
                    fieldSensors.map((s) => (
                      <div key={s.id} className="flex justify-between py-1">
                        <span>{s.sensor_type}</span>
                        <span className="font-semibold">
                          {s.last_value}
                          {s.unit}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
