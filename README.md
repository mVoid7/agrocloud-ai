# AgroCloud AI — Cloud-Based Smart Agriculture Intelligence Platform

**AgroCloud AI** is a full-stack, cloud-native smart agriculture SaaS platform built for Indian farmers using **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL + Auth + Storage + RLS)**, **Open-Meteo**, **Recharts**, and **Leaflet**.

---

## Key Features

1. **Authentication & Farmer Profile**: Email/password registration, login, logout, password reset, Row-Level Security (RLS) user isolation, and an instant **Demo Farmer Account** (`demo.farmer@agrocloud.ai`).
2. **Agricultural Command Center Dashboard**: Real-time KPIs, Recharts analytics (monthly/category expenses, crop distribution, sensor trends, 7-day weather outlook), irrigation advisory, and activity timeline.
3. **Farm, Field, Crop & Profitability Management**: Multi-farm/field CRUD, crop lifecycle timelines & growth stages, activity logging, 7-category expense ledger, and automatic `Estimated Profit = Estimated Revenue - Total Expenses`.
4. **Virtual IoT Smart Monitoring**: Simulated sensors (Soil Moisture, Soil Temp, Air Temp, Humidity, Rainfall, Light Intensity), start/stop simulation, manual entry, CSV upload with validation, and automatic threshold alerting.
5. **Weather & Smart Irrigation Intelligence**: Live Open-Meteo API integration with transparent rule-based irrigation recommendations.
6. **AI Farm Intelligence Center**:
   - Conversational AI Farm Assistant (configurable OpenAI-compatible API + built-in rule-based fallback).
   - Transparent Rule-Based Crop Recommendation Engine.
   - Crop Leaf Disease Diagnosis (external model API or clearly labeled Demo Reference Mode with expert disclaimer).
   - Formula-Based Yield & Revenue Estimation.
7. **Mandi Intelligence & Market Analytics**: Seeded Karnataka APMC markets (Bengaluru, Mysuru, Hubballi, Davanagere, Tumakuru), net selling price calculator (`Market Price - Transport Cost`), and best-market recommendation.
8. **Digital Farm Twin & Farm Simulator**: Interactive Leaflet + OpenStreetMap field twin with illustrative NDVI-style health overlay + interactive what-if farm simulator.
9. **Multilingual Support**: Real-time UI switching across **English**, **Kannada (ಕನ್ನಡ)**, **Hindi (हिन्दी)**, **Tamil (தமிழ்)**, and **Telugu (తెలుగు)**.

---

## Quick Start (Local Demonstration)

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure .env.local from .env.example for Supabase & AI API
# If .env.local is not set, AgroCloud AI automatically runs in persistent Local Demo Mode!
cp .env.example .env.local

# 3. Run development server
npm run dev
```

Open `http://localhost:3000` and click **"Launch Demo Farmer Dashboard"** (or go to `/login` -> **Launch Demo Farmer Dashboard**).

### Demo Credentials / Mode
- **Demo Farmer**: Ramesh Gowda (`demo.farmer@agrocloud.ai`) — accessible in 1 click via **"Launch Demo Farmer Dashboard"** on `/login` or `/`.
- **Reset Demo Data**: Click **"Reset Demo Data"** in the dashboard sidebar at any time to restore the initial seeded dataset.

---

## Supabase Cloud Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/migrations/0001_agrocloud_schema.sql`.
3. Run `supabase/seed.sql` to populate reference crops and demonstration mandi prices.
4. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side only)

---

## Scripts & Verification

```bash
# Run unit & engine tests
npx vitest run

# Production build check
npm run build

# Lint check
npm run lint
```

For full **API Documentation**, **Database Schema**, **ER Diagram**, **System Architecture**, **Data Flow Diagram**, **Use Case Diagram**, and **Limitations**, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
