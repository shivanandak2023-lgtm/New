"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Ideal Weight Calculator - Calculate Ideal Body Weight",
  description:
    "Free ideal weight calculator using 5 scientific formulas. Find how much you should weigh based on height, gender, and frame size. Compare Devine, Robinson, Miller, Hamwi, and BMI-based results.",
  keywords:
    "ideal weight calculator, how much should I weigh, ideal body weight, healthy weight for height, ideal weight for height and age",
};

type Gender = "male" | "female";
type FrameSize = "small" | "medium" | "large";
type HeightUnit = "cm" | "ft";

interface FormulaResult {
  name: string;
  weight: number;
  color: string;
}

interface Results {
  formulas: FormulaResult[];
  bmiLow: number;
  bmiHigh: number;
  avgIdeal: number;
  currentDiff: number | null;
  heightInches: number;
}

const FORMULA_COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#f59e0b",
  "#ef4444",
  "#22c55e",
];

function getFrameMultiplier(frame: FrameSize): number {
  if (frame === "small") return 0.9;
  if (frame === "large") return 1.1;
  return 1.0;
}

export default function IdealWeightCalculatorPage() {
  const [heightUnit, setHeightUnit] = useState<HeightUnit>("cm");
  const [heightCm, setHeightCm] = useState<string>("170");
  const [heightFt, setHeightFt] = useState<string>("5");
  const [heightIn, setHeightIn] = useState<string>("7");
  const [gender, setGender] = useState<Gender>("male");
  const [frameSize, setFrameSize] = useState<FrameSize>("medium");
  const [age, setAge] = useState<string>("30");
  const [currentWeight, setCurrentWeight] = useState<string>("");
  const [results, setResults] = useState<Results | null>(null);

  function calculate() {
    let heightInches: number;

    if (heightUnit === "cm") {
      const cm = parseFloat(heightCm);
      if (!cm || cm <= 0) return;
      heightInches = cm / 2.54;
    } else {
      const ft = parseFloat(heightFt) || 0;
      const inc = parseFloat(heightIn) || 0;
      heightInches = ft * 12 + inc;
    }

    if (heightInches <= 0 || heightInches < 58) return;

    const mult = getFrameMultiplier(frameSize);
    const diff = heightInches - 60;

    // Devine formula
    const devineBase = gender === "male" ? 50 + 2.3 * diff : 45.5 + 2.3 * diff;

    // Robinson formula
    const robinsonBase = gender === "male" ? 52 + 1.9 * diff : 49 + 1.7 * diff;

    // Miller formula
    const millerBase = gender === "male" ? 56.2 + 1.41 * diff : 53.1 + 1.36 * diff;

    // Hamwi formula
    const hamwiBase = gender === "male" ? 48 + 2.7 * diff : 45.5 + 2.2 * diff;

    // BMI-based range
    const heightM = heightInches * 0.0254;
    const bmiLow = 18.5 * heightM * heightM;
    const bmiHigh = 24.9 * heightM * heightM;
    const bmiMid = (bmiLow + bmiHigh) / 2;

    const formulas: FormulaResult[] = [
      { name: "Devine", weight: devineBase * mult, color: FORMULA_COLORS[0] },
      { name: "Robinson", weight: robinsonBase * mult, color: FORMULA_COLORS[1] },
      { name: "Miller", weight: millerBase * mult, color: FORMULA_COLORS[2] },
      { name: "Hamwi", weight: hamwiBase * mult, color: FORMULA_COLORS[3] },
      { name: "BMI-based", weight: bmiMid * mult, color: FORMULA_COLORS[4] },
    ];

    const avgIdeal = formulas.reduce((sum, f) => sum + f.weight, 0) / formulas.length;

    let currentDiff: number | null = null;
    if (currentWeight && parseFloat(currentWeight) > 0) {
      currentDiff = parseFloat(currentWeight) - avgIdeal;
    }

    setResults({
      formulas,
      bmiLow: bmiLow * mult,
      bmiHigh: bmiHigh * mult,
      avgIdeal,
      currentDiff,
      heightInches,
    });
  }

  // Range bar helpers
  function getRangeBar() {
    if (!results) return null;

    const allWeights = results.formulas.map((f) => f.weight);
    const rangeMin = Math.min(results.bmiLow, ...allWeights) - 5;
    const rangeMax = Math.max(results.bmiHigh, ...allWeights) + 5;
    const span = rangeMax - rangeMin;

    const getPosition = (w: number) => Math.min(Math.max(((w - rangeMin) / span) * 100, 0), 100);

    const bmiLeftPct = getPosition(results.bmiLow);
    const bmiRightPct = getPosition(results.bmiHigh);

    return (
      <div className="tool-card mb-6">
        <h3 className="font-bold mb-4" style={{ color: "var(--foreground)" }}>
          Visual Comparison
        </h3>

        {/* Range bar */}
        <div className="relative mb-10">
          <div className="h-6 rounded-full bg-[var(--muted-bg)] relative overflow-visible">
            {/* Healthy BMI range */}
            <div
              className="absolute h-full rounded-full"
              style={{
                left: `${bmiLeftPct}%`,
                width: `${bmiRightPct - bmiLeftPct}%`,
                background: "rgba(34, 197, 94, 0.25)",
                border: "2px solid #22c55e",
              }}
            />
            {/* Formula markers */}
            {results.formulas.map((f) => (
              <div
                key={f.name}
                className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white"
                style={{
                  left: `${getPosition(f.weight)}%`,
                  background: f.color,
                  transform: "translate(-50%, -50%)",
                  zIndex: 10,
                }}
                title={`${f.name}: ${f.weight.toFixed(1)} kg`}
              />
            ))}
          </div>

          {/* Labels below */}
          <div className="flex justify-between text-xs mt-2" style={{ color: "var(--muted)" }}>
            <span>{rangeMin.toFixed(0)} kg</span>
            <span style={{ color: "#22c55e" }}>Healthy BMI Range</span>
            <span>{rangeMax.toFixed(0)} kg</span>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4">
            {results.formulas.map((f) => (
              <div key={f.name} className="flex items-center gap-1 text-xs">
                <span
                  className="w-3 h-3 rounded-full inline-block"
                  style={{ background: f.color }}
                />
                <span style={{ color: "var(--foreground)" }}>{f.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/ideal-weight-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/ideal-weight-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Ideal Weight Calculator</h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Calculate your ideal body weight using 5 scientific formulas. Compare results based on
          your height, gender, frame size, and age.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Section */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Gender */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Gender
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setGender("male")}
                  className={`px-4 py-2 rounded text-sm flex-1 ${
                    gender === "male"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Male
                </button>
                <button
                  onClick={() => setGender("female")}
                  className={`px-4 py-2 rounded text-sm flex-1 ${
                    gender === "female"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Height
              </label>
              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => setHeightUnit("cm")}
                  className={`px-3 py-1 rounded text-sm ${
                    heightUnit === "cm"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  cm
                </button>
                <button
                  onClick={() => setHeightUnit("ft")}
                  className={`px-3 py-1 rounded text-sm ${
                    heightUnit === "ft"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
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

            {/* Frame Size */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Frame Size
              </label>
              <div className="flex gap-2">
                {(["small", "medium", "large"] as FrameSize[]).map((size) => (
                  <button
                    key={size}
                    onClick={() => setFrameSize(size)}
                    className={`px-3 py-2 rounded text-sm flex-1 capitalize ${
                      frameSize === size
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[var(--muted-bg)]"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Small (-10%) &middot; Medium (baseline) &middot; Large (+10%)
              </p>
            </div>

            {/* Age */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Age
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="input-field"
                placeholder="Your age"
                min="18"
                max="100"
              />
            </div>

            {/* Current Weight */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Current Weight (kg) — optional
              </label>
              <input
                type="number"
                value={currentWeight}
                onChange={(e) => setCurrentWeight(e.target.value)}
                className="input-field"
                placeholder="Enter your current weight to compare"
              />
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Ideal Weight
          </button>
        </div>

        {/* Results */}
        {results && (
          <div className="mb-8">
            {/* Healthy Range - Prominent */}
            <div className="result-card text-center mb-6">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                Healthy Weight Range (BMI 18.5 - 24.9)
              </p>
              <p className="text-3xl font-extrabold" style={{ color: "#22c55e" }}>
                {results.bmiLow.toFixed(1)} - {results.bmiHigh.toFixed(1)} kg
              </p>
              <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                ({(results.bmiLow * 2.20462).toFixed(1)} - {(results.bmiHigh * 2.20462).toFixed(1)} lbs)
              </p>
            </div>

            {/* Current weight comparison */}
            {results.currentDiff !== null && (
              <div
                className="result-card text-center mb-6"
                style={{
                  borderLeft: `4px solid ${
                    Math.abs(results.currentDiff) < 2
                      ? "#22c55e"
                      : results.currentDiff > 0
                      ? "#ef4444"
                      : "#f59e0b"
                  }`,
                }}
              >
                {Math.abs(results.currentDiff) < 2 ? (
                  <p className="text-lg font-semibold" style={{ color: "#22c55e" }}>
                    You are within your ideal weight range!
                  </p>
                ) : results.currentDiff > 0 ? (
                  <p className="text-lg font-semibold" style={{ color: "#ef4444" }}>
                    You are {results.currentDiff.toFixed(1)} kg above your average ideal weight
                  </p>
                ) : (
                  <p className="text-lg font-semibold" style={{ color: "#f59e0b" }}>
                    You are {Math.abs(results.currentDiff).toFixed(1)} kg below your average ideal
                    weight
                  </p>
                )}
              </div>
            )}

            {/* Visual range bar */}
            {getRangeBar()}

            {/* Comparison Table */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Formula Comparison
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)]">
                      <th className="text-left py-2 pr-4" style={{ color: "var(--foreground)" }}>
                        Formula
                      </th>
                      <th className="text-right py-2 pr-4" style={{ color: "var(--foreground)" }}>
                        Ideal Weight (kg)
                      </th>
                      <th className="text-right py-2" style={{ color: "var(--foreground)" }}>
                        Ideal Weight (lbs)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.formulas.map((f) => (
                      <tr key={f.name} className="border-b border-[var(--border)]">
                        <td className="py-2 pr-4 flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full inline-block flex-shrink-0"
                            style={{ background: f.color }}
                          />
                          <span style={{ color: "var(--foreground)" }}>{f.name}</span>
                        </td>
                        <td className="text-right py-2 pr-4 font-semibold" style={{ color: "var(--foreground)" }}>
                          {f.weight.toFixed(1)}
                        </td>
                        <td className="text-right py-2 font-semibold" style={{ color: "var(--foreground)" }}>
                          {(f.weight * 2.20462).toFixed(1)}
                        </td>
                      </tr>
                    ))}
                    <tr className="border-b border-[var(--border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>
                        <span className="font-bold">BMI Healthy Range</span>
                      </td>
                      <td className="text-right py-2 pr-4 font-semibold" style={{ color: "#22c55e" }}>
                        {results.bmiLow.toFixed(1)} - {results.bmiHigh.toFixed(1)}
                      </td>
                      <td className="text-right py-2 font-semibold" style={{ color: "#22c55e" }}>
                        {(results.bmiLow * 2.20462).toFixed(1)} - {(results.bmiHigh * 2.20462).toFixed(1)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4 font-bold" style={{ color: "var(--foreground)" }}>
                        Average Ideal
                      </td>
                      <td className="text-right py-2 pr-4 font-bold text-lg" style={{ color: "var(--foreground)" }}>
                        {results.avgIdeal.toFixed(1)}
                      </td>
                      <td className="text-right py-2 font-bold text-lg" style={{ color: "var(--foreground)" }}>
                        {(results.avgIdeal * 2.20462).toFixed(1)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Formula details */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
                About the Formulas
              </h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="font-semibold" style={{ color: FORMULA_COLORS[0] }}>
                    Devine (1974):
                  </span>{" "}
                  <span style={{ color: "var(--muted)" }}>
                    {gender === "male"
                      ? "50 + 2.3 x (height in inches - 60)"
                      : "45.5 + 2.3 x (height in inches - 60)"}
                    . Originally developed for drug dosage calculations. Most widely used.
                  </span>
                </div>
                <div>
                  <span className="font-semibold" style={{ color: FORMULA_COLORS[1] }}>
                    Robinson (1983):
                  </span>{" "}
                  <span style={{ color: "var(--muted)" }}>
                    {gender === "male"
                      ? "52 + 1.9 x (height in inches - 60)"
                      : "49 + 1.7 x (height in inches - 60)"}
                    . A modification of the Devine formula with updated coefficients.
                  </span>
                </div>
                <div>
                  <span className="font-semibold" style={{ color: FORMULA_COLORS[2] }}>
                    Miller (1983):
                  </span>{" "}
                  <span style={{ color: "var(--muted)" }}>
                    {gender === "male"
                      ? "56.2 + 1.41 x (height in inches - 60)"
                      : "53.1 + 1.36 x (height in inches - 60)"}
                    . Tends to give higher estimates than other formulas.
                  </span>
                </div>
                <div>
                  <span className="font-semibold" style={{ color: FORMULA_COLORS[3] }}>
                    Hamwi (1964):
                  </span>{" "}
                  <span style={{ color: "var(--muted)" }}>
                    {gender === "male"
                      ? "48 + 2.7 x (height in inches - 60)"
                      : "45.5 + 2.2 x (height in inches - 60)"}
                    . One of the earliest ideal weight formulas, commonly used in clinical settings.
                  </span>
                </div>
                <div>
                  <span className="font-semibold" style={{ color: FORMULA_COLORS[4] }}>
                    BMI-based:
                  </span>{" "}
                  <span style={{ color: "var(--muted)" }}>
                    Weight corresponding to a BMI of 18.5-24.9. Midpoint used as the ideal weight
                    estimate.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Ideal Weight Calculator: How Much Should I Weigh?</h2>
          <p>
            Determining your ideal body weight is an important step in understanding your overall
            health. Our free ideal weight calculator uses five scientifically recognized formulas to
            give you a comprehensive view of what you should weigh based on your height, gender, and
            body frame size. Rather than relying on a single number, comparing results from multiple
            formulas provides a more realistic and personalized target weight range.
          </p>

          <h2>How Is Ideal Body Weight Calculated?</h2>
          <p>
            The concept of ideal body weight (IBW) has been studied for decades. Medical
            professionals and researchers have developed several formulas, each based on different
            populations and methodologies. The most commonly referenced formulas include:
          </p>
          <ul>
            <li>
              <strong>Devine Formula (1974):</strong> Originally created by Dr. B.J. Devine for
              calculating drug dosages, this formula became the most widely used IBW equation. For
              males, it starts at 50 kg for 5 feet and adds 2.3 kg per additional inch. For females,
              it starts at 45.5 kg with the same increment per inch.
            </li>
            <li>
              <strong>Robinson Formula (1983):</strong> Developed as a modification of the Devine
              formula using updated actuarial data. It uses slightly different coefficients (1.9 for
              males, 1.7 for females) and different base weights.
            </li>
            <li>
              <strong>Miller Formula (1983):</strong> Another revision that tends to produce higher
              ideal weight values. It uses a higher base weight but a lower per-inch increment,
              making it more lenient for taller individuals.
            </li>
            <li>
              <strong>Hamwi Formula (1964):</strong> One of the earliest IBW formulas, developed by
              Dr. G.J. Hamwi. It is still widely used in clinical nutrition and dietetics practice.
            </li>
            <li>
              <strong>BMI-Based Range:</strong> Instead of a single number, this method calculates
              the weight range corresponding to a healthy Body Mass Index of 18.5 to 24.9, which is
              endorsed by the World Health Organization.
            </li>
          </ul>

          <h2>What Is Frame Size and Why Does It Matter?</h2>
          <p>
            Body frame size refers to the bone structure of your body. People with larger frames
            naturally carry more weight due to heavier bone mass and larger muscle attachment points.
            Our calculator adjusts the ideal weight by -10% for small frames and +10% for large
            frames. You can estimate your frame size by wrapping your thumb and middle finger around
            your wrist: if they overlap, you have a small frame; if they just touch, medium; if they
            do not touch, large.
          </p>

          <h2>How Accurate Are Ideal Weight Formulas?</h2>
          <p>
            It is important to understand that no single formula can perfectly determine your ideal
            weight. These formulas were developed using population averages and do not account for
            individual factors like muscle mass, bone density, body composition, ethnicity, or
            fitness level. Athletes and highly muscular individuals, for example, may weigh more than
            their calculated ideal weight while being perfectly healthy. Similarly, age-related
            changes in body composition mean that older adults may have different ideal weight ranges
            compared to younger adults.
          </p>

          <h2>Tips for Reaching and Maintaining a Healthy Weight</h2>
          <p>
            Rather than obsessing over a specific number on the scale, focus on adopting sustainable
            healthy habits. Regular physical activity, a balanced diet rich in whole foods, adequate
            sleep, and stress management all contribute to achieving and maintaining a healthy weight.
            If you are significantly above or below the ideal weight range, consult a healthcare
            provider who can offer personalized guidance based on your complete health profile,
            including body composition analysis and metabolic testing. Use this calculator as a
            starting point for understanding your healthy weight range, not as a definitive medical
            diagnosis.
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
            name: "Ideal Weight Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/ideal-weight-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
