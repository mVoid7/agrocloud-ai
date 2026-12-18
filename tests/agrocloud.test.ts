import { describe, expect, it } from "vitest";
import { computeIrrigationRecommendation } from "../src/lib/engines/irrigation";
import {
  estimateCropYield,
  generateRuleBasedAssistantReply,
  recommendCrops,
  runFarmSimulation,
} from "../src/lib/engines/agriculture-ai";
import { compareMandiMarkets } from "../src/lib/engines/mandi";
import { TRANSLATIONS } from "../src/lib/i18n/translations";
import {
  createInitialDemoDb,
  evaluateSensorThresholdAndCreateAlert,
} from "../src/lib/demo-store";

describe("AgroCloud AI Engines", () => {
  it("recommends irrigation when soil moisture is low and rain is unlikely", () => {
    const rec = computeIrrigationRecommendation({
      soilMoisturePercent: 28,
      cropName: "Tomato",
      growthStage: "Fruiting",
      rainProbabilityPercent: 15,
      recentRainfallMm: 0,
      temperatureC: 32,
    });
    expect(rec.recommended).toBe(true);
    expect(rec.water_stress_risk).toBe("High");
    expect(rec.water_requirement_liters_per_acre).toBeGreaterThan(0);
  });

  it("delays irrigation when significant rainfall is expected", () => {
    const rec = computeIrrigationRecommendation({
      soilMoisturePercent: 45,
      cropName: "Paddy (Rice)",
      growthStage: "Vegetative",
      rainProbabilityPercent: 80,
      recentRainfallMm: 10,
    });
    expect(rec.recommended).toBe(false);
    expect(rec.water_requirement_liters_per_acre).toBe(0);
  });

  it("recommends suitable crops sorted by suitability score", () => {
    const recs = recommendCrops({
      soilType: "Red Loamy",
      soilPh: 6.4,
      nitrogen: 55,
      phosphorus: 35,
      potassium: 30,
      temperatureC: 27,
      rainfallMm: 500,
      humidityPercent: 60,
      season: "Kharif",
    });
    expect(recs.length).toBe(4);
    expect(recs[0].suitability_score).toBeGreaterThanOrEqual(recs[1].suitability_score);
  });

  it("estimates crop yield and revenue transparently", () => {
    const est = estimateCropYield({
      cropType: "Paddy (Rice)",
      areaAcres: 4,
      soilHealthScore: 85,
      irrigationAdequacy: "Optimal",
      weatherCondition: "Favorable",
    });
    expect(est.estimated_total_production_quintals).toBeGreaterThan(50);
    expect(est.expected_revenue_inr).toBeGreaterThan(100000);
    expect(est.risk_indicator).toBe("Low");
  });

  it("simulates farm stress when moisture is critically low", () => {
    const sim = runFarmSimulation({
      cropType: "Tomato",
      farmAreaAcres: 3,
      soilMoisture: 15,
      temperatureC: 39,
      rainfallMm: 0,
      irrigationMm: 0,
      fertilizerKgPerAcre: 60,
    });
    expect(sim.water_stress_risk).toBe("Critical");
    expect(sim.irrigation_required_mm).toBeGreaterThan(0);
  });

  it("calculates net mandi selling price and picks the best market", () => {
    const db = createInitialDemoDb();
    const rows = compareMandiMarkets(
      db.mandi_prices,
      "Tomato",
      20,
      { Bengaluru: 180, Mysuru: 100, Hubballi: 260, Davanagere: 200, Tumakuru: 140 },
      140
    );
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0].is_best).toBe(true);
    expect(rows[0].net_selling_price_per_quintal).toBe(
      rows[0].modal_price_inr - rows[0].transport_cost_per_quintal
    );
  });

  it("triggers automatic alert when virtual sensor crosses threshold", () => {
    const db = createInitialDemoDb();
    const initialCount = db.sensor_alerts.length;
    const sensor = db.sensors[0]; // min_threshold = 35
    const triggered = evaluateSensorThresholdAndCreateAlert(db, sensor, 20);
    expect(triggered).toBe(true);
    expect(sensor.status).toBe("Alert");
    expect(db.sensor_alerts.length).toBe(initialCount + 1);
  });

  it("provides translations for all 5 supported Indian languages", () => {
    for (const lang of ["en", "kn", "hi", "ta", "te"] as const) {
      expect(TRANSLATIONS[lang].appName).toBeTruthy();
      expect(TRANSLATIONS[lang].nav.dashboard).toBeTruthy();
      expect(TRANSLATIONS[lang].dashboard.title).toBeTruthy();
    }
  });

  it("generates rule-based AI assistant fallback responses", () => {
    const reply = generateRuleBasedAssistantReply("How should I schedule drip irrigation?", "kn");
    expect(reply).toContain("Irrigation Advisory");
  });
});
