"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Fuel Cost Calculator 2024-25",
  description:
    "Free UK fuel cost calculator. Calculate petrol and diesel costs, cost per mile, fuel duty breakdown, and annual commute costs with up-to-date UK fuel prices.",
  keywords:
    "fuel cost calculator UK, petrol cost calculator, how much is my commute, diesel cost calculator UK, fuel duty UK, cost per mile calculator, commute cost calculator",
};

type FuelType = "petrol" | "diesel";

interface FuelResult {
  distance: number;
  mpg: number;
  fuelType: FuelType;
  pricePerLitre: number;
  litresNeeded: number;
  gallonsNeeded: number;
  totalCost: number;
  costPerMile: number;
  dutyPerLitre: number;
  vatPerLitre: number;
  totalDuty: number;
  totalVat: number;
  baseFuelCost: number;
  annualCost: number;
  annualMiles: number;
}

const FUEL_PRICES: Record<FuelType, number> = { petrol: 1.45, diesel: 1.50 };
const FUEL_DUTY = 0.5295; // pence per litre = 52.95p
const LITRES_PER_GALLON = 4.54609;

export default function UKFuelDutyPage() {
  const [distance, setDistance] = useState("30");
  const [mpg, setMpg] = useState("40");
  const [fuelType, setFuelType] = useState<FuelType>("petrol");
  const [customPrice, setCustomPrice] = useState("");
  const [commuteDays, setCommuteDays] = useState("5");
  const [commuteWeeks, setCommuteWeeks] = useState("48");
  const [result, setResult] = useState<FuelResult | null>(null);

  function calculate() {
    const dist = parseFloat(distance) || 0;
    const fuelMpg = parseFloat(mpg) || 0;
    if (dist <= 0 || fuelMpg <= 0) return;

    const pricePerLitre = parseFloat(customPrice) || FUEL_PRICES[fuelType];
    const gallonsNeeded = dist / fuelMpg;
    const litresNeeded = gallonsNeeded * LITRES_PER_GALLON;
    const totalCost = litresNeeded * pricePerLitre;
    const costPerMile = totalCost / dist;

    // Duty breakdown
    const dutyPerLitre = FUEL_DUTY;
    const basePriceBeforeVat = pricePerLitre / 1.2;
    const vatPerLitre = pricePerLitre - basePriceBeforeVat;
    const totalDuty = dutyPerLitre * litresNeeded;
    const totalVat = vatPerLitre * litresNeeded;
    const baseFuelCost = totalCost - totalDuty - totalVat;

    // Annual commute
    const days = parseFloat(commuteDays) || 5;
    const weeks = parseFloat(commuteWeeks) || 48;
    const annualMiles = dist * 2 * days * weeks; // return trip
    const annualGallons = annualMiles / fuelMpg;
    const annualLitres = annualGallons * LITRES_PER_GALLON;
    const annualCost = annualLitres * pricePerLitre;

    setResult({
      distance: dist,
      mpg: fuelMpg,
      fuelType,
      pricePerLitre,
      litresNeeded,
      gallonsNeeded,
      totalCost,
      costPerMile,
      dutyPerLitre,
      vatPerLitre,
      totalDuty,
      totalVat,
      baseFuelCost,
      annualCost,
      annualMiles,
    });
  }

  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  const fmtPence = (n: number) => `${(n * 100).toFixed(2)}p`;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-fuel-duty`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-fuel-duty`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Fuel Cost Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your fuel costs for any journey, see the fuel duty and VAT breakdown, work out cost per mile, and estimate your annual commute costs.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setFuelType("petrol")}
              className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                fuelType === "petrol"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                  : "bg-white text-[var(--foreground)] border-[var(--card-border)]"
              }`}
            >
              Petrol (&pound;{FUEL_PRICES.petrol.toFixed(2)}/L)
            </button>
            <button
              onClick={() => setFuelType("diesel")}
              className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                fuelType === "diesel"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                  : "bg-white text-[var(--foreground)] border-[var(--card-border)]"
              }`}
            >
              Diesel (&pound;{FUEL_PRICES.diesel.toFixed(2)}/L)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Distance (miles)</label>
              <input type="number" value={distance} onChange={(e) => setDistance(e.target.value)} className="input-field" placeholder="e.g., 30" min="0" step="0.1" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Fuel Consumption (mpg)</label>
              <input type="number" value={mpg} onChange={(e) => setMpg(e.target.value)} className="input-field" placeholder="e.g., 40" min="1" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Custom Price per Litre (&pound;) <span className="text-[var(--muted)]">(optional)</span></label>
              <input type="number" value={customPrice} onChange={(e) => setCustomPrice(e.target.value)} className="input-field" placeholder={`Default: £${FUEL_PRICES[fuelType].toFixed(2)}`} min="0" step="0.01" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Commute Days per Week</label>
              <input type="number" value={commuteDays} onChange={(e) => setCommuteDays(e.target.value)} className="input-field" placeholder="e.g., 5" min="1" max="7" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Working Weeks per Year</label>
              <input type="number" value={commuteWeeks} onChange={(e) => setCommuteWeeks(e.target.value)} className="input-field" placeholder="e.g., 48" min="1" max="52" />
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">Calculate Fuel Cost</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Trip Fuel Cost</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.totalCost)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Cost per Mile</p>
                <p className="text-2xl font-bold text-green-700">{fmtPence(result.costPerMile)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Annual Commute Cost</p>
                <p className="text-2xl font-bold">{fmtExact(result.annualCost)}</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Journey Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Distance</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.distance.toFixed(1)} miles</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Fuel Efficiency</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.mpg} mpg</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Fuel Needed (Litres)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.litresNeeded.toFixed(2)} L</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Fuel Needed (Gallons)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.gallonsNeeded.toFixed(2)} gal</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Price per Litre</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.pricePerLitre)}</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total Fuel Cost</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.totalCost)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Fuel Duty &amp; VAT Breakdown</h2>
              <p className="text-sm text-[var(--muted)] mb-3">
                UK fuel duty is 52.95p per litre plus 20% VAT on the total price.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Component</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Per Litre</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Trip Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Fuel Duty</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtPence(result.dutyPerLitre)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.totalDuty)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">VAT (20%)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtPence(result.vatPerLitre)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.totalVat)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Base Fuel Cost</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtPence((result.pricePerLitre - result.dutyPerLitre - result.vatPerLitre))}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.baseFuelCost)}</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total Tax &amp; Duty</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold">{fmtPence(result.dutyPerLitre + result.vatPerLitre)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-red-600">{fmtExact(result.totalDuty + result.totalVat)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Annual Commute Estimate</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="result-card text-center">
                  <p className="text-sm text-[var(--muted)] mb-1">Annual Miles (return trips)</p>
                  <p className="text-xl font-bold">{result.annualMiles.toLocaleString("en-GB")} mi</p>
                </div>
                <div className="result-card text-center" style={{ background: "#fef3c7", borderColor: "#fde68a" }}>
                  <p className="text-sm text-[var(--muted)] mb-1">Annual Fuel Cost</p>
                  <p className="text-xl font-bold text-amber-700">{fmtExact(result.annualCost)}</p>
                </div>
                <div className="result-card text-center">
                  <p className="text-sm text-[var(--muted)] mb-1">Monthly Average</p>
                  <p className="text-xl font-bold">{fmtExact(result.annualCost / 12)}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>How to Calculate Fuel Cost for a Journey</h2>
          <p>
            To calculate the fuel cost for any journey in the UK, you need three things: the distance in miles, your vehicle&rsquo;s fuel consumption in miles per gallon (mpg), and the current price of fuel per litre. Divide the distance by your mpg to get the gallons needed, convert to litres (multiply by 4.546), then multiply by the price per litre. This fuel cost calculator UK tool does all this instantly and also shows you cost per mile.
          </p>

          <h2>Understanding UK Fuel Duty</h2>
          <p>
            UK fuel duty is a tax levied on petrol, diesel, and other fuels used in vehicles. As of 2024, the rate is 52.95 pence per litre. On top of this, VAT at 20% is charged on the total pump price (including the fuel duty itself). This means that for a litre of petrol at &pound;1.45, approximately &pound;0.53 goes to fuel duty and &pound;0.24 goes to VAT, leaving only about &pound;0.68 as the actual fuel cost. The tax and duty together account for roughly 53% of what you pay at the pump.
          </p>

          <h2>Average Fuel Prices in the UK</h2>
          <p>
            UK petrol prices in 2024 average around &pound;1.40 to &pound;1.50 per litre for unleaded petrol, while diesel typically costs &pound;1.45 to &pound;1.55 per litre. Prices vary significantly by region, with motorway service stations often charging 10-20p per litre more than supermarket forecourts. Using this petrol cost calculator with your local fuel price gives you the most accurate journey cost estimate. You can enter a custom price per litre to match your local pump price.
          </p>

          <h2>How Much Does My Commute Cost?</h2>
          <p>
            Commuting costs add up quickly. For a typical 20-mile each way commute in a car doing 40 mpg at &pound;1.45 per litre, the annual fuel cost is approximately &pound;3,500 for a five-day working week over 48 weeks. This commute cost calculator helps you see the true annual cost of driving to work. Many people are surprised to learn just how much they spend on fuel each year, making it worth considering alternatives such as car sharing, public transport, or working from home where possible.
          </p>

          <h2>Improving Your Fuel Economy</h2>
          <p>
            Better fuel economy means lower costs per mile. Simple ways to improve your mpg include maintaining correct tyre pressure, removing unnecessary weight from your car, using cruise control on motorways, avoiding harsh acceleration and braking, and planning journeys to avoid congestion. A well-maintained car can achieve 10-15% better fuel economy than a neglected one. The difference between 35 mpg and 45 mpg on a 10,000-mile year could save you over &pound;300 annually at current fuel prices.
          </p>

          <h2>Petrol vs Diesel Running Costs</h2>
          <p>
            While diesel cars typically achieve better miles per gallon than their petrol equivalents, diesel fuel costs more per litre. For high-mileage drivers covering 15,000 miles or more per year, diesel can still work out cheaper overall. However, for lower mileage drivers, the higher purchase price of diesel vehicles and the more expensive fuel may not be offset by the better mpg. Use this calculator to compare the costs by switching between petrol and diesel to see which works out cheaper for your specific driving patterns.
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
            name: "UK Fuel Cost Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-fuel-duty`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
