-- ============================================================================
-- AgroCloud AI: Complete PostgreSQL Schema + Row Level Security (RLS)
-- Compatible with Supabase (PostgreSQL 15+)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  village_location TEXT DEFAULT 'Mandya, Karnataka',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'kn', 'hi', 'ta', 'te')),
  farming_experience_years INTEGER DEFAULT 5 CHECK (farming_experience_years >= 0),
  total_farm_size_acres NUMERIC(10, 2) DEFAULT 0 CHECK (total_farm_size_acres >= 0),
  primary_crops TEXT[] DEFAULT ARRAY['Paddy', 'Ragi'],
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. FARMS
CREATE TABLE IF NOT EXISTS public.farms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  district TEXT DEFAULT 'Mandya',
  state TEXT DEFAULT 'Karnataka',
  latitude NUMERIC(9, 6) DEFAULT 12.5218,
  longitude NUMERIC(9, 6) DEFAULT 76.8951,
  total_area_acres NUMERIC(10, 2) NOT NULL CHECK (total_area_acres > 0),
  irrigation_type TEXT DEFAULT 'Drip & Canal',
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_farms_user_id ON public.farms(user_id);

-- 3. FIELDS
CREATE TABLE IF NOT EXISTS public.fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  area_acres NUMERIC(10, 2) NOT NULL CHECK (area_acres > 0),
  location_label TEXT NOT NULL,
  soil_type TEXT NOT NULL CHECK (soil_type IN ('Alluvial', 'Black Cotton', 'Red Loamy', 'Laterite', 'Sandy Loam', 'Clay Loam')),
  soil_ph NUMERIC(4, 2) DEFAULT 6.8 CHECK (soil_ph BETWEEN 3.5 AND 9.5),
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  health_score INTEGER DEFAULT 85 CHECK (health_score BETWEEN 0 AND 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_fields_farm_id ON public.fields(farm_id);
CREATE INDEX IF NOT EXISTS idx_fields_user_id ON public.fields(user_id);

-- 4. CROPS (Reference catalog)
CREATE TABLE IF NOT EXISTS public.crops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  ideal_soil_types TEXT[] NOT NULL,
  min_ph NUMERIC(4, 2) NOT NULL,
  max_ph NUMERIC(4, 2) NOT NULL,
  ideal_temp_min NUMERIC(5, 2) NOT NULL,
  ideal_temp_max NUMERIC(5, 2) NOT NULL,
  water_requirement_mm INTEGER NOT NULL,
  duration_days INTEGER NOT NULL,
  avg_yield_quintal_per_acre NUMERIC(8, 2) NOT NULL,
  avg_price_per_quintal NUMERIC(10, 2) NOT NULL,
  season TEXT NOT NULL
);

