"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Body Fat Calculator - US Navy & BMI Method",
  description:
    "Calculate your body fat percentage using the US Navy method or BMI-based estimation. Free online body fat calculator with body composition analysis, fat mass, lean mass, and category rating.",
  keywords:
    "body fat calculator, body fat percentage calculator, navy body fat calculator, body composition calculator, body fat percentage, lean mass calculator, fat mass calculator",
};

type Gender = "male" | "female";
type UnitSystem = "metric" | "imperial";
type Method = "navy" | "bmi";

interface Result {
  bodyFatPercent: number;
  fatMass: number;
  leanMass: number;
  category: string;
  categoryColor: string;
  method: string;
}

const BF_CATEGORIES_MALE = [
  { label: "Essential Fat", range: "2-5%", min: 0, max: 6, color: "#3b82f6" },
  { label: "Athletes", range: "6-13%", min: 6, max: 14, color: "#22c55e" },
  { label: "Fitness", range: "14-17%", min: 14, max: 18, color: "#84cc16" },
  { label: "Average", range: "18-24%", min: 18, max: 25, color: "#f59e0b" },
  { label: "Obese", range: "25%+", min: 25, max: 100, color: "#ef4444" },
];

const BF_CATEGORIES_FEMALE = [
  { label: "Essential Fat", range: "10-13%", min: 0, max: 14, color: "#3b82f6" },
  { label: "Athletes", range: "14-20%", min: 14, max: 21, color: "#22c55e" },
  { label: "Fitness", range: "21-24%", min: 21, max: 25, color: "#84cc16" },
  { label: "Average", range: "25-31%", min: 25, max: 32, color: "#f59e0b" },
  { label: "Obese", range: "32%+", min: 32, max: 100, color: "#ef4444" },
];

