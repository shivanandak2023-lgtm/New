"use client";

import { useState, useEffect, useCallback } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Pregnancy Weight Gain Calculator - How Much Weight Should I Gain?",
  description:
    "Free pregnancy weight gain calculator. Track healthy weight gain by week with IOM guidelines. Calculate recommended weight gain based on pre-pregnancy BMI for singles and twins.",
  keywords:
    "pregnancy weight gain calculator, how much weight should I gain during pregnancy, pregnancy weight tracker, weight gain by week pregnant, healthy pregnancy weight, pregnancy weight gain chart, IOM weight gain guidelines",
};

type UnitSystem = "metric" | "imperial";
type Multiples = "single" | "twins";

interface BmiCategory {
  label: string;
  minBmi: number;
  maxBmi: number;
  gainMinKg: number;
  gainMaxKg: number;
  gainMinLbs: number;
  gainMaxLbs: number;
  twinsGainMinKg: number;
  twinsGainMaxKg: number;
  twinsGainMinLbs: number;
  twinsGainMaxLbs: number;
  weeklyGainKg2nd3rd: number;
  color: string;
}

const BMI_CATEGORIES: BmiCategory[] = [
  {
    label: "Underweight",
    minBmi: 0, maxBmi: 18.5,
    gainMinKg: 12.7, gainMaxKg: 18.1, gainMinLbs: 28, gainMaxLbs: 40,
    twinsGainMinKg: 22.7, twinsGainMaxKg: 28.1, twinsGainMinLbs: 50, twinsGainMaxLbs: 62,
    weeklyGainKg2nd3rd: 0.51,
    color: "#3b82f6",
  },
  {
    label: "Normal weight",
    minBmi: 18.5, maxBmi: 25,
    gainMinKg: 11.3, gainMaxKg: 15.9, gainMinLbs: 25, gainMaxLbs: 35,
    twinsGainMinKg: 16.8, twinsGainMaxKg: 24.5, twinsGainMinLbs: 37, twinsGainMaxLbs: 54,
    weeklyGainKg2nd3rd: 0.45,
    color: "#22c55e",
  },
  {
    label: "Overweight",
    minBmi: 25, maxBmi: 30,
    gainMinKg: 6.8, gainMaxKg: 11.3, gainMinLbs: 15, gainMaxLbs: 25,
    twinsGainMinKg: 14.1, twinsGainMaxKg: 22.7, twinsGainMinLbs: 31, twinsGainMaxLbs: 50,
    weeklyGainKg2nd3rd: 0.28,
    color: "#f59e0b",
  },
  {
    label: "Obese",
    minBmi: 30, maxBmi: 999,
    gainMinKg: 5, gainMaxKg: 9.1, gainMinLbs: 11, gainMaxLbs: 20,
    twinsGainMinKg: 11.3, twinsGainMaxKg: 19.1, twinsGainMinLbs: 25, twinsGainMaxLbs: 42,
    weeklyGainKg2nd3rd: 0.22,
    color: "#ef4444",
  },
];

const WEIGHT_DISTRIBUTION = [
  { label: "Baby", kg: 3.5, color: "#ec4899" },
  { label: "Placenta", kg: 0.7, color: "#f472b6" },
  { label: "Amniotic fluid", kg: 0.8, color: "#a78bfa" },
  { label: "Breast tissue", kg: 0.5, color: "#c084fc" },
  { label: "Blood volume", kg: 1.8, color: "#ef4444" },
  { label: "Fat stores", kg: 2.7, color: "#f59e0b" },
  { label: "Uterus growth", kg: 0.9, color: "#fb923c" },
];

function getBmiCategory(bmi: number): BmiCategory {
  for (const cat of BMI_CATEGORIES) {
    if (bmi < cat.maxBmi) return cat;
  }
  return BMI_CATEGORIES[BMI_CATEGORIES.length - 1];
}

