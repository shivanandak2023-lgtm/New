"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Water Intake Calculator - Daily Hydration Calculator",
  description:
    "Free water intake calculator to find how much water you should drink daily. Calculate based on weight, activity level, and climate with an interactive glass tracker and reminder schedule.",
  keywords:
    "water intake calculator, how much water should I drink, daily water intake calculator, hydration calculator, water calculator by weight",
};

type WeightUnit = "kg" | "lbs";
type ActivityLevel = "sedentary" | "light" | "moderate" | "heavy" | "athlete";
type Climate = "temperate" | "hot" | "cold";

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "Sedentary (desk job, no exercise)",
  light: "Light exercise (1-2 days/week)",
  moderate: "Moderate exercise (3-5 days/week)",
  heavy: "Heavy exercise (6-7 days/week)",
  athlete: "Athlete (intense daily training)",
};

const ACTIVITY_EXTRA_ML: Record<ActivityLevel, number> = {
  sedentary: 0,
  light: 500,
  moderate: 1000,
  heavy: 1500,
  athlete: 2000,
};

const CLIMATE_LABELS: Record<Climate, string> = {
  temperate: "Temperate",
  hot: "Hot / Humid",
  cold: "Cold / Dry",
};

const REMINDER_TIMES = ["7:00 AM", "9:00 AM", "11:00 AM", "1:00 PM", "3:00 PM", "5:00 PM", "7:00 PM", "9:00 PM"];

const DEHYDRATION_SIGNS = [
  { sign: "Dark yellow urine", icon: "🟡", detail: "Pale straw color means well-hydrated; dark yellow or amber signals dehydration" },
  { sign: "Headache", icon: "🤕", detail: "Dehydration reduces blood volume, causing headaches and dizziness" },
  { sign: "Fatigue and low energy", icon: "😴", detail: "Even mild dehydration (1-2%) can impair energy levels and cognitive function" },
  { sign: "Dry mouth and lips", icon: "👄", detail: "Saliva production decreases when fluid levels drop" },
  { sign: "Muscle cramps", icon: "💪", detail: "Electrolyte imbalances from dehydration cause muscle cramping" },
  { sign: "Dizziness", icon: "😵", detail: "Reduced blood pressure from low fluid volume can make you light-headed" },
];

const HYDRATION_SOURCES = [
  { name: "Water", percent: "100%", icon: "💧" },
  { name: "Herbal tea", percent: "~99%", icon: "🍵" },
  { name: "Coffee (moderate)", percent: "~98%", icon: "☕" },
  { name: "Milk", percent: "~87%", icon: "🥛" },
  { name: "Watermelon", percent: "~92%", icon: "🍉" },
  { name: "Cucumber", percent: "~96%", icon: "🥒" },
  { name: "Oranges", percent: "~87%", icon: "🍊" },
  { name: "Strawberries", percent: "~91%", icon: "🍓" },
];

interface Results {
  totalMl: number;
  litres: number;
  glasses: number;
  bottles: number;
  flOz: number;
}

