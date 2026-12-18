"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Award, Plus, Store, Truck } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/components/providers/AppProvider";
import type { MarketComparisonRow } from "@/lib/engines/mandi";
import type { MandiPrice } from "@/lib/types";
import { formatINR } from "@/lib/utils";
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

const CROPS = ["Tomato", "Onion", "Rice", "Ragi", "Maize", "Potato", "Beans", "Wheat"];

export default function MandiPage() {
  const { t } = useApp();
  const [crop, setCrop] = useState("Tomato");
  const [quantity, setQuantity] = useState(25);
  const [transport, setTransport] = useState(140);
  const [comparisons, setComparisons] = useState<MarketComparisonRow[]>([]);
  const [prices, setPrices] = useState<MandiPrice[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  const [newPrice, setNewPrice] = useState({
    market_name: "Bengaluru",
    state: "Karnataka",
    crop_name: "Tomato",
    min_price_inr: 1700,
    max_price_inr: 2450,
    modal_price_inr: 2150,
  });

  const loadMandi = useCallback(async () => {
    const params = new URLSearchParams({
      crop,
      quantity: String(quantity),
      transport: String(transport),
    });
    const res = await fetch(`/api/mandi?${params.toString()}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setComparisons(data.comparisons ?? []);
      setPrices(data.prices ?? []);
    }
  }, [crop, quantity, transport]);

  useEffect(() => {
    loadMandi();
  }, [loadMandi]);

  const handleAddPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/mandi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPrice),
    });
    if (res.ok) {
      setShowAdd(false);
      setCrop(newPrice.crop_name);
      await loadMandi();
    }
  };

  const bestMarket = comparisons.find((c) => c.is_best);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{t.nav.mandi}</h1>
            <Badge variant="warning">Demo Market Data</Badge>
          </div>
          <p className="text-sm text-slate-500">
            Compare Karnataka APMC market prices, factor in transport cost, and find the highest net
            selling price.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4" /> Add Market Price
        </Button>
      </div>

      {showAdd && (
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <CardTitle>Add Sample Mandi Price Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddPrice} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <div>
                <Label>Market</Label>
                <Input
                  required
                  value={newPrice.market_name}
                  onChange={(e) => setNewPrice({ ...newPrice, market_name: e.target.value })}
                />
              </div>
              <div>
                <Label>Crop</Label>
                <Select
                  value={newPrice.crop_name}
                  onChange={(e) => setNewPrice({ ...newPrice, crop_name: e.target.value })}
                >
                  {CROPS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Min Price (₹/qtl)</Label>
                <Input
                  type="number"
                  value={newPrice.min_price_inr}
                  onChange={(e) =>
                    setNewPrice({ ...newPrice, min_price_inr: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>Max Price (₹/qtl)</Label>
                <Input
                  type="number"
                  value={newPrice.max_price_inr}
                  onChange={(e) =>
                    setNewPrice({ ...newPrice, max_price_inr: Number(e.target.value) })
                  }
                />
              </div>
              <div>
                <Label>Modal Price (₹/qtl)</Label>
                <Input
                  type="number"
                  value={newPrice.modal_price_inr}
                  onChange={(e) =>
                    setNewPrice({ ...newPrice, modal_price_inr: Number(e.target.value) })
                  }
                />
              </div>
              <div className="sm:col-span-5 flex gap-2">
                <Button type="submit">{t.common.save}</Button>
                <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>
                  {t.common.cancel}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Calculator Controls */}
      <Card>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>Select Crop</Label>
            <Select value={crop} onChange={(e) => setCrop(e.target.value)}>
              {CROPS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label>Harvest Quantity (Quintals)</Label>
            <Input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
            />
          </div>
          <div>
            <Label>Base Transport Cost (₹ / Quintal)</Label>
            <Input
              type="number"
              min={0}
              value={transport}
              onChange={(e) => setTransport(Number(e.target.value) || 0)}
            />
          </div>
        </CardContent>
      </Card>

      {bestMarket && (
        <Card className="border-l-4 border-l-emerald-600 bg-emerald-50/40">
          <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                <Award className="h-5 w-5 text-emerald-700" />
                Best Market Recommendation: {bestMarket.market_name} APMC
              </div>
              <p className="text-xs text-slate-600">
                Net selling price = Modal price ({formatINR(bestMarket.modal_price_inr)}) − Transport (
                {formatINR(bestMarket.transport_cost_per_quintal)}) ={" "}
                <strong>{formatINR(bestMarket.net_selling_price_per_quintal)}/qtl</strong>
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500">Est. Net Revenue ({quantity} qtl)</div>
              <div className="text-2xl font-bold text-emerald-800">
                {formatINR(bestMarket.total_net_revenue_inr)}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="h-4 w-4 text-emerald-700" />
              Market Price Comparison ({crop})
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisons}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="market_name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="modal_price_inr" name="Modal Price (₹)" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar
                  dataKey="net_selling_price_per_quintal"
                  name="Net Price (₹)"
                  fill="#0f172a"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-emerald-700" />
              Net Selling Price Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-3">Market</th>
                  <th className="py-2 pr-3">Range (₹)</th>
                  <th className="py-2 pr-3">Modal</th>
                  <th className="py-2 pr-3">Transport</th>
                  <th className="py-2 text-right">Net Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {comparisons.map((row) => (
                  <tr key={row.market_name} className={row.is_best ? "bg-emerald-50/50" : ""}>
                    <td className="py-2.5 pr-3 font-medium text-slate-900">
                      {row.market_name}{" "}
                      {row.is_best && <Badge variant="success">Best</Badge>}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-slate-500">
                      {row.min_price_inr}–{row.max_price_inr}
                    </td>
                    <td className="py-2.5 pr-3">{formatINR(row.modal_price_inr)}</td>
                    <td className="py-2.5 pr-3 text-slate-500">
                      -{formatINR(row.transport_cost_per_quintal)}
                    </td>
                    <td className="py-2.5 text-right font-bold text-emerald-700">
                      {formatINR(row.net_selling_price_per_quintal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[11px] text-slate-400 mt-3">
              Showing {prices.length} seeded demonstration mandi records. Not a live APMC feed.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
