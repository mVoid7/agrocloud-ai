import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { readDemoDb, writeDemoDb } from "@/lib/demo-store";
import { compareMandiMarkets } from "@/lib/engines/mandi";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { uid } from "@/lib/utils";

const mandiSchema = z.object({
  market_name: z.string().min(2).max(80),
  state: z.string().default("Karnataka"),
  crop_name: z.string().min(2).max(60),
  min_price_inr: z.number().positive(),
  max_price_inr: z.number().positive(),
  modal_price_inr: z.number().positive(),
});

export async function GET(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const crop = searchParams.get("crop") ?? "Tomato";
  const quantity = Number(searchParams.get("quantity") ?? 25);
  const defaultTransport = Number(searchParams.get("transport") ?? 140);

  let prices = readDemoDb().mandi_prices;

  if (!session.isDemo) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data } = await supabase.from("mandi_prices").select("*");
      if (data && data.length > 0) {
        prices = data;
      }
    }
  }

  const transportMap: Record<string, number> = {
    Bengaluru: defaultTransport + 40,
    Mysuru: Math.max(40, defaultTransport - 20),
    Hubballi: defaultTransport + 90,
    Davanagere: defaultTransport + 50,
    Tumakuru: defaultTransport + 10,
  };

  const comparisons = compareMandiMarkets(
    prices,
    crop,
    quantity,
    transportMap,
    defaultTransport
  );

  return NextResponse.json({
    prices,
    comparisons,
    is_demo_data: true,
    notice: "Demonstration market prices (not live e-NAM feed).",
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = mandiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const newItem = {
    id: uid("mp"),
    ...parsed.data,
    unit: "Quintal",
    price_date: new Date().toISOString().slice(0, 10),
    is_demo_data: true,
  };

  if (session.isDemo) {
    const db = readDemoDb();
    db.mandi_prices.unshift(newItem);
    writeDemoDb(db);
    return NextResponse.json({ ok: true, item: newItem });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "DB error" }, { status: 500 });

  const { data, error } = await supabase
    .from("mandi_prices")
    .insert({ ...parsed.data, unit: "Quintal", is_demo_data: true, created_by: session.userId })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, item: data });
}
