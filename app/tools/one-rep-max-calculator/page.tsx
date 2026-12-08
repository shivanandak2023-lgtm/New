"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "One Rep Max (1RM) Calculator - Bench Press, Squat, Deadlift",
  description:
    "Calculate your one rep max (1RM) using 7 proven formulas including Epley, Brzycki, and Lander. Free 1RM calculator for bench press, squat, deadlift with percentage charts, strength standards, and training recommendations.",
  keywords:
    "1rm calculator, one rep max calculator, bench press calculator, squat max calculator, deadlift max calculator, rep max calculator, epley formula, brzycki formula, strength standards",
};

type UnitSystem = "kg" | "lbs";
type Exercise = "bench" | "squat" | "deadlift" | "ohp" | "row";

interface FormulaResult {
  name: string;
  value: number;
}

interface StrengthStandard {
  level: string;
  male: number;
  female: number;
  color: string;
}

const EXERCISES: { key: Exercise; label: string }[] = [
  { key: "bench", label: "Bench Press" },
  { key: "squat", label: "Squat" },
  { key: "deadlift", label: "Deadlift" },
  { key: "ohp", label: "Overhead Press" },
  { key: "row", label: "Barbell Row" },
];

// Strength standards as multipliers of body weight
const STRENGTH_STANDARDS: Record<Exercise, StrengthStandard[]> = {
  bench: [
    { level: "Beginner", male: 0.5, female: 0.25, color: "#94a3b8" },
    { level: "Novice", male: 0.75, female: 0.5, color: "#22c55e" },
    { level: "Intermediate", male: 1.25, female: 0.75, color: "#3b82f6" },
    { level: "Advanced", male: 1.75, female: 1.0, color: "#a855f7" },
    { level: "Elite", male: 2.0, female: 1.5, color: "#f59e0b" },
  ],
  squat: [
    { level: "Beginner", male: 0.75, female: 0.5, color: "#94a3b8" },
    { level: "Novice", male: 1.0, female: 0.75, color: "#22c55e" },
    { level: "Intermediate", male: 1.5, female: 1.0, color: "#3b82f6" },
    { level: "Advanced", male: 2.0, female: 1.5, color: "#a855f7" },
    { level: "Elite", male: 2.5, female: 2.0, color: "#f59e0b" },
  ],
  deadlift: [
    { level: "Beginner", male: 1.0, female: 0.5, color: "#94a3b8" },
    { level: "Novice", male: 1.25, female: 0.75, color: "#22c55e" },
    { level: "Intermediate", male: 1.75, female: 1.25, color: "#3b82f6" },
    { level: "Advanced", male: 2.25, female: 1.75, color: "#a855f7" },
    { level: "Elite", male: 3.0, female: 2.25, color: "#f59e0b" },
  ],
  ohp: [
    { level: "Beginner", male: 0.35, female: 0.2, color: "#94a3b8" },
    { level: "Novice", male: 0.55, female: 0.35, color: "#22c55e" },
    { level: "Intermediate", male: 0.8, female: 0.5, color: "#3b82f6" },
    { level: "Advanced", male: 1.1, female: 0.75, color: "#a855f7" },
    { level: "Elite", male: 1.4, female: 1.0, color: "#f59e0b" },
  ],
  row: [
    { level: "Beginner", male: 0.5, female: 0.3, color: "#94a3b8" },
    { level: "Novice", male: 0.75, female: 0.5, color: "#22c55e" },
    { level: "Intermediate", male: 1.0, female: 0.7, color: "#3b82f6" },
    { level: "Advanced", male: 1.5, female: 1.0, color: "#a855f7" },
    { level: "Elite", male: 1.75, female: 1.25, color: "#f59e0b" },
  ],
};

const RM_PERCENTAGES = [
  { reps: 1, pct: 100 },
  { reps: 2, pct: 95 },
  { reps: 3, pct: 93 },
  { reps: 4, pct: 90 },
  { reps: 5, pct: 87 },
  { reps: 6, pct: 85 },
  { reps: 7, pct: 83 },
  { reps: 8, pct: 80 },
  { reps: 9, pct: 77 },
  { reps: 10, pct: 75 },
  { reps: 11, pct: 73 },
  { reps: 12, pct: 70 },
];

