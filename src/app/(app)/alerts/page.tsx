"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Bell, CheckCheck, ShieldAlert } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import type { SensorAlert } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Badge, Button, Card, CardContent } from "@/components/ui/primitives";

export default function AlertsPage() {
  const { t } = useApp();
  const [alerts, setAlerts] = useState<SensorAlert[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const loadAlerts = useCallback(async () => {
    const res = await fetch("/api/alerts", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setAlerts(data.alerts ?? []);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const markRead = async (id: string) => {
    await fetch("/api/alerts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadAlerts();
  };

  const markAllRead = async () => {
    await fetch("/api/alerts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAllRead: true }),
    });
    await loadAlerts();
  };

  const enableBrowserNotifications = async () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        new Notification("AgroCloud AI Alerts Enabled", {
          body: "You will be notified when virtual IoT sensors or weather cross safe thresholds.",
        });
      }
    }
  };

  const shown = filter === "unread" ? alerts.filter((a) => !a.is_read) : alerts;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.alerts.title}</h1>
          <p className="text-sm text-slate-500">{t.alerts.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={enableBrowserNotifications}>
            <Bell className="h-4 w-4" /> Enable Browser Alerts
          </Button>
          <Button size="sm" variant="secondary" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" /> {t.common.markAllRead}
          </Button>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          size="sm"
          variant={filter === "all" ? "primary" : "outline"}
          onClick={() => setFilter("all")}
        >
          All ({alerts.length})
        </Button>
        <Button
          size="sm"
          variant={filter === "unread" ? "primary" : "outline"}
          onClick={() => setFilter("unread")}
        >
          {t.common.unread} ({alerts.filter((a) => !a.is_read).length})
        </Button>
      </div>

      {shown.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-500">
            {t.alerts.noAlerts}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {shown.map((alert) => (
            <Card
              key={alert.id}
              className={alert.is_read ? "opacity-75" : "border-l-4 border-l-amber-500"}
            >
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {alert.severity === "critical" || alert.severity === "high" ? (
                      <ShieldAlert className="h-4 w-4 text-red-600" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                    )}
                    <span className="font-semibold text-sm text-slate-900">{alert.title}</span>
                    <Badge
                      variant={
                        alert.severity === "critical" || alert.severity === "high"
                          ? "danger"
                          : "warning"
                      }
                    >
                      {alert.severity.toUpperCase()}
                    </Badge>
                    <Badge>{alert.category}</Badge>
                    <span className="text-xs text-slate-400">{formatDate(alert.created_at)}</span>
                  </div>
                  <p className="text-xs text-slate-600">{alert.description}</p>
                  <p className="text-xs font-medium text-emerald-800">
                    Recommended Action: {alert.recommended_action}
                  </p>
                </div>
                {!alert.is_read && (
                  <Button size="sm" variant="outline" onClick={() => markRead(alert.id)}>
                    Mark Read
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
