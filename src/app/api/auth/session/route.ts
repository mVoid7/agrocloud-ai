import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_COOKIE_NAME, getSessionContext } from "@/lib/auth";
import { readDemoDb, resetDemoDb, writeDemoDb } from "@/lib/demo-store";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const profilePatchSchema = z.object({
  full_name: z.string().min(2).max(100).optional(),
  phone: z.string().max(25).optional(),
  village_location: z.string().max(150).optional(),
  preferred_language: z.enum(["en", "kn", "hi", "ta", "te"]).optional(),
  farming_experience_years: z.number().int().min(0).max(90).optional(),
  total_farm_size_acres: z.number().min(0).max(10000).optional(),
  primary_crops: z.array(z.string()).optional(),
});

export async function GET() {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json(
      { authenticated: false, supabaseConfigured: isSupabaseConfigured() },
      { status: 200 }
    );
  }

  if (session.isDemo) {
    const db = readDemoDb();
    return NextResponse.json({
      authenticated: true,
      isDemo: true,
      supabaseConfigured: isSupabaseConfigured(),
      profile: db.profile,
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", session.userId)
    .single();

  return NextResponse.json({
    authenticated: true,
    isDemo: false,
    supabaseConfigured: true,
    profile: profile ?? {
      id: session.userId,
      full_name: session.email?.split("@")[0] ?? "Farmer",
      email: session.email ?? "",
      phone: "",
      village_location: "Karnataka, India",
      preferred_language: "en",
      farming_experience_years: 5,
      total_farm_size_acres: 0,
      primary_crops: ["Paddy (Rice)"],
    },
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const action = body?.action as string | undefined;

  if (action === "demo-login") {
    const db = readDemoDb();
    const res = NextResponse.json({
      ok: true,
      isDemo: true,
      profile: db.profile,
    });
    res.cookies.set(DEMO_COOKIE_NAME, "1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  }

  if (action === "reset-demo") {
    const session = await getSessionContext();
    if (!session.authenticated || !session.isDemo) {
      return NextResponse.json({ error: "Demo session required" }, { status: 403 });
    }
    const db = resetDemoDb();
    return NextResponse.json({ ok: true, profile: db.profile });
  }

  if (action === "logout") {
    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      await supabase?.auth.signOut();
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(DEMO_COOKIE_NAME, "", { path: "/", maxAge: 0 });
    return res;
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = profilePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (session.isDemo) {
    const db = readDemoDb();
    db.profile = { ...db.profile, ...parsed.data };
    writeDemoDb(db);
    return NextResponse.json({ ok: true, profile: db.profile });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not available" }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("profiles")
    .upsert({
      id: session.userId,
      email: session.email ?? "",
      full_name: parsed.data.full_name ?? session.email?.split("@")[0] ?? "Farmer",
      ...parsed.data,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, profile: data });
}
