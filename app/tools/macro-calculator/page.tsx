"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Macro Calculator - Free Macronutrient & IIFYM Calculator",
  description:
    "Free macro calculator to find your daily protein, carbs, and fat targets. Uses Mifflin-St Jeor TDEE with diet presets like Balanced, Low Carb, High Protein, Keto, and Zone. Includes meal prep splits and food examples.",
  keywords:
    "macro calculator, macronutrient calculator, how much protein do I need, macro calculator for weight loss, iifym calculator, protein calculator",
};

type Gender = "male" | "female";
type HeightUnit = "cm" | "ft";
type WeightUnit = "kg" | "lbs";
type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "extra_active";
type Goal = "lose_fat" | "maintain" | "build_muscle";
type DietPreset = "balanced" | "low_carb" | "high_protein" | "keto" | "zone" | "custom";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  extra_active: 1.9,
};

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary (little or no exercise)",
  light: "Lightly Active (1-3 days/week)",
  moderate: "Moderately Active (3-5 days/week)",
  active: "Very Active (6-7 days/week)",
  extra_active: "Extra Active (athlete / physical job)",
};

const GOAL_LABELS: Record<Goal, string> = {
  lose_fat: "Lose Fat (-500 cal/day)",
  maintain: "Maintain Weight",
  build_muscle: "Build Muscle (+500 cal/day)",
};

const GOAL_OFFSETS: Record<Goal, number> = {
  lose_fat: -500,
  maintain: 0,
  build_muscle: 500,
};

const DIET_PRESET_LABELS: Record<DietPreset, string> = {
  balanced: "Balanced (30P/35C/35F)",
  low_carb: "Low Carb (40P/20C/40F)",
  high_protein: "High Protein (40P/35C/25F)",
  keto: "Keto (25P/5C/70F)",
  zone: "Zone (30P/40C/30F)",
  custom: "Custom",
};

// [protein%, carbs%, fat%]
const DIET_SPLITS: Record<Exclude<DietPreset, "custom">, [number, number, number]> = {
  balanced: [30, 35, 35],
  low_carb: [40, 20, 40],
  high_protein: [40, 35, 25],
  keto: [25, 5, 70],
  zone: [30, 40, 30],
};

interface Results {
  bmr: number;
  tdee: number;
  goalCalories: number;
  goal: Goal;
  weightLbs: number;
}

