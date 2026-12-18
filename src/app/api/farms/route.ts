import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { readDemoDb, writeDemoDb } from "@/lib/demo-store";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { uid } from "@/lib/utils";

const farmSchema = z.object({
  name: z.string().min(2).max(120),
  location: z.string().min(2).max(150),
  district: z.string().default("Mandya"),
  state: z.string().default("Karnataka"),
  latitude: z.number().min(-90).max(90).default(12.5218),
  longitude: z.number().min(-180).max(180).default(76.8951),
  total_area_acres: z.number().positive().max(10000),
  irrigation_type: z.string().default("Drip & Canal"),
});

const fieldSchema = z.object({
  farm_id: z.string().min(1),
  name: z.string().min(2).max(120),
  area_acres: z.number().positive().max(5000),
  location_label: z.string().min(2).max(150),
  soil_type: z.enum([
    "Alluvial",
    "Black Cotton",
    "Red Loamy",
    "Laterite",
    "Sandy Loam",
    "Clay Loam",
  ]),
  soil_ph: z.number().min(3.5).max(9.5).default(6.8),
  health_score: z.number().int().min(0).max(100).default(85),
});

const cropSchema = z.object({
  farm_id: z.string().min(1),
  field_id: z.string().min(1),
  crop_name: z.string().min(2).max(80),
  variety: z.string().default("Standard"),
  sowing_date: z.string().min(4),
  expected_harvest_date: z.string().min(4),
  growth_stage: z
    .enum([
      "Germination",
      "Seedling",
      "Vegetative",
      "Flowering",
      "Fruiting",
      "Maturity",
      "Harvested",
    ])
    .default("Vegetative"),
  progress_percent: z.number().int().min(0).max(100).default(25),
  estimated_yield_quintals: z.number().min(0).default(20),
  estimated_revenue_inr: z.number().min(0).default(45000),
});

const activitySchema = z.object({
  farm_id: z.string().min(1),
  field_id: z.string().optional().nullable(),
  crop_record_id: z.string().optional().nullable(),
  activity_type: z.enum([
    "Sowing",
    "Irrigation",
    "Fertilizer application",
    "Pesticide spraying",
    "Weed removal",
    "Harvesting",
  ]),
  activity_date: z.string().min(4),
  notes: z.string().max(400).default(""),
  cost_inr: z.number().min(0).default(0),
});

const expenseSchema = z.object({
  farm_id: z.string().min(1),
  crop_record_id: z.string().optional().nullable(),
  category: z.enum([
    "Seeds",
    "Fertilizers",
    "Pesticides",
    "Labor",
    "Irrigation",
    "Equipment",
    "Other",
  ]),
  amount_inr: z.number().min(0),
  expense_date: z.string().min(4),
  description: z.string().max(300).default(""),
});

