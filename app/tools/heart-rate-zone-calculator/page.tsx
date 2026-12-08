"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Heart Rate Zone Calculator - Target Heart Rate & Training Zones",
  description:
    "Free heart rate zone calculator to find your fat burning zone, cardio zone, and max heart rate. Calculate target heart rate training zones with Karvonen and standard methods.",
  keywords:
    "heart rate zone calculator, target heart rate calculator, fat burning heart rate, max heart rate calculator, heart rate training zones, cardio zone calculator, Karvonen method, training zone calculator",
};

type Gender = "male" | "female";
type Formula = "standard" | "tanaka" | "gulati";
type Method = "percentage" | "karvonen";

interface ZoneInfo {
  zone: number;
  name: string;
  lowPct: number;
  highPct: number;
  lowBpm: number;
  highBpm: number;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
  activities: string;
  benefits: string;
  duration: string;
  caloriesPerHour: string;
}

function calculateMaxHR(age: number, gender: Gender, formula: Formula): number {
  switch (formula) {
    case "tanaka":
      return Math.round(208 - 0.7 * age);
    case "gulati":
      if (gender === "female") return Math.round(206 - 0.88 * age);
      return Math.round(208 - 0.7 * age); // Gulati only for women, fall back to Tanaka for men
    case "standard":
    default:
      return 220 - age;
  }
}

function calculateZones(
  maxHR: number,
  restingHR: number,
  method: Method
): ZoneInfo[] {
  const zoneDefinitions = [
    {
      zone: 1,
      name: "Recovery / Warm-up",
      lowPct: 50,
      highPct: 60,
      color: "#166534",
      bgColor: "#f0fdf4",
      borderColor: "#86efac",
      description: "Very light effort. Comfortable breathing, easy conversation. Great for warm-up, cool-down, and active recovery days.",
      activities: "Walking, light stretching, gentle yoga, easy cycling",
      benefits: "Improves overall health, aids recovery, boosts blood flow, reduces stress",
      duration: "20-60 minutes",
      caloriesPerHour: "200-350",
    },
    {
      zone: 2,
      name: "Fat Burn / Endurance",
      lowPct: 60,
      highPct: 70,
      color: "#854d0e",
      bgColor: "#fefce8",
      borderColor: "#fde047",
      description: "Light effort. You can hold a full conversation. This is the classic fat-burning zone where fat oxidation as a percentage of fuel is highest.",
      activities: "Brisk walking, easy jogging, recreational cycling, swimming laps",
      benefits: "Builds aerobic base, improves fat metabolism, increases endurance, lowers resting heart rate over time",
      duration: "30-90 minutes",
      caloriesPerHour: "350-500",
    },
    {
      zone: 3,
      name: "Aerobic / Cardio",
      lowPct: 70,
      highPct: 80,
      color: "#9a3412",
      bgColor: "#fff7ed",
      borderColor: "#fdba74",
      description: "Moderate effort. Breathing is heavier, conversation becomes harder. This zone strengthens the cardiovascular system.",
      activities: "Running, cycling at moderate pace, swimming intervals, group fitness classes",
      benefits: "Improves cardiovascular fitness, increases stroke volume, enhances oxygen transport, builds stamina",
      duration: "20-60 minutes",
      caloriesPerHour: "500-700",
    },
    {
      zone: 4,
      name: "Anaerobic / Threshold",
      lowPct: 80,
      highPct: 90,
      color: "#991b1b",
      bgColor: "#fef2f2",
      borderColor: "#fca5a5",
      description: "Hard effort. You can only speak in short phrases. Lactic acid builds up. This zone pushes your lactate threshold higher.",
      activities: "Tempo runs, hill repeats, fast cycling, competitive sports, HIIT intervals",
      benefits: "Increases lactate threshold, builds speed and power, improves VO2 max, enhances anaerobic capacity",
      duration: "10-30 minutes",
      caloriesPerHour: "700-900",
    },
    {
      zone: 5,
      name: "VO2 Max / Maximum",
      lowPct: 90,
      highPct: 100,
      color: "#581c87",
      bgColor: "#faf5ff",
      borderColor: "#c084fc",
      description: "Maximum effort. Breathing is very hard, speech impossible. Only sustainable for short bursts. Pushes your absolute limits.",
      activities: "All-out sprints, Tabata intervals, race finishes, maximum effort cycling",
      benefits: "Maximizes VO2 max, increases top-end speed, boosts anaerobic power, improves sprint capacity",
      duration: "1-5 minutes (intervals)",
      caloriesPerHour: "900-1200+",
    },
  ];

  return zoneDefinitions.map((z) => {
    let lowBpm: number;
    let highBpm: number;

    if (method === "karvonen") {
      // Karvonen: Target HR = ((MaxHR - RestHR) x %Intensity) + RestHR
      const heartRateReserve = maxHR - restingHR;
      lowBpm = Math.round((heartRateReserve * z.lowPct) / 100 + restingHR);
      highBpm = Math.round((heartRateReserve * z.highPct) / 100 + restingHR);
    } else {
      // Percentage of Max HR
      lowBpm = Math.round((maxHR * z.lowPct) / 100);
      highBpm = Math.round((maxHR * z.highPct) / 100);
    }

    return { ...z, lowBpm, highBpm };
  });
}

