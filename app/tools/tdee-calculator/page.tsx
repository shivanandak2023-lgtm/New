"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "TDEE Calculator - Total Daily Energy Expenditure",
  description:
    "Free TDEE calculator using 3 formulas: Mifflin-St Jeor, Harris-Benedict, and Katch-McArdle. Calculate your maintenance calories, BMR, macro split, and calorie targets for cutting and bulking.",
  keywords:
    "tdee calculator, total daily energy expenditure, tdee calculator online, how many calories do I burn a day, maintenance calories calculator",
};

type Gender = "male" | "female";
type HeightUnit = "cm" | "ft";
type WeightUnit = "kg" | "lbs";
type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "extra";

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  extra: 1.9,
};

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary (little or no exercise)",
  light: "Lightly Active (1-3 days/week)",
  moderate: "Moderately Active (3-5 days/week)",
  active: "Very Active (6-7 days/week)",
  extra: "Extra Active (athlete / physical job)",
};

interface FormulaResult {
  name: string;
  bmr: number;
  tdee: number;
}

interface CalorieTarget {
  label: string;
  offset: number;
  calories: number;
  color: string;
}

interface MacroSplit {
  protein: number;
  carbs: number;
  fat: number;
}

interface Results {
  formulas: FormulaResult[];
  averageTDEE: number;
  weightKg: number;
  weightLbs: number;
  targets: CalorieTarget[];
  macros: Record<string, MacroSplit>;
}

function calcMifflinBMR(weightKg: number, heightCm: number, age: number, gender: Gender): number {
  if (gender === "male") {
    return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
  }
  return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
}

function calcHarrisBenedictBMR(weightKg: number, heightCm: number, age: number, gender: Gender): number {
  if (gender === "male") {
    return 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age;
  }
  return 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.33 * age;
}

function calcKatchMcArdleBMR(weightKg: number, bodyFatPercent: number): number {
  const leanMass = weightKg * (1 - bodyFatPercent / 100);
  return 370 + 21.6 * leanMass;
}

function calcMacros(calories: number, weightLbs: number): MacroSplit {
  const proteinGrams = Math.round(weightLbs * 1);
  const proteinCals = proteinGrams * 4;
  const remaining = Math.max(calories - proteinCals, 0);
  const fatCals = Math.round(remaining * 0.4);
  const carbCals = remaining - fatCals;
  return {
    protein: proteinGrams,
    fat: Math.round(fatCals / 9),
    carbs: Math.round(carbCals / 4),
  };
}