-- 5. CROP_RECORDS (Active & past planted crops on fields)
CREATE TABLE IF NOT EXISTS public.crop_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  field_id UUID NOT NULL REFERENCES public.fields(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  variety TEXT,
  sowing_date DATE NOT NULL,
  expected_harvest_date DATE NOT NULL,
  growth_stage TEXT NOT NULL DEFAULT 'Vegetative' CHECK (growth_stage IN ('Germination', 'Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Maturity', 'Harvested')),
  progress_percent INTEGER DEFAULT 45 CHECK (progress_percent BETWEEN 0 AND 100),
  estimated_yield_quintals NUMERIC(10, 2) DEFAULT 0,
  estimated_revenue_inr NUMERIC(12, 2) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Harvested', 'Planned')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_crop_records_user_id ON public.crop_records(user_id);
CREATE INDEX IF NOT EXISTS idx_crop_records_field_id ON public.crop_records(field_id);

-- 6. FARMING_ACTIVITIES
CREATE TABLE IF NOT EXISTS public.farming_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
  crop_record_id UUID REFERENCES public.crop_records(id) ON DELETE SET NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('Sowing', 'Irrigation', 'Fertilizer application', 'Pesticide spraying', 'Weed removal', 'Harvesting')),
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  cost_inr NUMERIC(10, 2) DEFAULT 0 CHECK (cost_inr >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_activities_user_id ON public.farming_activities(user_id);

-- 7. FARM_EXPENSES
CREATE TABLE IF NOT EXISTS public.farm_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  crop_record_id UUID REFERENCES public.crop_records(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('Seeds', 'Fertilizers', 'Pesticides', 'Labor', 'Irrigation', 'Equipment', 'Other')),
  amount_inr NUMERIC(12, 2) NOT NULL CHECK (amount_inr >= 0),
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON public.farm_expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_expenses_farm_id ON public.farm_expenses(farm_id);

-- 8. SENSORS (Virtual IoT Sensors)
CREATE TABLE IF NOT EXISTS public.sensors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID NOT NULL REFERENCES public.farms(id) ON DELETE CASCADE,
  field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  sensor_type TEXT NOT NULL CHECK (sensor_type IN ('Soil Moisture', 'Soil Temperature', 'Air Temperature', 'Humidity', 'Rainfall', 'Light Intensity')),
  unit TEXT NOT NULL,
  min_threshold NUMERIC(10, 2) NOT NULL,
  max_threshold NUMERIC(10, 2) NOT NULL,
  is_simulating BOOLEAN NOT NULL DEFAULT FALSE,
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'Online' CHECK (status IN ('Online', 'Paused', 'Alert')),
  last_value NUMERIC(10, 2),
  last_reading_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sensors_user_id ON public.sensors(user_id);

-- 9. SENSOR_READINGS
CREATE TABLE IF NOT EXISTS public.sensor_readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sensor_id UUID NOT NULL REFERENCES public.sensors(id) ON DELETE CASCADE,
  value NUMERIC(10, 2) NOT NULL,
  unit TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'virtual_simulation' CHECK (source IN ('virtual_simulation', 'manual_entry', 'csv_upload')),
  is_abnormal BOOLEAN NOT NULL DEFAULT FALSE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_readings_sensor_id ON public.sensor_readings(sensor_id, recorded_at DESC);

-- 10. SENSOR_ALERTS
CREATE TABLE IF NOT EXISTS public.sensor_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE,
  field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
  sensor_id UUID REFERENCES public.sensors(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Low Soil Moisture', 'High Temperature', 'Excess Rainfall', 'Abnormal Sensor', 'Irrigation', 'Disease Risk', 'Crop Health', 'Weather')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description TEXT NOT NULL,
  recommended_action TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON public.sensor_alerts(user_id, created_at DESC);

-- 11. WEATHER_RECORDS
CREATE TABLE IF NOT EXISTS public.weather_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE,
  location_name TEXT NOT NULL,
  latitude NUMERIC(9, 6) NOT NULL,
  longitude NUMERIC(9, 6) NOT NULL,
  temperature_c NUMERIC(5, 2) NOT NULL,
  humidity_percent NUMERIC(5, 2) NOT NULL,
  wind_speed_kmh NUMERIC(5, 2) NOT NULL,
  rain_probability_percent NUMERIC(5, 2) NOT NULL,
  precipitation_mm NUMERIC(6, 2) DEFAULT 0,
  weather_condition TEXT NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. IRRIGATION_RECOMMENDATIONS
CREATE TABLE IF NOT EXISTS public.irrigation_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE,
  field_id UUID REFERENCES public.fields(id) ON DELETE SET NULL,
  crop_name TEXT NOT NULL,
  growth_stage TEXT NOT NULL,
  soil_moisture_percent NUMERIC(5, 2) NOT NULL,
  rain_probability_percent NUMERIC(5, 2) NOT NULL,
  recommended BOOLEAN NOT NULL,
  water_requirement_liters_per_acre NUMERIC(10, 2) NOT NULL,
  suggested_timing TEXT NOT NULL,
  water_stress_risk TEXT NOT NULL CHECK (water_stress_risk IN ('Low', 'Moderate', 'High', 'Critical')),
  reason TEXT NOT NULL,
  confidence_label TEXT NOT NULL DEFAULT 'Rule-Based Decision Support',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. CROP_DIAGNOSES
CREATE TABLE IF NOT EXISTS public.crop_diagnoses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  farm_id UUID REFERENCES public.farms(id) ON DELETE SET NULL,
  crop_type TEXT NOT NULL,
  image_url TEXT,
  potential_disease TEXT NOT NULL,
  confidence_score NUMERIC(5, 2),
  is_demo_mode BOOLEAN NOT NULL DEFAULT TRUE,
  symptoms TEXT NOT NULL,
  possible_causes TEXT NOT NULL,
  next_steps TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. CROP_RECOMMENDATIONS
CREATE TABLE IF NOT EXISTS public.crop_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  soil_type TEXT NOT NULL,
  soil_ph NUMERIC(4, 2) NOT NULL,
  nitrogen NUMERIC(6, 2) NOT NULL,
  phosphorus NUMERIC(6, 2) NOT NULL,
  potassium NUMERIC(6, 2) NOT NULL,
  temperature_c NUMERIC(5, 2) NOT NULL,
  rainfall_mm NUMERIC(7, 2) NOT NULL,
  humidity_percent NUMERIC(5, 2) NOT NULL,
  season TEXT NOT NULL,
  recommended_crops JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. YIELD_ESTIMATIONS
CREATE TABLE IF NOT EXISTS public.yield_estimations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  crop_type TEXT NOT NULL,
  area_acres NUMERIC(10, 2) NOT NULL,
  estimated_yield_quintals NUMERIC(10, 2) NOT NULL,
  estimated_revenue_inr NUMERIC(12, 2) NOT NULL,
  factors JSONB NOT NULL,
  risk_indicator TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. MANDI_PRICES (Demo / Reference Agricultural Market Data)
CREATE TABLE IF NOT EXISTS public.mandi_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_name TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Karnataka',
  crop_name TEXT NOT NULL,
  min_price_inr NUMERIC(10, 2) NOT NULL,
  max_price_inr NUMERIC(10, 2) NOT NULL,
  modal_price_inr NUMERIC(10, 2) NOT NULL,
  unit TEXT NOT NULL DEFAULT 'Quintal',
  price_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_demo_data BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_mandi_crop_market ON public.mandi_prices(crop_name, market_name);

-- 17. MARKET_COMPARISONS
CREATE TABLE IF NOT EXISTS public.market_comparisons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  quantity_quintals NUMERIC(10, 2) NOT NULL,
  best_market TEXT NOT NULL,
  net_price_per_quintal NUMERIC(10, 2) NOT NULL,
  transport_cost_per_quintal NUMERIC(10, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. FARM_SIMULATIONS
CREATE TABLE IF NOT EXISTS public.farm_simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  crop_type TEXT NOT NULL,
  farm_area_acres NUMERIC(10, 2) NOT NULL,
  soil_moisture NUMERIC(5, 2) NOT NULL,
  temperature_c NUMERIC(5, 2) NOT NULL,
  rainfall_mm NUMERIC(6, 2) NOT NULL,
  irrigation_mm NUMERIC(6, 2) NOT NULL,
  fertilizer_kg_per_acre NUMERIC(6, 2) NOT NULL,
  water_stress_risk TEXT NOT NULL,
  estimated_yield_change_percent NUMERIC(6, 2) NOT NULL,
  crop_health_score INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'warning', 'critical', 'success')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farming_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farm_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensor_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.irrigation_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_diagnoses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crop_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yield_estimations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mandi_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farm_simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: users own their profile
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Reference tables: readable by all authenticated users
CREATE POLICY "Authenticated read crops" ON public.crops FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated read mandi_prices" ON public.mandi_prices FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated insert mandi_prices" ON public.mandi_prices FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);

-- Macro-style per-user ownership policies for all farmer tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'farms', 'fields', 'crop_records', 'farming_activities', 'farm_expenses',
    'sensors', 'sensor_readings', 'sensor_alerts', 'weather_records',
    'irrigation_recommendations', 'crop_diagnoses', 'crop_recommendations',
    'yield_estimations', 'market_comparisons', 'farm_simulations', 'notifications'
  ] LOOP
    EXECUTE format('CREATE POLICY "Owner select %1$s" ON public.%1$I FOR SELECT USING (auth.uid() = user_id);', tbl);
    EXECUTE format('CREATE POLICY "Owner insert %1$s" ON public.%1$I FOR INSERT WITH CHECK (auth.uid() = user_id);', tbl);
    EXECUTE format('CREATE POLICY "Owner update %1$s" ON public.%1$I FOR UPDATE USING (auth.uid() = user_id);', tbl);
    EXECUTE format('CREATE POLICY "Owner delete %1$s" ON public.%1$I FOR DELETE USING (auth.uid() = user_id);', tbl);
  END LOOP;
END $$;

-- Storage buckets for crop leaf images & farm images
INSERT INTO storage.buckets (id, name, public)
VALUES ('crop-images', 'crop-images', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('farm-images', 'farm-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated upload crop images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id IN ('crop-images', 'farm-images') AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Public read crop and farm images"
ON storage.objects FOR SELECT TO public
USING (bucket_id IN ('crop-images', 'farm-images'));