export default function HeartRateZoneCalculatorPage() {
  const [age, setAge] = useState<string>("");
  const [restingHR, setRestingHR] = useState<string>("");
  const [gender, setGender] = useState<Gender>("male");
  const [formula, setFormula] = useState<Formula>("standard");
  const [method, setMethod] = useState<Method>("percentage");
  const [maxHR, setMaxHR] = useState<number | null>(null);
  const [zones, setZones] = useState<ZoneInfo[] | null>(null);
  const [error, setError] = useState<string>("");

  function handleCalculate() {
    setError("");
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      setError("Please enter a valid age between 1 and 120.");
      return;
    }

    let rhr = 0;
    if (method === "karvonen") {
      rhr = parseInt(restingHR);
      if (isNaN(rhr) || rhr < 30 || rhr > 120) {
        setError("Please enter a resting heart rate between 30 and 120 BPM for the Karvonen method.");
        return;
      }
    }

    const computedMaxHR = calculateMaxHR(ageNum, gender, formula);
    setMaxHR(computedMaxHR);

    const computedZones = calculateZones(computedMaxHR, rhr, method);
    setZones(computedZones);
  }

  function getGoalZones() {
    if (!zones) return null;
    return [
      {
        goal: "Weight Loss",
        zones: "Zone 2 & Zone 3",
        range: `${zones[1].lowBpm}-${zones[2].highBpm} BPM`,
        explanation: "Longer sessions in Zone 2-3 burn the most total calories. While Zone 2 burns a higher percentage of fat, Zone 3 burns more total calories per minute.",
      },
      {
        goal: "Marathon / Endurance Training",
        zones: "Zone 2 & Zone 3",
        range: `${zones[1].lowBpm}-${zones[2].highBpm} BPM`,
        explanation: "Most long runs should be in Zone 2. Tempo runs and marathon-pace efforts fall in Zone 3. Build your aerobic base before adding intensity.",
      },
      {
        goal: "HIIT / Interval Training",
        zones: "Zone 4 & Zone 5",
        range: `${zones[3].lowBpm}-${zones[4].highBpm} BPM`,
        explanation: "Work intervals push into Zone 4-5 for 20-60 seconds, with recovery in Zone 1-2. This maximizes calorie burn and metabolic adaptation.",
      },
    ];
  }

  // Visual bar width based on max BPM range
  function getBarWidth(zone: ZoneInfo): string {
    if (!maxHR) return "0%";
    const range = zone.highBpm - zone.lowBpm;
    const totalRange = maxHR - (zones ? zones[0].lowBpm : 0);
    const pct = Math.max(15, (range / totalRange) * 100);
    return `${Math.min(100, pct)}%`;
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/heart-rate-zone-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/heart-rate-zone-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>Heart Rate Zone Calculator</h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your heart rate training zones for fat burn, cardio, and performance. Choose from multiple max HR formulas and methods.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Card */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Your Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {/* Age */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Age *</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 30"
                className="input-field w-full"
                min={1}
                max={120}
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="input-field w-full"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            {/* Max HR Formula */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Max HR Formula</label>
              <select
                value={formula}
                onChange={(e) => setFormula(e.target.value as Formula)}
                className="input-field w-full"
              >
                <option value="standard">Standard (220 - age)</option>
                <option value="tanaka">Tanaka (208 - 0.7 x age)</option>
                <option value="gulati">Gulati - Women (206 - 0.88 x age)</option>
              </select>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                {formula === "standard" && "Most widely used formula. Simple and universal."}
                {formula === "tanaka" && "More accurate for older adults. Research-backed."}
                {formula === "gulati" && "Designed specifically for women. Falls back to Tanaka for men."}
              </p>
            </div>

            {/* Calculation Method */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Calculation Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as Method)}
                className="input-field w-full"
              >
                <option value="percentage">Percentage of Max HR</option>
                <option value="karvonen">Karvonen (Heart Rate Reserve)</option>
              </select>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                {method === "percentage" && "Simple method using percentage of maximum heart rate."}
                {method === "karvonen" && "More accurate method that accounts for your resting heart rate."}
              </p>
            </div>

            {/* Resting HR (shown for Karvonen) */}
            {method === "karvonen" && (
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Resting Heart Rate (BPM) *</label>
                <input
                  type="number"
                  value={restingHR}
                  onChange={(e) => setRestingHR(e.target.value)}
                  placeholder="e.g. 65"
                  className="input-field w-full"
                  min={30}
                  max={120}
                />
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  Measure first thing in the morning before getting out of bed. Average is 60-80 BPM for adults.
                </p>
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-600 mb-4">{error}</p>
          )}

          <button onClick={handleCalculate} className="btn-primary">
            Calculate Heart Rate Zones
          </button>
        </div>

        {/* Results */}
        {zones && maxHR && (
          <>
            {/* Max HR Result */}
            <div className="result-card mb-6 text-center p-6">
              <p className="text-sm font-medium mb-1" style={{ color: "var(--muted)" }}>Your Estimated Maximum Heart Rate</p>
              <p className="text-5xl font-extrabold mb-1" style={{ color: "var(--foreground)" }}>{maxHR} <span className="text-xl font-normal">BPM</span></p>
              <p className="text-xs" style={{ color: "var(--muted)" }}>
                Formula: {formula === "standard" ? "220 - age" : formula === "tanaka" ? "208 - (0.7 x age)" : "206 - (0.88 x age)"} | Method: {method === "karvonen" ? "Karvonen (Heart Rate Reserve)" : "Percentage of Max HR"}
              </p>
            </div>

            {/* Visual Zone Bar Chart */}
            <div className="tool-card mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Your 5 Heart Rate Zones</h2>
              <div className="space-y-3">
                {zones.map((zone) => (
                  <div key={zone.zone} className="flex items-center gap-3">
                    <span className="text-sm font-bold w-6 shrink-0" style={{ color: zone.color }}>Z{zone.zone}</span>
                    <div className="flex-1">
                      <div
                        className="rounded-lg px-3 py-2 flex justify-between items-center text-sm font-semibold"
                        style={{
                          background: zone.bgColor,
                          border: `2px solid ${zone.borderColor}`,
                          color: zone.color,
                          width: getBarWidth(zone),
                          minWidth: "180px",
                        }}
                      >
                        <span>{zone.name}</span>
                        <span className="whitespace-nowrap ml-2">{zone.lowBpm}-{zone.highBpm} BPM</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>
                * BPM ranges shown. Zone widths are proportional to heart rate range.
              </p>
            </div>

            {/* Detailed Zone Cards */}
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>Zone Details</h2>
              <div className="space-y-4">
                {zones.map((zone) => (
                  <div
                    key={zone.zone}
                    className="result-card p-5"
                    style={{
                      borderLeft: `4px solid ${zone.borderColor}`,
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <span
                        className="inline-block text-xs font-bold px-2 py-1 rounded-full text-white"
                        style={{ background: zone.color }}
                      >
                        Zone {zone.zone}
                      </span>
                      <h3 className="text-lg font-bold" style={{ color: zone.color }}>{zone.name}</h3>
                      <span className="text-sm font-semibold ml-auto" style={{ color: zone.color }}>
                        {zone.lowBpm}-{zone.highBpm} BPM ({zone.lowPct}-{zone.highPct}% MHR)
                      </span>
                    </div>
                    <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>{zone.description}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="font-semibold" style={{ color: "var(--foreground)" }}>Activities: </span>
                        <span style={{ color: "var(--muted)" }}>{zone.activities}</span>
                      </div>
                      <div>
                        <span className="font-semibold" style={{ color: "var(--foreground)" }}>Benefits: </span>
                        <span style={{ color: "var(--muted)" }}>{zone.benefits}</span>
                      </div>
                      <div>
                        <span className="font-semibold" style={{ color: "var(--foreground)" }}>Recommended Duration: </span>
                        <span style={{ color: "var(--muted)" }}>{zone.duration}</span>
                      </div>
                      <div>
                        <span className="font-semibold" style={{ color: "var(--foreground)" }}>Est. Calories/Hour: </span>
                        <span style={{ color: "var(--muted)" }}>{zone.caloriesPerHour} kcal</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Fat Burning Zone Myth */}
            <div className="tool-card mb-8" style={{ borderLeft: "4px solid #fde047" }}>
              <h2 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>
                The Fat Burning Zone: Myth vs. Reality
              </h2>
              <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>
                Zone 2 ({zones[1].lowBpm}-{zones[1].highBpm} BPM for you) is often called the &quot;fat burning zone&quot; because
                your body uses a higher <strong>percentage</strong> of fat as fuel at lower intensities. At around 60-70% of max
                HR, roughly 60% of calories come from fat oxidation compared to only 35-40% at higher intensities.
              </p>
              <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>
                However, the <strong>total calories burned per minute</strong> is significantly higher in Zones 3-4. A 30-minute
                Zone 3 run might burn 350 kcal (140 from fat), while 30 minutes in Zone 2 might burn 200 kcal (120 from fat).
                You burn almost the same fat but far more total calories at higher intensity.
              </p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                <strong>The takeaway:</strong> For fat loss, total calorie expenditure matters more than the fuel mix. Zone 2
                is excellent for beginners and long sessions because it is sustainable and builds endurance. For maximum calorie
                burn in less time, mix Zone 2 with Zone 3-4 intervals. The best zone is the one you can sustain consistently
                as part of your routine.
              </p>
            </div>

            {/* Target HR by Goal */}
            <div className="tool-card mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Target Heart Rate by Training Goal</h2>
              <div className="space-y-4">
                {getGoalZones()?.map((goal) => (
                  <div key={goal.goal} className="result-card">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="font-bold" style={{ color: "var(--foreground)" }}>{goal.goal}</h3>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[var(--muted-bg)]" style={{ color: "var(--muted)" }}>
                        {goal.zones} | {goal.range}
                      </span>
                    </div>
                    <p className="text-sm" style={{ color: "var(--muted)" }}>{goal.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Formulas Table */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Max Heart Rate Formulas Compared</h2>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[var(--muted-bg)]">
                <th className="border border-[var(--card-border)] px-3 py-2 text-left">Formula</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-left">Equation</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-left">Best For</th>
              </tr>
            </thead>
            <tbody>
              <tr className="hover:bg-[var(--muted-bg)]">
                <td className="border border-[var(--card-border)] px-3 py-2 font-semibold">Standard (Fox)</td>
                <td className="border border-[var(--card-border)] px-3 py-2">220 - age</td>
                <td className="border border-[var(--card-border)] px-3 py-2">General use, quick estimate</td>
              </tr>
              <tr className="hover:bg-[var(--muted-bg)]">
                <td className="border border-[var(--card-border)] px-3 py-2 font-semibold">Tanaka</td>
                <td className="border border-[var(--card-border)] px-3 py-2">208 - (0.7 x age)</td>
                <td className="border border-[var(--card-border)] px-3 py-2">More accurate for older adults, research-backed meta-analysis</td>
              </tr>
              <tr className="hover:bg-[var(--muted-bg)]">
                <td className="border border-[var(--card-border)] px-3 py-2 font-semibold">Gulati</td>
                <td className="border border-[var(--card-border)] px-3 py-2">206 - (0.88 x age)</td>
                <td className="border border-[var(--card-border)] px-3 py-2">Women specifically, accounts for gender differences</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
            Note: All formulas are estimates. Actual max HR can vary by 10-15 BPM. For the most accurate result, consider a lab-based VO2 max test.
          </p>
        </div>

        {/* Karvonen vs Percentage */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Percentage of Max HR vs. Karvonen Method</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="result-card">
              <h3 className="font-semibold mb-2" style={{ color: "var(--foreground)" }}>Percentage of Max HR</h3>
              <p className="text-sm mb-2" style={{ color: "var(--muted)" }}>
                <strong>Formula:</strong> Target HR = Max HR x % Intensity
              </p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Simple and widely used. Does not account for fitness level. Best for quick estimates and beginners who do not know their resting HR.
              </p>
            </div>
            <div className="result-card">
              <h3 className="font-semibold mb-2" style={{ color: "var(--foreground)" }}>Karvonen Method (HRR)</h3>
              <p className="text-sm mb-2" style={{ color: "var(--muted)" }}>
                <strong>Formula:</strong> Target HR = ((Max HR - Resting HR) x %) + Resting HR
              </p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Uses Heart Rate Reserve (HRR) for more personalized zones. Accounts for your fitness level through resting HR. Preferred by coaches and athletes.
              </p>
            </div>
          </div>
        </div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>How Does the Heart Rate Zone Calculator Work?</h2>
          <p>
            This heart rate zone calculator determines your five heart rate training zones based on your estimated maximum
            heart rate (MHR). It supports three proven formulas for estimating max heart rate: the standard 220-age formula
            (Fox et al.), the Tanaka formula (208 - 0.7 x age) which is more accurate for older adults based on a large
            meta-analysis, and the Gulati formula (206 - 0.88 x age) designed specifically for women. You can choose between
            the simple percentage-of-max-HR method or the more advanced <strong>Karvonen method</strong>, which uses your
            resting heart rate to calculate heart rate reserve for more personalized and accurate training zones.
          </p>

          <h2>Understanding the Five Heart Rate Training Zones</h2>
          <p>
            Heart rate training zones divide your effort levels into five distinct ranges, each with specific physiological
            adaptations and benefits. <strong>Zone 1 (50-60% MHR)</strong> is the recovery zone, ideal for warm-ups and
            active recovery days. <strong>Zone 2 (60-70% MHR)</strong> is the aerobic endurance zone where fat oxidation
            is highest as a percentage of fuel -- this is where you build your aerobic base. <strong>Zone 3 (70-80% MHR)</strong>
            is the cardio zone that strengthens your heart and lungs and improves oxygen delivery to muscles.
            <strong> Zone 4 (80-90% MHR)</strong> pushes your anaerobic threshold, building speed, power, and lactate
            tolerance. <strong>Zone 5 (90-100% MHR)</strong> is the VO2 max zone for maximum performance -- only
            sustainable for short sprints and intervals.
          </p>

          <h2>What Is the Fat Burning Heart Rate Zone?</h2>
          <p>
            The fat burning zone (Zone 2) is the intensity range where your body derives the highest <strong>percentage</strong>
            of energy from fat oxidation, typically around 60-70% of your maximum heart rate. At this intensity, approximately
            60% of the calories you burn come from fat stores. However, this does not mean Zone 2 is the best zone for
            losing body fat. Higher intensity zones (3-4) burn significantly more <strong>total calories</strong> per minute,
            and total energy expenditure is what matters most for fat loss. Zone 2 is valuable because it is sustainable
            for longer periods, builds your aerobic foundation, and can be maintained daily without excessive fatigue.
            For optimal fat loss, combine Zone 2 endurance sessions with Zone 3-4 intervals throughout your week.
          </p>

          <h2>How to Measure Your Resting Heart Rate</h2>
          <p>
            For the most accurate Karvonen zone calculations, measure your resting heart rate (RHR) first thing in the
            morning before getting out of bed. Place your index and middle finger on your wrist (radial artery) or neck
            (carotid artery) and count the beats for 60 seconds. Alternatively, use a fitness tracker or smartwatch.
            Average RHR for adults ranges from 60-100 BPM, with trained athletes often having RHR as low as 40-50 BPM.
            A lower resting heart rate generally indicates better cardiovascular fitness. Measure on 3-5 different mornings
            and take the average for the most reliable result.
          </p>

          <h2>Why Heart Rate Zone Training Matters</h2>
          <p>
            Training in specific heart rate zones ensures you are working at the right intensity to achieve your goals --
            whether that is building endurance for a marathon, improving cardiovascular health, or maximizing calorie burn
            for weight loss. Without zone-based training, many people make the mistake of training too hard on easy days
            and too easy on hard days, which leads to slow progress, overtraining, and injury. The <strong>80/20 rule</strong>
            used by elite endurance athletes recommends spending 80% of training time in Zones 1-2 (easy) and only 20% in
            Zones 4-5 (hard). This polarized approach produces the best cardiovascular adaptations over time and reduces
            injury risk. Use this calculator to find your personalized zones and train smarter, not just harder.
          </p>

          <h2>Calories Burned Per Heart Rate Zone</h2>
          <p>
            Calorie burn varies significantly across heart rate zones. Zone 1 burns approximately 200-350 calories per hour,
            suitable for recovery sessions. Zone 2 burns 350-500 calories per hour during brisk walking or easy jogging.
            Zone 3 increases to 500-700 calories per hour with moderate running or cycling. Zone 4 reaches 700-900 calories
            per hour during tempo runs and intense intervals. Zone 5 can exceed 900-1200 calories per hour during all-out
            sprints, though it can only be sustained for short bursts. These estimates depend on body weight, fitness level,
            exercise type, and individual metabolism. Heart rate monitors and fitness trackers can provide more personalized
            calorie estimates during your workouts.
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
            name: "Heart Rate Zone Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/heart-rate-zone-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
