"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Bot,
  CloudSun,
  Globe,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Menu,
  RotateCcw,
  Sliders,
  Sprout,
  Store,
  Tractor,
  User,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { LANGUAGE_LABELS } from "@/lib/i18n/translations";
import type { AppLanguage, Farm } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge, Button, Select } from "@/components/ui/primitives";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    authenticated,
    loading,
    isDemo,
    profile,
    language,
    t,
    selectedFarmId,
    setSelectedFarmId,
    setLanguage,
    logout,
    resetDemo,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [weatherTemp, setWeatherTemp] = useState<number | null>(null);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!loading && !authenticated) {
      router.replace("/login");
    }
  }, [loading, authenticated, router]);

  useEffect(() => {
    if (!authenticated) return;
    fetch("/api/farms")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.farms) setFarms(d.farms);
      })
      .catch(() => {});

    fetch("/api/alerts")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.alerts) {
          setUnreadAlerts(d.alerts.filter((a: { is_read: boolean }) => !a.is_read).length);
        }
      })
      .catch(() => {});

    fetch("/api/weather")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.weather?.temperature_c) setWeatherTemp(d.weather.temperature_c);
      })
      .catch(() => {});
  }, [authenticated, pathname]);

  if (loading || !authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-700 flex items-center justify-center text-white animate-pulse">
            <Sprout className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-slate-600">{t.common.loading}</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/farms", label: t.nav.farms, icon: Tractor },
    { href: "/sensors", label: t.nav.sensors, icon: Activity },
    { href: "/weather", label: t.nav.weather, icon: CloudSun },
    { href: "/ai-assistant", label: t.nav.ai, icon: Bot },
    { href: "/mandi", label: t.nav.mandi, icon: Store },
    { href: "/digital-twin", label: t.nav.twin, icon: MapIcon },
    { href: "/simulator", label: t.nav.simulator, icon: Sliders },
    { href: "/alerts", label: t.nav.alerts, icon: Bell, badge: unreadAlerts },
    { href: "/profile", label: t.nav.profile, icon: User },
  ];

  const handleResetDemo = async () => {
    setResetting(true);
    await resetDemo();
    setResetting(false);
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex bg-[#f8faf9]">
      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-[#0f172a] text-slate-100 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-sm">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">
                {t.appName}
              </div>
              <div className="text-[10px] text-emerald-400 font-medium">
                Smart Agri Cloud
              </div>
            </div>
          </Link>
          <button
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-600/20 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-2">
          {isDemo && (
            <button
              onClick={handleResetDemo}
              disabled={resetting}
              className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className={cn("h-3.5 w-3.5", resetting && "animate-spin")} />
              {t.common.resetDemo}
            </button>
          )}
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            {t.nav.logout}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Farm Selector */}
            <div className="hidden sm:flex items-center gap-2">
              <Select
                aria-label="Select farm"
                value={selectedFarmId}
                onChange={(e) => setSelectedFarmId(e.target.value)}
                className="w-48 h-8 text-xs bg-slate-50"
              >
                <option value="all">{t.common.allFarms}</option>
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </Select>
            </div>

            {isDemo && (
              <Badge variant="warning" className="hidden md:inline-flex">
                {t.demoBadge}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {weatherTemp !== null && (
              <Link
                href="/weather"
                className="hidden md:flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <CloudSun className="h-3.5 w-3.5 text-amber-500" />
                <span>{weatherTemp.toFixed(1)}°C</span>
              </Link>
            )}

            {/* Language Switcher */}
            <div className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-slate-500 hidden sm:block" />
              <Select
                aria-label={t.common.language}
                value={language}
                onChange={(e) => setLanguage(e.target.value as AppLanguage)}
                className="w-28 h-8 text-xs bg-slate-50"
              >
                {(Object.keys(LANGUAGE_LABELS) as AppLanguage[]).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code].native}
                  </option>
                ))}
              </Select>
            </div>

            {/* Notification Bell */}
            <Link href="/alerts">
              <Button variant="outline" size="sm" className="relative px-2.5">
                <Bell className="h-4 w-4 text-slate-600" />
                {unreadAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-600 text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadAlerts}
                  </span>
                )}
              </Button>
            </Link>

            {/* Profile Pill */}
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 hover:bg-slate-100"
            >
              <div className="h-6 w-6 rounded-full bg-emerald-700 text-white text-xs font-bold flex items-center justify-center">
                {profile?.full_name?.charAt(0)?.toUpperCase() ?? "F"}
              </div>
              <span className="hidden sm:inline text-xs font-medium text-slate-800 max-w-[110px] truncate">
                {profile?.full_name ?? "Farmer"}
              </span>
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
