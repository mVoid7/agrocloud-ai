import type { IrrigationRecommendation } from "@/lib/types";

export interface IrrigationInput {
  soilMoisturePercent: number;
  cropName: string;
  growthStage: string;
  rainProbabilityPercent: number;
  recentRainfallMm: number;
  temperatureC?: number;
}

const CROP_BASE_WATER_L_PER_ACRE: Record<string, number> = {
  "Paddy (Rice)": 18000,
  Rice: 18000,
  Tomato: 12000,
  Onion: 10500,
  Maize: 11500,
  "Ragi (Finger Millet)": 8500,
  Ragi: 8500,
  Wheat: 10000,
  Potato: 11000,
  Beans: 9000,
};

const STAGE_MULTIPLIER: Record<string, number> = {
  Germination: 0.75,
  Seedling: 0.85,
  Vegetative: 1.0,
  Flowering: 1.25,
  Fruiting: 1.3,
  Maturity: 0.65,
  Harvested: 0,
};

export function computeIrrigationRecommendation(
  input: IrrigationInput
): IrrigationRecommendation {
  const {
    soilMoisturePercent,
    cropName,
    growthStage,
    rainProbabilityPercent,
    recentRainfallMm,
    temperatureC = 29,
  } = input;

  if (growthStage === "Harvested") {
    return {
      recommended: false,
      water_requirement_liters_per_acre: 0,
      suggested_timing: "Not required (crop harvested)",
      water_stress_risk: "Low",
      reason: "Crop is marked as Harvested. No irrigation needed.",
      confidence_label: "Rule-Based Agricultural Decision Support",
    };
  }

  const baseWater = CROP_BASE_WATER_L_PER_ACRE[cropName] ?? 11000;
  const stageFactor = STAGE_MULTIPLIER[growthStage] ?? 1.0;
  const heatFactor = temperatureC > 34 ? 1.15 : temperatureC < 20 ? 0.9 : 1.0;

  let risk: IrrigationRecommendation["water_stress_risk"] = "Low";
  if (soilMoisturePercent < 25) risk = "Critical";
  else if (soilMoisturePercent < 36) risk = "High";
  else if (soilMoisturePercent < 48) risk = "Moderate";

  // Delay if rain is highly likely or recent rainfall was significant
  if (recentRainfallMm >= 18 || (soilMoisturePercent >= 40 && rainProbabilityPercent >= 65)) {
    return {
      recommended: false,
      water_requirement_liters_per_acre: 0,
      suggested_timing: "Delay 24–48 hours and re-check moisture",
      water_stress_risk: risk,
      reason: `Soil moisture is ${soilMoisturePercent.toFixed(1)}% with ${rainProbabilityPercent}% rain probability and ${recentRainfallMm}mm recent rainfall. Delaying irrigation avoids waterlogging and saves pump energy.`,
      confidence_label: "Rule-Based Decision Support (Not a substitute for field inspection)",
    };
  }

  if (soilMoisturePercent >= 58) {
    return {
      recommended: false,
      water_requirement_liters_per_acre: 0,
      suggested_timing: "Monitor again in 24 hours",
      water_stress_risk: "Low",
      reason: `Soil moisture (${soilMoisturePercent.toFixed(1)}%) is adequate for ${cropName} in ${growthStage} stage.`,
      confidence_label: "Rule-Based Decision Support (Not a substitute for field inspection)",
    };
  }

  // Recommend irrigation
  const deficitRatio = Math.max(0.35, Math.min(1.2, (60 - soilMoisturePercent) / 35));
  const waterLiters = Math.round(baseWater * stageFactor * heatFactor * deficitRatio);

  const timing =
    risk === "Critical" || risk === "High"
      ? "Irrigate today between 5:30 AM – 8:30 AM or 5:30 PM – 7:30 PM"
      : "Schedule drip/furrow irrigation tomorrow morning (6:00 AM – 8:30 AM)";

  return {
    recommended: true,
    water_requirement_liters_per_acre: waterLiters,
    suggested_timing: timing,
    water_stress_risk: risk,
    reason: `Soil moisture (${soilMoisturePercent.toFixed(1)}%) is below optimal for ${cropName} (${growthStage} stage) and rain probability is only ${rainProbabilityPercent}%.`,
    confidence_label: "Rule-Based Decision Support (Not a substitute for field inspection)",
  };
}