const TRAINING_ZONES = [
  { zone: "Strength", range: "85-100%", reps: "1-5 reps", color: "#ef4444", description: "Maximal strength development with heavy loads and low reps. Best for building raw strength and neural adaptations." },
  { zone: "Hypertrophy", range: "65-85%", reps: "6-12 reps", color: "#3b82f6", description: "Muscle growth zone with moderate loads and moderate reps. Ideal for increasing muscle size and definition." },
  { zone: "Endurance", range: "50-65%", reps: "13-20+ reps", color: "#22c55e", description: "Muscular endurance training with lighter loads and higher reps. Improves stamina and work capacity." },
];

function calculateFormulas(weight: number, reps: number): FormulaResult[] {
  if (reps === 1) {
    return [
      { name: "Epley", value: weight },
      { name: "Brzycki", value: weight },
      { name: "Lander", value: weight },
      { name: "Lombardi", value: weight },
      { name: "Mayhew", value: weight },
      { name: "O'Conner", value: weight },
      { name: "Wathen", value: weight },
    ];
  }

  return [
    { name: "Epley", value: weight * (1 + reps / 30) },
    { name: "Brzycki", value: weight * (36 / (37 - reps)) },
    { name: "Lander", value: (100 * weight) / (101.3 - 2.67123 * reps) },
    { name: "Lombardi", value: weight * Math.pow(reps, 0.1) },
    { name: "Mayhew", value: (100 * weight) / (52.2 + 41.9 * Math.exp(-0.055 * reps)) },
    { name: "O'Conner", value: weight * (1 + reps / 40) },
    { name: "Wathen", value: (100 * weight) / (48.8 + 53.8 * Math.exp(-0.075 * reps)) },
  ];
}

