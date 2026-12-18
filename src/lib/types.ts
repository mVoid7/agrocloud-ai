export type AppLanguage = "en" | "kn" | "hi" | "ta" | "te";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  village_location: string;
  preferred_language: AppLanguage;
  farming_experience_years: number;
  total_farm_size_acres: number;
  primary_crops: string[];
  is_demo?: boolean;
}

export interface Farm {
  id: string;
  user_id: string;
  name: string;
  location: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  total_area_acres: number;
  irrigation_type: string;
  created_at: string;
}

export type SoilType =
  | "Alluvial"
  | "Black Cotton"
  | "Red Loamy"
  | "Laterite"
  | "Sandy Loam"
  | "Clay Loam";

export interface Field {
  id: string;
  user_id: string;
  farm_id: string;
  name: string;
  area_acres: number;
  location_label: string;
  soil_type: SoilType;
  soil_ph: number;
  latitude: number;
  longitude: number;
  health_score: number;
  created_at: string;
}

export type GrowthStage =
  | "Germination"
  | "Seedling"
  | "Vegetative"
  | "Flowering"
  | "Fruiting"
  | "Maturity"
  | "Harvested";

export interface CropRecord {
  id: string;
  user_id: string;
  farm_id: string;
  field_id: string;
  crop_name: string;
  variety: string;
  sowing_date: string;
  expected_harvest_date: string;
  growth_stage: GrowthStage;
  progress_percent: number;
  estimated_yield_quintals: number;
  estimated_revenue_inr: number;
  status: "Active" | "Harvested" | "Planned";
}

export type ActivityType =
  | "Sowing"
  | "Irrigation"
  | "Fertilizer application"
  | "Pesticide spraying"
  | "Weed removal"
  | "Harvesting";

export interface FarmingActivity {
  id: string;
  user_id: string;
  farm_id: string;
  field_id?: string | null;
  crop_record_id?: string | null;
  activity_type: ActivityType;
  activity_date: string;
  notes: string;
  cost_inr: number;
}

export type ExpenseCategory =
  | "Seeds"
  | "Fertilizers"
  | "Pesticides"
  | "Labor"
  | "Irrigation"
  | "Equipment"
  | "Other";

export interface FarmExpense {
  id: string;
  user_id: string;
  farm_id: string;
  crop_record_id?: string | null;
  category: ExpenseCategory;
  amount_inr: number;
  expense_date: string;
  description: string;
}

export type SensorType =
  | "Soil Moisture"
  | "Soil Temperature"
  | "Air Temperature"
  | "Humidity"
  | "Rainfall"
  | "Light Intensity";

export interface Sensor {
  id: string;
  user_id: string;
  farm_id: string;
  field_id?: string | null;
  name: string;
  sensor_type: SensorType;
  unit: string;
  min_threshold: number;
  max_threshold: number;
  is_simulating: boolean;
  is_simulated: boolean;
  status: "Online" | "Paused" | "Alert";
  last_value: number;
  last_reading_at: string;
}

export interface SensorReading {
  id: string;
  user_id: string;
  sensor_id: string;
  value: number;
  unit: string;
  source: "virtual_simulation" | "manual_entry" | "csv_upload";
  is_abnormal: boolean;
  recorded_at: string;
}

export type AlertSeverity = "low" | "medium" | "high" | "critical";
export type AlertCategory =
  | "Low Soil Moisture"
  | "High Temperature"
  | "Excess Rainfall"
  | "Abnormal Sensor"
  | "Irrigation"
  | "Disease Risk"
  | "Crop Health"
  | "Weather";

export interface SensorAlert {
  id: string;
  user_id: string;
  farm_id?: string | null;
  field_id?: string | null;
  sensor_id?: string | null;
  title: string;
  category: AlertCategory;
  severity: AlertSeverity;
  description: string;
  recommended_action: string;
  is_read: boolean;
  created_at: string;
}

export interface MandiPrice {
  id: string;
  market_name: string;
  state: string;
  crop_name: string;
  min_price_inr: number;
  max_price_inr: number;
  modal_price_inr: number;
  unit: string;
  price_date: string;
  is_demo_data: boolean;
}

export interface WeatherForecastDay {
  date: string;
  temp_max: number;
  temp_min: number;
  rain_probability: number;
  precipitation_mm: number;
  condition: string;
}

export interface WeatherData {
  location_name: string;
  latitude: number;
  longitude: number;
  temperature_c: number;
  humidity_percent: number;
  wind_speed_kmh: number;
  rain_probability_percent: number;
  precipitation_mm: number;
  condition: string;
  source: "open-meteo" | "fallback-demo";
  fetched_at: string;
  daily: WeatherForecastDay[];
}

export interface IrrigationRecommendation {
  recommended: boolean;
  water_requirement_liters_per_acre: number;
  suggested_timing: string;
  water_stress_risk: "Low" | "Moderate" | "High" | "Critical";
  reason: string;
  confidence_label: string;
}
