"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Bell,
  Bot,
  CheckCircle2,
  CloudSun,
  Globe,
  Map as MapIcon,
  ShieldCheck,
  Sliders,
  Sprout,
  Store,
  Tractor,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { Badge, Button, Card, CardContent } from "@/components/ui/primitives";

const FEATURES = [
  {
    icon: Tractor,
    title: "Multi-Farm & Crop Management",
    desc: "Manage multiple farms, soil profiles, sowing-to-harvest timelines, activities, and automatic profit/expense ledgers.",
  },
  {
    icon: Activity,
    title: "Virtual IoT Smart Monitoring",
    desc: "Simulate soil moisture, temperature, humidity, and rainfall sensors with CSV upload and automatic threshold alerts.",
  },
  {
    icon: CloudSun,
    title: "Open-Meteo Weather & Irrigation",
    desc: "Live 7-day weather forecasts combined with rule-based irrigation recommendations and water stress risk analysis.",
  },
  {
    icon: Bot,
    title: "AI Farm Intelligence Center",
    desc: "Multilingual AI assistant, rule-based crop suitability scoring, leaf disease inspection, and yield estimation.",
  },
  {
    icon: Store,
    title: "Mandi Price & Net Profit Analytics",
    desc: "Compare Bengaluru, Mysuru, Hubballi, Davanagere, and Tumakuru markets with transport cost deductions.",
  },
  {
    icon: MapIcon,
    title: "Digital Farm Twin & Simulator",
    desc: "Interactive OpenStreetMap field twin with NDVI-style health layers plus a real-time what-if farm simulator.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { refreshSession } = useApp();

  const handleQuickDemo = async () => {
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "demo-login" }),
    });
    await refreshSession();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-emerald-700 flex items-center justify-center text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900">
                AgroCloud AI
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs text-emerald-700 font-medium">
                Smart Agriculture Platform
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="sm">
                Register
              </Button>
            </Link>
            <Button size="sm" onClick={handleQuickDemo}>
              Live Demo
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-[#0f172a] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6 z-10">
            <Badge variant="success" className="bg-emerald-900/60 text-emerald-300 border-emerald-700">
              <Globe className="h-3.5 w-3.5" /> English • ಕನ್ನಡ • हिन्दी • தமிழ் • తెలుగు
            </Badge>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Cloud Intelligence for{" "}
              <span className="text-emerald-400">Modern Indian Farmers</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              AgroCloud AI unifies farm &amp; crop management, virtual IoT telemetry, Open-Meteo
              irrigation advisories, AI crop intelligence, mandi net-price analytics, and an
              interactive digital farm twin in one cloud platform.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" onClick={handleQuickDemo}>
                Launch Demo Farmer Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Link href="/register">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-slate-600 bg-slate-900/60 text-white hover:bg-slate-800"
                >
                  Create Farmer Account
                </Button>
              </Link>
            </div>
            <div className="flex flex-wrap gap-5 pt-2 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Supabase PostgreSQL + RLS
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Open-Meteo Live Weather
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Virtual IoT &amp; CSV Import
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl bg-emerald-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-farm.jpg"
                alt="Green agricultural fields in India with smart irrigation"
                className="w-full h-72 sm:h-96 object-cover"
              />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-800/90 border border-slate-700 p-3">
                <div className="text-lg font-bold text-emerald-400">6+</div>
                <div className="text-[11px] text-slate-300">Virtual IoT Types</div>
              </div>
              <div className="rounded-xl bg-slate-800/90 border border-slate-700 p-3">
                <div className="text-lg font-bold text-emerald-400">5</div>
                <div className="text-[11px] text-slate-300">Indian Languages</div>
              </div>
              <div className="rounded-xl bg-slate-800/90 border border-slate-700 p-3">
                <div className="text-lg font-bold text-emerald-400">19</div>
                <div className="text-[11px] text-slate-300">RLS Database Tables</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules */}
      <section className="py-16 bg-[#f8faf9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge variant="success">Integrated SaaS Architecture</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Every Farming Decision Connected in Real Time
            </h2>
            <p className="text-sm text-slate-600">
              Built with Next.js App Router, Supabase PostgreSQL, Recharts, and Leaflet maps —
              ready for live demonstration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="hover:border-emerald-300 transition-colors">
                  <CardContent className="p-6 space-y-3">
                    <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-slate-900">{f.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform Highlights */}
      <section className="py-14 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-slate-200 p-5 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Bell className="h-4 w-4 text-emerald-700" /> Automated Threshold Alerts
            </div>
            <p className="text-xs text-slate-600">
              Low soil moisture, high heat stress, and excess rainfall automatically generate
              actionable alerts in the database.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-5 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Sliders className="h-4 w-4 text-emerald-700" /> Interactive Farm Simulator
            </div>
            <p className="text-xs text-slate-600">
              Test how changes in irrigation, fertilizer, temperature, and moisture impact water
              stress and crop yield.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-5 space-y-2">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" /> Row-Level Security (RLS)
            </div>
            <p className="text-xs text-slate-600">
              Every farmer&apos;s farms, fields, expenses, and sensor streams are strictly isolated
              with PostgreSQL RLS policies.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-slate-50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>AgroCloud AI — Smart Agriculture Intelligence Platform</span>
          <span>Built with Next.js, TypeScript, Tailwind CSS, Supabase &amp; Open-Meteo</span>
        </div>
      </footer>
    </div>
  );
}
