# AgroCloud AI — System Architecture, Database & API Documentation

## 1. System Architecture Diagram

```mermaid
flowchart LR
  User["Farmer Browser (Next.js App Router + React + Tailwind)"] -->|"HTTPS / Cookies"| NextAPI["Next.js Route Handlers (/api/*)"]
  NextAPI -->|"Supabase SSR + RLS"| SupabaseDB["Supabase PostgreSQL (19 Tables)"]
  NextAPI -->|"Auth JWT"| SupabaseAuth["Supabase Authentication"]
  NextAPI -->|"Leaf Images"| SupabaseStorage["Supabase Storage"]
  NextAPI -->|"Local Demo Fallback"| DemoDB["Local Persistent Demo Store (.agrocloud-demo-db.json)"]
  NextAPI -->|"Forecasts"| OpenMeteo["Open-Meteo Weather API"]
  NextAPI -->|"Optional AI Key"| AIProvider["Configurable LLM API + Rule-Based Fallback"]
```

## 2. Database ER Diagram (Core Entities)

```mermaid
erDiagram
  PROFILES ||--o{ FARMS : owns
  FARMS ||--o{ FIELDS : contains
  FARMS ||--o{ CROP_RECORDS : tracks
  FIELDS ||--o{ CROP_RECORDS : hosts
  FARMS ||--o{ FARMING_ACTIVITIES : logs
  FARMS ||--o{ FARM_EXPENSES : records
  FARMS ||--o{ SENSORS : monitors
  SENSORS ||--o{ SENSOR_READINGS : emits
  SENSORS ||--o{ SENSOR_ALERTS : triggers
```

## 3. Data Flow Diagram (Virtual IoT & Irrigation)

```mermaid
flowchart TD
  A["Virtual IoT Sensor Tick / Manual Entry / CSV Upload"] --> B["POST /api/sensors"]
  B --> C["Store Reading in sensor_readings"]
  B --> D{"Outside min/max threshold?"}
  D -->|Yes| E["Insert Alert in sensor_alerts"]
  D -->|No| F["Update Sensor Status: Online"]
  C --> G["GET /api/weather (Open-Meteo + Soil Moisture)"]
  G --> H["Rule-Based Irrigation Engine"]
  H --> I["Dashboard & Weather Advisory UI"]
```

## 4. Use Case Diagram

```mermaid
flowchart LR
  Farmer((Indian Farmer))
  Farmer --> UC1["Manage Farms, Fields & Crops"]
  Farmer --> UC2["Track Expenses & Profitability"]
  Farmer --> UC3["Monitor Virtual IoT & Upload CSV"]
  Farmer --> UC4["View Open-Meteo Weather & Irrigation Advice"]
  Farmer --> UC5["Consult AI Assistant, Crop & Yield Tools"]
  Farmer --> UC6["Compare Mandi Net Selling Prices"]
  Farmer --> UC7["Explore Digital Farm Twin & Simulator"]
  Farmer --> UC8["Switch Language (EN/KN/HI/TA/TE)"]
```

## 5. API Reference

| Endpoint | Methods | Description |
| --- | --- | --- |
| `/api/auth/session` | `GET`, `POST`, `PATCH` | Session state, Demo login/reset, logout, profile & language update |
| `/api/dashboard` | `GET` | Aggregated KPIs, charts, weather, irrigation advisory, top mandi |
| `/api/farms` | `GET`, `POST`, `PATCH`, `DELETE` | CRUD for farms, fields, crop records, activities, expenses |
| `/api/sensors` | `GET`, `POST` | Virtual sensor registration, simulation ticks, manual & CSV upload |
| `/api/alerts` | `GET`, `PATCH` | Fetch alerts and mark read / mark all read |
| `/api/weather` | `GET` | Open-Meteo 7-day forecast + rule-based irrigation recommendation |
| `/api/ai` | `POST` | AI Assistant, Crop Recommendation, Disease Diagnosis, Yield, Simulator |
| `/api/mandi` | `GET`, `POST` | Mandi price comparison, net price calculator, custom price entry |

## 6. Testing, Limitations & Future Enhancements

- **Automated Testing**: `tests/agrocloud.test.ts` verifies irrigation rules, crop scoring, yield estimation, simulator stress calculations, mandi net-price logic, sensor threshold alerting, and multilingual dictionaries via Vitest.
- **Limitations**:
  - Virtual IoT sensors simulate telemetry rather than connecting to physical MQTT/LoRaWAN hardware.
  - Mandi prices use seeded demonstration data (not a live government e-NAM feed).
  - Crop Disease Diagnosis runs in clearly labeled Demo Reference Mode unless `PLANT_DISEASE_API_URL` and `PLANT_DISEASE_API_KEY` are configured.
  - Digital Farm Twin NDVI overlays are illustrative simulations rather than live satellite imagery.
- **Future Enhancements**:
  - Direct MQTT broker bridge for physical ESP32/LoRaWAN soil probes.
  - Live Agmarknet / e-NAM API integration.
  - Fine-tuned on-device TensorFlow.js/ONNX plant pathology model.