function generateWeeklyData(cat: BmiCategory, multiples: Multiples): { week: number; minKg: number; maxKg: number }[] {
  const data: { week: number; minKg: number; maxKg: number }[] = [];
  const totalMinKg = multiples === "twins" ? cat.twinsGainMinKg : cat.gainMinKg;
  const totalMaxKg = multiples === "twins" ? cat.twinsGainMaxKg : cat.gainMaxKg;

  // First trimester: 0.5-2 kg total gain (spread over weeks 0-13)
  const firstTriMinTotal = multiples === "twins" ? 1.0 : 0.5;
  const firstTriMaxTotal = multiples === "twins" ? 3.0 : 2.0;

  // Remaining gain in 2nd/3rd trimester (weeks 14-40)
  const remainingMinKg = totalMinKg - firstTriMinTotal;
  const remainingMaxKg = totalMaxKg - firstTriMaxTotal;
  const weeksLeft = 27; // weeks 14-40

  for (let w = 0; w <= 42; w++) {
    if (w === 0) {
      data.push({ week: 0, minKg: 0, maxKg: 0 });
    } else if (w <= 13) {
      // Linear gain during first trimester
      const frac = w / 13;
      data.push({
        week: w,
        minKg: parseFloat((firstTriMinTotal * frac).toFixed(2)),
        maxKg: parseFloat((firstTriMaxTotal * frac).toFixed(2)),
      });
    } else if (w <= 40) {
      const weeksPast13 = w - 13;
      const frac = weeksPast13 / weeksLeft;
      data.push({
        week: w,
        minKg: parseFloat((firstTriMinTotal + remainingMinKg * frac).toFixed(2)),
        maxKg: parseFloat((firstTriMaxTotal + remainingMaxKg * frac).toFixed(2)),
      });
    } else {
      // Weeks 41-42: hold at week 40 values
      data.push({
        week: w,
        minKg: parseFloat(totalMinKg.toFixed(2)),
        maxKg: parseFloat(totalMaxKg.toFixed(2)),
      });
    }
  }

  return data;
}

