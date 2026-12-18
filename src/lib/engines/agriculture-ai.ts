import type { AppLanguage, SoilType } from "@/lib/types";

export interface CropRecommendationInput {
  soilType: SoilType;
  soilPh: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperatureC: number;
  rainfallMm: number;
  humidityPercent: number;
  season: "Kharif" | "Rabi" | "Summer";
  location?: string;
}

export interface RecommendedCropItem {
  crop_name: string;
  suitability_score: number;
  duration_days: number;
  water_requirement: string;
  soil_suitability: string;
  reasons: string[];
}

interface CropProfile {
  name: string;
  soils: SoilType[];
  phRange: [number, number];
  tempRange: [number, number];
  rainRange: [number, number];
  seasons: ("Kharif" | "Rabi" | "Summer")[];
  durationDays: number;
  waterLabel: string;
  npkIdeal: [number, number, number];
  avgYieldQuintalPerAcre: number;
  avgPricePerQuintal: number;
}

const CROP_CATALOG: CropProfile[] = [
  {
    name: "Paddy (Rice)",
    soils: ["Alluvial", "Clay Loam", "Black Cotton"],
    phRange: [5.5, 7.5],
    tempRange: [22, 35],
    rainRange: [800, 1800],
    seasons: ["Kharif"],
    durationDays: 125,
    waterLabel: "High (1,200 mm)",
    npkIdeal: [90, 45, 45],
    avgYieldQuintalPerAcre: 22,
    avgPricePerQuintal: 2450,
  },
  {
    name: "Ragi (Finger Millet)",
    soils: ["Red Loamy", "Sandy Loam", "Laterite"],
    phRange: [5.0, 7.8],
    tempRange: [20, 34],
    rainRange: [350, 900],
    seasons: ["Kharif", "Summer"],
    durationDays: 110,
    waterLabel: "Low–Moderate (450 mm)",
    npkIdeal: [50, 30, 25],
    avgYieldQuintalPerAcre: 11.5,
    avgPricePerQuintal: 3920,
  },
  {
    name: "Tomato",
    soils: ["Red Loamy", "Sandy Loam", "Black Cotton"],
    phRange: [6.0, 7.0],
    tempRange: [18, 31],
    rainRange: [400, 900],
    seasons: ["Rabi", "Summer", "Kharif"],
    durationDays: 95,
    waterLabel: "Moderate (650 mm)",
    npkIdeal: [80, 60, 60],
    avgYieldQuintalPerAcre: 95,
    avgPricePerQuintal: 1950,
  },
  {
    name: "Onion",
    soils: ["Black Cotton", "Alluvial", "Red Loamy"],
    phRange: [6.0, 7.5],
    tempRange: [15, 32],
    rainRange: [350, 750],
    seasons: ["Rabi", "Kharif"],
    durationDays: 115,
    waterLabel: "Moderate (550 mm)",
    npkIdeal: [70, 50, 50],
    avgYieldQuintalPerAcre: 80,
    avgPricePerQuintal: 2480,
  },
  {
    name: "Maize",
    soils: ["Alluvial", "Red Loamy", "Black Cotton"],
    phRange: [5.8, 7.5],
    tempRange: [20, 33],
    rainRange: [450, 1000],
    seasons: ["Kharif", "Rabi"],
    durationDays: 105,
    waterLabel: "Moderate (600 mm)",
    npkIdeal: [85, 45, 40],
    avgYieldQuintalPerAcre: 24,
    avgPricePerQuintal: 2200,
  },
  {
    name: "Wheat",
    soils: ["Alluvial", "Clay Loam", "Black Cotton"],
    phRange: [6.0, 7.5],
    tempRange: [14, 26],
    rainRange: [300, 700],
    seasons: ["Rabi"],
    durationDays: 120,
    waterLabel: "Moderate (480 mm)",
    npkIdeal: [80, 40, 35],
    avgYieldQuintalPerAcre: 18,
    avgPricePerQuintal: 2520,
  },
  {
    name: "Beans",
    soils: ["Red Loamy", "Sandy Loam", "Clay Loam"],
    phRange: [5.8, 7.2],
    tempRange: [18, 29],
    rainRange: [350, 800],
    seasons: ["Kharif", "Rabi", "Summer"],
    durationDays: 75,
    waterLabel: "Low–Moderate (420 mm)",
    npkIdeal: [35, 50, 40],
    avgYieldQuintalPerAcre: 34,
    avgPricePerQuintal: 4350,
  },
];

