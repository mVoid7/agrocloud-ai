import fs from "fs";
import path from "path";
import type {
  CropRecord,
  Farm,
  FarmExpense,
  FarmingActivity,
  Field,
  MandiPrice,
  Profile,
  Sensor,
  SensorAlert,
  SensorReading,
} from "./types";
import { uid } from "./utils";

export interface DemoDatabase {
  profile: Profile;
  farms: Farm[];
  fields: Field[];
  crop_records: CropRecord[];
  farming_activities: FarmingActivity[];
  farm_expenses: FarmExpense[];
  sensors: Sensor[];
  sensor_readings: SensorReading[];
  sensor_alerts: SensorAlert[];
  mandi_prices: MandiPrice[];
}

const DEMO_DB_PATH = path.join(process.cwd(), ".agrocloud-demo-db.json");
export const DEMO_USER_ID = "demo-farmer-001";

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function hoursAgo(hours: number): string {
  const d = new Date();
  d.setHours(d.getHours() - hours);
  return d.toISOString();
}

export function createInitialDemoDb(): DemoDatabase {
  const today = new Date().toISOString().slice(0, 10);

  const farms: Farm[] = [
    {
      id: "farm_kaveri",
      user_id: DEMO_USER_ID,
      name: "Kaveri Green Valley Farm",
      location: "Maddur Taluk, Mandya",
      district: "Mandya",
      state: "Karnataka",
      latitude: 12.5841,
      longitude: 77.0439,
      total_area_acres: 8.5,
      irrigation_type: "Drip & Canal",
      created_at: hoursAgo(720),
    },
    {
      id: "farm_chamundi",
      user_id: DEMO_USER_ID,
      name: "Chamundi Organic Estate",
      location: "Nanjangud Road, Mysuru",
      district: "Mysuru",
      state: "Karnataka",
      latitude: 12.2458,
      longitude: 76.6789,
      total_area_acres: 5.0,
      irrigation_type: "Sprinkler & Borewell",
      created_at: hoursAgo(480),
    },
  ];

  const fields: Field[] = [
    {
      id: "field_north_paddy",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      name: "North Canal Plot A",
      area_acres: 4.5,
      location_label: "North Sector, Canal Gate 2",
      soil_type: "Alluvial",
      soil_ph: 6.7,
      latitude: 12.5852,
      longitude: 77.0445,
      health_score: 88,
      created_at: hoursAgo(700),
    },
    {
      id: "field_south_tomato",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      name: "South Drip Plot B",
      area_acres: 4.0,
      location_label: "South Sector, Borewell 1",
      soil_type: "Red Loamy",
      soil_ph: 6.4,
      latitude: 12.5829,
      longitude: 77.0428,
      health_score: 74,
      created_at: hoursAgo(680),
    },
    {
      id: "field_east_ragi",
      user_id: DEMO_USER_ID,
      farm_id: "farm_chamundi",
      name: "East Terrace Plot C",
      area_acres: 3.0,
      location_label: "East Ridge, Mysuru",
      soil_type: "Red Loamy",
      soil_ph: 6.2,
      latitude: 12.2468,
      longitude: 76.6801,
      health_score: 91,
      created_at: hoursAgo(450),
    },
    {
      id: "field_west_onion",
      user_id: DEMO_USER_ID,
      farm_id: "farm_chamundi",
      name: "West Black Soil Plot D",
      area_acres: 2.0,
      location_label: "West Gate, Mysuru",
      soil_type: "Black Cotton",
      soil_ph: 7.1,
      latitude: 12.2447,
      longitude: 76.6774,
      health_score: 82,
      created_at: hoursAgo(420),
    },
  ];

  const crop_records: CropRecord[] = [
    {
      id: "crop_paddy_1",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_north_paddy",
      crop_name: "Paddy (Rice)",
      variety: "Sona Masoori (BPT-5204)",
      sowing_date: daysAgo(68),
      expected_harvest_date: daysAgo(-55),
      growth_stage: "Flowering",
      progress_percent: 62,
      estimated_yield_quintals: 99,
      estimated_revenue_inr: 245520,
      status: "Active",
    },
    {
      id: "crop_tomato_1",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_south_tomato",
      crop_name: "Tomato",
      variety: "Arka Rakshak F1",
      sowing_date: daysAgo(52),
      expected_harvest_date: daysAgo(-40),
      growth_stage: "Fruiting",
      progress_percent: 58,
      estimated_yield_quintals: 380,
      estimated_revenue_inr: 703000,
      status: "Active",
    },
    {
      id: "crop_ragi_1",
      user_id: DEMO_USER_ID,
      farm_id: "farm_chamundi",
      field_id: "field_east_ragi",
      crop_name: "Ragi (Finger Millet)",
      variety: "GPU-28",
      sowing_date: daysAgo(45),
      expected_harvest_date: daysAgo(-65),
      growth_stage: "Vegetative",
      progress_percent: 42,
      estimated_yield_quintals: 34.5,
      estimated_revenue_inr: 135240,
      status: "Active",
    },
    {
      id: "crop_onion_1",
      user_id: DEMO_USER_ID,
      farm_id: "farm_chamundi",
      field_id: "field_west_onion",
      crop_name: "Onion",
      variety: "Bhima Super",
      sowing_date: daysAgo(35),
      expected_harvest_date: daysAgo(-75),
      growth_stage: "Vegetative",
      progress_percent: 33,
      estimated_yield_quintals: 160,
      estimated_revenue_inr: 396800,
      status: "Active",
    },
  ];

  const farming_activities: FarmingActivity[] = [
    {
      id: "act_1",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_south_tomato",
      crop_record_id: "crop_tomato_1",
      activity_type: "Irrigation",
      activity_date: daysAgo(1),
      notes: "Drip cycle 45 mins; noticed slightly low moisture at south edge.",
      cost_inr: 650,
    },
    {
      id: "act_2",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_north_paddy",
      crop_record_id: "crop_paddy_1",
      activity_type: "Fertilizer application",
      activity_date: daysAgo(4),
      notes: "Top dressing Urea + Potash at panicle initiation stage.",
      cost_inr: 4200,
    },
    {
      id: "act_3",
      user_id: DEMO_USER_ID,
      farm_id: "farm_chamundi",
      field_id: "field_east_ragi",
      crop_record_id: "crop_ragi_1",
      activity_type: "Weed removal",
      activity_date: daysAgo(7),
      notes: "Manual inter-cultivation weeding completed across 3 acres.",
      cost_inr: 3600,
    },
    {
      id: "act_4",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_south_tomato",
      crop_record_id: "crop_tomato_1",
      activity_type: "Pesticide spraying",
      activity_date: daysAgo(10),
      notes: "Neem oil + preventive fungicide spray for early blight.",
      cost_inr: 2450,
    },
    {
      id: "act_5",
      user_id: DEMO_USER_ID,
      farm_id: "farm_chamundi",
      field_id: "field_west_onion",
      crop_record_id: "crop_onion_1",
      activity_type: "Sowing",
      activity_date: daysAgo(35),
      notes: "Transplanted Bhima Super onion seedlings on raised beds.",
      cost_inr: 7800,
    },
  ];

  const farm_expenses: FarmExpense[] = [
    { id: "exp_1", user_id: DEMO_USER_ID, farm_id: "farm_kaveri", crop_record_id: "crop_paddy_1", category: "Seeds", amount_inr: 9500, expense_date: daysAgo(68), description: "Sona Masoori certified seeds (4.5 acres)" },
    { id: "exp_2", user_id: DEMO_USER_ID, farm_id: "farm_kaveri", crop_record_id: "crop_paddy_1", category: "Fertilizers", amount_inr: 14200, expense_date: daysAgo(32), description: "DAP, Urea & Potash basal + top dressing" },
    { id: "exp_3", user_id: DEMO_USER_ID, farm_id: "farm_kaveri", crop_record_id: "crop_paddy_1", category: "Labor", amount_inr: 18500, expense_date: daysAgo(60), description: "Transplanting & weeding labor" },
    { id: "exp_4", user_id: DEMO_USER_ID, farm_id: "farm_kaveri", crop_record_id: "crop_tomato_1", category: "Seeds", amount_inr: 16000, expense_date: daysAgo(52), description: "Arka Rakshak F1 nursery seedlings" },
    { id: "exp_5", user_id: DEMO_USER_ID, farm_id: "farm_kaveri", crop_record_id: "crop_tomato_1", category: "Pesticides", amount_inr: 6800, expense_date: daysAgo(15), description: "Neem oil & micronutrient foliar spray" },
    { id: "exp_6", user_id: DEMO_USER_ID, farm_id: "farm_kaveri", crop_record_id: "crop_tomato_1", category: "Irrigation", amount_inr: 5400, expense_date: daysAgo(8), description: "Drip lateral maintenance & pump electricity" },
    { id: "exp_7", user_id: DEMO_USER_ID, farm_id: "farm_chamundi", crop_record_id: "crop_ragi_1", category: "Equipment", amount_inr: 11200, expense_date: daysAgo(48), description: "Tractor rotavator & land preparation" },
    { id: "exp_8", user_id: DEMO_USER_ID, farm_id: "farm_chamundi", crop_record_id: "crop_ragi_1", category: "Labor", amount_inr: 8400, expense_date: daysAgo(7), description: "Inter-cultivation weeding team" },
    { id: "exp_9", user_id: DEMO_USER_ID, farm_id: "farm_chamundi", crop_record_id: "crop_onion_1", category: "Seeds", amount_inr: 12500, expense_date: daysAgo(35), description: "Bhima Super onion sets" },
    { id: "exp_10", user_id: DEMO_USER_ID, farm_id: "farm_chamundi", crop_record_id: "crop_onion_1", category: "Other", amount_inr: 4100, expense_date: daysAgo(3), description: "Mulching sheets & field fencing" },
  ];

  const sensors: Sensor[] = [
    {
      id: "sen_moisture_paddy",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_north_paddy",
      name: "V-IoT Moisture Node A1",
      sensor_type: "Soil Moisture",
      unit: "%",
      min_threshold: 35,
      max_threshold: 85,
      is_simulating: true,
      is_simulated: true,
      status: "Online",
      last_value: 64.2,
      last_reading_at: hoursAgo(0),
    },
    {
      id: "sen_moisture_tomato",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_south_tomato",
      name: "V-IoT Moisture Node B1",
      sensor_type: "Soil Moisture",
      unit: "%",
      min_threshold: 35,
      max_threshold: 80,
      is_simulating: true,
      is_simulated: true,
      status: "Alert",
      last_value: 28.4,
      last_reading_at: hoursAgo(0),
    },
    {
      id: "sen_air_temp",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_south_tomato",
      name: "V-IoT Air Temp Node B2",
      sensor_type: "Air Temperature",
      unit: "°C",
      min_threshold: 14,
      max_threshold: 36,
      is_simulating: true,
      is_simulated: true,
      status: "Online",
      last_value: 31.6,
      last_reading_at: hoursAgo(0),
    },
    {
      id: "sen_humidity",
      user_id: DEMO_USER_ID,
      farm_id: "farm_chamundi",
      field_id: "field_east_ragi",
      name: "V-IoT Humidity Node C1",
      sensor_type: "Humidity",
      unit: "%",
      min_threshold: 30,
      max_threshold: 90,
      is_simulating: true,
      is_simulated: true,
      status: "Online",
      last_value: 61.0,
      last_reading_at: hoursAgo(0),
    },
    {
      id: "sen_soil_temp",
      user_id: DEMO_USER_ID,
      farm_id: "farm_chamundi",
      field_id: "field_west_onion",
      name: "V-IoT Soil Temp Node D1",
      sensor_type: "Soil Temperature",
      unit: "°C",
      min_threshold: 15,
      max_threshold: 34,
      is_simulating: false,
      is_simulated: true,
      status: "Paused",
      last_value: 26.8,
      last_reading_at: hoursAgo(2),
    },
    {
      id: "sen_rainfall",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_north_paddy",
      name: "V-IoT Rain Gauge A2",
      sensor_type: "Rainfall",
      unit: "mm",
      min_threshold: 0,
      max_threshold: 65,
      is_simulating: true,
      is_simulated: true,
      status: "Online",
      last_value: 4.2,
      last_reading_at: hoursAgo(0),
    },
  ];

  const sensor_readings: SensorReading[] = [
    { id: "sr_1", user_id: DEMO_USER_ID, sensor_id: "sen_moisture_paddy", value: 61.5, unit: "%", source: "virtual_simulation", is_abnormal: false, recorded_at: hoursAgo(12) },
    { id: "sr_2", user_id: DEMO_USER_ID, sensor_id: "sen_moisture_paddy", value: 62.8, unit: "%", source: "virtual_simulation", is_abnormal: false, recorded_at: hoursAgo(8) },
    { id: "sr_3", user_id: DEMO_USER_ID, sensor_id: "sen_moisture_paddy", value: 63.4, unit: "%", source: "virtual_simulation", is_abnormal: false, recorded_at: hoursAgo(4) },
    { id: "sr_4", user_id: DEMO_USER_ID, sensor_id: "sen_moisture_paddy", value: 64.2, unit: "%", source: "virtual_simulation", is_abnormal: false, recorded_at: hoursAgo(1) },

    { id: "sr_5", user_id: DEMO_USER_ID, sensor_id: "sen_moisture_tomato", value: 38.0, unit: "%", source: "virtual_simulation", is_abnormal: false, recorded_at: hoursAgo(12) },
    { id: "sr_6", user_id: DEMO_USER_ID, sensor_id: "sen_moisture_tomato", value: 34.2, unit: "%", source: "virtual_simulation", is_abnormal: true, recorded_at: hoursAgo(8) },
    { id: "sr_7", user_id: DEMO_USER_ID, sensor_id: "sen_moisture_tomato", value: 30.8, unit: "%", source: "virtual_simulation", is_abnormal: true, recorded_at: hoursAgo(4) },
    { id: "sr_8", user_id: DEMO_USER_ID, sensor_id: "sen_moisture_tomato", value: 28.4, unit: "%", source: "virtual_simulation", is_abnormal: true, recorded_at: hoursAgo(1) },

    { id: "sr_9", user_id: DEMO_USER_ID, sensor_id: "sen_air_temp", value: 27.4, unit: "°C", source: "virtual_simulation", is_abnormal: false, recorded_at: hoursAgo(12) },
    { id: "sr_10", user_id: DEMO_USER_ID, sensor_id: "sen_air_temp", value: 29.8, unit: "°C", source: "virtual_simulation", is_abnormal: false, recorded_at: hoursAgo(8) },
    { id: "sr_11", user_id: DEMO_USER_ID, sensor_id: "sen_air_temp", value: 32.1, unit: "°C", source: "virtual_simulation", is_abnormal: false, recorded_at: hoursAgo(4) },
    { id: "sr_12", user_id: DEMO_USER_ID, sensor_id: "sen_air_temp", value: 31.6, unit: "°C", source: "virtual_simulation", is_abnormal: false, recorded_at: hoursAgo(1) },
  ];

  const sensor_alerts: SensorAlert[] = [
    {
      id: "alert_1",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_south_tomato",
      sensor_id: "sen_moisture_tomato",
      title: "Low Soil Moisture on South Drip Plot B",
      category: "Low Soil Moisture",
      severity: "high",
      description: "Virtual IoT Moisture Node B1 dropped to 28.4% (below 35% threshold) for Tomato (Fruiting stage).",
      recommended_action: "Run drip irrigation for 45–60 minutes early tomorrow morning (6:00 AM).",
      is_read: false,
      created_at: hoursAgo(1),
    },
    {
      id: "alert_2",
      user_id: DEMO_USER_ID,
      farm_id: "farm_kaveri",
      field_id: "field_south_tomato",
      sensor_id: "sen_air_temp",
      title: "Afternoon Heat Stress Watch",
      category: "Weather",
      severity: "medium",
      description: "Daytime air temperature reached 32.1°C during Tomato fruiting stage.",
      recommended_action: "Maintain mulching cover and avoid midday foliar sprays.",
      is_read: false,
      created_at: hoursAgo(4),
    },
  ];

  const mandi_prices: MandiPrice[] = [
    { id: "mp_1", market_name: "Bengaluru", state: "Karnataka", crop_name: "Tomato", min_price_inr: 1600, max_price_inr: 2400, modal_price_inr: 2050, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_2", market_name: "Mysuru", state: "Karnataka", crop_name: "Tomato", min_price_inr: 1500, max_price_inr: 2150, modal_price_inr: 1850, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_3", market_name: "Hubballi", state: "Karnataka", crop_name: "Tomato", min_price_inr: 1450, max_price_inr: 2050, modal_price_inr: 1780, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_4", market_name: "Davanagere", state: "Karnataka", crop_name: "Tomato", min_price_inr: 1550, max_price_inr: 2200, modal_price_inr: 1900, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_5", market_name: "Tumakuru", state: "Karnataka", crop_name: "Tomato", min_price_inr: 1650, max_price_inr: 2300, modal_price_inr: 1980, unit: "Quintal", price_date: today, is_demo_data: true },

    { id: "mp_6", market_name: "Bengaluru", state: "Karnataka", crop_name: "Onion", min_price_inr: 2200, max_price_inr: 2900, modal_price_inr: 2550, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_7", market_name: "Mysuru", state: "Karnataka", crop_name: "Onion", min_price_inr: 2000, max_price_inr: 2650, modal_price_inr: 2350, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_8", market_name: "Hubballi", state: "Karnataka", crop_name: "Onion", min_price_inr: 2100, max_price_inr: 2850, modal_price_inr: 2480, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_9", market_name: "Davanagere", state: "Karnataka", crop_name: "Onion", min_price_inr: 1950, max_price_inr: 2600, modal_price_inr: 2280, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_10", market_name: "Tumakuru", state: "Karnataka", crop_name: "Onion", min_price_inr: 2050, max_price_inr: 2700, modal_price_inr: 2390, unit: "Quintal", price_date: today, is_demo_data: true },

    { id: "mp_11", market_name: "Bengaluru", state: "Karnataka", crop_name: "Rice", min_price_inr: 2250, max_price_inr: 2750, modal_price_inr: 2480, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_12", market_name: "Mysuru", state: "Karnataka", crop_name: "Rice", min_price_inr: 2200, max_price_inr: 2650, modal_price_inr: 2420, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_13", market_name: "Hubballi", state: "Karnataka", crop_name: "Rice", min_price_inr: 2150, max_price_inr: 2580, modal_price_inr: 2360, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_14", market_name: "Davanagere", state: "Karnataka", crop_name: "Rice", min_price_inr: 2300, max_price_inr: 2800, modal_price_inr: 2540, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_15", market_name: "Tumakuru", state: "Karnataka", crop_name: "Rice", min_price_inr: 2180, max_price_inr: 2600, modal_price_inr: 2390, unit: "Quintal", price_date: today, is_demo_data: true },

    { id: "mp_16", market_name: "Bengaluru", state: "Karnataka", crop_name: "Ragi", min_price_inr: 3600, max_price_inr: 4200, modal_price_inr: 3920, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_17", market_name: "Mysuru", state: "Karnataka", crop_name: "Ragi", min_price_inr: 3550, max_price_inr: 4100, modal_price_inr: 3850, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_18", market_name: "Tumakuru", state: "Karnataka", crop_name: "Ragi", min_price_inr: 3700, max_price_inr: 4350, modal_price_inr: 4050, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_19", market_name: "Davanagere", state: "Karnataka", crop_name: "Maize", min_price_inr: 2000, max_price_inr: 2380, modal_price_inr: 2210, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_20", market_name: "Hubballi", state: "Karnataka", crop_name: "Maize", min_price_inr: 1950, max_price_inr: 2320, modal_price_inr: 2150, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_21", market_name: "Bengaluru", state: "Karnataka", crop_name: "Potato", min_price_inr: 1800, max_price_inr: 2300, modal_price_inr: 2050, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_22", market_name: "Mysuru", state: "Karnataka", crop_name: "Beans", min_price_inr: 3900, max_price_inr: 4800, modal_price_inr: 4350, unit: "Quintal", price_date: today, is_demo_data: true },
    { id: "mp_23", market_name: "Bengaluru", state: "Karnataka", crop_name: "Wheat", min_price_inr: 2350, max_price_inr: 2750, modal_price_inr: 2520, unit: "Quintal", price_date: today, is_demo_data: true },
  ];

  return {
    profile: {
      id: DEMO_USER_ID,
      full_name: "Ramesh Gowda",
      email: "demo.farmer@agrocloud.ai",
      phone: "+91 98450 12345",
      village_location: "Maddur, Mandya, Karnataka",
      preferred_language: "en",
      farming_experience_years: 12,
      total_farm_size_acres: 13.5,
      primary_crops: ["Paddy (Rice)", "Tomato", "Ragi", "Onion"],
      is_demo: true,
    },
    farms,
    fields,
    crop_records,
    farming_activities,
    farm_expenses,
    sensors,
    sensor_readings,
    sensor_alerts,
    mandi_prices,
  };
}

