"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Field, Sensor } from "@/lib/types";

interface FarmLeafletMapProps {
  fields: Field[];
  sensors: Sensor[];
  selectedFieldId: string | null;
  onSelectField: (fieldId: string) => void;
  ndviMode: boolean;
}

export default function FarmLeafletMap({
  fields,
  sensors,
  selectedFieldId,
  onSelectField,
  ndviMode,
}: FarmLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const centerLat = fields[0]?.latitude ?? 12.5841;
    const centerLon = fields[0]?.longitude ?? 77.0439;

    const map = L.map(containerRef.current, {
      center: [centerLat, centerLon],
      zoom: 15,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    fields.forEach((field) => {
      const lat = field.latitude ?? 12.5841;
      const lon = field.longitude ?? 77.0439;
      const delta = 0.0012 * Math.sqrt(Math.max(1, field.area_acres));

      const health = field.health_score ?? 80;
      const color = ndviMode
        ? health >= 85
          ? "#15803d"
          : health >= 70
          ? "#eab308"
          : "#dc2626"
        : selectedFieldId === field.id
        ? "#059669"
        : "#0284c7";

      const poly = L.polygon(
        [
          [lat - delta, lon - delta],
          [lat - delta, lon + delta],
          [lat + delta, lon + delta],
          [lat + delta, lon - delta],
        ],
        {
          color,
          fillColor: color,
          fillOpacity: ndviMode ? 0.55 : 0.3,
          weight: selectedFieldId === field.id ? 3 : 2,
        }
      );

      poly.bindTooltip(
        `<strong>${field.name}</strong><br/>${field.area_acres} Acres • Health: ${health}%`,
        { sticky: true }
      );
      poly.on("click", () => onSelectField(field.id));
      poly.addTo(group);
    });

    sensors.forEach((sen) => {
      const fld = fields.find((f) => f.id === sen.field_id) ?? fields[0];
      if (!fld) return;
      const marker = L.circleMarker(
        [
          (fld.latitude ?? 12.5841) + (Math.random() - 0.5) * 0.0008,
          (fld.longitude ?? 77.0439) + (Math.random() - 0.5) * 0.0008,
        ],
        {
          radius: 7,
          color: "#0f172a",
          fillColor: sen.status === "Alert" ? "#ef4444" : "#10b981",
          fillOpacity: 0.95,
          weight: 2,
        }
      );
      marker.bindPopup(
        `<strong>${sen.name}</strong><br/>${sen.sensor_type}: ${sen.last_value}${sen.unit} (${sen.status})`
      );
      marker.addTo(group);
    });

    if (fields[0]) {
      const target = fields.find((f) => f.id === selectedFieldId) ?? fields[0];
      map.setView([target.latitude ?? 12.5841, target.longitude ?? 77.0439], 15);
    }
  }, [fields, sensors, selectedFieldId, ndviMode, onSelectField]);

  return (
    <div
      ref={containerRef}
      className="h-[420px] w-full rounded-xl overflow-hidden border border-slate-200 z-0"
    />
  );
}