export function recommendCrops(input: CropRecommendationInput): RecommendedCropItem[] {
  const scored = CROP_CATALOG.map((crop) => {
    let score = 40;
    const reasons: string[] = [];

    if (crop.soils.includes(input.soilType)) {
      score += 20;
      reasons.push(`${input.soilType} soil is well-suited for ${crop.name}.`);
    } else {
      reasons.push(`${input.soilType} soil is suboptimal; organic matter amendment advised.`);
    }

    if (input.soilPh >= crop.phRange[0] && input.soilPh <= crop.phRange[1]) {
      score += 12;
      reasons.push(`Soil pH ${input.soilPh} falls within ideal ${crop.phRange[0]}–${crop.phRange[1]} range.`);
    }

    if (input.temperatureC >= crop.tempRange[0] && input.temperatureC <= crop.tempRange[1]) {
      score += 12;
      reasons.push(`Temperature (${input.temperatureC}°C) matches growth requirements.`);
    }

    if (input.rainfallMm >= crop.rainRange[0] && input.rainfallMm <= crop.rainRange[1]) {
      score += 10;
      reasons.push(`Rainfall (${input.rainfallMm} mm) aligns with water demand.`);
    }

    if (crop.seasons.includes(input.season)) {
      score += 10;
      reasons.push(`Recommended for ${input.season} season.`);
    } else {
      score -= 12;
    }

    const nDiff = Math.abs(input.nitrogen - crop.npkIdeal[0]);
    if (nDiff <= 25) {
      score += 4;
      reasons.push("Nitrogen level is close to crop requirement.");
    }

    const clampedScore = Math.max(25, Math.min(98, score));
    return {
      crop_name: crop.name,
      suitability_score: clampedScore,
      duration_days: crop.durationDays,
      water_requirement: crop.waterLabel,
      soil_suitability: crop.soils.includes(input.soilType) ? "High" : "Moderate",
      reasons,
    };
  });

  return scored.sort((a, b) => b.suitability_score - a.suitability_score).slice(0, 4);
}

export interface YieldEstimationInput {
  cropType: string;
  areaAcres: number;
  soilHealthScore: number; // 0-100
  irrigationAdequacy: "Optimal" | "Moderate" | "Deficit";
  weatherCondition: "Favorable" | "Mild Stress" | "Severe Stress";
  historicalYieldFactor?: number; // 0.8 - 1.2
}

export interface YieldEstimationOutput {
  estimated_yield_per_acre_quintals: number;
  estimated_total_production_quintals: number;
  expected_revenue_inr: number;
  risk_indicator: "Low" | "Moderate" | "High";
  factors: string[];
  disclaimer: string;
}

