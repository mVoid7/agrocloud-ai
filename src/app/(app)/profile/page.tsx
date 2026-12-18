"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, User } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import type { AppLanguage } from "@/lib/types";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Select } from "@/components/ui/primitives";

export default function ProfilePage() {
  const { profile, isDemo, refreshSession, t } = useApp();
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    village_location: "",
    preferred_language: "en" as AppLanguage,
    farming_experience_years: 0,
    total_farm_size_acres: 0,
    primary_crops: "",
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name,
        phone: profile.phone ?? "",
        village_location: profile.village_location ?? "",
        preferred_language: profile.preferred_language ?? "en",
        farming_experience_years: profile.farming_experience_years ?? 0,
        total_farm_size_acres: profile.total_farm_size_acres ?? 0,
        primary_crops: (profile.primary_crops ?? []).join(", "),
      });
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    await fetch("/api/auth/session", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: form.full_name,
        phone: form.phone,
        village_location: form.village_location,
        preferred_language: form.preferred_language,
        farming_experience_years: Number(form.farming_experience_years),
        total_farm_size_acres: Number(form.total_farm_size_acres),
        primary_crops: form.primary_crops
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
      }),
    });
    await refreshSession();
    setSaving(false);
    setSaved(true);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.profile}</h1>
          <p className="text-sm text-slate-500">
            Manage your farmer identity, location, primary crops, and language preference.
          </p>
        </div>
        {isDemo && <Badge variant="warning">Demo Account</Badge>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-4 w-4 text-emerald-700" />
            Farmer Account Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Full Name</Label>
              <Input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
            </div>
            <div>
              <Label>Email (Read-only)</Label>
              <Input disabled value={profile?.email ?? ""} className="bg-slate-50" />
            </div>
            <div>
              <Label>Phone Number</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <Label>Village / Location</Label>
              <Input
                value={form.village_location}
                onChange={(e) => setForm({ ...form, village_location: e.target.value })}
              />
            </div>
            <div>
              <Label>Preferred Language</Label>
              <Select
                value={form.preferred_language}
                onChange={(e) =>
                  setForm({ ...form, preferred_language: e.target.value as AppLanguage })
                }
              >
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </Select>
            </div>
            <div>
              <Label>Farming Experience (Years)</Label>
              <Input
                type="number"
                min={0}
                value={form.farming_experience_years}
                onChange={(e) =>
                  setForm({ ...form, farming_experience_years: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <Label>Total Farm Size (Acres)</Label>
              <Input
                type="number"
                step="0.1"
                min={0}
                value={form.total_farm_size_acres}
                onChange={(e) =>
                  setForm({ ...form, total_farm_size_acres: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <Label>Primary Crops (comma separated)</Label>
              <Input
                value={form.primary_crops}
                onChange={(e) => setForm({ ...form, primary_crops: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2 flex items-center gap-3 pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : t.common.save}
              </Button>
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Profile updated!
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
