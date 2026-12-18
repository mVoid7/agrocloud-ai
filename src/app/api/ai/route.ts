import { NextRequest, NextResponse } from "next/server";
import { getSessionContext } from "@/lib/auth";
import {
  estimateCropYield,
  generateRuleBasedAssistantReply,
  recommendCrops,
  runFarmSimulation,
} from "@/lib/engines/agriculture-ai";
import type { AppLanguage } from "@/lib/types";

export async function POST(req: NextRequest) {
  const session = await getSessionContext();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const mode = body?.mode as string | undefined;

  if (mode === "assistant") {
    const question = String(body?.question ?? "").trim();
    const language = (body?.language ?? "en") as AppLanguage;
    if (!question) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    const apiKey = process.env.AI_PROVIDER_API_KEY;
    const baseUrl = process.env.AI_PROVIDER_BASE_URL || "https://api.openai.com/v1";
    const model = process.env.AI_MODEL || "gpt-4o-mini";

    if (apiKey) {
      try {
        const res = await fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "system",
                content: `You are AgroCloud AI, a helpful Indian agricultural assistant. Respond clearly and practically in language code "${language}". Always remind farmers to verify chemical dosages with local agricultural officers.`,
              },
              { role: "user", content: question },
            ],
            max_tokens: 450,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const answer = data?.choices?.[0]?.message?.content;
          if (answer) {
            return NextResponse.json({
              reply: answer,
              provider: "external-ai-api",
            });
          }
        }
      } catch {
        // Fall through to rule-based fallback
      }
    }

    return NextResponse.json({
      reply: generateRuleBasedAssistantReply(question, language),
      provider: "rule-based-fallback",
    });
  }

  if (mode === "recommend_crop") {
    const recommendations = recommendCrops(body.input);
    return NextResponse.json({
      recommendations,
      engine: "Transparent Agricultural Rule Engine (Non-ML)",
    });
  }

  if (mode === "estimate_yield") {
    const estimation = estimateCropYield(body.input);
    return NextResponse.json({ estimation });
  }

  if (mode === "simulate_farm") {
    const simulation = runFarmSimulation(body.input);
    return NextResponse.json({ simulation });
  }

  if (mode === "diagnose_disease") {
    const cropType = String(body?.cropType ?? "Tomato");
    const fileName = String(body?.fileName ?? "leaf_sample.jpg");
    const observedSymptom = String(body?.observedSymptom ?? "yellowing");

    const modelUrl = process.env.PLANT_DISEASE_API_URL;
    const modelKey = process.env.PLANT_DISEASE_API_KEY;

    if (modelUrl && modelKey && body?.imageBase64) {
      try {
        const buffer = Buffer.from(
          String(body.imageBase64).replace(/^data:image\/\w+;base64,/, ""),
          "base64"
        );
        const res = await fetch(modelUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${modelKey}`,
            "Content-Type": "application/octet-stream",
          },
          body: buffer,
        });
        if (res.ok) {
          const predictions = await res.json();
          const top = Array.isArray(predictions) ? predictions[0] : null;
          if (top?.label) {
            return NextResponse.json({
              diagnosis: {
                crop_type: cropType,
                file_name: fileName,
                potential_disease: top.label,
                confidence_score: Math.round((top.score ?? 0.8) * 100),
                is_demo_mode: false,
                symptoms: "Detected via configured plant disease classification API.",
                possible_causes: "Fungal, bacterial, or environmental stress pattern.",
                next_steps:
                  "Isolate affected leaves and confirm with your local Krishi Vigyan Kendra (KVK) before treatment.",
              },
            });
          }
        }
      } catch {
        // Fall through to honest demo mode
      }
    }

    const demoCatalog: Record<
      string,
      { disease: string; symptoms: string; causes: string; steps: string }
    > = {
      Tomato: {
        disease: "Demo Reference: Early Blight (Alternaria solani)",
        symptoms: "Concentric dark brown rings on older lower leaves with surrounding yellow halo.",
        causes: "Warm humid weather (24–30°C) and prolonged leaf wetness from overhead irrigation.",
        steps:
          "Switch to morning drip irrigation, prune lower infected leaves, and consult a local agronomist for copper/mancozeb confirmation.",
      },
      "Paddy (Rice)": {
        disease: "Demo Reference: Rice Blast / Leaf Spot",
        symptoms: "Spindle-shaped spots with gray centers and brown margins on leaves.",
        causes: "High nitrogen application combined with high humidity and dew.",
        steps:
          "Avoid excess nitrogen top-dressing, maintain proper drainage, and verify with your nearest KVK.",
      },
      Onion: {
        disease: "Demo Reference: Purple Blotch",
        symptoms: "Small water-soaked lesions turning purplish-brown on leaves.",
        causes: "High relative humidity (>80%) and poor air circulation.",
        steps:
          "Improve field drainage, space plants adequately, and confirm diagnosis with an agricultural officer.",
      },
    };

    const match = demoCatalog[cropType] ?? {
      disease: `Demo Reference: Foliar Stress / Leaf Spot (${observedSymptom})`,
      symptoms: `Sample visual reference for ${cropType} showing ${observedSymptom} patterns.`,
      causes: "Could be nutrient deficiency, fungal infection, or moisture stress.",
      steps:
        "No live ML disease model API is configured. Please consult a local agricultural expert or KVK for lab confirmation.",
    };

    return NextResponse.json({
      diagnosis: {
        crop_type: cropType,
        file_name: fileName,
        potential_disease: match.disease,
        confidence_score: null,
        is_demo_mode: true,
        symptoms: match.symptoms,
        possible_causes: match.causes,
        next_steps: match.steps,
        disclaimer:
          "Demo Mode Notice: No external plant pathology ML model is configured. Results are illustrative reference examples, not a verified ML prediction. Always confirm with an agricultural expert.",
      },
    });
  }

  return NextResponse.json({ error: "Invalid AI mode" }, { status: 400 });
}
