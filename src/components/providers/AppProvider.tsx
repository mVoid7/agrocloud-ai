"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getTranslations, type TranslationKeys } from "@/lib/i18n/translations";
import type { AppLanguage, Profile } from "@/lib/types";

interface AppContextValue {
  authenticated: boolean;
  loading: boolean;
  isDemo: boolean;
  supabaseConfigured: boolean;
  profile: Profile | null;
  language: AppLanguage;
  t: TranslationKeys;
  selectedFarmId: string;
  setSelectedFarmId: (id: string) => void;
  setLanguage: (lang: AppLanguage) => Promise<void>;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  resetDemo: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [supabaseConfigured, setSupabaseConfigured] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [language, setLangState] = useState<AppLanguage>("en");
  const [selectedFarmId, setSelectedFarmId] = useState("all");

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session", { cache: "no-store" });
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      setIsDemo(Boolean(data.isDemo));
      setSupabaseConfigured(Boolean(data.supabaseConfigured));
      if (data.profile) {
        setProfile(data.profile);
        if (data.profile.preferred_language) {
          setLangState(data.profile.preferred_language);
        }
      } else {
        setProfile(null);
      }
    } catch {
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const setLanguage = async (lang: AppLanguage) => {
    setLangState(lang);
    if (authenticated) {
      await fetch("/api/auth/session", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferred_language: lang }),
      });
      setProfile((prev) => (prev ? { ...prev, preferred_language: lang } : prev));
    }
  };

  const logout = async () => {
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthenticated(false);
    setProfile(null);
    router.push("/login");
  };

  const resetDemo = async () => {
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset-demo" }),
    });
    await refreshSession();
    router.refresh();
  };

  return (
    <AppContext.Provider
      value={{
        authenticated,
        loading,
        isDemo,
        supabaseConfigured,
        profile,
        language,
        t: getTranslations(language),
        selectedFarmId,
        setSelectedFarmId,
        setLanguage,
        refreshSession,
        logout,
        resetDemo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
