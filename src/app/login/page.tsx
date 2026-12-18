"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, ShieldCheck, Sprout } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { createClient } from "@/lib/supabase/client";
import { Badge, Button, Card, CardContent, Input, Label } from "@/components/ui/primitives";

export default function LoginPage() {
  const router = useRouter();
  const { refreshSession, supabaseConfigured } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email.includes("@") || password.length < 6) {
      setError("Please enter a valid email and password (minimum 6 characters).");
      return;
    }

    if (!supabaseConfigured) {
      setError(
        "Supabase credentials are not configured in .env.local. Use the Demo Farmer Login below for instant local access."
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: authErr } = await supabase!.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);

    if (authErr) {
      setError(authErr.message);
      return;
    }

    await refreshSession();
    router.push("/dashboard");
  };

  const handlePasswordReset = async () => {
    setError("");
    setMessage("");
    if (!email.includes("@")) {
      setError("Enter your email address above first to receive a password reset link.");
      return;
    }
    if (!supabaseConfigured) {
      setError("Password reset requires Supabase Auth configuration in .env.local.");
      return;
    }
    const supabase = createClient();
    const { error: resetErr } = await supabase!.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (resetErr) setError(resetErr.message);
    else setMessage("Password reset email sent. Check your inbox.");
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "demo-login" }),
    });
    await refreshSession();
    setLoading(false);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#14532d] to-[#064e3b] p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center text-white space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg">
              <Sprout className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">AgroCloud AI</span>
          </Link>
          <p className="text-sm text-emerald-100/80">
            Smart Agriculture Intelligence & Farm Command Center
          </p>
        </div>

        <Card className="border-0 shadow-2xl">
          <CardContent className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-bold text-slate-900">Farmer Sign In</h1>
              <Badge variant={supabaseConfigured ? "success" : "warning"}>
                {supabaseConfigured ? "Cloud Auth Ready" : "Local Demo Ready"}
              </Badge>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}
            {message && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                {message}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@example.com"
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <Label htmlFor="password" className="mb-0">
                    Password
                  </Label>
                  <button
                    type="button"
                    onClick={handlePasswordReset}
                    className="text-xs text-emerald-700 hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400">Or instant demo</span>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                Live College Project Demo Account
              </div>
              <p className="text-xs text-emerald-800/80">
                Sign in as <strong>Ramesh Gowda</strong> (Mandya, Karnataka) with pre-seeded
                farms, virtual IoT sensors, expenses, and market data.
              </p>
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={handleDemoLogin}
                disabled={loading}
              >
                Launch Demo Farmer Dashboard
              </Button>
            </div>

            <p className="text-center text-xs text-slate-600">
              New farmer?{" "}
              <Link href="/register" className="font-semibold text-emerald-700 hover:underline">
                Create an account
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