export default function BodyFatCalculatorPage() {
  const [gender, setGender] = useState<Gender>("male");
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("imperial");
  const [method, setMethod] = useState<Method>("navy");
  const [age, setAge] = useState<string>("25");
  const [weight, setWeight] = useState<string>("180");
  const [heightCm, setHeightCm] = useState<string>("175");
  const [heightFt, setHeightFt] = useState<string>("5");
  const [heightIn, setHeightIn] = useState<string>("10");
  const [neck, setNeck] = useState<string>("15");
  const [waist, setWaist] = useState<string>("34");
  const [hip, setHip] = useState<string>("38");
  const [result, setResult] = useState<Result | null>(null);

  function calculate() {
    let heightInches: number;
    let weightKg: number;
    let heightCmVal: number;

    if (unitSystem === "metric") {
      heightCmVal = parseFloat(heightCm);
      heightInches = heightCmVal / 2.54;
      weightKg = parseFloat(weight);
    } else {
      const ft = parseFloat(heightFt) || 0;
      const inches = parseFloat(heightIn) || 0;
      heightInches = ft * 12 + inches;
      heightCmVal = heightInches * 2.54;
      weightKg = parseFloat(weight) * 0.453592;
    }

    if (!heightInches || !weightKg || heightInches <= 0 || weightKg <= 0) return;

    let bodyFatPercent: number;
    let methodName: string;

    if (method === "navy") {
      const neckVal = unitSystem === "metric" ? parseFloat(neck) / 2.54 : parseFloat(neck);
      const waistVal = unitSystem === "metric" ? parseFloat(waist) / 2.54 : parseFloat(waist);
      const hipVal = unitSystem === "metric" ? parseFloat(hip) / 2.54 : parseFloat(hip);
      const heightVal = heightInches;

      if (!neckVal || !waistVal || neckVal <= 0 || waistVal <= 0) return;
      if (gender === "female" && (!hipVal || hipVal <= 0)) return;

      if (gender === "male") {
        // Males: 86.010 * log10(waist - neck) - 70.041 * log10(height) + 36.76
        const diff = waistVal - neckVal;
        if (diff <= 0) return;
        bodyFatPercent = 86.010 * Math.log10(diff) - 70.041 * Math.log10(heightVal) + 36.76;
      } else {
        // Females: 163.205 * log10(waist + hip - neck) - 97.684 * log10(height) - 78.387
        const sum = waistVal + hipVal - neckVal;
        if (sum <= 0) return;
        bodyFatPercent = 163.205 * Math.log10(sum) - 97.684 * Math.log10(heightVal) - 78.387;
      }
      methodName = "US Navy Method";
    } else {
      // BMI-based estimation
      const heightM = heightCmVal / 100;
      const bmi = weightKg / (heightM * heightM);
      const ageVal = parseInt(age);
      if (!ageVal || ageVal <= 0) return;

      // Deurenberg formula: BF% = 1.20 * BMI + 0.23 * Age - 10.8 * sex - 5.4 (sex: 1 for male, 0 for female)
      const sexFactor = gender === "male" ? 1 : 0;
      bodyFatPercent = 1.2 * bmi + 0.23 * ageVal - 10.8 * sexFactor - 5.4;
      methodName = "BMI-based Estimation";
    }

    bodyFatPercent = Math.max(bodyFatPercent, 0);

    const fatMass = (bodyFatPercent / 100) * weightKg;
    const leanMass = weightKg - fatMass;

    const categories = gender === "male" ? BF_CATEGORIES_MALE : BF_CATEGORIES_FEMALE;
    const cat = categories.find((c) => bodyFatPercent >= c.min && bodyFatPercent < c.max) || categories[categories.length - 1];

    setResult({
      bodyFatPercent,
      fatMass,
      leanMass,
      category: cat.label,
      categoryColor: cat.color,
      method: methodName,
    });
  }

  const categories = gender === "male" ? BF_CATEGORIES_MALE : BF_CATEGORIES_FEMALE;

  // Position on the gauge (0-50% scale mapped to 0-100%)
  const gaugePosition = result ? Math.min(Math.max((result.bodyFatPercent / 50) * 100, 0), 100) : 0;

  function getTips(cat: string): string[] {
    switch (cat) {
      case "Essential Fat":
        return [
          "Your body fat is at essential levels. This is typically only seen in competitive bodybuilders during peak competition.",
          "Maintaining extremely low body fat long-term can be harmful. Consider consulting a healthcare professional.",
          "Essential fat is necessary for normal physiological function including hormone regulation and organ protection.",
        ];
      case "Athletes":
        return [
          "Your body fat is in the athletic range. This is typical for competitive athletes and regular exercisers.",
          "Maintain your current fitness routine and balanced nutrition to stay in this range.",
          "This level supports high performance while maintaining good health markers.",
        ];
      case "Fitness":
        return [
          "Your body fat is in the fitness range, which is associated with good health and physical appearance.",
          "Continue with regular exercise combining both strength training and cardiovascular activity.",
          "Focus on a balanced diet rich in protein, healthy fats, and complex carbohydrates.",
        ];
      case "Average":
        return [
          "Your body fat is in the average range. While not dangerous, reducing it could improve health markers.",
          "Consider increasing physical activity to at least 150 minutes of moderate exercise per week.",
          "Focus on creating a modest calorie deficit through a combination of diet and exercise.",
          "Prioritize strength training to build lean muscle mass, which increases your metabolic rate.",
        ];
      case "Obese":
        return [
          "Your body fat percentage is above the recommended range. Consider consulting a healthcare professional.",
          "Start with achievable goals like walking 30 minutes daily and gradually increase intensity.",
          "Focus on nutrition by reducing processed foods and increasing whole foods, vegetables, and lean protein.",
          "Strength training is especially beneficial as it builds muscle and boosts your resting metabolism.",
          "Even a 5-10% reduction in body fat can significantly improve health markers like blood pressure and blood sugar.",
        ];
      default:
        return [];
    }
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/body-fat-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/body-fat-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>Body Fat Calculator</h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Calculate your body fat percentage using the US Navy method or BMI-based estimation. Get detailed body composition analysis including fat mass, lean mass, and body fat category.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Calculator Card */}
        <div className="tool-card mb-8">
          {/* Method Toggle */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Calculation Method</label>
            <div className="flex gap-2">
              <button
                onClick={() => setMethod("navy")}
                className={`px-4 py-2 rounded text-sm font-medium ${method === "navy" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
              >
                US Navy Method
              </button>
              <button
                onClick={() => setMethod("bmi")}
                className={`px-4 py-2 rounded text-sm font-medium ${method === "bmi" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
              >
                BMI-based Estimation
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Gender Toggle */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Gender</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setGender("male")}
                  className={`flex-1 px-4 py-2 rounded text-sm font-medium ${gender === "male" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  Male
                </button>
                <button
                  onClick={() => setGender("female")}
                  className={`flex-1 px-4 py-2 rounded text-sm font-medium ${gender === "female" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Unit System Toggle */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Unit System</label>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setUnitSystem("imperial");
                    setWeight("180");
                    setHeightFt("5");
                    setHeightIn("10");
                    setNeck("15");
                    setWaist("34");
                    setHip("38");
                  }}
                  className={`flex-1 px-4 py-2 rounded text-sm font-medium ${unitSystem === "imperial" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  Imperial (in)
                </button>
                <button
                  onClick={() => {
                    setUnitSystem("metric");
                    setWeight("82");
                    setHeightCm("178");
                    setNeck("38");
                    setWaist("86");
                    setHip("97");
                  }}
                  className={`flex-1 px-4 py-2 rounded text-sm font-medium ${unitSystem === "metric" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  Metric (cm)
                </button>
              </div>
            </div>

            {/* Age (BMI method) */}
            {method === "bmi" && (
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="input-field"
                  placeholder="e.g., 25"
                />
              </div>
            )}

            {/* Weight (BMI method) */}
            {method === "bmi" && (
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Weight ({unitSystem === "metric" ? "kg" : "lbs"})
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="input-field"
                  placeholder={unitSystem === "metric" ? "e.g., 82" : "e.g., 180"}
                />
              </div>
            )}

            {/* Weight (Navy method - for fat/lean mass calculation) */}
            {method === "navy" && (
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Weight ({unitSystem === "metric" ? "kg" : "lbs"})
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="input-field"
                  placeholder={unitSystem === "metric" ? "e.g., 82" : "e.g., 180"}
                />
              </div>
            )}

            {/* Height */}
            {unitSystem === "metric" ? (
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Height (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="input-field"
                  placeholder="e.g., 178"
                />
              </div>
            ) : (
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Height (ft)</label>
                  <input
                    type="number"
                    value={heightFt}
                    onChange={(e) => setHeightFt(e.target.value)}
                    className="input-field"
                    placeholder="5"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Height (in)</label>
                  <input
                    type="number"
                    value={heightIn}
                    onChange={(e) => setHeightIn(e.target.value)}
                    className="input-field"
                    placeholder="10"
                  />
                </div>
              </div>
            )}

            {/* Navy Method Inputs */}
            {method === "navy" && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                    Neck Circumference ({unitSystem === "metric" ? "cm" : "inches"})
                  </label>
                  <input
                    type="number"
                    value={neck}
                    onChange={(e) => setNeck(e.target.value)}
                    className="input-field"
                    placeholder={unitSystem === "metric" ? "e.g., 38" : "e.g., 15"}
                    step="0.1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                    Waist Circumference ({unitSystem === "metric" ? "cm" : "inches"})
                  </label>
                  <input
                    type="number"
                    value={waist}
                    onChange={(e) => setWaist(e.target.value)}
                    className="input-field"
                    placeholder={unitSystem === "metric" ? "e.g., 86" : "e.g., 34"}
                    step="0.1"
                  />
                  <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                    Measure at the narrowest point (men) or at the navel (women)
                  </p>
                </div>

                {gender === "female" && (
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                      Hip Circumference ({unitSystem === "metric" ? "cm" : "inches"})
                    </label>
                    <input
                      type="number"
                      value={hip}
                      onChange={(e) => setHip(e.target.value)}
                      className="input-field"
                      placeholder={unitSystem === "metric" ? "e.g., 97" : "e.g., 38"}
                      step="0.1"
                    />
                    <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                      Measure at the widest point of the hips
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Body Fat
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="mb-8">
            {/* Main Result */}
            <div className="result-card text-center mb-6">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Your Body Fat Percentage ({result.method})</p>
              <p className="text-5xl font-extrabold" style={{ color: result.categoryColor }}>
                {result.bodyFatPercent.toFixed(1)}%
              </p>
              <p className="text-lg font-semibold mt-1" style={{ color: result.categoryColor }}>
                {result.category}
              </p>
            </div>

            {/* Body Composition */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Body Fat %</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{result.bodyFatPercent.toFixed(1)}%</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Fat Mass</p>
                <p className="text-2xl font-bold" style={{ color: "#ef4444" }}>
                  {result.fatMass.toFixed(1)} kg
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>({(result.fatMass * 2.20462).toFixed(1)} lbs)</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Lean Mass</p>
                <p className="text-2xl font-bold" style={{ color: "#22c55e" }}>
                  {result.leanMass.toFixed(1)} kg
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>({(result.leanMass * 2.20462).toFixed(1)} lbs)</p>
              </div>
            </div>

            {/* Visual Body Fat Gauge */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>Body Fat Percentage Scale</h3>
              <div className="flex h-5 rounded-full overflow-hidden mb-2">
                <div className="flex-1" style={{ backgroundColor: "#3b82f6" }} />
                <div className="flex-1" style={{ backgroundColor: "#22c55e" }} />
                <div className="flex-1" style={{ backgroundColor: "#84cc16" }} />
                <div className="flex-1" style={{ backgroundColor: "#f59e0b" }} />
                <div className="flex-1" style={{ backgroundColor: "#ef4444" }} />
              </div>
              <div className="relative h-5">
                <div
                  className="absolute -top-1 w-3 h-7 rounded-full transform -translate-x-1/2"
                  style={{ left: `${gaugePosition}%`, backgroundColor: "var(--foreground)" }}
                />
              </div>
              <div className="flex justify-between text-xs mt-2" style={{ color: "var(--muted)" }}>
                <span>Essential</span>
                <span>Athletes</span>
                <span>Fitness</span>
                <span>Average</span>
                <span>Obese</span>
              </div>
              <div className="flex justify-between text-xs mt-1" style={{ color: "var(--muted)" }}>
                <span>0%</span>
                <span>10%</span>
                <span>20%</span>
                <span>30%</span>
                <span>40%</span>
                <span>50%</span>
              </div>
            </div>

            {/* Body Fat Category Table */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>Body Fat Categories ({gender === "male" ? "Men" : "Women"})</h3>
              <div className="space-y-2">
                {categories.map((cat) => (
                  <div
                    key={cat.label}
                    className="flex justify-between items-center px-3 py-2 rounded-lg"
                    style={{
                      background: result.category === cat.label ? cat.color + "15" : "transparent",
                      outline: result.category === cat.label ? `2px solid ${cat.color}` : "none",
                      outlineOffset: result.category === cat.label ? "1px" : "0",
                    }}
                  >
                    <span className="font-medium flex items-center gap-2" style={{ color: "var(--foreground)" }}>
                      <span className="w-3 h-3 rounded-full inline-block" style={{ background: cat.color }} />
                      {cat.label}
                    </span>
                    <span className="text-sm" style={{ color: "var(--muted)" }}>{cat.range}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips Based on Results */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>Tips for Your Body Fat Category</h3>
              <ul className="space-y-2">
                {getTips(result.category).map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "var(--foreground)" }}>
                    <span className="text-[var(--primary)] mt-0.5 shrink-0">&#9679;</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>What Is Body Fat Percentage?</h2>
          <p>
            Body fat percentage is the proportion of your total body weight that is made up of fat tissue. Unlike BMI, which only considers
            height and weight, body fat percentage provides a more accurate picture of your body composition by distinguishing between fat
            mass and lean mass (muscles, bones, organs, and water). Knowing your body fat percentage helps you set realistic fitness goals,
            track progress more accurately than the scale alone, and understand potential health risks associated with carrying too much or
            too little body fat.
          </p>

          <h2>How the US Navy Body Fat Calculator Works</h2>
          <p>
            The US Navy method is one of the most widely used and accessible ways to estimate body fat percentage without specialized
            equipment. Developed by the United States Navy for fitness assessments, this method uses circumference measurements of specific
            body sites along with height to estimate body fat. The formulas are different for men and women because fat distribution
            varies significantly between genders.
          </p>
          <p>The US Navy body fat formulas are as follows:</p>
          <ul>
            <li>
              <strong>Men:</strong> Body Fat % = 86.010 x log10(waist - neck) - 70.041 x log10(height) + 36.76
            </li>
            <li>
              <strong>Women:</strong> Body Fat % = 163.205 x log10(waist + hip - neck) - 97.684 x log10(height) - 78.387
            </li>
          </ul>
          <p>
            All measurements in the formula are in inches. For the most accurate results, take measurements first thing in the morning
            before eating or drinking. Use a flexible tape measure and ensure it is snug but not compressing the skin. Measure the neck
            just below the larynx (Adam&apos;s apple), the waist at the narrowest point for men or at the navel for women, and the hips
            at the widest point for women.
          </p>

          <h2>BMI-Based Body Fat Estimation</h2>
          <p>
            The BMI-based method uses the Deurenberg formula to estimate body fat from your Body Mass Index, age, and gender. While less
            accurate than the Navy method for individuals, it can be useful when circumference measurements are not available. The formula
            is: BF% = 1.20 x BMI + 0.23 x Age - 10.8 x Sex - 5.4, where Sex is 1 for males and 0 for females. This method tends to
            overestimate body fat in muscular individuals and underestimate it in older adults with less muscle mass.
          </p>

          <h2>Understanding Body Fat Categories</h2>
          <p>
            Body fat is categorized differently for men and women because women naturally carry more body fat due to hormonal differences
            and reproductive functions. For men, essential fat (the minimum amount needed for basic health) is around 2-5%, while for
            women it is 10-13%. Athletes typically maintain lower body fat levels for performance, while the fitness category represents
            a healthy, active lifestyle. The average range is considered acceptable but may carry slightly elevated health risks, and
            the obese category is associated with increased risk of cardiovascular disease, type 2 diabetes, and other health conditions.
          </p>

          <h3>How to Reduce Body Fat Percentage</h3>
          <p>
            Reducing body fat requires a combination of proper nutrition and exercise. Create a moderate calorie deficit of 300-500
            calories per day through a balanced diet rich in protein, fiber, and whole foods. Incorporate both strength training to
            preserve and build lean muscle mass, and cardiovascular exercise to increase calorie expenditure. Aim for at least 150
            minutes of moderate-intensity exercise per week. Adequate sleep (7-9 hours) and stress management also play crucial roles
            in body fat regulation by supporting healthy hormone levels including cortisol and growth hormone.
          </p>

          <h3>Accuracy and Limitations</h3>
          <p>
            While the US Navy method and BMI-based estimation provide useful approximations, they are not as precise as clinical methods
            such as DEXA scans, hydrostatic weighing, or air displacement plethysmography (Bod Pod). The Navy method can be less accurate
            for people with very high or very low body fat, and measurement technique significantly affects results. For the most reliable
            tracking, use the same method consistently, measure at the same time of day, and track trends over weeks rather than focusing
            on individual readings.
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
            name: "Body Fat Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/body-fat-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
