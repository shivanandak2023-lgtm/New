"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Car Tax (VED) Calculator",
  description:
    "Free UK car tax calculator. Calculate Vehicle Excise Duty (VED) based on CO2 emissions, fuel type, and list price. See first year rate, standard rate, and expensive car supplement.",
  keywords:
    "car tax calculator UK, vehicle tax calculator, road tax UK, VED calculator, how much is my car tax",
};

/* Post-2017 first year rates by CO2 band (petrol/diesel base) */
const FIRST_YEAR_BANDS = [
  { min: 0, max: 0, rate: 0, label: "0 g/km" },
  { min: 1, max: 50, rate: 10, label: "1-50 g/km" },
  { min: 51, max: 75, rate: 30, label: "51-75 g/km" },
  { min: 76, max: 90, rate: 135, label: "76-90 g/km" },
  { min: 91, max: 100, rate: 175, label: "91-100 g/km" },
  { min: 101, max: 110, rate: 195, label: "101-110 g/km" },
  { min: 111, max: 130, rate: 220, label: "111-130 g/km" },
  { min: 131, max: 150, rate: 270, label: "131-150 g/km" },
  { min: 151, max: 170, rate: 680, label: "151-170 g/km" },
  { min: 171, max: 190, rate: 1095, label: "171-190 g/km" },
  { min: 191, max: 225, rate: 1650, label: "191-225 g/km" },
  { min: 226, max: 255, rate: 2340, label: "226-255 g/km" },
  { min: 256, max: 9999, rate: 2745, label: "255+ g/km" },
];

const STANDARD_RATE = 190; // petrol/diesel after first year
const ELECTRIC_STANDARD_RATE = 0;
const EXPENSIVE_CAR_SUPPLEMENT = 410; // per year for 5 years if list price > £40,000
const EXPENSIVE_CAR_THRESHOLD = 40000;

const COMMON_CARS = [
  { name: "Tesla Model 3", co2: 0, fuel: "electric", price: 42990 },
  { name: "VW Golf 1.5 TSI", co2: 126, fuel: "petrol", price: 28500 },
  { name: "BMW 320d", co2: 132, fuel: "diesel", price: 41400 },
  { name: "Toyota Yaris Hybrid", co2: 92, fuel: "hybrid", price: 22800 },
  { name: "Ford Focus 1.0 EcoBoost", co2: 120, fuel: "petrol", price: 25600 },
  { name: "Range Rover Sport D300", co2: 199, fuel: "diesel", price: 79600 },
];

type Fuel = "petrol" | "diesel" | "electric" | "hybrid";

interface Results {
  co2: number;
  fuel: Fuel;
  firstYearRate: number;
  standardRate: number;
  expensiveSupplement: number;
  totalFiveYears: number;
  bandLabel: string;
  dieselSurcharge: boolean;
}

