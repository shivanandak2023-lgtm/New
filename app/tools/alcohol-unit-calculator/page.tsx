"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Alcohol Unit Calculator - UK Units & Calorie Counter",
  description:
    "Calculate UK alcohol units and calories for any drink. Track your session total against NHS weekly guidelines of 14 units. Free online alcohol unit calculator.",
  keywords:
    "alcohol unit calculator, uk alcohol units, drink calculator, how many units in, alcohol calorie calculator, units of alcohol calculator, nhs alcohol units, weekly alcohol limit",
};

interface Drink {
  id: number;
  name: string;
  volumeMl: number;
  abv: number;
  quantity: number;
  units: number;
  calories: number;
}

const PRESET_DRINKS = [
  { name: "Pint of beer", volumeMl: 568, abv: 4 },
  { name: "Pint of cider", volumeMl: 568, abv: 4.5 },
  { name: "Glass of wine (175ml)", volumeMl: 175, abv: 13 },
  { name: "Large wine (250ml)", volumeMl: 250, abv: 13 },
  { name: "Single spirit (25ml)", volumeMl: 25, abv: 40 },
  { name: "Double spirit (50ml)", volumeMl: 50, abv: 40 },
  { name: "Bottle of beer (330ml)", volumeMl: 330, abv: 5 },
  { name: "Can of lager (440ml)", volumeMl: 440, abv: 4.5 },
];

const WEEKLY_LIMIT = 14;

function calculateUnits(volumeMl: number, abv: number): number {
  return (volumeMl * abv) / 1000;
}

function calculateCalories(units: number, abv: number): number {
  // Approx 56 calories per unit of pure alcohol, with adjustments:
  // Beer/cider have extra carb calories (~15% more)
  // Wine is roughly standard
  // Spirits are close to pure alcohol calories
  const baseCal = units * 56;
  if (abv <= 6) return Math.round(baseCal * 1.5); // Beer/cider: extra carbs and sugars
  if (abv <= 15) return Math.round(baseCal * 1.25); // Wine: some residual sugars
  return Math.round(baseCal); // Spirits: mostly just alcohol calories
}

function getTrafficLight(totalUnits: number): {
  color: string;
  bg: string;
  border: string;
  label: string;
} {
  if (totalUnits < WEEKLY_LIMIT) {
    return { color: "text-green-700", bg: "#f0fdf4", border: "#bbf7d0", label: "Within guidelines" };
  }
  if (totalUnits <= 21) {
    return { color: "text-amber-700", bg: "#fffbeb", border: "#fde68a", label: "Increasing risk" };
  }
  return { color: "text-red-700", bg: "#fef2f2", border: "#fecaca", label: "High risk" };
}

let nextId = 1;