function getMacros(calories: number, pPct: number, cPct: number, fPct: number) {
  const proteinGrams = Math.round((calories * (pPct / 100)) / 4);
  const carbGrams = Math.round((calories * (cPct / 100)) / 4);
  const fatGrams = Math.round((calories * (fPct / 100)) / 9);
  return {
    protein: proteinGrams,
    carbs: carbGrams,
    fat: fatGrams,
    proteinCal: proteinGrams * 4,
    carbsCal: carbGrams * 4,
    fatCal: fatGrams * 9,
    pPct,
    cPct,
    fPct,
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  if (endAngle - startAngle >= 359.99) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
  }
  const startRad = ((startAngle - 90) * Math.PI) / 180;
  const endRad = ((endAngle - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

function getFoodExamples(proteinG: number, carbsG: number, fatG: number) {
  const examples: string[] = [];

  // Protein sources
  const chickenBreasts = Math.round(proteinG / 31); // ~31g protein per breast
  const eggs = Math.round(proteinG / 6); // ~6g protein per egg
  const shakes = Math.round(proteinG / 25); // ~25g protein per shake

  if (proteinG > 0) {
    if (proteinG <= 80) {
      examples.push(`To hit ${proteinG}g protein, eat roughly: ${Math.max(1, chickenBreasts)} chicken breast${chickenBreasts !== 1 ? "s" : ""} + ${Math.max(1, Math.round((proteinG - chickenBreasts * 31) / 6))} eggs`);
    } else {
      const cb = Math.min(chickenBreasts, 3);
      const remaining = proteinG - cb * 31;
      const eg = Math.max(1, Math.round(Math.min(remaining / 2, 30) / 6));
      const shk = Math.max(1, Math.round((remaining - eg * 6) / 25));
      examples.push(`To hit ${proteinG}g protein, eat roughly: ${cb} chicken breast${cb !== 1 ? "s" : ""} + ${eg} egg${eg !== 1 ? "s" : ""} + ${shk} protein shake${shk !== 1 ? "s" : ""}`);
    }
  }

  // Carb sources
  if (carbsG > 0) {
    const riceC = Math.round(carbsG * 0.4); // 40% from rice
    const oatsC = Math.round(carbsG * 0.3); // 30% from oats
    const fruitC = Math.round(carbsG * 0.3); // 30% from fruit
    const riceCups = Math.max(1, Math.round(riceC / 45)); // ~45g carbs per cup cooked rice
    const oatsCups = Math.max(1, Math.round(oatsC / 27)); // ~27g carbs per 1/2 cup oats
    const bananas = Math.max(1, Math.round(fruitC / 27)); // ~27g carbs per banana
    examples.push(`To hit ${carbsG}g carbs, eat roughly: ${riceCups} cup${riceCups !== 1 ? "s" : ""} rice + ${oatsCups} serving${oatsCups !== 1 ? "s" : ""} oats + ${bananas} banana${bananas !== 1 ? "s" : ""}`);
  }

  // Fat sources
  if (fatG > 0) {
    const avocados = Math.max(1, Math.round((fatG * 0.4) / 21)); // ~21g fat per avocado
    const almondServ = Math.max(1, Math.round((fatG * 0.3) / 14)); // ~14g fat per oz almonds
    const oliveOilTbsp = Math.max(1, Math.round((fatG * 0.3) / 14)); // ~14g fat per tbsp
    examples.push(`To hit ${fatG}g fat, eat roughly: ${avocados} avocado${avocados !== 1 ? "s" : ""} + ${almondServ}oz almonds + ${oliveOilTbsp} tbsp olive oil`);
  }

  return examples;
}

export default function MacroCalculatorPage() {
  const [age, setAge] = useState<string>("25");
  const [gender, setGender] = useState<Gender>("male");
  const [heightUnit, setHeightUnit] = useState<HeightUnit>("cm");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("kg");
  const [heightCm, setHeightCm] = useState<string>("175");
  const [heightFt, setHeightFt] = useState<string>("5");
  const [heightIn, setHeightIn] = useState<string>("9");
  const [weight, setWeight] = useState<string>("70");
  const [activity, setActivity] = useState<ActivityLevel>("moderate");
  const [goal, setGoal] = useState<Goal>("maintain");
  const [dietPreset, setDietPreset] = useState<DietPreset>("balanced");
  const [customProtein, setCustomProtein] = useState(30);
  const [customCarbs, setCustomCarbs] = useState(40);
  const [customFat, setCustomFat] = useState(30);
  const [mealCount, setMealCount] = useState(3);
  const [result, setResult] = useState<Results | null>(null);

  // Keep custom sliders totaling 100%
  function adjustCustomMacro(macro: "protein" | "carbs" | "fat", value: number) {
    if (macro === "protein") {
      const remaining = 100 - value;
      const ratio = customCarbs + customFat > 0 ? customCarbs / (customCarbs + customFat) : 0.5;
      setCustomProtein(value);
      setCustomCarbs(Math.round(remaining * ratio));
      setCustomFat(remaining - Math.round(remaining * ratio));
    } else if (macro === "carbs") {
      const remaining = 100 - value;
      const ratio = customProtein + customFat > 0 ? customProtein / (customProtein + customFat) : 0.5;
      setCustomCarbs(value);
      setCustomProtein(Math.round(remaining * ratio));
      setCustomFat(remaining - Math.round(remaining * ratio));
    } else {
      const remaining = 100 - value;
      const ratio = customProtein + customCarbs > 0 ? customProtein / (customProtein + customCarbs) : 0.5;
      setCustomFat(value);
      setCustomProtein(Math.round(remaining * ratio));
      setCustomCarbs(remaining - Math.round(remaining * ratio));
    }
  }

  function getActiveSplit(): [number, number, number] {
    if (dietPreset === "custom") return [customProtein, customCarbs, customFat];
    return DIET_SPLITS[dietPreset];
  }

  function calculate() {
    const a = parseInt(age);
    let w: number;
    let h: number;

    if (weightUnit === "kg") {
      w = parseFloat(weight);
    } else {
      w = parseFloat(weight) * 0.453592;
    }

    if (heightUnit === "cm") {
      h = parseFloat(heightCm);
    } else {
      h = parseFloat(heightFt) * 30.48 + parseFloat(heightIn || "0") * 2.54;
    }

    if (!a || !w || !h || a <= 0 || w <= 0 || h <= 0) return;

    const weightLbs = weightUnit === "lbs" ? parseFloat(weight) : parseFloat(weight) * 2.20462;

    // Mifflin-St Jeor Equation
    let bmr: number;
    if (gender === "male") {
      bmr = 10 * w + 6.25 * h - 5 * a + 5;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * a - 161;
    }

    const tdee = bmr * ACTIVITY_MULTIPLIERS[activity];
    const goalCalories = tdee + GOAL_OFFSETS[goal];

    setResult({
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      goalCalories: Math.round(goalCalories),
      goal,
      weightLbs: Math.round(weightLbs * 10) / 10,
    });
  }

  const fmt = (n: number) => new Intl.NumberFormat("en-US").format(n);

  const [pPct, cPct, fPct] = getActiveSplit();

  const macros = useMemo(() => {
    if (!result) return null;
    return getMacros(result.goalCalories, pPct, cPct, fPct);
  }, [result, pPct, cPct, fPct]);

  const pieSlices = useMemo(() => {
    if (!macros) return [];
    const slices = [
      { label: "Protein", pct: macros.pPct, color: "#3b82f6", grams: macros.protein },
      { label: "Carbs", pct: macros.cPct, color: "#22c55e", grams: macros.carbs },
      { label: "Fat", pct: macros.fPct, color: "#f59e0b", grams: macros.fat },
    ].filter((s) => s.pct > 0);
    let cumulative = 0;
    return slices.map((s) => {
      const start = cumulative;
      cumulative += s.pct;
      return { ...s, startAngle: (start / 100) * 360, endAngle: (cumulative / 100) * 360 };
    });
  }, [macros]);

  const mealMacros = useMemo(() => {
    if (!macros) return null;
    return {
      calories: Math.round(result!.goalCalories / mealCount),
      protein: Math.round(macros.protein / mealCount),
      carbs: Math.round(macros.carbs / mealCount),
      fat: Math.round(macros.fat / mealCount),
    };
  }, [macros, mealCount, result]);

  const proteinPerLb = useMemo(() => {
    if (!result || !macros) return null;
    return Math.round((macros.protein / result.weightLbs) * 100) / 100;
  }, [result, macros]);

  const foodExamples = useMemo(() => {
    if (!macros) return [];
    return getFoodExamples(macros.protein, macros.carbs, macros.fat);
  }, [macros]);

  const customTotal = customProtein + customCarbs + customFat;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/macro-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>Macro Calculator</h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your daily protein, carbs, and fat targets based on your body stats, activity level, and fitness goals. Choose from diet presets or create a custom macro split.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Form */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Age */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="input-field"
                placeholder="e.g., 25"
                min="1"
                max="120"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Gender</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setGender("male")}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${gender === "male" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  Male
                </button>
                <button
                  onClick={() => setGender("female")}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${gender === "female" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Height</label>
              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => setHeightUnit("cm")}
                  className={`px-3 py-1 rounded text-sm ${heightUnit === "cm" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  cm
                </button>
                <button
                  onClick={() => setHeightUnit("ft")}
                  className={`px-3 py-1 rounded text-sm ${heightUnit === "ft" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  ft/in
                </button>
              </div>
              {heightUnit === "cm" ? (
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="input-field"
                  placeholder="Height in cm"
                />
              ) : (
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={heightFt}
                    onChange={(e) => setHeightFt(e.target.value)}
                    className="input-field"
                    placeholder="Feet"
                  />
                  <input
                    type="number"
                    value={heightIn}
                    onChange={(e) => setHeightIn(e.target.value)}
                    className="input-field"
                    placeholder="Inches"
                  />
                </div>
              )}
            </div>

            {/* Weight */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Weight</label>
              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => setWeightUnit("kg")}
                  className={`px-3 py-1 rounded text-sm ${weightUnit === "kg" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  kg
                </button>
                <button
                  onClick={() => setWeightUnit("lbs")}
                  className={`px-3 py-1 rounded text-sm ${weightUnit === "lbs" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  lbs
                </button>
              </div>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field"
                placeholder={`Weight in ${weightUnit}`}
              />
            </div>

            {/* Activity Level */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Activity Level</label>
              <select
                value={activity}
                onChange={(e) => setActivity(e.target.value as ActivityLevel)}
                className="input-field"
              >
                {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((key) => (
                  <option key={key} value={key}>{ACTIVITY_LABELS[key]}</option>
                ))}
              </select>
            </div>

            {/* Goal */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Goal</label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as Goal)}
                className="input-field"
              >
                {(Object.keys(GOAL_LABELS) as Goal[]).map((key) => (
                  <option key={key} value={key}>{GOAL_LABELS[key]}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Diet Preset */}
          <div className="mt-6">
            <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Diet Preset</label>
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(DIET_PRESET_LABELS) as DietPreset[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setDietPreset(key)}
                  className={`px-3 py-1.5 rounded text-sm font-medium ${dietPreset === key ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  {DIET_PRESET_LABELS[key]}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Macro Sliders */}
          {dietPreset === "custom" && (
            <div className="mt-4 p-4 rounded-lg bg-[var(--muted-bg)]">
              <p className="text-sm font-medium mb-3" style={{ color: "var(--foreground)" }}>
                Custom Ratio {customTotal !== 100 && <span className="text-red-500 ml-2">(Total: {customTotal}% - must equal 100%)</span>}
                {customTotal === 100 && <span className="text-green-600 ml-2">(Total: 100%)</span>}
              </p>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: "var(--foreground)" }}>Protein</span>
                    <span className="font-bold" style={{ color: "#3b82f6" }}>{customProtein}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="60"
                    value={customProtein}
                    onChange={(e) => adjustCustomMacro("protein", parseInt(e.target.value))}
                    className="w-full accent-blue-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: "var(--foreground)" }}>Carbs</span>
                    <span className="font-bold" style={{ color: "#22c55e" }}>{customCarbs}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="70"
                    value={customCarbs}
                    onChange={(e) => adjustCustomMacro("carbs", parseInt(e.target.value))}
                    className="w-full accent-green-500"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: "var(--foreground)" }}>Fat</span>
                    <span className="font-bold" style={{ color: "#f59e0b" }}>{customFat}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="80"
                    value={customFat}
                    onChange={(e) => adjustCustomMacro("fat", parseInt(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>
            </div>
          )}

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Macros
          </button>
        </div>

        {/* Results */}
        {result && macros && (
          <div className="mb-8">
            {/* TDEE Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center" style={{ borderLeft: "4px solid #6366f1" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Basal Metabolic Rate (BMR)</p>
                <p className="text-2xl font-bold" style={{ color: "#6366f1" }}>{fmt(result.bmr)}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>cal/day at rest</p>
              </div>
              <div className="result-card text-center" style={{ borderLeft: "4px solid #22c55e" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Maintenance (TDEE)</p>
                <p className="text-2xl font-bold" style={{ color: "#22c55e" }}>{fmt(result.tdee)}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>cal/day to maintain</p>
              </div>
              <div className="result-card text-center" style={{ borderLeft: `4px solid ${result.goal === "lose_fat" ? "#ef4444" : result.goal === "build_muscle" ? "#3b82f6" : "#22c55e"}` }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  {result.goal === "lose_fat" ? "Fat Loss" : result.goal === "build_muscle" ? "Muscle Gain" : "Maintenance"} Target
                </p>
                <p className="text-2xl font-bold" style={{ color: result.goal === "lose_fat" ? "#ef4444" : result.goal === "build_muscle" ? "#3b82f6" : "#22c55e" }}>
                  {fmt(result.goalCalories)}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  cal/day {result.goal === "lose_fat" ? "(-500 deficit)" : result.goal === "build_muscle" ? "(+500 surplus)" : ""}
                </p>
              </div>
            </div>

            {/* Macro Breakdown with SVG Donut Chart */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Your Daily Macros</h2>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                Based on your target of <strong>{fmt(result.goalCalories)}</strong> calories/day with a <strong>{dietPreset === "custom" ? "Custom" : DIET_PRESET_LABELS[dietPreset].split(" (")[0]}</strong> split:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* SVG Donut Chart */}
                <div className="flex justify-center">
                  <svg width="220" height="220" viewBox="0 0 220 220">
                    {pieSlices.map((slice) => (
                      <path
                        key={slice.label}
                        d={describeArc(110, 110, 100, slice.startAngle, slice.endAngle)}
                        fill={slice.color}
                        stroke="white"
                        strokeWidth="2"
                      />
                    ))}
                    <circle cx="110" cy="110" r="50" fill="var(--card-bg, white)" />
                    <text
                      x="110"
                      y="105"
                      textAnchor="middle"
                      fontSize="16"
                      fontWeight="bold"
                      fill="var(--foreground)"
                    >
                      {fmt(result.goalCalories)}
                    </text>
                    <text
                      x="110"
                      y="122"
                      textAnchor="middle"
                      fontSize="11"
                      fill="var(--muted)"
                    >
                      cal/day
                    </text>
                  </svg>
                </div>

                {/* Macro Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full inline-block flex-shrink-0" style={{ background: "#3b82f6" }} />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <span className="font-medium" style={{ color: "var(--foreground)" }}>Protein ({macros.pPct}%)</span>
                        <span className="font-bold" style={{ color: "var(--foreground)" }}>{macros.protein}g</span>
                      </div>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{macros.proteinCal} calories</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full inline-block flex-shrink-0" style={{ background: "#22c55e" }} />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <span className="font-medium" style={{ color: "var(--foreground)" }}>Carbs ({macros.cPct}%)</span>
                        <span className="font-bold" style={{ color: "var(--foreground)" }}>{macros.carbs}g</span>
                      </div>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{macros.carbsCal} calories</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-4 h-4 rounded-full inline-block flex-shrink-0" style={{ background: "#f59e0b" }} />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <span className="font-medium" style={{ color: "var(--foreground)" }}>Fat ({macros.fPct}%)</span>
                        <span className="font-bold" style={{ color: "var(--foreground)" }}>{macros.fat}g</span>
                      </div>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{macros.fatCal} calories</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Protein per lb of body weight */}
              {proteinPerLb !== null && (
                <div className="mt-4 p-3 rounded-lg bg-[var(--muted-bg)]">
                  <p className="text-sm" style={{ color: "var(--foreground)" }}>
                    <strong>Protein per lb of body weight:</strong>{" "}
                    <span style={{ color: "#3b82f6" }}>{proteinPerLb}g/lb</span>{" "}
                    <span style={{ color: "var(--muted)" }}>
                      ({result.weightLbs} lbs x {proteinPerLb}g = {macros.protein}g)
                    </span>
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                    Most research recommends 0.7-1.0g per lb for muscle building and 0.8-1.2g per lb during fat loss.
                  </p>
                </div>
              )}
            </div>

            {/* Meal Prep Helper */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Meal Prep Helper</h2>
              <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>Split your daily macros across meals:</p>
              <div className="flex gap-2 mb-4">
                {[3, 4, 5, 6].map((n) => (
                  <button
                    key={n}
                    onClick={() => setMealCount(n)}
                    className={`px-4 py-2 rounded text-sm font-medium ${mealCount === n ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                  >
                    {n} Meals
                  </button>
                ))}
              </div>
              {mealMacros && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-[var(--muted-bg)]">
                        <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Per Meal</th>
                        <th className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Calories</th>
                        <th className="text-right py-2 px-3 font-semibold" style={{ color: "#3b82f6" }}>Protein</th>
                        <th className="text-right py-2 px-3 font-semibold" style={{ color: "#22c55e" }}>Carbs</th>
                        <th className="text-right py-2 px-3 font-semibold" style={{ color: "#f59e0b" }}>Fat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: mealCount }, (_, i) => (
                        <tr key={i} className="border-b border-[var(--border)]">
                          <td className="py-2 px-3 font-medium" style={{ color: "var(--foreground)" }}>
                            Meal {i + 1}
                          </td>
                          <td className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>
                            {fmt(mealMacros.calories)}
                          </td>
                          <td className="text-right py-2 px-3" style={{ color: "var(--muted)" }}>
                            {mealMacros.protein}g
                          </td>
                          <td className="text-right py-2 px-3" style={{ color: "var(--muted)" }}>
                            {mealMacros.carbs}g
                          </td>
                          <td className="text-right py-2 px-3" style={{ color: "var(--muted)" }}>
                            {mealMacros.fat}g
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-[var(--muted-bg)] font-bold">
                        <td className="py-2 px-3" style={{ color: "var(--foreground)" }}>Daily Total</td>
                        <td className="text-right py-2 px-3" style={{ color: "var(--foreground)" }}>{fmt(result.goalCalories)}</td>
                        <td className="text-right py-2 px-3" style={{ color: "#3b82f6" }}>{macros.protein}g</td>
                        <td className="text-right py-2 px-3" style={{ color: "#22c55e" }}>{macros.carbs}g</td>
                        <td className="text-right py-2 px-3" style={{ color: "#f59e0b" }}>{macros.fat}g</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Food Examples */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Food Examples</h2>
              <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>Rough food guidelines to hit your daily targets:</p>
              <div className="space-y-3">
                {foodExamples.map((example, i) => (
                  <div key={i} className="p-3 rounded-lg bg-[var(--muted-bg)]">
                    <p className="text-sm" style={{ color: "var(--foreground)" }}>{example}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>
                * These are rough estimates. Actual amounts vary by preparation method and brand. Use a food scale for accuracy.
              </p>
            </div>

            {/* Diet Preset Comparison */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Diet Preset Comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Diet</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "#3b82f6" }}>Protein</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "#22c55e" }}>Carbs</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "#f59e0b" }}>Fat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Object.keys(DIET_SPLITS) as Exclude<DietPreset, "custom">[]).map((key) => {
                      const [p, c, f] = DIET_SPLITS[key];
                      const m = getMacros(result.goalCalories, p, c, f);
                      return (
                        <tr
                          key={key}
                          className={`border-b border-[var(--border)] ${key === dietPreset ? "bg-[var(--muted-bg)]" : ""}`}
                        >
                          <td className="py-2 px-3 font-medium" style={{ color: "var(--foreground)" }}>
                            {DIET_PRESET_LABELS[key].split(" (")[0]}
                            {key === dietPreset && <span className="ml-2 text-xs text-[var(--primary)]">(selected)</span>}
                          </td>
                          <td className="text-right py-2 px-3" style={{ color: "var(--muted)" }}>{m.protein}g ({p}%)</td>
                          <td className="text-right py-2 px-3" style={{ color: "var(--muted)" }}>{m.carbs}g ({c}%)</td>
                          <td className="text-right py-2 px-3" style={{ color: "var(--muted)" }}>{m.fat}g ({f}%)</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>What Is a Macro Calculator?</h2>
          <p>
            A macro calculator (short for macronutrient calculator) helps you determine how many grams of protein, carbohydrates, and fat you should eat each day to reach your fitness goals. Whether you are trying to lose fat, build muscle, or maintain your current weight, knowing your macro targets is one of the most effective approaches to nutrition planning. This tool uses the scientifically validated <strong>Mifflin-St Jeor equation</strong> to calculate your Basal Metabolic Rate (BMR), then multiplies it by an activity factor to find your Total Daily Energy Expenditure (TDEE). From there, your daily calories are split into specific gram targets for each macronutrient based on the diet preset you choose.
          </p>

          <h2>How the Mifflin-St Jeor Formula Works</h2>
          <p>
            The Mifflin-St Jeor equation is considered the gold standard for estimating calorie needs. For males, the formula is BMR = (10 x weight in kg) + (6.25 x height in cm) - (5 x age) + 5. For females, it is BMR = (10 x weight in kg) + (6.25 x height in cm) - (5 x age) - 161. Your BMR represents the calories your body needs at complete rest for basic functions like breathing, circulation, and cell repair. After calculating BMR, the tool multiplies it by an activity factor ranging from 1.2 (sedentary) to 1.9 (extra active) to estimate your TDEE. For weight loss, 500 calories are subtracted from TDEE, and for muscle gain, 500 calories are added, creating a moderate deficit or surplus that leads to sustainable progress.
          </p>

          <h2>Understanding the Diet Presets</h2>
          <p>
            This macro calculator offers five popular diet presets plus a fully customizable option. The <strong>Balanced</strong> preset (30% protein, 35% carbs, 35% fat) is ideal for general health and moderate fitness goals. The <strong>Low Carb</strong> preset (40% protein, 20% carbs, 40% fat) works well for those who respond better to reduced carbohydrate intake. The <strong>High Protein</strong> preset (40% protein, 35% carbs, 25% fat) is designed for athletes and lifters focused on maximizing muscle protein synthesis. The <strong>Keto</strong> preset (25% protein, 5% carbs, 70% fat) is for those following a ketogenic diet to achieve nutritional ketosis. The <strong>Zone</strong> preset (30% protein, 40% carbs, 30% fat) follows the Zone Diet ratio popularized by Dr. Barry Sears. If none of these fit your needs, the Custom option lets you adjust sliders to create your own ratio, with the tool ensuring all three percentages always total 100%.
          </p>

          <h2>How Much Protein Do I Need?</h2>
          <p>
            Protein is the most critical macronutrient for body composition. Research consistently shows that consuming between 0.7 and 1.0 grams of protein per pound of body weight is optimal for building muscle. During a fat loss phase, protein needs may be even higher at 0.8 to 1.2 grams per pound to help preserve lean muscle mass while in a caloric deficit. This calculator displays your protein per pound of body weight so you can verify your intake falls within the recommended range. Each gram of protein provides 4 calories. Protein-rich foods include chicken breast (31g per 4oz), eggs (6g each), Greek yogurt (15-20g per cup), fish (20-25g per 4oz), and whey protein powder (25g per scoop).
          </p>

          <h2>IIFYM: If It Fits Your Macros</h2>
          <p>
            The IIFYM (If It Fits Your Macros) approach is a flexible dieting strategy where you can eat any food you enjoy as long as it fits within your daily macro targets. Rather than labeling foods as good or bad, IIFYM focuses on hitting your protein, carb, and fat numbers. This approach has been shown to be just as effective for fat loss and muscle gain as rigid meal plans, with the added benefit of dietary flexibility and long-term sustainability. The key is tracking your food intake accurately using a food scale and tracking app. This macro calculator gives you the daily targets you need to follow an IIFYM approach successfully.
          </p>

          <h2>Meal Prep and Splitting Your Macros</h2>
          <p>
            The meal prep helper feature divides your daily macros evenly across 3, 4, 5, or 6 meals. While total daily intake matters more than meal timing for most people, spreading protein across multiple meals can optimize muscle protein synthesis. Research suggests consuming 20 to 40 grams of protein per meal to maximize the anabolic response. If your daily protein target is 150 grams and you eat 4 meals, that works out to roughly 37.5 grams per meal, which falls perfectly within the optimal range. The food examples section provides practical guidance on what to eat to hit your targets, making it easier to plan grocery shopping and meal preparation.
          </p>

          <h3>Tips for Tracking Your Macros</h3>
          <p>
            For accurate tracking, invest in a kitchen food scale and weigh everything raw before cooking. Use a macro tracking app to log your meals throughout the day. Start by focusing on hitting your protein target first, as it is the most important macronutrient for body composition. Allow a margin of plus or minus 5 grams for each macro and plus or minus 50 calories for your daily total. Recalculate your macros every 4 to 6 weeks as your body weight changes. Remember that consistency over time matters more than perfection on any single day.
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
            name: "Macro Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/macro-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
