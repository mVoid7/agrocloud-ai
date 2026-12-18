"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  IndianRupee,
  Layers,
  Plus,
  Sprout,
  Tractor,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import type {
  ActivityType,
  CropRecord,
  ExpenseCategory,
  Farm,
  FarmExpense,
  FarmingActivity,
  Field,
  GrowthStage,
  SoilType,
} from "@/lib/types";
import { formatDate, formatINR } from "@/lib/utils";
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

const GROWTH_STAGES: GrowthStage[] = [
  "Germination",
  "Seedling",
  "Vegetative",
  "Flowering",
  "Fruiting",
  "Maturity",
  "Harvested",
];

const SOIL_TYPES: SoilType[] = [
  "Alluvial",
  "Black Cotton",
  "Red Loamy",
  "Laterite",
  "Sandy Loam",
  "Clay Loam",
];

const ACTIVITY_TYPES: ActivityType[] = [
  "Sowing",
  "Irrigation",
  "Fertilizer application",
  "Pesticide spraying",
  "Weed removal",
  "Harvesting",
];

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Seeds",
  "Fertilizers",
  "Pesticides",
  "Labor",
  "Irrigation",
  "Equipment",
  "Other",
];

export default function FarmsPage() {
  const { t, selectedFarmId } = useApp();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [activities, setActivities] = useState<FarmingActivity[]>([]);
  const [expenses, setExpenses] = useState<FarmExpense[]>([]);
  const [tab, setTab] = useState<"overview" | "crops" | "activities" | "expenses">("overview");

  const [showForm, setShowForm] = useState<
    null | "farm" | "field" | "crop" | "activity" | "expense"
  >(null);

  const [farmForm, setFarmForm] = useState({
    name: "",
    location: "",
    district: "Mandya",
    state: "Karnataka",
    total_area_acres: 4,
    irrigation_type: "Drip & Canal",
  });

  const [fieldForm, setFieldForm] = useState({
    farm_id: "",
    name: "",
    area_acres: 2,
    location_label: "",
    soil_type: "Red Loamy" as SoilType,
    soil_ph: 6.6,
  });

  const [cropForm, setCropForm] = useState({
    farm_id: "",
    field_id: "",
    crop_name: "Tomato",
    variety: "Arka Rakshak",
    sowing_date: new Date().toISOString().slice(0, 10),
    expected_harvest_date: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
    growth_stage: "Vegetative" as GrowthStage,
    progress_percent: 35,
    estimated_yield_quintals: 80,
    estimated_revenue_inr: 150000,
  });

  const [actForm, setActForm] = useState({
    farm_id: "",
    field_id: "",
    activity_type: "Irrigation" as ActivityType,
    activity_date: new Date().toISOString().slice(0, 10),
    notes: "",
    cost_inr: 500,
  });

  const [expForm, setExpForm] = useState({
    farm_id: "",
    category: "Fertilizers" as ExpenseCategory,
    amount_inr: 2500,
    expense_date: new Date().toISOString().slice(0, 10),
    description: "",
  });

  const loadData = useCallback(async () => {
    const res = await fetch("/api/farms", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setFarms(data.farms ?? []);
    setFields(data.fields ?? []);
    setCrops(data.crop_records ?? []);
    setActivities(data.farming_activities ?? []);
    setExpenses(data.farm_expenses ?? []);

    if (data.farms?.[0]) {
      const fid = data.farms[0].id;
      setFieldForm((p) => ({ ...p, farm_id: p.farm_id || fid }));
      setCropForm((p) => ({
        ...p,
        farm_id: p.farm_id || fid,
        field_id: p.field_id || data.fields?.[0]?.id || "",
      }));
      setActForm((p) => ({ ...p, farm_id: p.farm_id || fid }));
      setExpForm((p) => ({ ...p, farm_id: p.farm_id || fid }));
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filterFarm = <T extends { farm_id: string }>(arr: T[]) =>
    selectedFarmId === "all" ? arr : arr.filter((i) => i.farm_id === selectedFarmId);

  const visibleFarms =
    selectedFarmId === "all" ? farms : farms.filter((f) => f.id === selectedFarmId);
  const visibleFields = filterFarm(fields);
  const visibleCrops = filterFarm(crops);
  const visibleActivities = filterFarm(activities);
  const visibleExpenses = filterFarm(expenses);

  const totalExpenses = visibleExpenses.reduce((s, e) => s + Number(e.amount_inr), 0);
  const totalRevenue = visibleCrops.reduce((s, c) => s + Number(c.estimated_revenue_inr), 0);
  const netProfit = totalRevenue - totalExpenses;

  const submitEntity = async (entity: string, data: Record<string, unknown>) => {
    const res = await fetch("/api/farms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, data }),
    });
    if (res.ok) {
      setShowForm(null);
      await loadData();
    }
  };

  const deleteEntity = async (entity: string, id: string) => {
    if (!window.confirm(t.common.confirmDelete)) return;
    await fetch(`/api/farms?entity=${entity}&id=${id}`, { method: "DELETE" });
    await loadData();
  };

  const updateCropStage = async (crop: CropRecord, stage: GrowthStage) => {
    const idx = GROWTH_STAGES.indexOf(stage);
    const progress = Math.round(((idx + 1) / GROWTH_STAGES.length) * 100);
    await fetch("/api/farms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "crop",
        id: crop.id,
        data: {
          growth_stage: stage,
          progress_percent: progress,
          status: stage === "Harvested" ? "Harvested" : "Active",
        },
      }),
    });
    await loadData();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.farms}</h1>
          <p className="text-sm text-slate-500">
            Manage farms, agricultural fields, crop lifecycles, activities, and profitability.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setShowForm("farm")}>
            <Plus className="h-4 w-4" /> {t.farms.addFarm}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowForm("field")}>
            <Plus className="h-4 w-4" /> {t.farms.addField}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowForm("crop")}>
            <Plus className="h-4 w-4" /> {t.farms.addCrop}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setShowForm("activity")}>
            <Plus className="h-4 w-4" /> {t.farms.addActivity}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setShowForm("expense")}>
            <Plus className="h-4 w-4" /> {t.farms.addExpense}
          </Button>
        </div>
      </div>

      {/* Profitability Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">{t.farms.totalRevenue}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{formatINR(totalRevenue)}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">{t.farms.totalCost}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{formatINR(totalExpenses)}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <IndianRupee className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">{t.farms.netProfit}</p>
              <p
                className={`text-2xl font-bold mt-1 ${
                  netProfit >= 0 ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {formatINR(netProfit)}
              </p>
            </div>
            <Badge variant={netProfit >= 0 ? "success" : "danger"}>
              {netProfit >= 0 ? "Profitable" : "Loss"}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Inline Creation Forms */}
      {showForm === "farm" && (
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <CardTitle>{t.farms.addFarm}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitEntity("farm", farmForm);
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <div>
                <Label>Farm Name</Label>
                <Input
                  required
                  value={farmForm.name}
                  onChange={(e) => setFarmForm({ ...farmForm, name: e.target.value })}
                  placeholder="Cauvery Agro Farm"
                />
              </div>
              <div>
                <Label>Location / Village</Label>
                <Input
                  required
                  value={farmForm.location}
                  onChange={(e) => setFarmForm({ ...farmForm, location: e.target.value })}
                  placeholder="Pandavapura, Mandya"
                />
              </div>
              <div>
                <Label>Total Area (Acres)</Label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  value={farmForm.total_area_acres}
                  onChange={(e) =>
                    setFarmForm({ ...farmForm, total_area_acres: Number(e.target.value) })
                  }
                />
              </div>
              <div className="sm:col-span-3 flex gap-2">
                <Button type="submit">{t.common.save}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(null)}>
                  {t.common.cancel}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showForm === "field" && (
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <CardTitle>{t.farms.addField}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitEntity("field", fieldForm);
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              <div>
                <Label>Farm</Label>
                <Select
                  value={fieldForm.farm_id}
                  onChange={(e) => setFieldForm({ ...fieldForm, farm_id: e.target.value })}
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Field Name</Label>
                <Input
                  required
                  value={fieldForm.name}
                  onChange={(e) => setFieldForm({ ...fieldForm, name: e.target.value })}
                  placeholder="East Plot 2"
                />
              </div>
              <div>
                <Label>Area (Acres)</Label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  value={fieldForm.area_acres}
                  onChange={(e) =>
                    setFieldForm({ ...fieldForm, area_acres: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>Location Label</Label>
                <Input
                  required
                  value={fieldForm.location_label}
                  onChange={(e) => setFieldForm({ ...fieldForm, location_label: e.target.value })}
                  placeholder="Near Borewell 2"
                />
              </div>
              <div>
                <Label>Soil Type</Label>
                <Select
                  value={fieldForm.soil_type}
                  onChange={(e) =>
                    setFieldForm({ ...fieldForm, soil_type: e.target.value as SoilType })
                  }
                >
                  {SOIL_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Soil pH</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={fieldForm.soil_ph}
                  onChange={(e) =>
                    setFieldForm({ ...fieldForm, soil_ph: Number(e.target.value) })
                  }
                />
              </div>
              <div className="sm:col-span-3 flex gap-2">
                <Button type="submit">{t.common.save}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(null)}>
                  {t.common.cancel}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showForm === "crop" && (
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <CardTitle>{t.farms.addCrop}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitEntity("crop", cropForm);
              }}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              <div>
                <Label>Farm</Label>
                <Select
                  value={cropForm.farm_id}
                  onChange={(e) => setCropForm({ ...cropForm, farm_id: e.target.value })}
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Field</Label>
                <Select
                  value={cropForm.field_id}
                  onChange={(e) => setCropForm({ ...cropForm, field_id: e.target.value })}
                >
                  {fields.map((fl) => (
                    <option key={fl.id} value={fl.id}>
                      {fl.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Crop Name</Label>
                <Input
                  required
                  value={cropForm.crop_name}
                  onChange={(e) => setCropForm({ ...cropForm, crop_name: e.target.value })}
                />
              </div>
              <div>
                <Label>Growth Stage</Label>
                <Select
                  value={cropForm.growth_stage}
                  onChange={(e) =>
                    setCropForm({ ...cropForm, growth_stage: e.target.value as GrowthStage })
                  }
                >
                  {GROWTH_STAGES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Sowing Date</Label>
                <Input
                  type="date"
                  value={cropForm.sowing_date}
                  onChange={(e) => setCropForm({ ...cropForm, sowing_date: e.target.value })}
                />
              </div>
              <div>
                <Label>Expected Harvest</Label>
                <Input
                  type="date"
                  value={cropForm.expected_harvest_date}
                  onChange={(e) =>
                    setCropForm({ ...cropForm, expected_harvest_date: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Est. Yield (Quintals)</Label>
                <Input
                  type="number"
                  value={cropForm.estimated_yield_quintals}
                  onChange={(e) =>
                    setCropForm({ ...cropForm, estimated_yield_quintals: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>Est. Revenue (₹)</Label>
                <Input
                  type="number"
                  value={cropForm.estimated_revenue_inr}
                  onChange={(e) =>
                    setCropForm({ ...cropForm, estimated_revenue_inr: Number(e.target.value) })
                  }
                />
              </div>
              <div className="sm:col-span-4 flex gap-2">
                <Button type="submit">{t.common.save}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(null)}>
                  {t.common.cancel}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showForm === "activity" && (
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <CardTitle>{t.farms.addActivity}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitEntity("activity", actForm);
              }}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              <div>
                <Label>Farm</Label>
                <Select
                  value={actForm.farm_id}
                  onChange={(e) => setActForm({ ...actForm, farm_id: e.target.value })}
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Activity Type</Label>
                <Select
                  value={actForm.activity_type}
                  onChange={(e) =>
                    setActForm({ ...actForm, activity_type: e.target.value as ActivityType })
                  }
                >
                  {ACTIVITY_TYPES.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={actForm.activity_date}
                  onChange={(e) => setActForm({ ...actForm, activity_date: e.target.value })}
                />
              </div>
              <div>
                <Label>Cost (₹)</Label>
                <Input
                  type="number"
                  value={actForm.cost_inr}
                  onChange={(e) => setActForm({ ...actForm, cost_inr: Number(e.target.value) })}
                />
              </div>
              <div className="sm:col-span-4">
                <Label>Notes</Label>
                <Input
                  value={actForm.notes}
                  onChange={(e) => setActForm({ ...actForm, notes: e.target.value })}
                  placeholder="Details of work completed..."
                />
              </div>
              <div className="sm:col-span-4 flex gap-2">
                <Button type="submit">{t.common.save}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(null)}>
                  {t.common.cancel}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {showForm === "expense" && (
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <CardTitle>{t.farms.addExpense}</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitEntity("expense", expForm);
              }}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              <div>
                <Label>Farm</Label>
                <Select
                  value={expForm.farm_id}
                  onChange={(e) => setExpForm({ ...expForm, farm_id: e.target.value })}
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Category</Label>
                <Select
                  value={expForm.category}
                  onChange={(e) =>
                    setExpForm({ ...expForm, category: e.target.value as ExpenseCategory })
                  }
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Amount (₹)</Label>
                <Input
                  type="number"
                  required
                  value={expForm.amount_inr}
                  onChange={(e) => setExpForm({ ...expForm, amount_inr: Number(e.target.value) })}
                />
              </div>
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={expForm.expense_date}
                  onChange={(e) => setExpForm({ ...expForm, expense_date: e.target.value })}
                />
              </div>
              <div className="sm:col-span-4">
                <Label>Description</Label>
                <Input
                  value={expForm.description}
                  onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                  placeholder="Invoice or item description"
                />
              </div>
              <div className="sm:col-span-4 flex gap-2">
                <Button type="submit">{t.common.save}</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(null)}>
                  {t.common.cancel}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {(
          [
            ["overview", "Farms & Fields"],
            ["crops", "Crop Timeline"],
            ["activities", "Activities"],
            ["expenses", "Expenses"],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            size="sm"
            variant={tab === key ? "primary" : "ghost"}
            onClick={() => setTab(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tractor className="h-4 w-4 text-emerald-700" />
                Farms ({visibleFarms.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {visibleFarms.map((farm) => (
                <div
                  key={farm.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5"
                >
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">{farm.name}</div>
                    <div className="text-xs text-slate-500">
                      {farm.location} • {farm.total_area_acres} {t.common.acres} •{" "}
                      {farm.irrigation_type}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteEntity("farm", farm.id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-700" />
                Agricultural Fields ({visibleFields.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {visibleFields.map((fld) => (
                <div
                  key={fld.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-3.5"
                >
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">{fld.name}</div>
                    <div className="text-xs text-slate-500">
                      {fld.area_acres} {t.common.acres} • {fld.soil_type} (pH {fld.soil_ph}) •{" "}
                      {fld.location_label}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={fld.health_score >= 80 ? "success" : "warning"}>
                      Health {fld.health_score}%
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteEntity("field", fld.id)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "crops" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleCrops.map((crop) => (
            <Card key={crop.id}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Sprout className="h-4 w-4 text-emerald-700" />
                      <h4 className="font-semibold text-slate-900">{crop.crop_name}</h4>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Variety: {crop.variety} • Sown: {formatDate(crop.sowing_date)} • Harvest:{" "}
                      {formatDate(crop.expected_harvest_date)}
                    </p>
                  </div>
                  <Badge variant={crop.status === "Harvested" ? "dark" : "success"}>
                    {crop.growth_stage}
                  </Badge>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1">
                    <span>Crop Progress</span>
                    <span className="font-semibold">{crop.progress_percent}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full transition-all"
                      style={{ width: `${crop.progress_percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="text-xs text-slate-600">
                    Est. Yield: <strong>{crop.estimated_yield_quintals} qtl</strong> • Rev:{" "}
                    <strong>{formatINR(crop.estimated_revenue_inr)}</strong>
                  </div>
                  <Select
                    aria-label="Update growth stage"
                    value={crop.growth_stage}
                    onChange={(e) => updateCropStage(crop, e.target.value as GrowthStage)}
                    className="w-36 h-8 text-xs"
                  >
                    {GROWTH_STAGES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </Select>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === "activities" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-700" />
              Farming Activity Log
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100">
            {visibleActivities.map((act) => (
              <div key={act.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant="info">{act.activity_type}</Badge>
                    <span className="text-xs text-slate-500">{formatDate(act.activity_date)}</span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1">{act.notes || "No notes"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-900">
                    {formatINR(act.cost_inr)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteEntity("activity", act.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {tab === "expenses" && (
        <Card>
          <CardHeader>
            <CardTitle>Farm Expenses Ledger</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Description</th>
                  <th className="py-2 pr-4 text-right">Amount</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleExpenses.map((exp) => (
                  <tr key={exp.id}>
                    <td className="py-2.5 pr-4 text-slate-600">{formatDate(exp.expense_date)}</td>
                    <td className="py-2.5 pr-4">
                      <Badge>{exp.category}</Badge>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-800">{exp.description}</td>
                    <td className="py-2.5 pr-4 text-right font-semibold text-slate-900">
                      {formatINR(exp.amount_inr)}
                    </td>
                    <td className="py-2.5 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteEntity("expense", exp.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