export async function GET() {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (session.isDemo) {
    const db = readDemoDb();
    const totalExpenses = db.farm_expenses.reduce((s, e) => s + Number(e.amount_inr), 0);
    const totalRevenue = db.crop_records.reduce(
      (s, c) => s + Number(c.estimated_revenue_inr),
      0
    );
    return NextResponse.json({
      farms: db.farms,
      fields: db.fields,
      crop_records: db.crop_records,
      farming_activities: db.farming_activities,
      farm_expenses: db.farm_expenses,
      summary: {
        totalExpenses,
        totalRevenue,
        estimatedProfit: totalRevenue - totalExpenses,
      },
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "DB error" }, { status: 500 });

  const [farmsRes, fieldsRes, cropsRes, actRes, expRes] = await Promise.all([
    supabase.from("farms").select("*").order("created_at", { ascending: false }),
    supabase.from("fields").select("*").order("created_at", { ascending: false }),
    supabase.from("crop_records").select("*").order("created_at", { ascending: false }),
    supabase.from("farming_activities").select("*").order("activity_date", { ascending: false }),
    supabase.from("farm_expenses").select("*").order("expense_date", { ascending: false }),
  ]);

  const farm_expenses = expRes.data ?? [];
  const crop_records = cropsRes.data ?? [];
  const totalExpenses = farm_expenses.reduce((s, e) => s + Number(e.amount_inr), 0);
  const totalRevenue = crop_records.reduce((s, c) => s + Number(c.estimated_revenue_inr), 0);

  return NextResponse.json({
    farms: farmsRes.data ?? [],
    fields: fieldsRes.data ?? [],
    crop_records,
    farming_activities: actRes.data ?? [],
    farm_expenses,
    summary: {
      totalExpenses,
      totalRevenue,
      estimatedProfit: totalRevenue - totalExpenses,
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const entity = body?.entity as string | undefined;
  const payload = body?.data;

  if (!entity || !payload) {
    return NextResponse.json({ error: "Missing entity or data" }, { status: 400 });
  }

  if (session.isDemo) {
    const db = readDemoDb();

    if (entity === "farm") {
      const parsed = farmSchema.safeParse(payload);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });
      const item = {
        id: uid("farm"),
        user_id: session.userId,
        ...parsed.data,
        created_at: new Date().toISOString(),
      };
      db.farms.unshift(item);
      writeDemoDb(db);
      return NextResponse.json({ ok: true, item });
    }

    if (entity === "field") {
      const parsed = fieldSchema.safeParse(payload);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });
      const parentFarm = db.farms.find((f) => f.id === parsed.data.farm_id);
      const item = {
        id: uid("field"),
        user_id: session.userId,
        ...parsed.data,
        latitude: (parentFarm?.latitude ?? 12.52) + (Math.random() - 0.5) * 0.004,
        longitude: (parentFarm?.longitude ?? 76.89) + (Math.random() - 0.5) * 0.004,
        created_at: new Date().toISOString(),
      };
      db.fields.unshift(item);
      writeDemoDb(db);
      return NextResponse.json({ ok: true, item });
    }

    if (entity === "crop") {
      const parsed = cropSchema.safeParse(payload);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });
      const item = {
        id: uid("crop"),
        user_id: session.userId,
        ...parsed.data,
        status: parsed.data.growth_stage === "Harvested" ? ("Harvested" as const) : ("Active" as const),
      };
      db.crop_records.unshift(item);
      writeDemoDb(db);
      return NextResponse.json({ ok: true, item });
    }

    if (entity === "activity") {
      const parsed = activitySchema.safeParse(payload);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });
      const item = {
        id: uid("act"),
        user_id: session.userId,
        ...parsed.data,
      };
      db.farming_activities.unshift(item);
      writeDemoDb(db);
      return NextResponse.json({ ok: true, item });
    }

    if (entity === "expense") {
      const parsed = expenseSchema.safeParse(payload);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });
      const item = {
        id: uid("exp"),
        user_id: session.userId,
        ...parsed.data,
      };
      db.farm_expenses.unshift(item);
      writeDemoDb(db);
      return NextResponse.json({ ok: true, item });
    }

    return NextResponse.json({ error: "Unsupported entity" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "DB error" }, { status: 500 });

  const tableMap: Record<string, string> = {
    farm: "farms",
    field: "fields",
    crop: "crop_records",
    activity: "farming_activities",
    expense: "farm_expenses",
  };

  const table = tableMap[entity];
  if (!table) return NextResponse.json({ error: "Unsupported entity" }, { status: 400 });

  const { data, error } = await supabase
    .from(table)
    .insert({ ...payload, user_id: session.userId })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, item: data });
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const { entity, id, data } = body ?? {};
  if (!entity || !id || !data) {
    return NextResponse.json({ error: "Missing entity, id, or data" }, { status: 400 });
  }

  if (session.isDemo) {
    const db = readDemoDb();
    if (entity === "farm") {
      db.farms = db.farms.map((f) => (f.id === id ? { ...f, ...data } : f));
    } else if (entity === "crop") {
      db.crop_records = db.crop_records.map((c) => (c.id === id ? { ...c, ...data } : c));
    } else if (entity === "field") {
      db.fields = db.fields.map((f) => (f.id === id ? { ...f, ...data } : f));
    }
    writeDemoDb(db);
    return NextResponse.json({ ok: true });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "DB error" }, { status: 500 });

  const tableMap: Record<string, string> = {
    farm: "farms",
    field: "fields",
    crop: "crop_records",
  };
  const table = tableMap[entity];
  if (!table) return NextResponse.json({ error: "Unsupported entity" }, { status: 400 });

  const { error } = await supabase
    .from(table)
    .update(data)
    .eq("id", id)
    .eq("user_id", session.userId);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated || !session.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const entity = searchParams.get("entity");
  const id = searchParams.get("id");
  if (!entity || !id) {
    return NextResponse.json({ error: "Missing entity or id" }, { status: 400 });
  }

  if (session.isDemo) {
    const db = readDemoDb();
    if (entity === "farm") {
      db.farms = db.farms.filter((f) => f.id !== id);
      db.fields = db.fields.filter((fl) => fl.farm_id !== id);
      db.crop_records = db.crop_records.filter((c) => c.farm_id !== id);
      db.farming_activities = db.farming_activities.filter((a) => a.farm_id !== id);
      db.farm_expenses = db.farm_expenses.filter((e) => e.farm_id !== id);
    } else if (entity === "field") {
      db.fields = db.fields.filter((fl) => fl.id !== id);
      db.crop_records = db.crop_records.filter((c) => c.field_id !== id);
    } else if (entity === "crop") {
      db.crop_records = db.crop_records.filter((c) => c.id !== id);
    } else if (entity === "expense") {
      db.farm_expenses = db.farm_expenses.filter((e) => e.id !== id);
    } else if (entity === "activity") {
      db.farming_activities = db.farming_activities.filter((a) => a.id !== id);
    }
    writeDemoDb(db);
    return NextResponse.json({ ok: true });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "DB error" }, { status: 500 });

  const tableMap: Record<string, string> = {
    farm: "farms",
    field: "fields",
    crop: "crop_records",
    activity: "farming_activities",
    expense: "farm_expenses",
  };
  const table = tableMap[entity];
  if (!table) return NextResponse.json({ error: "Unsupported entity" }, { status: 400 });

  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("user_id", session.userId);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
