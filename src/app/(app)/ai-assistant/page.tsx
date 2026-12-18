"use client";

import React, { useState } from "react";
import { Bot, Bug, Calculator, Send, Sparkles, Sprout } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import type { RecommendedCropItem, YieldEstimationOutput } from "@/lib/engines/agriculture-ai";
import type { SoilType } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
} from "@/components/ui/primitives";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  provider?: string;
}

export default function AiAssistantPage() {
  const { language, t } = useApp();
  const [tab, setTab] = useState<"chat" | "crop" | "disease" | "yield">("chat");

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Namaste! I am AgroCloud AI. Ask me about irrigation timing, NPK fertilizers, pest management, soil pH, or crop selection in your preferred language.",
      provider: "system",
    },
  ]);
  const [question, setQuestion] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Crop Recommendation state
  const [cropInput, setCropInput] = useState({
    soilType: "Red Loamy" as SoilType,
    soilPh: 6.5,
    nitrogen: 75,
    phosphorus: 45,
    potassium: 45,
    temperatureC: 27,
    rainfallMm: 650,
    humidityPercent: 65,
    season: "Kharif" as "Kharif" | "Rabi" | "Summer",
  });
  const [recommendations, setRecommendations] = useState<RecommendedCropItem[]>([]);

  // Disease Diagnosis state
  const [diseaseCrop, setDiseaseCrop] = useState("Tomato");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [diagnosis, setDiagnosis] = useState<{
    potential_disease: string;
    confidence_score: number | null;
    is_demo_mode: boolean;
    symptoms: string;
    possible_causes: string;
    next_steps: string;
    disclaimer?: string;
  } | null>(null);

  // Yield Estimation state
  const [yieldInput, setYieldInput] = useState({
    cropType: "Paddy (Rice)",
    areaAcres: 4.5,
    soilHealthScore: 86,
    irrigationAdequacy: "Optimal" as "Optimal" | "Moderate" | "Deficit",
    weatherCondition: "Favorable" as "Favorable" | "Mild Stress" | "Severe Stress",
  });
  const [yieldResult, setYieldResult] = useState<YieldEstimationOutput | null>(null);

  const sendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    const q = question.trim();
    setMessages((prev) => [...prev, { role: "user", content: q }]);
    setQuestion("");
    setChatLoading(true);

    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "assistant", question: q, language }),
    });
    const data = await res.json();
    setChatLoading(false);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: data.reply || "Unable to generate response.",
        provider: data.provider,
      },
    ]);
  };

  const runCropRec = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "recommend_crop", input: cropInput }),
    });
    const data = await res.json();
    setRecommendations(data.recommendations ?? []);
  };

  const handleLeafUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result ?? "");
      setPreviewUrl(base64);
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "diagnose_disease",
          cropType: diseaseCrop,
          fileName: file.name,
          imageBase64: base64,
        }),
      });
      const data = await res.json();
      setDiagnosis(data.diagnosis ?? null);
    };
    reader.readAsDataURL(file);
  };

  const runYieldEst = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "estimate_yield", input: yieldInput }),
    });
    const data = await res.json();
    setYieldResult(data.estimation ?? null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t.nav.ai}</h1>
        <p className="text-sm text-slate-500">
          Conversational agricultural assistant, rule-based crop advisor, leaf disease reference,
          and yield estimation.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <Button
          size="sm"
          variant={tab === "chat" ? "primary" : "ghost"}
          onClick={() => setTab("chat")}
        >
          <Bot className="h-4 w-4" /> AI Farm Assistant
        </Button>
        <Button
          size="sm"
          variant={tab === "crop" ? "primary" : "ghost"}
          onClick={() => setTab("crop")}
        >
          <Sprout className="h-4 w-4" /> Crop Recommendation
        </Button>
        <Button
          size="sm"
          variant={tab === "disease" ? "primary" : "ghost"}
          onClick={() => setTab("disease")}
        >
          <Bug className="h-4 w-4" /> Disease Diagnosis
        </Button>
        <Button
          size="sm"
          variant={tab === "yield" ? "primary" : "ghost"}
          onClick={() => setTab("yield")}
        >
          <Calculator className="h-4 w-4" /> Yield Estimation
        </Button>
      </div>

      {/* A. AI FARM ASSISTANT */}
      {tab === "chat" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-700" />
              Multilingual Agricultural Assistant
            </CardTitle>
            <Badge variant="info">Language: {language.toUpperCase()}</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-80 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-line ${
                      m.role === "user"
                        ? "bg-emerald-700 text-white"
                        : "bg-white border border-slate-200 text-slate-800"
                    }`}
                  >
                    {m.content}
                    {m.provider && m.provider !== "system" && (
                      <div className="mt-1 text-[10px] opacity-70">Engine: {m.provider}</div>
                    )}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="text-xs text-slate-500">Thinking...</div>
              )}
            </div>

            <form onSubmit={sendChat} className="flex gap-2">
              <Input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about drip irrigation for Tomato, NPK dosage, or pest control..."
              />
              <Button type="submit" disabled={chatLoading}>
                <Send className="h-4 w-4" /> Send
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* B. CROP RECOMMENDATION */}
      {tab === "crop" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Soil & Climate Inputs</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={runCropRec} className="space-y-3">
                <div>
                  <Label>Soil Type</Label>
                  <Select
                    value={cropInput.soilType}
                    onChange={(e) =>
                      setCropInput({ ...cropInput, soilType: e.target.value as SoilType })
                    }
                  >
                    <option value="Red Loamy">Red Loamy</option>
                    <option value="Alluvial">Alluvial</option>
                    <option value="Black Cotton">Black Cotton</option>
                    <option value="Clay Loam">Clay Loam</option>
                    <option value="Sandy Loam">Sandy Loam</option>
                    <option value="Laterite">Laterite</option>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Soil pH</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={cropInput.soilPh}
                      onChange={(e) =>
                        setCropInput({ ...cropInput, soilPh: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label>Season</Label>
                    <Select
                      value={cropInput.season}
                      onChange={(e) =>
                        setCropInput({
                          ...cropInput,
                          season: e.target.value as "Kharif" | "Rabi" | "Summer",
                        })
                      }
                    >
                      <option value="Kharif">Kharif</option>
                      <option value="Rabi">Rabi</option>
                      <option value="Summer">Summer</option>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <Label>N (kg/ha)</Label>
                    <Input
                      type="number"
                      value={cropInput.nitrogen}
                      onChange={(e) =>
                        setCropInput({ ...cropInput, nitrogen: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label>P (kg/ha)</Label>
                    <Input
                      type="number"
                      value={cropInput.phosphorus}
                      onChange={(e) =>
                        setCropInput({ ...cropInput, phosphorus: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label>K (kg/ha)</Label>
                    <Input
                      type="number"
                      value={cropInput.potassium}
                      onChange={(e) =>
                        setCropInput({ ...cropInput, potassium: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Temp (°C)</Label>
                    <Input
                      type="number"
                      value={cropInput.temperatureC}
                      onChange={(e) =>
                        setCropInput({ ...cropInput, temperatureC: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label>Rainfall (mm)</Label>
                    <Input
                      type="number"
                      value={cropInput.rainfallMm}
                      onChange={(e) =>
                        setCropInput({ ...cropInput, rainfallMm: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  Recommend Suitable Crops
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800">Recommended Crops</h3>
              <Badge variant="info">Transparent Rule-Based Engine</Badge>
            </div>
            {recommendations.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-sm text-slate-500">
                  Adjust soil and weather parameters and click &ldquo;Recommend Suitable Crops&rdquo;.
                </CardContent>
              </Card>
            ) : (
              recommendations.map((rec) => (
                <Card key={rec.crop_name}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-900">{rec.crop_name}</h4>
                      <Badge variant="success">Suitability: {rec.suitability_score}%</Badge>
                    </div>
                    <div className="text-xs text-slate-600 flex flex-wrap gap-4">
                      <span>Duration: {rec.duration_days} days</span>
                      <span>Water: {rec.water_requirement}</span>
                      <span>Soil Fit: {rec.soil_suitability}</span>
                    </div>
                    <ul className="text-xs text-slate-700 list-disc pl-4 space-y-0.5">
                      {rec.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* C. CROP DISEASE DIAGNOSIS */}
      {tab === "disease" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Leaf Image for Inspection</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Crop Type</Label>
                <Select value={diseaseCrop} onChange={(e) => setDiseaseCrop(e.target.value)}>
                  <option value="Tomato">Tomato</option>
                  <option value="Paddy (Rice)">Paddy (Rice)</option>
                  <option value="Onion">Onion</option>
                  <option value="Ragi (Finger Millet)">Ragi (Finger Millet)</option>
                </Select>
              </div>
              <div>
                <Label>Leaf Image (JPG / PNG)</Label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLeafUpload}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                />
              </div>
              {previewUrl && (
                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt={fileName || "Uploaded leaf"}
                    className="max-h-56 w-full object-contain rounded-lg"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Diagnosis Report</CardTitle>
              <Badge variant="warning">
                {diagnosis?.is_demo_mode !== false ? "Demo Reference Mode" : "External ML Model"}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {!diagnosis ? (
                <p className="text-slate-500">
                  Upload a crop leaf image to inspect symptoms and suggested next steps.
                </p>
              ) : (
                <>
                  <div className="font-bold text-slate-900">{diagnosis.potential_disease}</div>
                  {diagnosis.confidence_score !== null && (
                    <Badge variant="success">Confidence: {diagnosis.confidence_score}%</Badge>
                  )}
                  <div>
                    <span className="font-semibold text-slate-700">Symptoms: </span>
                    <span className="text-slate-600">{diagnosis.symptoms}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Possible Causes: </span>
                    <span className="text-slate-600">{diagnosis.possible_causes}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">Suggested Next Steps: </span>
                    <span className="text-slate-600">{diagnosis.next_steps}</span>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    {diagnosis.disclaimer ||
                      "Disclaimer: Always confirm plant disease diagnoses with an agricultural expert or Krishi Vigyan Kendra (KVK) before applying chemical treatments."}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* D. YIELD ESTIMATION */}
      {tab === "yield" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Yield Estimation Parameters</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={runYieldEst} className="space-y-3">
                <div>
                  <Label>Crop Type</Label>
                  <Select
                    value={yieldInput.cropType}
                    onChange={(e) => setYieldInput({ ...yieldInput, cropType: e.target.value })}
                  >
                    <option value="Paddy (Rice)">Paddy (Rice)</option>
                    <option value="Tomato">Tomato</option>
                    <option value="Ragi (Finger Millet)">Ragi (Finger Millet)</option>
                    <option value="Onion">Onion</option>
                    <option value="Maize">Maize</option>
                    <option value="Wheat">Wheat</option>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Farm Area (Acres)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={yieldInput.areaAcres}
                      onChange={(e) =>
                        setYieldInput({ ...yieldInput, areaAcres: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <Label>Soil Health Score (0–100)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={yieldInput.soilHealthScore}
                      onChange={(e) =>
                        setYieldInput({ ...yieldInput, soilHealthScore: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Irrigation Adequacy</Label>
                    <Select
                      value={yieldInput.irrigationAdequacy}
                      onChange={(e) =>
                        setYieldInput({
                          ...yieldInput,
                          irrigationAdequacy: e.target.value as "Optimal" | "Moderate" | "Deficit",
                        })
                      }
                    >
                      <option value="Optimal">Optimal</option>
                      <option value="Moderate">Moderate</option>
                      <option value="Deficit">Deficit</option>
                    </Select>
                  </div>
                  <div>
                    <Label>Weather Condition</Label>
                    <Select
                      value={yieldInput.weatherCondition}
                      onChange={(e) =>
                        setYieldInput({
                          ...yieldInput,
                          weatherCondition: e.target.value as
                            | "Favorable"
                            | "Mild Stress"
                            | "Severe Stress",
                        })
                      }
                    >
                      <option value="Favorable">Favorable</option>
                      <option value="Mild Stress">Mild Stress</option>
                      <option value="Severe Stress">Severe Stress</option>
                    </Select>
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  Calculate Estimated Yield
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Estimated Output (Formula-Based)</CardTitle>
              <Badge variant="info">Estimate Only</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              {!yieldResult ? (
                <p className="text-sm text-slate-500">
                  Submit farm parameters to estimate production and expected revenue.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                      <div className="text-xs text-slate-500">Est. Total Production</div>
                      <div className="text-xl font-bold text-slate-900">
                        {yieldResult.estimated_total_production_quintals} Quintals
                      </div>
                    </div>
                    <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3">
                      <div className="text-xs text-emerald-700">Expected Revenue</div>
                      <div className="text-xl font-bold text-emerald-800">
                        {formatINR(yieldResult.expected_revenue_inr)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Yield per Acre: {yieldResult.estimated_yield_per_acre_quintals} qtl</span>
                    <Badge
                      variant={
                        yieldResult.risk_indicator === "Low"
                          ? "success"
                          : yieldResult.risk_indicator === "Moderate"
                          ? "warning"
                          : "danger"
                      }
                    >
                      Risk: {yieldResult.risk_indicator}
                    </Badge>
                  </div>
                  <ul className="text-xs text-slate-600 list-disc pl-4 space-y-1">
                    {yieldResult.factors.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  <p className="text-[11px] text-slate-400">{yieldResult.disclaimer}</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