export function estimateCropYield(input: YieldEstimationInput): YieldEstimationOutput {
  const catalogMatch = CROP_CATALOG.find(
    (c) => c.name.toLowerCase() === input.cropType.toLowerCase() ||
      c.name.toLowerCase().includes(input.cropType.toLowerCase())
  );
  const baseYield = catalogMatch?.avgYieldQuintalPerAcre ?? 20;
  const pricePerQuintal = catalogMatch?.avgPricePerQuintal ?? 2400;

  const soilFactor = 0.7 + (Math.max(30, Math.min(100, input.soilHealthScore)) / 100) * 0.4;
  const irrigationFactor =
    input.irrigationAdequacy === "Optimal" ? 1.05 : input.irrigationAdequacy === "Moderate" ? 0.92 : 0.72;
  const weatherFactor =
    input.weatherCondition === "Favorable" ? 1.05 : input.weatherCondition === "Mild Stress" ? 0.9 : 0.7;
  const histFactor = input.historicalYieldFactor ?? 1.0;

  const yieldPerAcre = Number(
    (baseYield * soilFactor * irrigationFactor * weatherFactor * histFactor).toFixed(2)
  );
  const totalProduction = Number((yieldPerAcre * Math.max(0.1, input.areaAcres)).toFixed(2));
  const expectedRevenue = Math.round(totalProduction * pricePerQuintal);

  const combinedFactor = soilFactor * irrigationFactor * weatherFactor;
  const risk_indicator: YieldEstimationOutput["risk_indicator"] =
    combinedFactor >= 0.95 ? "Low" : combinedFactor >= 0.78 ? "Moderate" : "High";

  return {
    estimated_yield_per_acre_quintals: yieldPerAcre,
    estimated_total_production_quintals: totalProduction,
    expected_revenue_inr: expectedRevenue,
    risk_indicator,
    factors: [
      `Baseline crop yield: ${baseYield} qtl/acre`,
      `Soil health multiplier: ${soilFactor.toFixed(2)}x`,
      `Irrigation (${input.irrigationAdequacy}): ${irrigationFactor.toFixed(2)}x`,
      `Weather (${input.weatherCondition}): ${weatherFactor.toFixed(2)}x`,
    ],
    disclaimer:
      "Transparent formula-based estimate for planning purposes. Actual harvest depends on field management and market rates.",
  };
}

export interface FarmSimulatorInput {
  cropType: string;
  farmAreaAcres: number;
  soilMoisture: number; // %
  temperatureC: number;
  rainfallMm: number;
  irrigationMm: number;
  fertilizerKgPerAcre: number;
}

export interface FarmSimulatorOutput {
  water_stress_risk: "Low" | "Moderate" | "High" | "Critical";
  growth_conditions: "Optimal" | "Good" | "Stressed" | "Critical";
  estimated_yield_change_percent: number;
  irrigation_required_mm: number;
  fertilizer_efficiency_percent: number;
  crop_health_score: number;
  summary: string;
}

export function runFarmSimulation(input: FarmSimulatorInput): FarmSimulatorOutput {
  const effectiveMoisture = Math.min(
    100,
    input.soilMoisture + input.rainfallMm * 0.45 + input.irrigationMm * 0.55
  );

  let waterStress: FarmSimulatorOutput["water_stress_risk"] = "Low";
  if (effectiveMoisture < 25) waterStress = "Critical";
  else if (effectiveMoisture < 38) waterStress = "High";
  else if (effectiveMoisture < 50) waterStress = "Moderate";

  const tempPenalty =
    input.temperatureC > 36 ? (input.temperatureC - 36) * 3.5 : input.temperatureC < 14 ? (14 - input.temperatureC) * 2.5 : 0;
  const moistureScore =
    effectiveMoisture >= 50 && effectiveMoisture <= 78
      ? 100
      : effectiveMoisture < 50
      ? Math.max(25, effectiveMoisture * 1.8)
      : Math.max(45, 100 - (effectiveMoisture - 78) * 1.6);

  const fertEfficiency =
    input.fertilizerKgPerAcre <= 0
      ? 40
      : input.fertilizerKgPerAcre <= 95
      ? Math.round(70 + (input.fertilizerKgPerAcre / 95) * 25)
      : Math.max(45, Math.round(95 - (input.fertilizerKgPerAcre - 95) * 0.5));

  const healthScore = Math.max(
    15,
    Math.min(99, Math.round(moistureScore * 0.55 + fertEfficiency * 0.3 + (100 - tempPenalty * 2) * 0.15))
  );

  const yieldChange = Number((((healthScore - 75) / 75) * 28).toFixed(1));
  const irrigationRequired = effectiveMoisture < 55 ? Math.round((58 - effectiveMoisture) * 1.2) : 0;

  const growthConditions: FarmSimulatorOutput["growth_conditions"] =
    healthScore >= 82 ? "Optimal" : healthScore >= 65 ? "Good" : healthScore >= 45 ? "Stressed" : "Critical";

  return {
    water_stress_risk: waterStress,
    growth_conditions: growthConditions,
    estimated_yield_change_percent: yieldChange,
    irrigation_required_mm: irrigationRequired,
    fertilizer_efficiency_percent: fertEfficiency,
    crop_health_score: healthScore,
    summary: `For ${input.farmAreaAcres} acres of ${input.cropType}, effective moisture is ${effectiveMoisture.toFixed(1)}% with ${growthConditions.toLowerCase()} growth conditions.`,
  };
}

