"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sprout, UserPlus } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { createClient } from "@/lib/supabase/client";
import type { AppLanguage } from "@/lib/types";
import { Button, Card, CardContent, Input, Label, Select } from "@/components/ui/primitives";

export default function RegisterPage() {
  const router = useRouter();
  const { supabaseConfigured, refreshSession } = useApp();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    village_location: "Mandya, Karnataka",
    preferred_language: "en" as AppLanguage,
    farming_experience_years: 5,
    total_farm_size_acres: 4,
    primary_crops: "Paddy, Ragi, Tomato",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const validatePassword = (pwd: string) => {
    if (pwd.length < 8) return "Password must be at least 8 characters long.";
    if (!/[A-Z]/.test(pwd)) return "Password must include at least one uppercase letter.";
    if (!/[0-9]/.test(pwd)) return "Password must include at least one number.";
    return null;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const pwdError = validatePassword(form.password);
    if (pwdError) {
      setError(pwdError);
      return;
    }

    if (!supabaseConfigured) {
      setError(
        "Supabase is not configured in .env.local. You can use the Demo Farmer Account from the Login page to test the full platform immediately."
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data, error: signUpErr } = await supabase!.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.full_name },
      },
    });

    if (signUpErr) {
      setLoading(false);
      setError(signUpErr.message);
      return;
    }

    if (data.user) {
      await supabase!.from("profiles").upsert({
        id: data.user.id,
        full_name: form.full_name,
        email: form.email,
        phone: form.phone,
        village_location: form.village_location,
        preferred_language: form.preferred_language,
        farming_experience_years: Number(form.farming_experience_years),
        total_farm_size_acres: Number(form.total_farm_size_acres),
        primary_crops: form.primary_crops
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
      });
    }

    setLoading(false);
    if (data.session) {
      await refreshSession();
      router.push("/dashboard");
    } else {
      setSuccess("Registration successful! Please verify your email and then sign in.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#14532d] to-[#064e3b] p-4 py-10">
      <div className="w-full max-w-lg space-y-4">
        <div className="text-center text-white space-y-1">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-emerald-500 flex items-center justify-center">
              <Sprout className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">AgroCloud AI</span>
          </Link>
          <p className="text-xs text-emerald-100/80">Create your farmer cloud account</p>
        </div>

        <Card className="border-0 shadow-2xl">
          <CardContent className="p-6 space-y-4">
            <h1 className="text-lg font-bold text-slate-900">Farmer Registration</h1>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                {success}
              </div>
            )}

            <form onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <Label>Full Name</Label>
                <Input
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Ramesh Gowda"
                />
              </div>

              <div>
                <Label>Email</Label>
                <Input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ramesh@example.com"
                />
              </div>

              <div>
                <Label>Phone Number</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98450 00000"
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

              <div className="sm:col-span-2">
                <Label>Primary Crops (comma separated)</Label>
                <Input
                  value={form.primary_crops}
                  onChange={(e) => setForm({ ...form, primary_crops: e.target.value })}
                />
              </div>

              <div className="sm:col-span-2">
                <Label>Password (min 8 chars, 1 uppercase, 1 number)</Label>
                <Input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="StrongPass1"
                />
              </div>

              <div className="sm:col-span-2 pt-1">
                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  <UserPlus className="h-4 w-4" />
                  {loading ? "Creating account..." : "Register Farmer Account"}
                </Button>
              </div>
            </form>

            <p className="text-center text-xs text-slate-600">
              Already registered?{" "}
              <Link href="/login" className="font-semibold text-emerald-700 hover:underline">
                Sign in here
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
