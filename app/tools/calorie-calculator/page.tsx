"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Calorie Calculator - Daily Calorie Needs & TDEE Calculator",
  description:
    "Free calorie calculator to find your daily calorie needs. Uses the Mifflin-St Jeor formula to calculate BMR, TDEE, macros, and calories for weight loss, maintenance, or gain.",
  keywords:
    "calorie calculator, TDEE calculator, daily calorie needs, calorie intake calculator, macro calculator, how many calories should I eat",
};

type Gender = "male" | "female";
type HeightUnit = "cm" | "ft";
type WeightUnit = "kg" | "lbs";
type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "extra_active";
type Goal = "lose" | "maintain" | "gain";
type MacroPreset = "balanced" | "low_carb" | "high_protein";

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
  lose: "Lose Weight (-500 cal/day)",
  maintain: "Maintain Weight",
  gain: "Gain Weight (+500 cal/day)",
};

const GOAL_OFFSETS: Record<Goal, number> = {
  lose: -500,
  maintain: 0,
  gain: 500,
};

const MACRO_PRESET_LABELS: Record<MacroPreset, string> = {
  balanced: "Balanced",
  low_carb: "Low-Carb",
  high_protein: "High-Protein",
};

// [protein%, carbs%, fat%]
const MACRO_SPLITS: Record<MacroPreset, [number, number, number]> = {
  balanced: [30, 40, 30],
  low_carb: [40, 20, 40],
  high_protein: [40, 35, 25],
};

interface Results {
  bmr: number;
  tdee: number;
  goalCalories: number;
  goal: Goal;
}