export default function OneRepMaxCalculatorPage() {
  const [unit, setUnit] = useState<UnitSystem>("lbs");
  const [weight, setWeight] = useState<string>("185");
  const [reps, setReps] = useState<string>("5");
  const [exercise, setExercise] = useState<Exercise>("bench");
  const [bodyWeight, setBodyWeight] = useState<string>("180");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [results, setResults] = useState<FormulaResult[] | null>(null);
  const [average1RM, setAverage1RM] = useState<number>(0);

  function calculate() {
    const w = parseFloat(weight);
    const r = parseInt(reps);
    if (!w || !r || w <= 0 || r < 1 || r > 30) return;

    const formulas = calculateFormulas(w, r);
    setResults(formulas);

    const avg = formulas.reduce((sum, f) => sum + f.value, 0) / formulas.length;
    setAverage1RM(avg);
  }

  const bw = parseFloat(bodyWeight) || 0;
  const standards = STRENGTH_STANDARDS[exercise];

  // Find where the user's 1RM falls on the strength scale
  function getStrengthLevel(): { level: string; color: string } | null {
    if (!average1RM || !bw) return null;
    const ratio = average1RM / bw;
    const genderKey = gender;
    for (let i = standards.length - 1; i >= 0; i--) {
      if (ratio >= standards[i][genderKey]) {
        return { level: standards[i].level, color: standards[i].color };
      }
    }
    return { level: "Below Beginner", color: "#64748b" };
  }

  const strengthLevel = getStrengthLevel();

  // Calculate bar position for strength gauge (0-100%)
  function getGaugePosition(): number {
    if (!average1RM || !bw) return 0;
    const ratio = average1RM / bw;
    const maxRatio = standards[standards.length - 1][gender];
    return Math.min((ratio / maxRatio) * 100, 100);
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/one-rep-max-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/one-rep-max-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>One Rep Max (1RM) Calculator</h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Calculate your one rep max using 7 proven formulas. Get percentage charts, strength standards, and personalized training recommendations for bench press, squat, deadlift, and more.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Calculator Card */}
        <div className="tool-card mb-8">
          {/* Exercise Presets */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Exercise</label>
            <div className="flex flex-wrap gap-2">
              {EXERCISES.map((ex) => (
                <button
                  key={ex.key}
                  onClick={() => setExercise(ex.key)}
                  className={`px-4 py-2 rounded text-sm font-medium ${exercise === ex.key ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Unit Toggle */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Unit</label>
              <div className="flex gap-2">
                <button
                  onClick={() => { setUnit("lbs"); setWeight("185"); setBodyWeight("180"); }}
                  className={`flex-1 px-4 py-2 rounded text-sm font-medium ${unit === "lbs" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  Pounds (lbs)
                </button>
                <button
                  onClick={() => { setUnit("kg"); setWeight("84"); setBodyWeight("82"); }}
                  className={`flex-1 px-4 py-2 rounded text-sm font-medium ${unit === "kg" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                >
                  Kilograms (kg)
                </button>
              </div>
            </div>

            {/* Gender Toggle */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Gender (for strength standards)</label>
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

            {/* Weight Lifted */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Weight Lifted ({unit})
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field"
                placeholder={unit === "kg" ? "e.g., 84" : "e.g., 185"}
                min="1"
              />
            </div>

            {/* Reps */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Reps Performed (1-30)
              </label>
              <input
                type="number"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                className="input-field"
                placeholder="e.g., 5"
                min="1"
                max="30"
              />
            </div>

            {/* Body Weight */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Body Weight ({unit}) - for strength standards
              </label>
              <input
                type="number"
                value={bodyWeight}
                onChange={(e) => setBodyWeight(e.target.value)}
                className="input-field"
                placeholder={unit === "kg" ? "e.g., 82" : "e.g., 180"}
                min="1"
              />
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate 1RM
          </button>
        </div>

        {/* Results */}
        {results && (
          <div className="mb-8">
            {/* Main Result */}
            <div className="result-card text-center mb-6">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                Estimated One Rep Max ({EXERCISES.find((e) => e.key === exercise)?.label})
              </p>
              <p className="text-5xl font-extrabold text-[var(--primary)]">
                {average1RM.toFixed(1)} {unit}
              </p>
              <p className="text-sm mt-2" style={{ color: "var(--muted)" }}>
                Average of 7 formulas
              </p>
              {strengthLevel && (
                <p className="text-lg font-semibold mt-2" style={{ color: strengthLevel.color }}>
                  Strength Level: {strengthLevel.level}
                </p>
              )}
            </div>

            {/* All Formula Results */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>Results by Formula</h3>
              <div className="space-y-2">
                {results.map((r) => (
                  <div
                    key={r.name}
                    className="flex justify-between items-center px-3 py-2 rounded-lg bg-[var(--muted-bg)]"
                  >
                    <span className="font-medium text-sm" style={{ color: "var(--foreground)" }}>{r.name}</span>
                    <span className="font-bold text-sm text-[var(--primary)]">
                      {r.value.toFixed(1)} {unit}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between items-center px-3 py-2 rounded-lg border-2 border-[var(--primary)]">
                  <span className="font-bold text-sm" style={{ color: "var(--foreground)" }}>Average</span>
                  <span className="font-extrabold text-sm text-[var(--primary)]">
                    {average1RM.toFixed(1)} {unit}
                  </span>
                </div>
              </div>
            </div>

            {/* Percentage Chart */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>Percentage Chart (Estimated Weight at Each Rep Range)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)]">
                      <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Reps</th>
                      <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>% of 1RM</th>
                      <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Weight ({unit})</th>
                      <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Zone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RM_PERCENTAGES.map((rm) => {
                      const estWeight = (rm.pct / 100) * average1RM;
                      let zone = "Endurance";
                      let zoneColor = "#22c55e";
                      if (rm.pct >= 85) { zone = "Strength"; zoneColor = "#ef4444"; }
                      else if (rm.pct >= 65) { zone = "Hypertrophy"; zoneColor = "#3b82f6"; }
                      return (
                        <tr key={rm.reps} className="border-b border-[var(--border)]">
                          <td className="py-2 px-3 font-medium" style={{ color: "var(--foreground)" }}>{rm.reps} RM</td>
                          <td className="py-2 px-3" style={{ color: "var(--muted)" }}>{rm.pct}%</td>
                          <td className="py-2 px-3 font-bold text-[var(--primary)]">{estWeight.toFixed(1)} {unit}</td>
                          <td className="py-2 px-3">
                            <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{ background: zoneColor + "20", color: zoneColor }}>
                              {zone}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Strength Standards Visual Gauge */}
            {bw > 0 && (
              <div className="tool-card mb-6">
                <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
                  Strength Standards - {EXERCISES.find((e) => e.key === exercise)?.label} ({gender === "male" ? "Male" : "Female"})
                </h3>
                <div className="flex h-5 rounded-full overflow-hidden mb-2">
                  {standards.map((s) => (
                    <div key={s.level} className="flex-1" style={{ backgroundColor: s.color }} />
                  ))}
                </div>
                <div className="relative h-5">
                  <div
                    className="absolute -top-1 w-3 h-7 rounded-full transform -translate-x-1/2"
                    style={{ left: `${getGaugePosition()}%`, backgroundColor: "var(--foreground)" }}
                  />
                </div>
                <div className="flex justify-between text-xs mt-2" style={{ color: "var(--muted)" }}>
                  {standards.map((s) => (
                    <span key={s.level}>{s.level}</span>
                  ))}
                </div>

                {/* Strength Standards Table */}
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border)]">
                        <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Level</th>
                        <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>BW Ratio</th>
                        <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Target ({unit})</th>
                        <th className="text-left py-2 px-3 font-semibold" style={{ color: "var(--foreground)" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {standards.map((s) => {
                        const ratio = s[gender];
                        const target = ratio * bw;
                        const achieved = average1RM >= target;
                        return (
                          <tr key={s.level} className="border-b border-[var(--border)]">
                            <td className="py-2 px-3">
                              <span className="flex items-center gap-2 font-medium" style={{ color: "var(--foreground)" }}>
                                <span className="w-3 h-3 rounded-full inline-block" style={{ background: s.color }} />
                                {s.level}
                              </span>
                            </td>
                            <td className="py-2 px-3" style={{ color: "var(--muted)" }}>{ratio}x BW</td>
                            <td className="py-2 px-3 font-bold" style={{ color: s.color }}>{target.toFixed(1)} {unit}</td>
                            <td className="py-2 px-3">
                              {achieved ? (
                                <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{ background: "#22c55e20", color: "#22c55e" }}>Achieved</span>
                              ) : (
                                <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{ background: "#64748b20", color: "#64748b" }}>
                                  {(target - average1RM).toFixed(1)} {unit} to go
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Training Recommendations */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>Training Recommendations by Zone</h3>
              <div className="space-y-4">
                {TRAINING_ZONES.map((z) => {
                  const minPct = z.zone === "Strength" ? 85 : z.zone === "Hypertrophy" ? 65 : 50;
                  const maxPct = z.zone === "Strength" ? 100 : z.zone === "Hypertrophy" ? 85 : 65;
                  const minWeight = (minPct / 100) * average1RM;
                  const maxWeight = (maxPct / 100) * average1RM;
                  return (
                    <div key={z.zone} className="p-4 rounded-lg" style={{ background: z.color + "10", border: `1px solid ${z.color}30` }}>
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <span className="font-bold text-base" style={{ color: z.color }}>{z.zone}</span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded" style={{ background: z.color + "20", color: z.color }}>
                          {z.range}
                        </span>
                        <span className="text-xs" style={{ color: "var(--muted)" }}>{z.reps}</span>
                      </div>
                      <p className="text-sm mb-2" style={{ color: "var(--foreground)" }}>{z.description}</p>
                      <p className="text-sm font-semibold" style={{ color: z.color }}>
                        Your range: {minWeight.toFixed(1)} - {maxWeight.toFixed(1)} {unit}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>What Is a One Rep Max (1RM)?</h2>
          <p>
            A one rep max, or 1RM, is the maximum amount of weight you can lift for a single repetition of a given exercise with
            proper form. It is one of the most important metrics in strength training because it serves as the foundation for
            programming your training loads, tracking progress over time, and comparing your strength to established standards.
            Whether you are training for powerlifting, bodybuilding, athletic performance, or general fitness, knowing your 1RM
            helps you train at the right intensity for your goals.
          </p>

          <h2>How the 1RM Calculator Works</h2>
          <p>
            Rather than attempting a potentially dangerous maximal single-rep lift, this calculator estimates your 1RM from a
            submaximal effort. You simply enter the weight you lifted and the number of reps you completed, and the calculator
            applies seven scientifically validated formulas to predict your one rep max. Using multiple formulas and averaging
            the results provides a more reliable estimate than any single formula alone.
          </p>

          <h3>The Seven Formulas Explained</h3>
          <p>
            The <strong>Epley formula</strong> (1RM = weight x (1 + reps/30)) is one of the most widely used prediction equations
            and tends to be very accurate for rep ranges between 2 and 10. The <strong>Brzycki formula</strong> (1RM = weight x 36/(37 - reps))
            is equally popular and was developed by Matt Brzycki. It is considered particularly accurate for lower rep ranges.
            The <strong>Lander formula</strong> uses a slightly different approach with the equation 1RM = (100 x weight) / (101.3 - 2.67123 x reps).
            The <strong>Lombardi formula</strong> (1RM = weight x reps^0.1) uses an exponential approach. The <strong>Mayhew formula</strong>
            uses an exponential decay model, while <strong>O&apos;Conner&apos;s formula</strong> (1RM = weight x (1 + reps/40)) is a simplified
            variation of the Epley formula. Finally, the <strong>Wathen formula</strong> uses another exponential decay curve that has shown
            strong correlation with actual maximal lifts.
          </p>

          <h2>How to Use This Calculator for Your Training</h2>
          <p>
            To get the most accurate estimate, use a weight that allows you to complete between 2 and 10 repetitions. The accuracy
            of all prediction formulas decreases significantly above 10 reps. Perform your set with good technique and push close
            to failure without actually failing. Record the weight and the number of clean reps you completed, then enter them into
            the calculator. For best results, use a compound exercise such as bench press, squat, or deadlift, as these formulas
            were primarily developed and validated with barbell movements.
          </p>

          <h2>Understanding the Percentage Chart</h2>
          <p>
            The percentage chart shows the estimated weight you should be able to lift for each rep range based on your calculated
            1RM. This chart is essential for programming your training because it tells you exactly how much weight to use for
            different training goals. For example, if your estimated 1RM is 225 lbs, then 80% (which corresponds to roughly 8
            reps) would be approximately 180 lbs. These percentages are used by coaches and athletes worldwide to structure
            periodized training programs that systematically vary intensity and volume.
          </p>

          <h2>Training Zones and Their Benefits</h2>
          <p>
            The three main training zones each produce different physiological adaptations. The <strong>strength zone</strong> (85-100%
            of 1RM, 1-5 reps) develops maximal force production through neural adaptations, including increased motor unit recruitment
            and improved rate coding. The <strong>hypertrophy zone</strong> (65-85% of 1RM, 6-12 reps) is optimal for muscle growth
            because it creates sufficient mechanical tension and metabolic stress to trigger muscle protein synthesis. The <strong>endurance
            zone</strong> (50-65% of 1RM, 13-20+ reps) improves muscular stamina, capillary density, and mitochondrial function. A
            well-rounded training program typically includes work across all three zones.
          </p>

          <h2>Strength Standards and How They Are Measured</h2>
          <p>
            The strength standards shown in this calculator are based on body weight ratios, which provide a fair comparison across
            different body sizes. A <strong>Beginner</strong> is someone who has just started training and can perform the basic movement
            with light weight. A <strong>Novice</strong> has been training for several months and has developed basic proficiency.
            <strong> Intermediate</strong> lifters have typically been training consistently for one to two years and have developed
            solid technique and respectable strength. <strong>Advanced</strong> lifters have several years of dedicated training and
            can outlift the majority of gym-goers. <strong>Elite</strong> lifters are competitive-level athletes who have trained for
            many years and represent the top percentile of strength for their weight class.
          </p>

          <h3>Tips for Increasing Your One Rep Max</h3>
          <p>
            Progressive overload is the fundamental principle behind strength gains. Gradually increase the weight, reps, or sets
            over time to continuously challenge your muscles. Follow a structured program with appropriate periodization that includes
            phases of accumulation (higher volume) and intensification (higher intensity). Prioritize technique, as proper form allows
            you to recruit more muscle fibers and reduce injury risk. Ensure adequate recovery with 7-9 hours of sleep, proper nutrition
            with sufficient protein (1.6-2.2 g/kg bodyweight), and appropriate rest days between heavy training sessions. Lastly, be
            patient: meaningful strength gains take months and years of consistent effort.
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
            name: "One Rep Max (1RM) Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/one-rep-max-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