export default function AlcoholUnitCalculatorPage() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [customVolume, setCustomVolume] = useState("330");
  const [customAbv, setCustomAbv] = useState("5");
  const [customQuantity, setCustomQuantity] = useState("1");
  const [customName, setCustomName] = useState("");

  const addPresetDrink = (preset: (typeof PRESET_DRINKS)[number]) => {
    const units = calculateUnits(preset.volumeMl, preset.abv);
    const calories = calculateCalories(units, preset.abv);
    setDrinks((prev) => [
      ...prev,
      {
        id: nextId++,
        name: preset.name,
        volumeMl: preset.volumeMl,
        abv: preset.abv,
        quantity: 1,
        units,
        calories,
      },
    ]);
  };

  const addCustomDrink = () => {
    const vol = parseFloat(customVolume) || 0;
    const abv = parseFloat(customAbv) || 0;
    const qty = parseInt(customQuantity) || 1;
    if (vol <= 0 || abv <= 0) return;
    const units = calculateUnits(vol, abv) * qty;
    const calories = calculateCalories(units, abv);
    setDrinks((prev) => [
      ...prev,
      {
        id: nextId++,
        name: customName || `Custom drink (${vol}ml, ${abv}%)`,
        volumeMl: vol,
        abv,
        quantity: qty,
        units,
        calories,
      },
    ]);
  };

  const removeDrink = (id: number) => {
    setDrinks((prev) => prev.filter((d) => d.id !== id));
  };

  const clearAll = () => {
    setDrinks([]);
  };

  const totalUnits = drinks.reduce((sum, d) => sum + d.units, 0);
  const totalCalories = drinks.reduce((sum, d) => sum + d.calories, 0);
  const percentOfLimit = (totalUnits / WEEKLY_LIMIT) * 100;
  const timeToSober = Math.ceil(totalUnits); // 1 unit approx 1 hour
  const traffic = getTrafficLight(totalUnits);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/alcohol-unit-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/alcohol-unit-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          UK Alcohol Unit Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate how many UK alcohol units are in your drinks. Track your session total against the NHS low-risk guideline of 14 units per week.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Quick Add Preset Drinks */}
        <div className="tool-card mb-6">
          <h2 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>Quick Add Common Drinks</h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            Tap a drink to add it to your session.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PRESET_DRINKS.map((preset) => {
              const units = calculateUnits(preset.volumeMl, preset.abv);
              return (
                <button
                  key={preset.name}
                  onClick={() => addPresetDrink(preset)}
                  className="btn-primary text-sm py-2 px-3 text-center"
                >
                  <span className="block font-medium">{preset.name}</span>
                  <span className="block text-xs opacity-80">
                    {preset.volumeMl}ml, {preset.abv}% = {units.toFixed(1)} units
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Drink Input */}
        <div className="tool-card mb-6">
          <h2 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>Add a Custom Drink</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Name (optional)
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="input-field"
                placeholder="e.g. Craft IPA"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Volume (ml)
              </label>
              <input
                type="number"
                value={customVolume}
                onChange={(e) => setCustomVolume(e.target.value)}
                className="input-field"
                min="1"
                placeholder="330"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                ABV (%)
              </label>
              <input
                type="number"
                value={customAbv}
                onChange={(e) => setCustomAbv(e.target.value)}
                className="input-field"
                min="0.1"
                step="0.1"
                placeholder="5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Quantity
              </label>
              <input
                type="number"
                value={customQuantity}
                onChange={(e) => setCustomQuantity(e.target.value)}
                className="input-field"
                min="1"
                placeholder="1"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={addCustomDrink} className="btn-primary py-2 px-6">
              Add Custom Drink
            </button>
            {customVolume && customAbv && (
              <span className="text-sm" style={{ color: "var(--muted)" }}>
                = {(calculateUnits(parseFloat(customVolume) || 0, parseFloat(customAbv) || 0) * (parseInt(customQuantity) || 1)).toFixed(1)} units
              </span>
            )}
          </div>
        </div>

        {/* Session Summary */}
        {drinks.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div
                className="result-card text-center"
                style={{ background: traffic.bg, borderColor: traffic.border }}
              >
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Units</p>
                <p className={`text-3xl font-bold ${traffic.color}`}>{totalUnits.toFixed(1)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Calories</p>
                <p className="text-3xl font-bold" style={{ color: "var(--foreground)" }}>{totalCalories}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Weekly Limit Used</p>
                <p className={`text-3xl font-bold ${traffic.color}`}>{percentOfLimit.toFixed(0)}%</p>
              </div>
              <div
                className="result-card text-center"
                style={{ background: "#fefce8", borderColor: "#fef08a" }}
              >
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Time to Process</p>
                <p className="text-xl font-bold text-amber-700">
                  ~{timeToSober} {timeToSober === 1 ? "hour" : "hours"}
                </p>
              </div>
            </div>

            {/* Traffic Light Indicator */}
            <div
              className="result-card mb-6"
              style={{ background: traffic.bg, borderColor: traffic.border }}
            >
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div
                    className="w-5 h-5 rounded-full border-2"
                    style={{
                      backgroundColor: totalUnits < WEEKLY_LIMIT ? "#22c55e" : "#d1d5db",
                      borderColor: totalUnits < WEEKLY_LIMIT ? "#16a34a" : "#9ca3af",
                    }}
                  />
                  <div
                    className="w-5 h-5 rounded-full border-2"
                    style={{
                      backgroundColor: totalUnits >= WEEKLY_LIMIT && totalUnits <= 21 ? "#f59e0b" : "#d1d5db",
                      borderColor: totalUnits >= WEEKLY_LIMIT && totalUnits <= 21 ? "#d97706" : "#9ca3af",
                    }}
                  />
                  <div
                    className="w-5 h-5 rounded-full border-2"
                    style={{
                      backgroundColor: totalUnits > 21 ? "#ef4444" : "#d1d5db",
                      borderColor: totalUnits > 21 ? "#dc2626" : "#9ca3af",
                    }}
                  />
                </div>
                <div>
                  <p className={`font-bold ${traffic.color}`}>{traffic.label}</p>
                  <p className="text-sm" style={{ color: "var(--muted)" }}>
                    {totalUnits < WEEKLY_LIMIT
                      ? `You have ${(WEEKLY_LIMIT - totalUnits).toFixed(1)} units remaining within the NHS low-risk guideline of 14 units per week.`
                      : totalUnits <= 21
                        ? "You have exceeded the NHS low-risk guideline of 14 units per week. Consider reducing your intake."
                        : "You are significantly above the NHS guideline. Regularly drinking this much increases health risks considerably."}
                  </p>
                </div>
              </div>
            </div>

            {/* Weekly Limit Progress Bar */}
            <div className="tool-card mb-6">
              <h3 className="text-sm font-bold mb-2" style={{ color: "var(--foreground)" }}>
                NHS Weekly Limit: {totalUnits.toFixed(1)} / {WEEKLY_LIMIT} units
              </h3>
              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(percentOfLimit, 100)}%`,
                    backgroundColor:
                      totalUnits < WEEKLY_LIMIT
                        ? "#22c55e"
                        : totalUnits <= 21
                          ? "#f59e0b"
                          : "#ef4444",
                  }}
                />
              </div>
              {percentOfLimit > 100 && (
                <p className="text-xs mt-1 text-red-600 font-medium">
                  {(percentOfLimit - 100).toFixed(0)}% over the weekly limit
                </p>
              )}
            </div>

            {/* Drinks List */}
            <div className="tool-card mb-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold" style={{ color: "var(--foreground)" }}>Your Drinks</h2>
                <button
                  onClick={clearAll}
                  className="text-sm text-red-600 hover:text-red-800 font-medium"
                >
                  Clear All
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Drink</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Volume</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">ABV</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Qty</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Units</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Calories</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">Remove</th>
                    </tr>
                  </thead>
                  <tbody>
                    {drinks.map((drink) => (
                      <tr key={drink.id} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">{drink.name}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{drink.volumeMl}ml</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{drink.abv}%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{drink.quantity}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-medium">
                          {drink.units.toFixed(1)}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{drink.calories}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center">
                          <button
                            onClick={() => removeDrink(drink.id)}
                            className="text-red-500 hover:text-red-700 font-bold"
                            aria-label="Remove drink"
                          >
                            X
                          </button>
                        </td>
                      </tr>
                    ))}
                    <tr className="font-bold bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2" colSpan={4}>
                        Total ({drinks.length} {drinks.length === 1 ? "drink" : "drinks"})
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">
                        {totalUnits.toFixed(1)}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">
                        {totalCalories}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2" />
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Time to Sober Up */}
            <div
              className="result-card mb-6"
              style={{ background: "#fefce8", borderColor: "#fef08a" }}
            >
              <h3 className="font-bold text-amber-800 mb-1">Estimated Time to Process Alcohol</h3>
              <p className="text-sm text-amber-900">
                Your body processes alcohol at approximately <strong>1 unit per hour</strong>. Based on {totalUnits.toFixed(1)} units,
                it would take approximately <strong>{timeToSober} {timeToSober === 1 ? "hour" : "hours"}</strong> for
                your body to fully process this amount of alcohol. This is an average estimate and varies by individual.
              </p>
            </div>
          </>
        )}

        {drinks.length === 0 && (
          <div className="result-card mb-6 text-center py-8">
            <p className="text-lg font-medium" style={{ color: "var(--muted)" }}>
              Add a drink above to start tracking your units
            </p>
            <p className="text-sm mt-2" style={{ color: "var(--muted)" }}>
              Use the quick-add buttons or enter a custom drink
            </p>
          </div>
        )}

        {/* NHS Guidelines Reference */}
        <div className="tool-card mb-6">
          <h2 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>
            UK Alcohol Unit Reference
          </h2>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[var(--muted-bg)]">
                <th className="border border-[var(--card-border)] px-3 py-2 text-left">Drink</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-right">Volume</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-right">ABV</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-right">Units</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Pint of lower-strength lager/beer/cider", "568ml", "3.6%", "2.0"],
                ["Pint of higher-strength lager/beer/cider", "568ml", "5.2%", "3.0"],
                ["Small glass of wine", "125ml", "12%", "1.5"],
                ["Standard glass of wine", "175ml", "12%", "2.1"],
                ["Large glass of wine", "250ml", "12%", "3.0"],
                ["Bottle of wine", "750ml", "12%", "9.0"],
                ["Single measure of spirits", "25ml", "40%", "1.0"],
                ["Double measure of spirits", "50ml", "40%", "2.0"],
                ["Alcopop/bottle of lager", "275ml", "5.5%", "1.5"],
              ].map(([drink, vol, abv, units]) => (
                <tr key={drink} className="hover:bg-[var(--muted-bg)]">
                  <td className="border border-[var(--card-border)] px-3 py-2">{drink}</td>
                  <td className="border border-[var(--card-border)] px-3 py-2 text-right">{vol}</td>
                  <td className="border border-[var(--card-border)] px-3 py-2 text-right">{abv}</td>
                  <td className="border border-[var(--card-border)] px-3 py-2 text-right font-medium">{units}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Disclaimer */}
        <div
          className="result-card mb-6"
          style={{ background: "#fef2f2", borderColor: "#fecaca" }}
        >
          <p className="font-bold text-red-700 mb-1">Health Disclaimer</p>
          <p className="text-sm text-red-800">
            This calculator is for <strong>informational purposes only</strong> and does not constitute medical or health advice.
            Alcohol affects individuals differently based on body weight, metabolism, medications, and other factors. The calorie
            estimates are approximate. If you are concerned about your drinking, speak to your GP or contact{" "}
            <strong>Drinkline</strong> on <strong>0300 123 1110</strong> (weekdays 9am-8pm, weekends 11am-4pm). In an emergency,
            always call 999. The NHS recommends not regularly drinking more than 14 units per week.
          </p>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>UK Alcohol Unit Calculator: Track Your Drinking Against NHS Guidelines</h2>
          <p>
            Understanding how many alcohol units you consume is essential for monitoring your health and staying within safe
            drinking limits. The UK Chief Medical Officers recommend that both men and women should not regularly drink more
            than <strong>14 units of alcohol per week</strong>. This alcohol unit calculator helps you work out the exact
            number of units in any drink, track your total consumption, and see how your drinking compares to the NHS
            low-risk guidelines.
          </p>

          <h2>How Are UK Alcohol Units Calculated?</h2>
          <p>
            A UK alcohol unit is defined as 10 millilitres (8 grams) of pure alcohol. The formula to calculate units is
            straightforward: <strong>Units = (Volume in ml x ABV%) / 1000</strong>. For example, a pint of beer (568ml)
            at 4% ABV contains 568 x 4 / 1000 = 2.3 units. A standard 175ml glass of wine at 13% ABV contains 175 x 13 / 1000
            = 2.3 units. A single measure of spirits (25ml) at 40% ABV is exactly 1 unit. This calculator applies this
            formula automatically for both preset and custom drinks.
          </p>

          <h2>NHS Guidelines and the 14-Unit Weekly Limit</h2>
          <p>
            The NHS advises that to keep health risks from alcohol low, it is safest not to drink more than 14 units a week
            on a regular basis. If you do drink as much as 14 units per week, it is best to spread this evenly over three or
            more days rather than binge drinking. Having several drink-free days each week is also recommended. These guidelines
            apply equally to men and women, and were updated in January 2016 by the UK Chief Medical Officers. The previous
            guidelines had different limits for men (21 units) and women (14 units), but scientific evidence now shows there
            is no safe level of alcohol consumption, and the risks increase with the amount consumed.
          </p>

          <h2>Alcohol and Calories</h2>
          <p>
            Alcoholic drinks are a significant source of hidden calories that many people overlook. A gram of pure alcohol
            contains approximately 7 calories, nearly as much as a gram of fat (9 calories). One UK unit of alcohol contains
            roughly 56 calories from the alcohol alone, but many drinks contain additional calories from sugars, carbohydrates,
            and other ingredients. A pint of beer can contain 180-250 calories, a large glass of wine around 220 calories, and
            a double gin and tonic around 150 calories. Over a week, regularly exceeding 14 units could add 1,500 or more
            extra calories to your diet, equivalent to eating several fast food meals.
          </p>

          <h2>How Long Does It Take to Process Alcohol?</h2>
          <p>
            On average, the human body processes approximately <strong>one unit of alcohol per hour</strong>, although this
            varies depending on your weight, age, sex, metabolism, how much food you have eaten, your overall health, and
            whether you are taking medication. There is nothing you can do to speed up the rate at which your body processes
            alcohol. Drinking coffee, cold showers, or sleeping does not make your body metabolise alcohol faster. This means
            if you drink a large glass of wine (3 units) with dinner at 8pm, the alcohol may not be fully processed until
            11pm or later.
          </p>

          <h2>Health Risks of Exceeding UK Alcohol Guidelines</h2>
          <p>
            Regularly drinking above the NHS recommended limit of 14 units per week increases your risk of developing serious
            health conditions. These include liver disease, heart disease, stroke, pancreatitis, and several types of cancer
            including mouth, throat, oesophageal, liver, bowel, and breast cancer. Alcohol misuse is also linked to mental
            health problems such as depression and anxiety. According to the NHS, alcohol-related hospital admissions in
            England exceed one million per year. The UK drink-drive limit is 80 milligrams of alcohol per 100 millilitres of
            blood in England, Wales, and Northern Ireland, while Scotland has a stricter limit of 50mg per 100ml. It is an
            offence to drive while over the legal alcohol limit, and penalties include a driving ban, unlimited fine, or
            up to six months in prison.
          </p>

          <h3>Getting Help with Alcohol</h3>
          <p>
            If you are worried about your own or someone else&apos;s drinking, you can contact <strong>Drinkline</strong> on 0300 123 1110
            for free confidential advice. Your GP can also provide support and may refer you to local alcohol services.
            Organisations such as <strong>Alcoholics Anonymous</strong> (0800 9177 650) and <strong>Alcohol Change UK</strong> offer
            additional help and resources. The NHS website at nhs.uk/alcohol provides comprehensive advice on understanding
            alcohol units, risks, and tips for cutting down.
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
            name: "UK Alcohol Unit Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/alcohol-unit-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