function getMacros(calories: number, preset: MacroPreset) {
  const [pPct, cPct, fPct] = MACRO_SPLITS[preset];
  return {
    protein: Math.round((calories * (pPct / 100)) / 4),
    carbs: Math.round((calories * (cPct / 100)) / 4),
    fat: Math.round((calories * (fPct / 100)) / 9),
    pPct,
    cPct,
    fPct,
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const startRad = ((startAngle - 90) * Math.PI) / 180;
  const endRad = ((endAngle - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

export default function CalorieCalculatorPage() {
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
  const [macroPreset, setMacroPreset] = useState<MacroPreset>("balanced");
  const [result, setResult] = useState<Results | null>(null);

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
    });
  }

  const fmt = (n: number) => new Intl.NumberFormat("en-US").format(n);

  const macros = useMemo(() => {
    if (!result) return null;
    return getMacros(result.goalCalories, macroPreset);
  }, [result, macroPreset]);

  const pieSlices = useMemo(() => {
    if (!macros) return [];
    const slices = [
      { label: "Protein", pct: macros.pPct, color: "#3b82f6", grams: macros.protein },
      { label: "Carbs", pct: macros.cPct, color: "#22c55e", grams: macros.carbs },
      { label: "Fat", pct: macros.fPct, color: "#f59e0b", grams: macros.fat },
    ];
    let cumulative = 0;
    return slices.map((s) => {
      const start = cumulative;
      cumulative += s.pct;
      return { ...s, startAngle: (start / 100) * 360, endAngle: (cumulative / 100) * 360 };
    });
  }, [macros]);

  const comparisonRows = useMemo(() => {
    if (!result) return [];
    return (["lose", "maintain", "gain"] as Goal[]).map((g) => {
      const cal = Math.round(result.tdee + GOAL_OFFSETS[g]);
      const m = getMacros(cal, macroPreset);
      return {
        goal: g,
        label: g === "lose" ? "Lose Weight" : g === "gain" ? "Gain Weight" : "Maintain",
        calories: cal,
        protein: m.protein,
        carbs: m.carbs,
        fat: m.fat,
      };
    });
  }, [result, macroPreset]);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/calorie-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>Calorie Calculator</h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your daily calorie needs using the Mifflin-St Jeor equation. Find your BMR, TDEE, and personalized macro breakdown for weight loss, maintenance, or muscle gain.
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

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Calories
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="mb-8">
            {/* BMR, TDEE, Goal Calories */}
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
              <div className="result-card text-center" style={{ borderLeft: `4px solid ${result.goal === "lose" ? "#ef4444" : result.goal === "gain" ? "#3b82f6" : "#22c55e"}` }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  {result.goal === "lose" ? "Weight Loss" : result.goal === "gain" ? "Weight Gain" : "Maintenance"} Target
                </p>
                <p className="text-2xl font-bold" style={{ color: result.goal === "lose" ? "#ef4444" : result.goal === "gain" ? "#3b82f6" : "#22c55e" }}>
                  {fmt(result.goalCalories)}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  cal/day {result.goal === "lose" ? "(-500 deficit)" : result.goal === "gain" ? "(+500 surplus)" : ""}
                </p>
              </div>
            </div>

            {/* Macronutrient Breakdown with SVG Pie Chart */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Macronutrient Breakdown</h2>
              <div className="flex gap-2 mb-4 flex-wrap">
                {(Object.keys(MACRO_PRESET_LABELS) as MacroPreset[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setMacroPreset(key)}
                    className={`px-3 py-1.5 rounded text-sm font-medium ${macroPreset === key ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                  >
                    {MACRO_PRESET_LABELS[key]}
                  </button>
                ))}
              </div>

              {macros && (
                <>
                  <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                    Based on your target of <strong>{fmt(result.goalCalories)}</strong> calories/day with a <strong>{MACRO_PRESET_LABELS[macroPreset]}</strong> diet:
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    {/* SVG Pie Chart */}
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
                          <p className="text-xs" style={{ color: "var(--muted)" }}>{macros.protein * 4} calories</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="w-4 h-4 rounded-full inline-block flex-shrink-0" style={{ background: "#22c55e" }} />
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <span className="font-medium" style={{ color: "var(--foreground)" }}>Carbs ({macros.cPct}%)</span>
                            <span className="font-bold" style={{ color: "var(--foreground)" }}>{macros.carbs}g</span>
                          </div>
                          <p className="text-xs" style={{ color: "var(--muted)" }}>{macros.carbs * 4} calories</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="w-4 h-4 rounded-full inline-block flex-shrink-0" style={{ background: "#f59e0b" }} />
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <span className="font-medium" style={{ color: "var(--foreground)" }}>Fat ({macros.fPct}%)</span>
                            <span className="font-bold" style={{ color: "var(--foreground)" }}>{macros.fat}g</span>
                          </div>
                          <p className="text-xs" style={{ color: "var(--muted)" }}>{macros.fat * 9} calories</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Goal Comparison Table */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Goal Comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Goal</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Calories</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Protein</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Carbs</th>
                      <th className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Fat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonRows.map((row) => (
                      <tr
                        key={row.goal}
                        className={`border-b border-[var(--border)] ${row.goal === result.goal ? "bg-[var(--muted-bg)]" : ""}`}
                      >
                        <td className="py-2 px-3 font-medium" style={{ color: "var(--foreground)" }}>
                          {row.label}
                          {row.goal === result.goal && (
                            <span className="ml-2 text-xs text-[var(--primary)]">(selected)</span>
                          )}
                        </td>
                        <td className="text-right py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>
                          {fmt(row.calories)}
                        </td>
                        <td className="text-right py-2 px-3" style={{ color: "var(--muted)" }}>
                          {row.protein}g
                        </td>
                        <td className="text-right py-2 px-3" style={{ color: "var(--muted)" }}>
                          {row.carbs}g
                        </td>
                        <td className="text-right py-2 px-3" style={{ color: "var(--muted)" }}>
                          {row.fat}g
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>How Does the Calorie Calculator Work?</h2>
          <p>
            This calorie calculator uses the <strong>Mifflin-St Jeor equation</strong>, which is widely regarded as the most accurate formula for estimating Basal Metabolic Rate (BMR). Your BMR is the number of calories your body burns at complete rest to sustain basic life-sustaining functions such as breathing, blood circulation, nutrient processing, and cell production. By combining your BMR with an activity multiplier, the calculator determines your Total Daily Energy Expenditure (TDEE), which represents the total number of calories you burn in a typical day.
          </p>

          <h2>The Mifflin-St Jeor Formula</h2>
          <p>The Mifflin-St Jeor equation calculates your BMR based on weight, height, age, and gender:</p>
          <ul>
            <li><strong>Males:</strong> BMR = (10 x weight in kg) + (6.25 x height in cm) - (5 x age in years) + 5</li>
            <li><strong>Females:</strong> BMR = (10 x weight in kg) + (6.25 x height in cm) - (5 x age in years) - 161</li>
          </ul>
          <p>
            This formula was published in 1990 and has been validated in numerous clinical studies. It replaced the older Harris-Benedict equation as the preferred method for estimating calorie needs because it tends to be more accurate across a wide range of body types and ages. The American Dietetic Association and many healthcare professionals recommend Mifflin-St Jeor as the gold standard for BMR estimation.
          </p>

          <h2>Understanding TDEE and Activity Levels</h2>
          <p>
            Your TDEE is calculated by multiplying your BMR by an activity factor. This accounts for all the calories burned through physical activity beyond your basal metabolism. The activity multipliers used are:
          </p>
          <ul>
            <li><strong>Sedentary (1.2):</strong> Desk job with little to no exercise. Typical of office workers who do not engage in regular physical activity.</li>
            <li><strong>Lightly Active (1.375):</strong> Light exercise or sports 1-3 days per week. This includes casual walking, light housework, or recreational sports.</li>
            <li><strong>Moderately Active (1.55):</strong> Moderate exercise 3-5 days per week. Regular gym sessions, jogging, swimming, or cycling at a moderate intensity.</li>
            <li><strong>Very Active (1.725):</strong> Hard exercise or sports 6-7 days per week. Intense training sessions, competitive sports, or physically demanding work.</li>
            <li><strong>Extra Active (1.9):</strong> Very hard daily exercise, physical labor job, or training twice per day. Athletes in heavy training or people with extremely demanding physical jobs.</li>
          </ul>

          <h2>How Many Calories Should I Eat?</h2>
          <p>
            The number of calories you should eat each day depends on your personal goals. For weight maintenance, eat at your TDEE level. For weight loss, a deficit of 500 calories per day will result in approximately 1 pound of fat loss per week, since one pound of body fat is roughly equivalent to 3,500 stored calories. For weight gain, a surplus of 500 calories per day will result in approximately 1 pound of weight gain per week. It is generally not recommended to consume fewer than 1,200 calories per day without medical supervision, as doing so may lead to nutritional deficiencies and metabolic adaptation.
          </p>

          <h2>Macronutrient Breakdown: Protein, Carbs, and Fat</h2>
          <p>
            Macronutrients are the three main nutrient categories your body needs in large amounts: protein, carbohydrates, and fat. Each macronutrient provides a different amount of energy per gram. Protein provides 4 calories per gram and is essential for muscle repair and growth. Carbohydrates provide 4 calories per gram and are the body's preferred energy source. Fat provides 9 calories per gram and is vital for hormone production, nutrient absorption, and cell membrane integrity.
          </p>
          <p>
            The ideal macronutrient ratio depends on your dietary preferences and fitness goals. A <strong>balanced diet</strong> typically splits calories as 30% protein, 40% carbs, and 30% fat. A <strong>low-carb diet</strong> reduces carbohydrate intake to 20% while increasing protein to 40% and fat to 40%. A <strong>high-protein diet</strong> emphasizes 40% protein with 35% carbs and 25% fat, ideal for those focused on building or preserving lean muscle mass. Use the comparison table above to see how your calorie and macro targets shift across different goals.
          </p>

          <h3>Tips for Accurate Results</h3>
          <p>
            For the most reliable results, weigh yourself first thing in the morning after using the bathroom and before eating or drinking. Measure your height without shoes. Be honest about your activity level, and remember that this calculator provides an estimate. Individual metabolism can vary based on genetics, muscle mass, hormonal factors, and other variables. Use these numbers as a starting point and adjust based on your real-world progress over 2-4 weeks.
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
            name: "Calorie Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/calorie-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