export default function PregnancyWeightGainCalculatorPage() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("imperial");
  const [multiples, setMultiples] = useState<Multiples>("single");
  const [weightKg, setWeightKg] = useState<string>("");
  const [weightLbs, setWeightLbs] = useState<string>("");
  const [heightCm, setHeightCm] = useState<string>("");
  const [heightFt, setHeightFt] = useState<string>("");
  const [heightIn, setHeightIn] = useState<string>("");
  const [currentWeek, setCurrentWeek] = useState<string>("");
  const [currentGainKg, setCurrentGainKg] = useState<string>("");
  const [currentGainLbs, setCurrentGainLbs] = useState<string>("");
  const [calculated, setCalculated] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Parse inputs
  const getWeightKg = useCallback((): number => {
    if (unitSystem === "metric") return parseFloat(weightKg) || 0;
    return (parseFloat(weightLbs) || 0) * 0.453592;
  }, [unitSystem, weightKg, weightLbs]);

  const getHeightM = useCallback((): number => {
    if (unitSystem === "metric") return (parseFloat(heightCm) || 0) / 100;
    const ft = parseFloat(heightFt) || 0;
    const inches = parseFloat(heightIn) || 0;
    return (ft * 12 + inches) * 0.0254;
  }, [unitSystem, heightCm, heightFt, heightIn]);

  const getCurrentGainKg = useCallback((): number => {
    if (unitSystem === "metric") return parseFloat(currentGainKg) || 0;
    return (parseFloat(currentGainLbs) || 0) * 0.453592;
  }, [unitSystem, currentGainKg, currentGainLbs]);

  const week = parseInt(currentWeek) || 0;
  const heightM = getHeightM();
  const wKg = getWeightKg();
  const bmi = heightM > 0 && wKg > 0 ? wKg / (heightM * heightM) : 0;
  const cat = bmi > 0 ? getBmiCategory(bmi) : null;

  const weeklyData = cat ? generateWeeklyData(cat, multiples) : [];

  const gainKg = getCurrentGainKg();

  // Determine status
  const getStatus = (): { label: string; color: string; bg: string } => {
    if (!cat || week <= 0 || week > 42) return { label: "Enter your details above", color: "#6b7280", bg: "#f9fafb" };
    const entry = weeklyData.find((d) => d.week === week);
    if (!entry) return { label: "Enter your details above", color: "#6b7280", bg: "#f9fafb" };
    if (gainKg < entry.minKg) return { label: "Below recommended", color: "#f59e0b", bg: "#fffbeb" };
    if (gainKg > entry.maxKg) return { label: "Above recommended", color: "#ef4444", bg: "#fef2f2" };
    return { label: "On track", color: "#22c55e", bg: "#f0fdf4" };
  };

  const status = getStatus();

  const handleCalculate = () => {
    if (bmi > 0 && week >= 1 && week <= 42) {
      setCalculated(true);
    }
  };

  // SVG chart dimensions
  const chartW = 700;
  const chartH = 320;
  const pad = { top: 20, right: 30, bottom: 40, left: 50 };
  const plotW = chartW - pad.left - pad.right;
  const plotH = chartH - pad.top - pad.bottom;

  const maxGainKg = cat
    ? Math.ceil((multiples === "twins" ? cat.twinsGainMaxKg : cat.gainMaxKg) * 1.2)
    : 30;

  const xScale = (w: number) => pad.left + (w / 42) * plotW;
  const yScale = (kg: number) => pad.top + plotH - (kg / maxGainKg) * plotH;

  const minLine = weeklyData.map((d) => `${xScale(d.week)},${yScale(d.minKg)}`).join(" ");
  const maxLine = weeklyData.map((d) => `${xScale(d.week)},${yScale(d.maxKg)}`).join(" ");
  const shadedPath =
    weeklyData.map((d, i) => `${i === 0 ? "M" : "L"}${xScale(d.week)},${yScale(d.maxKg)}`).join(" ") +
    " " +
    [...weeklyData].reverse().map((d) => `L${xScale(d.week)},${yScale(d.minKg)}`).join(" ") +
    " Z";

  const kgToLbs = (kg: number) => (kg * 2.20462).toFixed(1);

  const totalDistKg = WEIGHT_DISTRIBUTION.reduce((s, d) => s + d.kg, 0);

  if (!mounted) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>
        <h1 className="text-3xl font-extrabold mb-2">Pregnancy Weight Gain Calculator</h1>
        <p style={{ color: "var(--muted)" }}>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/pregnancy-weight-gain-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/pregnancy-weight-gain-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Pregnancy Weight Gain Calculator
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Track your recommended pregnancy weight gain based on IOM (Institute of Medicine) guidelines. Enter your pre-pregnancy details to see week-by-week targets.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Section */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Your Details</h2>

          {/* Unit System */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Unit System</label>
            <div className="flex gap-2">
              {(["imperial", "metric"] as UnitSystem[]).map((u) => (
                <button
                  key={u}
                  onClick={() => setUnitSystem(u)}
                  className={`px-4 py-2 rounded-lg border font-medium transition-colors ${
                    unitSystem === u
                      ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                      : "bg-white text-[var(--foreground)] border-[var(--card-border)] hover:border-[var(--primary)]"
                  }`}
                >
                  {u === "imperial" ? "Imperial (lbs, ft-in)" : "Metric (kg, cm)"}
                </button>
              ))}
            </div>
          </div>

          {/* Multiples */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Pregnancy Type</label>
            <div className="flex gap-2">
              {(["single", "twins"] as Multiples[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMultiples(m)}
                  className={`px-4 py-2 rounded-lg border font-medium transition-colors ${
                    multiples === m
                      ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                      : "bg-white text-[var(--foreground)] border-[var(--card-border)] hover:border-[var(--primary)]"
                  }`}
                >
                  {m === "single" ? "Single Baby" : "Twins"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Pre-pregnancy weight */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Pre-Pregnancy Weight ({unitSystem === "metric" ? "kg" : "lbs"})
              </label>
              {unitSystem === "metric" ? (
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="e.g. 65"
                  className="input-field"
                  min="30"
                  max="250"
                />
              ) : (
                <input
                  type="number"
                  value={weightLbs}
                  onChange={(e) => setWeightLbs(e.target.value)}
                  placeholder="e.g. 140"
                  className="input-field"
                  min="66"
                  max="550"
                />
              )}
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Height {unitSystem === "metric" ? "(cm)" : "(ft-in)"}
              </label>
              {unitSystem === "metric" ? (
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="e.g. 165"
                  className="input-field"
                  min="100"
                  max="250"
                />
              ) : (
                <div className="flex gap-2">
                  <div className="flex-1">
                    <input
                      type="number"
                      value={heightFt}
                      onChange={(e) => setHeightFt(e.target.value)}
                      placeholder="ft"
                      className="input-field"
                      min="3"
                      max="8"
                    />
                  </div>
                  <div className="flex-1">
                    <input
                      type="number"
                      value={heightIn}
                      onChange={(e) => setHeightIn(e.target.value)}
                      placeholder="in"
                      className="input-field"
                      min="0"
                      max="11"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Current week */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Current Week of Pregnancy (1-42)
              </label>
              <input
                type="number"
                value={currentWeek}
                onChange={(e) => setCurrentWeek(e.target.value)}
                placeholder="e.g. 20"
                className="input-field"
                min="1"
                max="42"
              />
            </div>

            {/* Current weight gain */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Weight Gained So Far ({unitSystem === "metric" ? "kg" : "lbs"})
              </label>
              {unitSystem === "metric" ? (
                <input
                  type="number"
                  value={currentGainKg}
                  onChange={(e) => setCurrentGainKg(e.target.value)}
                  placeholder="e.g. 5"
                  className="input-field"
                  min="0"
                  max="50"
                  step="0.1"
                />
              ) : (
                <input
                  type="number"
                  value={currentGainLbs}
                  onChange={(e) => setCurrentGainLbs(e.target.value)}
                  placeholder="e.g. 10"
                  className="input-field"
                  min="0"
                  max="110"
                  step="0.1"
                />
              )}
            </div>
          </div>

          <button onClick={handleCalculate} className="btn-primary w-full">
            Calculate Recommended Weight Gain
          </button>
        </div>

        {/* Results */}
        {calculated && cat && week >= 1 && week <= 42 && (
          <div className="mb-8">
            {/* Pre-pregnancy BMI */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Pre-Pregnancy BMI</p>
                <p className="text-2xl font-bold" style={{ color: cat.color }}>{bmi.toFixed(1)}</p>
                <p className="text-sm font-medium" style={{ color: cat.color }}>{cat.label}</p>
              </div>
              <div className="result-card text-center" style={{ background: status.bg, borderColor: status.color + "33" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Current Status (Week {week})</p>
                <p className="text-2xl font-bold" style={{ color: status.color }}>{status.label}</p>
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  Gained: {unitSystem === "metric" ? `${gainKg.toFixed(1)} kg` : `${currentGainLbs || "0"} lbs`}
                </p>
              </div>
              <div className="result-card text-center" style={{ background: "#fdf2f8", borderColor: "#fbcfe8" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Recommended Gain</p>
                <p className="text-xl font-bold text-pink-700">
                  {unitSystem === "metric"
                    ? `${multiples === "twins" ? cat.twinsGainMinKg : cat.gainMinKg} - ${multiples === "twins" ? cat.twinsGainMaxKg : cat.gainMaxKg} kg`
                    : `${multiples === "twins" ? cat.twinsGainMinLbs : cat.gainMinLbs} - ${multiples === "twins" ? cat.twinsGainMaxLbs : cat.gainMaxLbs} lbs`}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  {multiples === "twins" ? "For twin pregnancy" : "For single pregnancy"}
                </p>
              </div>
            </div>

            {/* Expected gain this week */}
            {(() => {
              const entry = weeklyData.find((d) => d.week === week);
              if (!entry) return null;
              return (
                <div className="result-card mb-6">
                  <h3 className="font-bold mb-2" style={{ color: "var(--foreground)" }}>Expected Weight Gain at Week {week}</h3>
                  <div className="flex flex-wrap gap-6">
                    <div>
                      <span className="text-sm" style={{ color: "var(--muted)" }}>Minimum: </span>
                      <span className="font-bold" style={{ color: "var(--foreground)" }}>
                        {unitSystem === "metric" ? `${entry.minKg.toFixed(1)} kg` : `${kgToLbs(entry.minKg)} lbs`}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm" style={{ color: "var(--muted)" }}>Maximum: </span>
                      <span className="font-bold" style={{ color: "var(--foreground)" }}>
                        {unitSystem === "metric" ? `${entry.maxKg.toFixed(1)} kg` : `${kgToLbs(entry.maxKg)} lbs`}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm" style={{ color: "var(--muted)" }}>Weekly rate (2nd/3rd tri): </span>
                      <span className="font-bold" style={{ color: "var(--foreground)" }}>
                        {unitSystem === "metric"
                          ? `~${cat.weeklyGainKg2nd3rd.toFixed(2)} kg/week`
                          : `~${(cat.weeklyGainKg2nd3rd * 2.20462).toFixed(2)} lbs/week`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* SVG Weight Gain Chart */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Week-by-Week Expected Weight Gain
              </h2>
              <div className="overflow-x-auto">
                <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full" style={{ minWidth: 500 }}>
                  {/* Grid lines */}
                  {Array.from({ length: 7 }, (_, i) => {
                    const val = (maxGainKg / 6) * i;
                    const y = yScale(val);
                    return (
                      <g key={`gy-${i}`}>
                        <line x1={pad.left} y1={y} x2={chartW - pad.right} y2={y} stroke="#e5e7eb" strokeWidth="1" />
                        <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#6b7280">
                          {val.toFixed(1)}
                        </text>
                      </g>
                    );
                  })}
                  {/* X-axis ticks */}
                  {[0, 5, 10, 13, 15, 20, 25, 27, 30, 35, 40, 42].map((w) => (
                    <g key={`gx-${w}`}>
                      <line x1={xScale(w)} y1={pad.top} x2={xScale(w)} y2={chartH - pad.bottom} stroke="#f3f4f6" strokeWidth="1" />
                      <text x={xScale(w)} y={chartH - pad.bottom + 16} textAnchor="middle" fontSize="10" fill="#6b7280">
                        W{w}
                      </text>
                    </g>
                  ))}

                  {/* Trimester separators */}
                  <line x1={xScale(13)} y1={pad.top} x2={xScale(13)} y2={chartH - pad.bottom} stroke="#d1d5db" strokeWidth="1" strokeDasharray="4,4" />
                  <line x1={xScale(27)} y1={pad.top} x2={xScale(27)} y2={chartH - pad.bottom} stroke="#d1d5db" strokeWidth="1" strokeDasharray="4,4" />
                  <text x={xScale(6.5)} y={pad.top + 14} textAnchor="middle" fontSize="10" fill="#9ca3af">1st Trimester</text>
                  <text x={xScale(20)} y={pad.top + 14} textAnchor="middle" fontSize="10" fill="#9ca3af">2nd Trimester</text>
                  <text x={xScale(34)} y={pad.top + 14} textAnchor="middle" fontSize="10" fill="#9ca3af">3rd Trimester</text>

                  {/* Recommended range (shaded) */}
                  <path d={shadedPath} fill="#ec489933" />

                  {/* Min and Max lines */}
                  <polyline points={minLine} fill="none" stroke="#f472b6" strokeWidth="2" />
                  <polyline points={maxLine} fill="none" stroke="#be185d" strokeWidth="2" />

                  {/* Current position dot */}
                  {gainKg > 0 && (
                    <circle
                      cx={xScale(week)}
                      cy={yScale(gainKg)}
                      r={6}
                      fill={status.color}
                      stroke="white"
                      strokeWidth="2"
                    />
                  )}

                  {/* Axis labels */}
                  <text x={chartW / 2} y={chartH - 2} textAnchor="middle" fontSize="12" fill="#6b7280">
                    Week of Pregnancy
                  </text>
                  <text
                    x={12}
                    y={chartH / 2}
                    textAnchor="middle"
                    fontSize="12"
                    fill="#6b7280"
                    transform={`rotate(-90, 12, ${chartH / 2})`}
                  >
                    Weight Gain ({unitSystem === "metric" ? "kg" : "lbs"})
                  </text>

                  {/* Legend */}
                  <rect x={chartW - pad.right - 180} y={pad.top + 24} width={170} height={60} rx={6} fill="white" stroke="#e5e7eb" />
                  <line x1={chartW - pad.right - 168} y1={pad.top + 42} x2={chartW - pad.right - 148} y2={pad.top + 42} stroke="#be185d" strokeWidth="2" />
                  <text x={chartW - pad.right - 142} y={pad.top + 46} fontSize="10" fill="#6b7280">Maximum recommended</text>
                  <line x1={chartW - pad.right - 168} y1={pad.top + 58} x2={chartW - pad.right - 148} y2={pad.top + 58} stroke="#f472b6" strokeWidth="2" />
                  <text x={chartW - pad.right - 142} y={pad.top + 62} fontSize="10" fill="#6b7280">Minimum recommended</text>
                  {gainKg > 0 && (
                    <>
                      <circle cx={chartW - pad.right - 158} cy={pad.top + 74} r={4} fill={status.color} />
                      <text x={chartW - pad.right - 142} y={pad.top + 78} fontSize="10" fill="#6b7280">Your current gain</text>
                    </>
                  )}
                </svg>
              </div>
            </div>

            {/* IOM Guidelines Table */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                IOM Recommended Weight Gain by BMI Category
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">BMI Category</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">BMI Range</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">Single (kg)</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">Single (lbs)</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">Twins (kg)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BMI_CATEGORIES.map((c) => (
                      <tr
                        key={c.label}
                        className={cat.label === c.label ? "bg-pink-50" : "hover:bg-[var(--muted-bg)]"}
                      >
                        <td className="border border-[var(--card-border)] px-3 py-2 font-medium">
                          <span style={{ color: c.color }}>{c.label}</span>
                          {cat.label === c.label && <span className="ml-2 text-xs text-pink-600">(You)</span>}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2" style={{ color: "var(--muted)" }}>
                          {c.minBmi === 0 ? `< ${c.maxBmi}` : c.maxBmi === 999 ? `${c.minBmi}+` : `${c.minBmi} - ${c.maxBmi}`}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center">
                          {c.gainMinKg} - {c.gainMaxKg}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center">
                          {c.gainMinLbs} - {c.gainMaxLbs}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center">
                          {c.twinsGainMinKg} - {c.twinsGainMaxKg}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Where the Weight Goes */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Where Does the Weight Go?
              </h2>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                A typical pregnancy weight breakdown at full term (approximate values):
              </p>
              <div className="space-y-3">
                {WEIGHT_DISTRIBUTION.map((item) => {
                  const pct = (item.kg / totalDistKg) * 100;
                  return (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span style={{ color: "var(--foreground)" }}>{item.label}</span>
                        <span style={{ color: "var(--muted)" }}>
                          {item.kg} kg ({kgToLbs(item.kg)} lbs) &mdash; {pct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, background: item.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--card-border)] flex justify-between font-bold text-sm">
                <span style={{ color: "var(--foreground)" }}>Total</span>
                <span style={{ color: "var(--foreground)" }}>
                  {totalDistKg.toFixed(1)} kg ({kgToLbs(totalDistKg)} lbs)
                </span>
              </div>
            </div>

            {/* Trimester-by-Trimester Guide */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Trimester-by-Trimester Weight Gain Guide
              </h2>
              <div className="space-y-4">
                <div className="p-4 rounded-lg border" style={{ background: "#fdf2f8", borderColor: "#fbcfe8" }}>
                  <h3 className="font-bold text-pink-700 mb-2">First Trimester (Weeks 1-13)</h3>
                  <p className="text-sm" style={{ color: "var(--foreground)" }}>
                    <strong>Expected gain: 0.5 - 2 kg (1 - 4.4 lbs) total.</strong> Weight gain is minimal during the first
                    trimester. Some women may even lose weight due to morning sickness. Focus on eating a balanced diet
                    with folic acid and iron-rich foods. No additional calorie intake is typically needed.
                  </p>
                </div>
                <div className="p-4 rounded-lg border" style={{ background: "#fefce8", borderColor: "#fef08a" }}>
                  <h3 className="font-bold text-amber-700 mb-2">Second Trimester (Weeks 14-27)</h3>
                  <p className="text-sm" style={{ color: "var(--foreground)" }}>
                    <strong>Expected gain: ~0.4 - 0.5 kg (0.8 - 1 lb) per week for normal BMI.</strong> This is when
                    most weight gain begins. The baby is growing rapidly, and you may need an extra 340 calories per day.
                    Appetite typically increases. The anatomy scan at week 20 is a key milestone.
                  </p>
                </div>
                <div className="p-4 rounded-lg border" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                  <h3 className="font-bold text-green-700 mb-2">Third Trimester (Weeks 28-40)</h3>
                  <p className="text-sm" style={{ color: "var(--foreground)" }}>
                    <strong>Expected gain: ~0.4 - 0.5 kg (0.8 - 1 lb) per week for normal BMI.</strong> The baby
                    is gaining significant weight. You may need around 450 extra calories per day. Weight gain may
                    slow or plateau near the end. Some swelling is normal but report sudden weight gain to your provider.
                  </p>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="result-card mb-6" style={{ background: "#eff6ff", borderColor: "#bfdbfe" }}>
              <p className="text-sm font-medium text-blue-800">
                Important: This calculator provides general guidance based on IOM recommendations. Every pregnancy is unique.
                Consult your midwife or doctor for personalised advice tailored to your specific health needs and circumstances.
              </p>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>How Much Weight Should You Gain During Pregnancy?</h2>
          <p>
            Gaining the right amount of weight during pregnancy is crucial for the health of both you and your baby. The
            Institute of Medicine (IOM) established evidence-based guidelines that are widely used by healthcare providers,
            including the NHS in the United Kingdom and the American College of Obstetricians and Gynecologists (ACOG) in
            the United States. These guidelines take into account your pre-pregnancy Body Mass Index (BMI) and whether you
            are carrying one baby or multiples.
          </p>

          <h2>IOM Pregnancy Weight Gain Guidelines</h2>
          <p>
            According to the IOM (now the National Academies of Sciences, Engineering, and Medicine), the recommended total
            weight gain during pregnancy depends on your BMI category before becoming pregnant. Women with a normal BMI
            (18.5-24.9) should aim for 11.3 to 15.9 kg (25 to 35 pounds) of total weight gain. Those who are underweight
            (BMI below 18.5) are advised to gain more &mdash; between 12.7 and 18.1 kg (28 to 40 pounds) &mdash; to ensure
            adequate nutrition for the developing baby. Overweight women (BMI 25-29.9) should target 6.8 to 11.3 kg (15 to
            25 pounds), while those with a BMI of 30 or above should gain between 5 and 9.1 kg (11 to 20 pounds).
          </p>

          <h2>Weight Gain Pattern Throughout Pregnancy</h2>
          <p>
            Weight gain does not follow a straight line. During the first trimester (weeks 1 through 13), most women gain
            only 0.5 to 2 kilograms total. This is normal because the baby is still very small. Some women may even lose
            weight during this period due to morning sickness or nausea. The majority of weight gain occurs during the
            second and third trimesters, when the recommended rate is approximately 0.4 to 0.5 kg (about 1 pound) per week
            for women with a normal pre-pregnancy BMI. This rate is lower for those who are overweight or obese and slightly
            higher for underweight women.
          </p>

          <h3>ACOG and NHS Guidelines</h3>
          <p>
            Both ACOG (the American College of Obstetricians and Gynecologists) and the NHS (National Health Service) in the
            UK endorse the IOM weight gain recommendations. ACOG specifically highlights that inadequate weight gain increases
            the risk of preterm birth and low birth weight, while excessive gain raises the likelihood of gestational diabetes,
            preeclampsia, caesarean delivery, and postpartum weight retention. The NHS advises that there is no need to &ldquo;eat
            for two&rdquo; and recommends focusing on a balanced diet rather than counting calories. During the third trimester,
            an extra 200 calories per day is typically sufficient.
          </p>

          <h2>Twin Pregnancy Weight Gain</h2>
          <p>
            Women carrying twins should expect to gain more weight than those with a singleton pregnancy. For normal-weight
            women, the recommended gain is 16.8 to 24.5 kg (37 to 54 pounds). This higher target reflects the extra demands
            of growing two babies, two placentas, and additional amniotic fluid. Early and adequate weight gain is especially
            important in twin pregnancies, as most twins are born before 40 weeks.
          </p>

          <h3>Where Does the Weight Go?</h3>
          <p>
            Pregnancy weight gain is not just body fat. At full term, the baby accounts for about 3.5 kg, the placenta about
            0.7 kg, and amniotic fluid around 0.8 kg. Your body also adds about 1.8 kg of extra blood volume to support the
            pregnancy, 0.9 kg of uterine growth, 0.5 kg of breast tissue, and roughly 2.7 kg of fat stores to fuel
            breastfeeding. Understanding this breakdown can help reassure women that the weight gained serves important
            biological purposes.
          </p>

          <h2>Tips for Healthy Pregnancy Weight Management</h2>
          <ul>
            <li><strong>Eat nutrient-dense foods:</strong> Focus on fruits, vegetables, whole grains, lean proteins, and dairy for essential vitamins and minerals.</li>
            <li><strong>Stay active:</strong> Moderate exercise such as walking, swimming, or prenatal yoga is recommended by both ACOG and the NHS during uncomplicated pregnancies.</li>
            <li><strong>Monitor weight regularly:</strong> Weekly weigh-ins during the second and third trimesters can help you stay within the recommended range.</li>
            <li><strong>Stay hydrated:</strong> Adequate water intake supports increased blood volume and amniotic fluid.</li>
            <li><strong>Consult your provider:</strong> If your weight gain is significantly above or below the recommended range, discuss it with your midwife, GP, or obstetrician.</li>
          </ul>

          <h3>When to Seek Medical Advice</h3>
          <p>
            Sudden or rapid weight gain &mdash; more than 1 kg (2.2 lbs) in a single week during the second or third trimester
            &mdash; can be a warning sign of preeclampsia and should be reported to your healthcare provider immediately. Similarly,
            persistent inability to gain weight or significant weight loss after the first trimester warrants medical attention.
            Your doctor or midwife will monitor your weight at routine prenatal visits and can provide personalised guidance based
            on your individual situation, medical history, and pregnancy progression.
          </p>

          <h2>How This Calculator Works</h2>
          <p>
            This pregnancy weight gain calculator uses the IOM evidence-based recommendations to generate a personalised
            week-by-week weight gain chart. Enter your pre-pregnancy weight and height to calculate your BMI, then specify
            your current week of pregnancy and how much weight you have gained so far. The calculator will show you whether
            you are on track, below, or above the recommended range, along with a visual chart of expected weight gain
            throughout all three trimesters.
          </p>
        </div>
      </div>

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Pregnancy Weight Gain Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/pregnancy-weight-gain-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