export function readDemoDb(): DemoDatabase {
  try {
    if (fs.existsSync(DEMO_DB_PATH)) {
      const raw = fs.readFileSync(DEMO_DB_PATH, "utf-8");
      return JSON.parse(raw) as DemoDatabase;
    }
  } catch {
    // Fallback to fresh seed if corrupted
  }
  const initial = createInitialDemoDb();
  writeDemoDb(initial);
  return initial;
}

export function writeDemoDb(db: DemoDatabase): void {
  try {
    fs.writeFileSync(DEMO_DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Ignore write failure in read-only environments
  }
}

export function resetDemoDb(): DemoDatabase {
  const initial = createInitialDemoDb();
  writeDemoDb(initial);
  return initial;
}

export function evaluateSensorThresholdAndCreateAlert(
  db: DemoDatabase,
  sensor: Sensor,
  value: number
): boolean {
  const isAbnormal = value < sensor.min_threshold || value > sensor.max_threshold;
  if (!isAbnormal) {
    sensor.status = sensor.is_simulating ? "Online" : "Paused";
    return false;
  }

  sensor.status = "Alert";
  const isLow = value < sensor.min_threshold;

  let category: SensorAlert["category"] = "Abnormal Sensor";
  let severity: SensorAlert["severity"] = "medium";
  let action = "Inspect the field and verify irrigation or sensor calibration.";

  if (sensor.sensor_type === "Soil Moisture" && isLow) {
    category = "Low Soil Moisture";
    severity = value < sensor.min_threshold - 8 ? "critical" : "high";
    action = "Schedule drip or furrow irrigation within 6–12 hours to prevent water stress.";
  } else if (
    (sensor.sensor_type === "Air Temperature" || sensor.sensor_type === "Soil Temperature") &&
    !isLow
  ) {
    category = "High Temperature";
    severity = "high";
    action = "Increase mulching and irrigate during early morning or late evening.";
  } else if (sensor.sensor_type === "Rainfall" && !isLow) {
    category = "Excess Rainfall";
    severity = "high";
    action = "Open field drainage channels and pause scheduled irrigation.";
  }

  const alert: SensorAlert = {
    id: uid("alert"),
    user_id: sensor.user_id,
    farm_id: sensor.farm_id,
    field_id: sensor.field_id,
    sensor_id: sensor.id,
    title: `${sensor.sensor_type} ${isLow ? "Below" : "Above"} Threshold (${sensor.name})`,
    category,
    severity,
    description: `Simulated reading of ${value}${sensor.unit} is outside safe range (${sensor.min_threshold}–${sensor.max_threshold}${sensor.unit}).`,
    recommended_action: action,
    is_read: false,
    created_at: new Date().toISOString(),
  };

  db.sensor_alerts.unshift(alert);
  return true;
}