export function generateRuleBasedAssistantReply(
  question: string,
  language: AppLanguage
): string {
  const q = question.toLowerCase();

  let replyEn = "";
  if (q.includes("irrigat") || q.includes("water") || q.includes("moisture") || q.includes("ನೀರಾವರಿ") || q.includes("सिंचाई")) {
    replyEn =
      "Irrigation Advisory: Irrigate early morning (5:30–8:30 AM) or evening to minimize evaporation. For Tomato and Onion, keep soil moisture between 45%–65% via drip irrigation. Delay irrigation if Open-Meteo shows >60% rain probability in the next 24 hours.";
  } else if (q.includes("fertil") || q.includes("npk") || q.includes("urea") || q.includes("compost")) {
    replyEn =
      "Fertilizer Management: Apply split doses rather than a single heavy application. Combine basal NPK with well-decomposed FYM (farmyard manure) or vermicompost to improve nutrient retention and soil organic carbon.";
  } else if (q.includes("pest") || q.includes("disease") || q.includes("blight") || q.includes("leaf")) {
    replyEn =
      "Integrated Pest & Disease Management: Inspect undersides of leaves weekly. Use yellow sticky traps and neem oil (1500 ppm at 3 ml/L) as a preventive measure. Remove severely infected leaves and consult your local Krishi Vigyan Kendra (KVK) before chemical sprays.";
  } else if (q.includes("ragi") || q.includes("paddy") || q.includes("rice") || q.includes("tomato")) {
    replyEn =
      "Crop Cultivation Tip: Ensure proper spacing for airflow, test soil pH (ideal 6.0–7.2 for most crops), and monitor growth stages in the Farm Management module to time top-dressing and irrigation accurately.";
  } else {
    replyEn =
      "AgroCloud AI Rule-Based Assistant: I can help with irrigation scheduling, NPK fertilizer planning, pest management, soil health, and crop selection. Ask about a specific crop (e.g., Paddy, Tomato, Ragi, Onion) or field condition for tailored guidance.";
  }

  const prefixByLang: Record<AppLanguage, string> = {
    en: "",
    kn: "[ಕನ್ನಡ ಸಾರಾಂಶ: ಬೆಳಿಗ್ಗೆ ಬೇಗ ನೀರಾವರಿ ಮಾಡಿ, ಮಣ್ಣಿನ ತೇವಾಂಶ 45–65% ಕಾಯ್ದುಕೊಳ್ಳಿ ಮತ್ತು KVK ಸಲಹೆ ಪಡೆಯಿರಿ.]\n\n",
    hi: "[हिन्दी सारांश: सुबह जल्दी सिंचाई करें, मिट्टी की नमी 45–65% बनाए रखें और आवश्यकता होने पर कृषि विज्ञान केंद्र से परामर्श लें।]\n\n",
    ta: "[தமிழ் சுருக்கம்: அதிகாலையில் நீர்ப்பாசனம் செய்யவும், மண் ஈரப்பதத்தை 45–65% ஆக பராமரிக்கவும்.]\n\n",
    te: "[తెలుగు సారాంశం: ఉదయాన్నే నీటిపారుదల చేయండి, నేల తేమను 45–65% మధ్య ఉంచండి.]\n\n",
  };

  return `${prefixByLang[language] ?? ""}${replyEn}`;
}