export default function UKCarTaxPage() {
  const [co2, setCo2] = useState<string>("120");
  const [fuel, setFuel] = useState<Fuel>("petrol");
  const [regDate, setRegDate] = useState<string>("after");
  const [listPrice, setListPrice] = useState<string>("25000");
  const [meetsRDE2, setMeetsRDE2] = useState<boolean>(true);
  const [result, setResult] = useState<Results | null>(null);

  function calculate() {
    const co2Val = Math.max(0, parseInt(co2) || 0);
    const price = parseFloat(listPrice) || 0;

    let effectiveCo2 = co2Val;
    const dieselSurcharge = fuel === "diesel" && !meetsRDE2;

    // For electric, everything is zero or special
    if (fuel === "electric") {
      const expensiveSupplement = price > EXPENSIVE_CAR_THRESHOLD ? EXPENSIVE_CAR_SUPPLEMENT : 0;
      setResult({
        co2: 0,
        fuel,
        firstYearRate: 0,
        standardRate: ELECTRIC_STANDARD_RATE,
        expensiveSupplement,
        totalFiveYears: expensiveSupplement * 5,
        bandLabel: "0 g/km (Electric)",
        dieselSurcharge: false,
      });
      return;
    }

    // Diesel surcharge: move up one band if not RDE2 compliant
    if (dieselSurcharge) {
      const currentBandIdx = FIRST_YEAR_BANDS.findIndex(
        (b) => effectiveCo2 >= b.min && effectiveCo2 <= b.max
      );
      if (currentBandIdx >= 0 && currentBandIdx < FIRST_YEAR_BANDS.length - 1) {
        effectiveCo2 = FIRST_YEAR_BANDS[currentBandIdx + 1].min;
      }
    }

    // Find first year rate
    const band = FIRST_YEAR_BANDS.find(
      (b) => effectiveCo2 >= b.min && effectiveCo2 <= b.max
    );
    const firstYearRate = band ? band.rate : 2745;
    const bandLabel = band ? band.label : "255+ g/km";

    // Standard rate
    const standardRate = fuel === "hybrid" && co2Val >= 1 && co2Val <= 50
      ? STANDARD_RATE
      : STANDARD_RATE;

    // Expensive car supplement
    const expensiveSupplement = price > EXPENSIVE_CAR_THRESHOLD ? EXPENSIVE_CAR_SUPPLEMENT : 0;

    // Total for 5 years: first year + 4 years standard + supplement for 5 years if applicable
    const totalFiveYears =
      firstYearRate +
      standardRate * 4 +
      expensiveSupplement * 5;

    setResult({
      co2: co2Val,
      fuel,
      firstYearRate,
      standardRate,
      expensiveSupplement,
      totalFiveYears,
      bandLabel: dieselSurcharge ? `${bandLabel} (diesel surcharge applied)` : bandLabel,
      dieselSurcharge,
    });
  }

  function applyCommonCar(idx: number) {
    const car = COMMON_CARS[idx];
    setCo2(String(car.co2));
    setFuel(car.fuel as Fuel);
    setListPrice(String(car.price));
    setMeetsRDE2(car.fuel !== "diesel");
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="/tools/uk-car-tax" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          UK Car Tax (VED) Calculator
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Calculate your UK Vehicle Excise Duty (road tax) based on CO2 emissions, fuel type, and list price.
          See first year rate, standard annual rate, and expensive car supplement for cars registered after 1 April 2017.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Common cars */}
        <div className="tool-card mb-6">
          <h2 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>Quick Lookup &mdash; Common Cars</h2>
          <div className="flex flex-wrap gap-2">
            {COMMON_CARS.map((car, i) => (
              <button key={car.name} onClick={() => applyCommonCar(i)} className="btn-primary text-sm">
                {car.name}
              </button>
            ))}
          </div>
        </div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                CO2 Emissions (g/km)
              </label>
              <input
                type="number"
                value={co2}
                onChange={(e) => setCo2(e.target.value)}
                className="input-field"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Fuel Type
              </label>
              <select value={fuel} onChange={(e) => setFuel(e.target.value as Fuel)} className="input-field">
                <option value="petrol">Petrol</option>
                <option value="diesel">Diesel</option>
                <option value="electric">Electric</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Registration Date
              </label>
              <select value={regDate} onChange={(e) => setRegDate(e.target.value)} className="input-field">
                <option value="after">After 1 April 2017</option>
                <option value="before">Before 1 April 2017</option>
              </select>
              {regDate === "before" && (
                <p className="text-xs mt-1 text-amber-600">
                  Pre-2017 cars use different bands. This calculator focuses on post-2017 rates.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                List Price (&pound;)
              </label>
              <input
                type="number"
                value={listPrice}
                onChange={(e) => setListPrice(e.target.value)}
                className="input-field"
                min="0"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Cars over &pound;40,000 pay an extra &pound;410/year for 5 years
              </p>
            </div>

            {fuel === "diesel" && (
              <div>
                <label className="flex items-center gap-2 text-sm font-medium" style={{ color: "var(--foreground)" }}>
                  <input
                    type="checkbox"
                    checked={meetsRDE2}
                    onChange={(e) => setMeetsRDE2(e.target.checked)}
                  />
                  Meets RDE2 emissions standard
                </label>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  Diesels not meeting RDE2 move up one CO2 band
                </p>
              </div>
            )}
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Car Tax
          </button>
        </div>

        {result && (
          <div className="mb-8">
            {/* Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>First Year Rate</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmt(result.firstYearRate)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Standard Annual Rate</p>
                <p className="text-2xl font-bold text-green-700">{fmt(result.standardRate)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total (5 Years)</p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>{fmt(result.totalFiveYears)}</p>
              </div>
            </div>

            {/* Breakdown */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Tax Breakdown</h2>
              <table className="w-full text-sm border-collapse">
                <tbody>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">CO2 Band</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.bandLabel}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Fuel Type</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold capitalize">{result.fuel}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">First Year Rate</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result.firstYearRate)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Standard Rate (Year 2+)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result.standardRate)}/year</td>
                  </tr>
                  {result.expensiveSupplement > 0 && (
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Expensive Car Supplement (&pound;40k+)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-amber-600">+{fmt(result.expensiveSupplement)}/year for 5 years</td>
                    </tr>
                  )}
                  {result.dieselSurcharge && (
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2" colSpan={2}>
                        <span className="text-amber-600 font-semibold">Diesel surcharge applied</span> &mdash; car does not meet RDE2 standard, moved up one CO2 band
                      </td>
                    </tr>
                  )}
                  <tr className="bg-blue-50">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total Cost (5 Years)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmt(result.totalFiveYears)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* All CO2 bands */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>All CO2 Bands &mdash; First Year Rates</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">CO2 (g/km)</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">First Year Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FIRST_YEAR_BANDS.map((b) => {
                      const isActive =
                        result.co2 >= b.min && result.co2 <= b.max;
                      return (
                        <tr key={b.label} className={isActive ? "bg-blue-50" : "hover:bg-[var(--muted-bg)]"}>
                          <td className="border border-[var(--card-border)] px-3 py-2 font-semibold">
                            {b.label} {isActive ? "(your car)" : ""}
                          </td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(b.rate)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Common cars table */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Common Cars &mdash; VED Lookup</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Car</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">CO2</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Fuel</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">List Price</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">1st Year</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMMON_CARS.map((car) => {
                      const band = FIRST_YEAR_BANDS.find(
                        (b) => car.co2 >= b.min && car.co2 <= b.max
                      );
                      return (
                        <tr key={car.name} className="hover:bg-[var(--muted-bg)]">
                          <td className="border border-[var(--card-border)] px-3 py-2 font-semibold">{car.name}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{car.co2} g/km</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 capitalize">{car.fuel}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(car.price)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(band ? band.rate : 2745)}</td>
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

        <div className="seo-content tool-card">
          <h2>What Is Vehicle Excise Duty (VED)?</h2>
          <p>
            Vehicle Excise Duty, commonly known as car tax or road tax, is a tax levied on vehicles registered in the United
            Kingdom. It is administered by the Driver and Vehicle Licensing Agency (DVLA) and must be paid to legally drive
            on UK roads. The amount you pay depends on your vehicle&rsquo;s CO2 emissions, fuel type, date of first registration,
            and list price. This car tax calculator UK tool uses the current rates for cars registered after 1 April 2017 to
            give you an accurate estimate of your VED costs.
          </p>

          <h2>How Is UK Car Tax Calculated?</h2>
          <p>
            For cars first registered after 1 April 2017, VED is charged at a higher first-year rate based on CO2 emissions,
            then drops to a flat standard rate from year two onwards. Zero-emission vehicles pay &pound;0, while the most
            polluting cars (over 255 g/km CO2) pay &pound;2,745 in the first year. After the first year, most petrol and diesel
            cars pay a flat standard rate of &pound;190 per year. This vehicle tax calculator handles all these bands automatically.
          </p>

          <h2>Expensive Car Supplement</h2>
          <p>
            If your car had a list price (including options) over &pound;40,000 when new, you pay an additional &pound;410 per
            year on top of the standard rate. This expensive car supplement applies for the first five years at the standard rate
            (years 2-6). It applies to all fuel types except zero-emission vehicles registered before 1 April 2025. After the
            five years, you revert to the normal standard rate. This road tax UK calculator includes the supplement in the
            five-year total.
          </p>

          <h2>Diesel Surcharge</h2>
          <p>
            Diesel cars that do not meet the Real Driving Emissions 2 (RDE2) standard are moved up one CO2 emissions band for
            the first-year rate. Most new diesel cars from 2018 onwards meet RDE2, but older or non-compliant models pay a
            higher first-year rate. You can check whether your car meets RDE2 on the V5C registration document or by asking
            the manufacturer. This VED calculator applies the diesel surcharge automatically when selected.
          </p>

          <h2>How Much Is My Car Tax?</h2>
          <p>
            The amount you pay depends on your specific vehicle. A typical family petrol car with CO2 emissions of around 120
            g/km would pay &pound;220 in the first year and &pound;190 per year afterwards. An electric car pays &pound;0.
            A high-performance diesel SUV with emissions over 200 g/km could pay &pound;1,650 or more in the first year. Use
            this car tax calculator with your vehicle&rsquo;s exact CO2 figure (found on the V5C document or in the DVLA online
            vehicle enquiry service) for the most accurate result.
          </p>

          <h2>Electric and Hybrid Vehicles</h2>
          <p>
            Zero-emission electric vehicles currently pay &pound;0 in VED. Hybrid vehicles are taxed based on their CO2
            emissions like any other car. From April 2025, new rules may change EV taxation, so it is worth checking the latest
            DVLA guidance. The government has signalled that EVs will begin paying VED to ensure fair contribution to road
            maintenance, though the exact rates have not been finalised at the time of writing.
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
            name: "UK Car Tax (VED) Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-car-tax`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
