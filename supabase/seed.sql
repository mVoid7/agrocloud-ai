-- ============================================================================
-- AgroCloud AI: Seed Data for Reference Crops & Karnataka Mandi Prices
-- ============================================================================

INSERT INTO public.crops (name, category, ideal_soil_types, min_ph, max_ph, ideal_temp_min, ideal_temp_max, water_requirement_mm, duration_days, avg_yield_quintal_per_acre, avg_price_per_quintal, season)
VALUES
  ('Paddy (Rice)', 'Cereal', ARRAY['Alluvial', 'Clay Loam', 'Black Cotton'], 5.5, 7.5, 22, 35, 1200, 125, 22.0, 2350, 'Kharif'),
  ('Ragi (Finger Millet)', 'Millet', ARRAY['Red Loamy', 'Sandy Loam', 'Laterite'], 5.0, 7.8, 20, 34, 450, 110, 11.5, 3850, 'Kharif'),
  ('Tomato', 'Vegetable', ARRAY['Red Loamy', 'Sandy Loam', 'Black Cotton'], 6.0, 7.0, 18, 30, 650, 95, 110.0, 1850, 'Rabi / Summer'),
  ('Onion', 'Vegetable', ARRAY['Black Cotton', 'Alluvial', 'Red Loamy'], 6.0, 7.5, 15, 32, 550, 115, 85.0, 2400, 'Rabi'),
  ('Maize', 'Cereal', ARRAY['Alluvial', 'Red Loamy', 'Black Cotton'], 5.8, 7.5, 20, 32, 600, 105, 24.0, 2150, 'Kharif / Rabi'),
  ('Wheat', 'Cereal', ARRAY['Alluvial', 'Clay Loam', 'Black Cotton'], 6.0, 7.5, 14, 26, 480, 120, 18.0, 2425, 'Rabi'),
  ('Potato', 'Vegetable', ARRAY['Sandy Loam', 'Red Loamy', 'Alluvial'], 5.2, 6.8, 15, 25, 520, 90, 90.0, 1950, 'Rabi'),
  ('Beans', 'Pulse/Vegetable', ARRAY['Red Loamy', 'Sandy Loam', 'Clay Loam'], 5.8, 7.2, 18, 28, 420, 75, 35.0, 4200, 'Kharif / Rabi')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.mandi_prices (market_name, state, crop_name, min_price_inr, max_price_inr, modal_price_inr, unit, price_date, is_demo_data)
VALUES
  ('Bengaluru', 'Karnataka', 'Tomato', 1600, 2400, 2050, 'Quintal', CURRENT_DATE, TRUE),
  ('Mysuru', 'Karnataka', 'Tomato', 1500, 2150, 1850, 'Quintal', CURRENT_DATE, TRUE),
  ('Hubballi', 'Karnataka', 'Tomato', 1450, 2050, 1780, 'Quintal', CURRENT_DATE, TRUE),
  ('Davanagere', 'Karnataka', 'Tomato', 1550, 2200, 1900, 'Quintal', CURRENT_DATE, TRUE),
  ('Tumakuru', 'Karnataka', 'Tomato', 1650, 2300, 1980, 'Quintal', CURRENT_DATE, TRUE),

  ('Bengaluru', 'Karnataka', 'Onion', 2200, 2900, 2550, 'Quintal', CURRENT_DATE, TRUE),
  ('Mysuru', 'Karnataka', 'Onion', 2000, 2650, 2350, 'Quintal', CURRENT_DATE, TRUE),
  ('Hubballi', 'Karnataka', 'Onion', 2100, 2850, 2480, 'Quintal', CURRENT_DATE, TRUE),
  ('Davanagere', 'Karnataka', 'Onion', 1950, 2600, 2280, 'Quintal', CURRENT_DATE, TRUE),
  ('Tumakuru', 'Karnataka', 'Onion', 2050, 2700, 2390, 'Quintal', CURRENT_DATE, TRUE),

  ('Bengaluru', 'Karnataka', 'Rice', 2250, 2750, 2480, 'Quintal', CURRENT_DATE, TRUE),
  ('Mysuru', 'Karnataka', 'Rice', 2200, 2650, 2420, 'Quintal', CURRENT_DATE, TRUE),
  ('Hubballi', 'Karnataka', 'Rice', 2150, 2580, 2360, 'Quintal', CURRENT_DATE, TRUE),
  ('Davanagere', 'Karnataka', 'Rice', 2300, 2800, 2540, 'Quintal', CURRENT_DATE, TRUE),
  ('Tumakuru', 'Karnataka', 'Rice', 2180, 2600, 2390, 'Quintal', CURRENT_DATE, TRUE),

  ('Bengaluru', 'Karnataka', 'Ragi', 3600, 4200, 3920, 'Quintal', CURRENT_DATE, TRUE),
  ('Mysuru', 'Karnataka', 'Ragi', 3550, 4100, 3850, 'Quintal', CURRENT_DATE, TRUE),
  ('Tumakuru', 'Karnataka', 'Ragi', 3700, 4350, 4050, 'Quintal', CURRENT_DATE, TRUE),
  ('Davanagere', 'Karnataka', 'Maize', 2000, 2380, 2210, 'Quintal', CURRENT_DATE, TRUE),
  ('Hubballi', 'Karnataka', 'Maize', 1950, 2320, 2150, 'Quintal', CURRENT_DATE, TRUE),
  ('Bengaluru', 'Karnataka', 'Potato', 1800, 2300, 2050, 'Quintal', CURRENT_DATE, TRUE),
  ('Mysuru', 'Karnataka', 'Beans', 3900, 4800, 4350, 'Quintal', CURRENT_DATE, TRUE),
  ('Bengaluru', 'Karnataka', 'Wheat', 2350, 2750, 2520, 'Quintal', CURRENT_DATE, TRUE);
