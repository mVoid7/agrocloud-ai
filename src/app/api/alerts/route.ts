import { NextRequest, NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import { readDemoDb, writeDemoDb } from "@/lib/demo-store";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.isDemo) {
    const db = readDemoDb();
    return NextResponse.json({ alerts: db.sensor_alerts });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "DB error" }, { status: 500 });

  const { data, error } = await supabase
    .from("sensor_alerts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ alerts: data ?? [] });
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { id, markAllRead } = body as { id?: string; markAllRead?: boolean };

  if (session.isDemo) {
    const db = readDemoDb();
    if (markAllRead) {
      db.sensor_alerts = db.sensor_alerts.map((a) => ({ ...a, is_read: true }));
    } else if (id) {
      db.sensor_alerts = db.sensor_alerts.map((a) =>
        a.id === id ? { ...a, is_read: true } : a
      );
    }
    writeDemoDb(db);
    return NextResponse.json({ ok: true, alerts: db.sensor_alerts });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "DB error" }, { status: 500 });

  if (markAllRead) {
    await supabase
      .from("sensor_alerts")
      .update({ is_read: true })
      .eq("user_id", session.userId);
  } else if (id) {
    await supabase
      .from("sensor_alerts")
      .update({ is_read: true })
      .eq("id", id)
      .eq("user_id", session.userId);
  }

  const { data } = await supabase
    .from("sensor_alerts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return NextResponse.json({ ok: true, alerts: data ?? [] });
}