export default function WaterIntakeCalculatorPage() {
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("kg");
  const [weight, setWeight] = useState<string>("70");
  const [activity, setActivity] = useState<ActivityLevel>("moderate");
  const [climate, setClimate] = useState<Climate>("temperate");
  const [isPregnant, setIsPregnant] = useState(false);
  const [isBreastfeeding, setIsBreastfeeding] = useState(false);
  const [result, setResult] = useState<Results | null>(null);
  const [glassTracker, setGlassTracker] = useState<boolean[]>(Array(8).fill(false));

  function calculate() {
    const w = parseFloat(weight);
    if (!w || w <= 0) return;

    // Convert to kg if needed
    const weightKg = weightUnit === "kg" ? w : w * 0.453592;

    // Base: weight(kg) x 0.033 = litres/day
    let totalMl = weightKg * 0.033 * 1000;

    // Activity adjustment
    totalMl += ACTIVITY_EXTRA_ML[activity];

    // Climate adjustment
    if (climate === "hot") totalMl += 500;

    // Pregnancy / breastfeeding
    if (isPregnant) totalMl += 300;
    if (isBreastfeeding) totalMl += 700;

    const litres = totalMl / 1000;

    setResult({
      totalMl: Math.round(totalMl),
      litres: Math.round(litres * 10) / 10,
      glasses: Math.ceil(totalMl / 250),
      bottles: Math.round((totalMl / 500) * 10) / 10,
      flOz: Math.round(totalMl * 0.033814 * 10) / 10,
    });

    // Reset glass tracker to match recommended glasses
    setGlassTracker(Array(8).fill(false));
  }

  function toggleGlass(index: number) {
    setGlassTracker((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  }

  const glassesDrunk = glassTracker.filter(Boolean).length;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/water-intake-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>Water Intake Calculator</h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate how much water you should drink daily based on your weight, activity level, and climate. Track your hydration with the interactive glass tracker below.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Form */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                min="1"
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

            {/* Climate */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Climate</label>
              <div className="flex gap-2">
                {(Object.keys(CLIMATE_LABELS) as Climate[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setClimate(key)}
                    className={`flex-1 px-3 py-2 rounded text-sm font-medium ${climate === key ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
                  >
                    {CLIMATE_LABELS[key]}
                  </button>
                ))}
              </div>
            </div>

            {/* Pregnancy / Breastfeeding */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Special Conditions</label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPregnant}
                    onChange={(e) => setIsPregnant(e.target.checked)}
                    className="w-4 h-4 rounded accent-[var(--primary)]"
                  />
                  <span className="text-sm" style={{ color: "var(--foreground)" }}>Pregnant (+300ml)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBreastfeeding}
                    onChange={(e) => setIsBreastfeeding(e.target.checked)}
                    className="w-4 h-4 rounded accent-[var(--primary)]"
                  />
                  <span className="text-sm" style={{ color: "var(--foreground)" }}>Breastfeeding (+700ml)</span>
                </label>
              </div>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Water Intake
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="mb-8">
            {/* Primary Results */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center" style={{ borderLeft: "4px solid #3b82f6" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Litres / Day</p>
                <p className="text-2xl font-bold" style={{ color: "#3b82f6" }}>{result.litres}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>litres</p>
              </div>
              <div className="result-card text-center" style={{ borderLeft: "4px solid #22c55e" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Glasses (250ml)</p>
                <p className="text-2xl font-bold" style={{ color: "#22c55e" }}>{result.glasses}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>glasses</p>
              </div>
              <div className="result-card text-center" style={{ borderLeft: "4px solid #8b5cf6" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Bottles (500ml)</p>
                <p className="text-2xl font-bold" style={{ color: "#8b5cf6" }}>{result.bottles}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>bottles</p>
              </div>
              <div className="result-card text-center" style={{ borderLeft: "4px solid #f59e0b" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Fluid Ounces</p>
                <p className="text-2xl font-bold" style={{ color: "#f59e0b" }}>{result.flOz}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>fl oz</p>
              </div>
            </div>

            {/* Interactive Glass Tracker */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-2" style={{ color: "var(--foreground)" }}>Daily Water Tracker</h2>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                Click a glass to mark it as drunk. Goal: {result.glasses} glasses today. You have had {glassesDrunk} of 8 so far.
              </p>
              <div className="flex flex-wrap gap-3 justify-center mb-4">
                {glassTracker.map((drunk, i) => (
                  <button
                    key={i}
                    onClick={() => toggleGlass(i)}
                    className="flex flex-col items-center gap-1 transition-transform hover:scale-110"
                    title={drunk ? "Click to unmark" : "Click to mark as drunk"}
                  >
                    <div
                      className="w-14 h-16 rounded-b-xl rounded-t-sm border-2 flex items-end justify-center overflow-hidden transition-colors relative"
                      style={{
                        borderColor: drunk ? "#3b82f6" : "var(--border)",
                        background: drunk ? "linear-gradient(to top, #3b82f6 80%, #93c5fd 100%)" : "var(--card-bg, white)",
                      }}
                    >
                      {!drunk && (
                        <div
                          className="absolute inset-0 flex items-center justify-center text-2xl opacity-30"
                        >
                          💧
                        </div>
                      )}
                      {drunk && (
                        <div className="absolute inset-0 flex items-center justify-center text-white text-lg font-bold">
                          ✓
                        </div>
                      )}
                    </div>
                    <span className="text-xs font-medium" style={{ color: drunk ? "#3b82f6" : "var(--muted)" }}>
                      #{i + 1}
                    </span>
                  </button>
                ))}
              </div>
              {/* Progress Bar */}
              <div className="w-full bg-[var(--muted-bg)] rounded-full h-3 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(glassesDrunk / 8) * 100}%`,
                    background: glassesDrunk >= 8 ? "#22c55e" : "#3b82f6",
                  }}
                />
              </div>
              <p className="text-xs text-center mt-2" style={{ color: "var(--muted)" }}>
                {glassesDrunk >= 8 ? "Great job! You have reached your 8-glass daily goal!" : `${8 - glassesDrunk} more glass${8 - glassesDrunk !== 1 ? "es" : ""} to reach 8 glasses`}
              </p>
            </div>

            {/* Reminder Schedule */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-2" style={{ color: "var(--foreground)" }}>Hydration Reminder Schedule</h2>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                Spread your water intake throughout the day for best results. Drink a glass at each of these times:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {REMINDER_TIMES.map((time, i) => (
                  <div
                    key={time}
                    className="result-card text-center py-3"
                    style={{ borderLeft: `3px solid ${glassTracker[i] ? "#22c55e" : "#3b82f6"}` }}
                  >
                    <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Glass #{i + 1}</p>
                    <p className="font-bold text-sm" style={{ color: "var(--foreground)" }}>{time}</p>
                    <p className="text-xs mt-1" style={{ color: glassTracker[i] ? "#22c55e" : "var(--muted)" }}>
                      {glassTracker[i] ? "Done" : "250ml"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Dehydration Signs */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Signs of Dehydration</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEHYDRATION_SIGNS.map((item) => (
                  <div key={item.sign} className="result-card flex items-start gap-3">
                    <span className="text-2xl flex-shrink-0">{item.icon}</span>
                    <div>
                      <p className="font-medium text-sm" style={{ color: "var(--foreground)" }}>{item.sign}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* What Counts Toward Hydration */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>What Counts Toward Your Daily Intake</h2>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                Plain water is the best choice, but other beverages and high-water-content foods also contribute to your daily hydration:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {HYDRATION_SOURCES.map((source) => (
                  <div key={source.name} className="result-card text-center py-3">
                    <span className="text-2xl">{source.icon}</span>
                    <p className="font-medium text-sm mt-1" style={{ color: "var(--foreground)" }}>{source.name}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>{source.percent} water</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hydration Tips */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Hydration Tips</h2>
              <div className="space-y-3">
                {[
                  { tip: "Start your day with a glass of water", detail: "Drink 250ml right after waking up to kickstart your metabolism and rehydrate after sleep." },
                  { tip: "Carry a reusable water bottle", detail: "Keep a 500ml or 1-litre bottle at your desk to track intake visually throughout the day." },
                  { tip: "Drink before meals", detail: "Having a glass of water 30 minutes before meals aids digestion and helps control appetite." },
                  { tip: "Set reminders on your phone", detail: "Use alarms every 2 hours as a nudge if you tend to forget about drinking water." },
                  { tip: "Flavor your water naturally", detail: "Add lemon, cucumber, mint, or berries to make plain water more appealing if you find it bland." },
                  { tip: "Eat water-rich foods", detail: "Fruits and vegetables like watermelon, cucumber, and oranges can contribute up to 20% of your daily intake." },
                  { tip: "Monitor your urine color", detail: "Pale straw or light yellow means you are well-hydrated. Dark yellow means you need more water." },
                  { tip: "Drink extra when exercising", detail: "Consume 500ml of water for every 30 minutes of moderate to intense physical activity." },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="text-[var(--primary)] font-bold text-lg flex-shrink-0">{i + 1}.</span>
                    <div>
                      <p className="font-medium text-sm" style={{ color: "var(--foreground)" }}>{item.tip}</p>
                      <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>How Does the Water Intake Calculator Work?</h2>
          <p>
            This water intake calculator uses a scientifically backed formula to estimate how much water you should drink each day. The base calculation multiplies your body weight in kilograms by 0.033 to arrive at a baseline in litres per day. For example, a person weighing 70 kg needs approximately 2.3 litres of water daily just to maintain basic hydration. The calculator then adjusts this baseline upward based on your activity level, climate, and special conditions such as pregnancy or breastfeeding.
          </p>

          <h2>How Much Water Should I Drink a Day?</h2>
          <p>
            The general recommendation of "8 glasses a day" (about 2 litres) is a simplified guideline. In reality, your optimal water intake depends on several personal factors. Body weight is the strongest predictor of water needs because larger bodies have more cells requiring hydration, greater blood volume to maintain, and higher metabolic rates generating more waste products that kidneys must flush out. Activity level matters because physical exercise causes fluid loss through sweat, with the average person losing 500ml to 1 litre of sweat per hour of moderate exercise. Hot and humid climates increase perspiration and insensible water loss through breathing, adding roughly 500ml to your daily requirement. During pregnancy, your body needs extra fluid to support amniotic fluid production and increased blood volume, while breastfeeding mothers require additional water to produce breast milk, which is approximately 87% water.
          </p>

          <h2>The Science Behind Water Needs</h2>
          <p>
            The human body is approximately 60% water by weight. Water plays essential roles in virtually every bodily function. It regulates body temperature through perspiration and respiration, transports nutrients and oxygen to cells via the bloodstream, cushions joints and protects sensitive tissues, aids in digestion and nutrient absorption, and flushes waste products through the kidneys and urinary system. The Institute of Medicine recommends approximately 3.7 litres of total water intake per day for adult men and 2.7 litres for adult women, including water from all beverages and food sources. Roughly 20% of daily fluid intake typically comes from food, especially fruits and vegetables with high water content.
          </p>

          <h2>Water Intake During Exercise</h2>
          <p>
            Proper hydration during exercise is critical for performance and safety. The American College of Sports Medicine recommends drinking 500ml of water about 2 hours before exercise, 200-300ml every 15-20 minutes during exercise, and 500-700ml for every 0.5 kg of body weight lost through sweat after exercise. During intense physical activity lasting more than 60 minutes, sports drinks containing electrolytes can help replace sodium, potassium, and other minerals lost through perspiration. Athletes and those engaged in heavy exercise should monitor their hydration status by weighing themselves before and after workouts. A loss of more than 2% of body weight through sweat indicates significant dehydration that can impair physical performance by up to 25%.
          </p>

          <h2>Signs You Are Not Drinking Enough Water</h2>
          <p>
            Dehydration can range from mild to severe and manifests through various symptoms. The earliest and most reliable indicator is urine color: pale straw or light yellow indicates adequate hydration, while dark yellow or amber signals that you need to drink more water. Other common signs include persistent headaches, fatigue and difficulty concentrating, dry mouth and cracked lips, dizziness when standing up, and muscle cramps during or after exercise. Chronic mild dehydration, which affects an estimated 75% of Americans, has been linked to kidney stones, urinary tract infections, constipation, and reduced cognitive performance. Severe dehydration is a medical emergency that can cause rapid heartbeat, sunken eyes, confusion, and loss of consciousness.
          </p>

          <h2>Tips for Staying Hydrated</h2>
          <p>
            Building consistent hydration habits is easier with a few practical strategies. Start each morning with a glass of water to replenish fluids lost during sleep. Keep a reusable water bottle at your desk and refill it throughout the day. Set reminders on your phone every 2 hours if you frequently forget to drink. Eat water-rich foods like watermelon (92% water), cucumber (96% water), strawberries (91% water), and oranges (87% water). Drink a glass of water before each meal, which also helps with appetite control and digestion. If you find plain water boring, infuse it with lemon, lime, cucumber slices, or fresh mint for natural flavor without added sugar. Herbal teas and decaffeinated beverages also count toward your daily intake. While caffeinated drinks like coffee and tea have a mild diuretic effect, research shows they still contribute a net positive amount of fluid to your hydration status when consumed in moderate amounts.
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
            name: "Water Intake Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/water-intake-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