export default function TDEECalculatorPage() {
  const [age, setAge] = useState<string>("25");
  const [gender, setGender] = useState<Gender>("male");
  const [heightUnit, setHeightUnit] = useState<HeightUnit>("cm");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("kg");
  const [heightCm, setHeightCm] = useState<string>("175");
  const [heightFt, setHeightFt] = useState<string>("5");
  const [heightIn, setHeightIn] = useState<string>("9");
  const [weight, setWeight] = useState<string>("70");
  const [activity, setActivity] = useState<ActivityLevel>("moderate");
  const [bodyFat, setBodyFat] = useState<string>("");
  const [results, setResults] = useState<Results | null>(null);

  function calculate() {
    const ageNum = parseFloat(age);
    if (!ageNum || ageNum <= 0 || ageNum > 120) return;

    let hCm: number;
    if (heightUnit === "cm") {
      hCm = parseFloat(heightCm);
    } else {
      hCm = (parseFloat(heightFt) * 12 + parseFloat(heightIn || "0")) * 2.54;
    }
    if (!hCm || hCm <= 0) return;

    let wKg: number;
    if (weightUnit === "kg") {
      wKg = parseFloat(weight);
    } else {
      wKg = parseFloat(weight) * 0.453592;
    }
    if (!wKg || wKg <= 0) return;

    const wLbs = wKg / 0.453592;
    const multiplier = ACTIVITY_MULTIPLIERS[activity];

    const formulas: FormulaResult[] = [];

    const mifflinBMR = calcMifflinBMR(wKg, hCm, ageNum, gender);
    formulas.push({ name: "Mifflin-St Jeor", bmr: mifflinBMR, tdee: mifflinBMR * multiplier });

    const harrisBMR = calcHarrisBenedictBMR(wKg, hCm, ageNum, gender);
    formulas.push({ name: "Harris-Benedict", bmr: harrisBMR, tdee: harrisBMR * multiplier });

    const bfNum = parseFloat(bodyFat);
    if (bfNum > 0 && bfNum < 100) {
      const katchBMR = calcKatchMcArdleBMR(wKg, bfNum);
      formulas.push({ name: "Katch-McArdle", bmr: katchBMR, tdee: katchBMR * multiplier });
    }

    const averageTDEE = Math.round(formulas.reduce((sum, f) => sum + f.tdee, 0) / formulas.length);

    const targetDefs = [
      { label: "Extreme Cut (-1000)", offset: -1000, color: "#ef4444" },
      { label: "Cut (-500)", offset: -500, color: "#f59e0b" },
      { label: "Maintain", offset: 0, color: "#22c55e" },
      { label: "Lean Bulk (+250)", offset: 250, color: "#3b82f6" },
      { label: "Bulk (+500)", offset: 500, color: "#8b5cf6" },
    ];

    const targets: CalorieTarget[] = targetDefs.map((t) => ({
      ...t,
      calories: Math.max(Math.round(averageTDEE + t.offset), 1200),
    }));

    const macros: Record<string, MacroSplit> = {};
    for (const t of targets) {
      macros[t.label] = calcMacros(t.calories, wLbs);
    }

    setResults({ formulas, averageTDEE, weightKg: wKg, weightLbs: wLbs, targets, macros });
  }

  const maxTDEE = results ? Math.max(...results.formulas.map((f) => f.tdee)) : 0;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/tdee-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/tdee-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>TDEE Calculator</h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Calculate your Total Daily Energy Expenditure using 3 scientifically-backed formulas. Get your BMR, maintenance calories, and personalized macro split for cutting, maintaining, or bulking.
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
                placeholder="Your age"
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
                  className={`px-4 py-2 rounded text-sm flex-1 ${gender === "male" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  Male
                </button>
                <button
                  onClick={() => setGender("female")}
                  className={`px-4 py-2 rounded text-sm flex-1 ${gender === "female" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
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
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Activity Level</label>
              <select
                value={activity}
                onChange={(e) => setActivity(e.target.value as ActivityLevel)}
                className="input-field"
              >
                {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((key) => (
                  <option key={key} value={key}>
                    {ACTIVITY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            {/* Body Fat % (optional) */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Body Fat % <span style={{ color: "var(--muted)" }}>(optional, enables Katch-McArdle formula)</span>
              </label>
              <input
                type="number"
                value={bodyFat}
                onChange={(e) => setBodyFat(e.target.value)}
                className="input-field"
                placeholder="e.g. 20"
                min="1"
                max="70"
              />
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate TDEE
          </button>
        </div>

        {/* Results */}
        {results && (
          <div className="mb-8">
            {/* Average TDEE */}
            <div className="result-card text-center mb-6">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Your Average TDEE</p>
              <p className="text-5xl font-extrabold" style={{ color: "var(--foreground)" }}>
                {results.averageTDEE.toLocaleString()}
              </p>
              <p className="text-lg font-medium mt-1" style={{ color: "var(--muted)" }}>
                calories / day
              </p>
              <p className="text-sm mt-2" style={{ color: "var(--muted)" }}>
                Weekly calorie budget: <strong style={{ color: "var(--foreground)" }}>{(results.averageTDEE * 7).toLocaleString()} cal/week</strong>
              </p>
            </div>

            {/* BMR & TDEE by Formula */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-4" style={{ color: "var(--foreground)" }}>BMR &amp; TDEE by Formula</h3>
              <div className="space-y-4">
                {results.formulas.map((f) => (
                  <div key={f.name} className="border border-[var(--border)] rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold" style={{ color: "var(--foreground)" }}>{f.name}</span>
                      <span className="text-sm" style={{ color: "var(--muted)" }}>BMR: {Math.round(f.bmr).toLocaleString()} cal</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-[var(--muted-bg)] rounded-full h-6 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: maxTDEE > 0 ? `${(f.tdee / maxTDEE) * 100}%` : "0%",
                            backgroundColor: f.name === "Mifflin-St Jeor" ? "#3b82f6" : f.name === "Harris-Benedict" ? "#22c55e" : "#f59e0b",
                          }}
                        />
                      </div>
                      <span className="font-bold text-lg min-w-[80px] text-right" style={{ color: "var(--foreground)" }}>
                        {Math.round(f.tdee).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              {results.formulas.length === 2 && (
                <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>
                  Tip: Enter your body fat % above to also see the Katch-McArdle formula result.
                </p>
              )}
            </div>

            {/* Calorie Targets */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-4" style={{ color: "var(--foreground)" }}>Calorie Targets</h3>
              <div className="space-y-3">
                {results.targets.map((t) => (
                  <div
                    key={t.label}
                    className="flex items-center justify-between px-4 py-3 rounded-lg"
                    style={{
                      background: t.offset === 0 ? t.color + "15" : "transparent",
                      border: t.offset === 0 ? `2px solid ${t.color}` : "1px solid var(--border)",
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: t.color }} />
                      <span className="font-medium" style={{ color: "var(--foreground)" }}>{t.label}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-lg" style={{ color: "var(--foreground)" }}>
                        {t.calories.toLocaleString()}
                      </span>
                      <span className="text-sm ml-1" style={{ color: "var(--muted)" }}>cal/day</span>
                      <span className="block text-xs" style={{ color: "var(--muted)" }}>
                        {(t.calories * 7).toLocaleString()} cal/week
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Macro Split */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-2" style={{ color: "var(--foreground)" }}>Macro Breakdown by Goal</h3>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                Protein set at 1 g/lb ({Math.round(results.weightLbs)} g). Remaining calories split 40% fat / 60% carbs.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)]">
                      <th className="text-left py-2 pr-3 font-semibold" style={{ color: "var(--foreground)" }}>Goal</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Calories</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Protein</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Carbs</th>
                      <th className="text-right py-2 pl-3 font-semibold" style={{ color: "var(--foreground)" }}>Fat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.targets.map((t) => {
                      const m = results.macros[t.label];
                      return (
                        <tr key={t.label} className="border-b border-[var(--border)]">
                          <td className="py-2 pr-3" style={{ color: "var(--foreground)" }}>
                            <span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: t.color }} />
                            {t.label}
                          </td>
                          <td className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>
                            {t.calories.toLocaleString()}
                          </td>
                          <td className="text-right py-2 px-3" style={{ color: "var(--foreground)" }}>{m.protein}g</td>
                          <td className="text-right py-2 px-3" style={{ color: "var(--foreground)" }}>{m.carbs}g</td>
                          <td className="text-right py-2 pl-3" style={{ color: "var(--foreground)" }}>{m.fat}g</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Visual Comparison Bar Chart */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-4" style={{ color: "var(--foreground)" }}>Formula Comparison</h3>
              <div className="space-y-3">
                {results.formulas.map((f) => {
                  const barColor =
                    f.name === "Mifflin-St Jeor" ? "#3b82f6" : f.name === "Harris-Benedict" ? "#22c55e" : "#f59e0b";
                  const pct = maxTDEE > 0 ? (f.tdee / maxTDEE) * 100 : 0;
                  return (
                    <div key={f.name}>
                      <div className="flex justify-between text-sm mb-1">
                        <span style={{ color: "var(--foreground)" }}>{f.name}</span>
                        <span style={{ color: "var(--muted)" }}>
                          BMR {Math.round(f.bmr)} &rarr; TDEE {Math.round(f.tdee)}
                        </span>
                      </div>
                      <div className="w-full bg-[var(--muted-bg)] rounded h-5">
                        <div
                          className="h-full rounded transition-all duration-500 flex items-center justify-end pr-2"
                          style={{ width: `${pct}%`, backgroundColor: barColor }}
                        >
                          <span className="text-xs font-bold text-white">{Math.round(f.tdee)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>
                Difference: {Math.abs(Math.round(Math.max(...results.formulas.map(f => f.tdee)) - Math.min(...results.formulas.map(f => f.tdee))))} calories between highest and lowest estimate.
              </p>
            </div>

            {/* Weekly Budget */}
            <div className="result-card mb-6">
              <h3 className="font-bold mb-3 text-center" style={{ color: "var(--foreground)" }}>Weekly Calorie Budget</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {results.targets.map((t) => (
                  <div key={t.label} className="text-center p-3 rounded-lg" style={{ border: `1px solid ${t.color}30` }}>
                    <span className="text-xs block mb-1" style={{ color: "var(--muted)" }}>
                      {t.label.split(" (")[0]}
                    </span>
                    <span className="font-bold text-sm" style={{ color: t.color }}>
                      {(t.calories * 7).toLocaleString()}
                    </span>
                    <span className="text-xs block" style={{ color: "var(--muted)" }}>cal/week</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>What is TDEE?</h2>
          <p>
            TDEE stands for Total Daily Energy Expenditure. It represents the total number of calories your body burns in a day, combining your Basal Metabolic Rate (BMR) with the energy expended through physical activity, the thermic effect of food, and non-exercise activity thermogenesis. Knowing your TDEE is the foundation of any successful nutrition plan whether your goal is fat loss, muscle gain, or weight maintenance.
          </p>

          <h2>How is TDEE Calculated?</h2>
          <p>
            TDEE is calculated by first determining your BMR — the number of calories your body needs at complete rest to maintain vital functions like breathing, circulation, and cell production — and then multiplying it by an activity factor. This calculator uses three well-established formulas to give you the most accurate picture possible.
          </p>

          <h3>Mifflin-St Jeor Formula</h3>
          <p>
            The Mifflin-St Jeor equation is considered the most accurate BMR formula for most people. Published in 1990, it has been validated by numerous studies. For men: BMR = (10 x weight in kg) + (6.25 x height in cm) - (5 x age) + 5. For women: BMR = (10 x weight in kg) + (6.25 x height in cm) - (5 x age) - 161. The American Dietetic Association recommends this formula as the gold standard for estimating calorie needs.
          </p>

          <h3>Harris-Benedict Formula</h3>
          <p>
            Originally published in 1919 and revised in 1984, the Harris-Benedict equation was one of the first BMR formulas developed. It tends to overestimate calorie needs by about 5% compared to Mifflin-St Jeor but remains widely used. For men: BMR = 88.362 + (13.397 x weight in kg) + (4.799 x height in cm) - (5.677 x age). For women: BMR = 447.593 + (9.247 x weight in kg) + (3.098 x height in cm) - (4.33 x age).
          </p>

          <h3>Katch-McArdle Formula</h3>
          <p>
            The Katch-McArdle formula is unique because it uses lean body mass rather than total weight, making it the most accurate choice for people who know their body fat percentage. It applies equally to both men and women: BMR = 370 + (21.6 x lean body mass in kg). If you are particularly lean or have above-average muscle mass, this formula will give you the best estimate.
          </p>

          <h2>Activity Multipliers Explained</h2>
          <p>
            Once your BMR is determined, it is multiplied by an activity factor to arrive at your TDEE. Sedentary (1.2x) means little to no exercise and a desk job. Lightly Active (1.375x) covers light exercise 1 to 3 days per week. Moderately Active (1.55x) means moderate exercise 3 to 5 days per week. Very Active (1.725x) includes hard exercise 6 to 7 days per week. Extra Active (1.9x) is for athletes, construction workers, or anyone with extremely demanding physical routines.
          </p>

          <h2>How to Use Your TDEE for Weight Goals</h2>
          <p>
            To lose weight, eat fewer calories than your TDEE. A moderate deficit of 500 calories per day leads to roughly one pound of fat loss per week. An extreme deficit of 1,000 calories per day accelerates loss to about two pounds per week but is harder to sustain and may cause muscle loss. To gain weight, eat above your TDEE. A lean bulk surplus of 250 calories minimizes fat gain while supporting muscle growth, while a 500-calorie surplus maximizes muscle building at the cost of some added fat. To maintain weight, eat at your TDEE. All these targets are provided above with personalized macro breakdowns.
          </p>

          <h2>Understanding Macronutrients</h2>
          <p>
            This calculator sets protein at 1 gram per pound of body weight, which research consistently shows is optimal for preserving or building lean muscle. The remaining calories are divided between carbohydrates and fats, with approximately 60% going to carbs (the body&apos;s preferred fuel source for exercise) and 40% to dietary fat (essential for hormone production and nutrient absorption). You can adjust these ratios based on personal preference and dietary needs while keeping your total calorie target the same.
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
            name: "TDEE Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/tdee-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
