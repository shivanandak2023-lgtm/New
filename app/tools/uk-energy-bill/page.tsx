"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Energy Bill Calculator 2024/25",
  description:
    "Free UK energy bill calculator. Calculate your electricity and gas costs using current energy price cap rates. See annual, monthly, and daily breakdowns with tips to reduce your energy bills.",
  keywords:
    "energy bill calculator UK, electricity cost calculator, gas bill calculator UK, energy price cap calculator, how much is my energy bill",
};

/* Oct 2024 Price Cap rates */
const ELEC_STANDING_CHARGE_PENCE = 61.64; // pence/day
const ELEC_UNIT_RATE_PENCE = 24.5; // pence/kWh
const GAS_STANDING_CHARGE_PENCE = 31.65; // pence/day
const GAS_UNIT_RATE_PENCE = 6.76; // pence/kWh

const TYPICAL_USAGE = [
  { label: "Low (1-2 bed)", elecKwh: 1800, gasKwh: 7500 },
  { label: "Medium (3 bed)", elecKwh: 2700, gasKwh: 11500 },
  { label: "High (4+ bed)", elecKwh: 4100, gasKwh: 17000 },
];

const FIXED_DEAL_DISCOUNT_PENCE = 2; // typical saving vs SVT per kWh electricity

type Period = "year" | "month";

interface Results {
  elecStanding: number;
  elecUsage: number;
  elecTotal: number;
  gasStanding: number;
  gasUsage: number;
  gasTotal: number;
  totalAnnual: number;
  monthlyAvg: number;
  dailyAvg: number;
  fixedSaving: number;
  elecKwhYear: number;
  gasKwhYear: number;
}

export default function UKEnergyBillPage() {
  const [elecUsage, setElecUsage] = useState<string>("2700");
  const [gasUsage, setGasUsage] = useState<string>("11500");
  const [elecPeriod, setElecPeriod] = useState<Period>("year");
  const [gasPeriod, setGasPeriod] = useState<Period>("year");
  const [tariff, setTariff] = useState<string>("svt");
  const [result, setResult] = useState<Results | null>(null);

  function calculate() {
    const elecKwhYear =
      elecPeriod === "year"
        ? parseFloat(elecUsage) || 0
        : (parseFloat(elecUsage) || 0) * 12;
    const gasKwhYear =
      gasPeriod === "year"
        ? parseFloat(gasUsage) || 0
        : (parseFloat(gasUsage) || 0) * 12;

    const elecStanding = (ELEC_STANDING_CHARGE_PENCE * 365) / 100;
    const elecUsageCost = (elecKwhYear * ELEC_UNIT_RATE_PENCE) / 100;
    const elecTotal = elecStanding + elecUsageCost;

    const gasStanding = (GAS_STANDING_CHARGE_PENCE * 365) / 100;
    const gasUsageCost = (gasKwhYear * GAS_UNIT_RATE_PENCE) / 100;
    const gasTotal = gasStanding + gasUsageCost;

    const totalAnnual = elecTotal + gasTotal;

    const fixedSaving = (elecKwhYear * FIXED_DEAL_DISCOUNT_PENCE) / 100;

    setResult({
      elecStanding,
      elecUsage: elecUsageCost,
      elecTotal,
      gasStanding,
      gasUsage: gasUsageCost,
      gasTotal,
      totalAnnual,
      monthlyAvg: totalAnnual / 12,
      dailyAvg: totalAnnual / 365,
      fixedSaving,
      elecKwhYear,
      gasKwhYear,
    });
  }

  function applyTypical(idx: number) {
    setElecUsage(String(TYPICAL_USAGE[idx].elecKwh));
    setGasUsage(String(TYPICAL_USAGE[idx].gasKwh));
    setElecPeriod("year");
    setGasPeriod("year");
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="/tools/uk-energy-bill" />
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
          UK Energy Bill Calculator
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Calculate your UK energy bill using current Energy Price Cap rates (October 2024).
          Enter your electricity and gas usage to see annual, monthly, and daily cost breakdowns.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Typical usage presets */}
        <div className="tool-card mb-6">
          <h2 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>
            Quick Presets &mdash; Typical UK Usage
          </h2>
          <div className="flex flex-wrap gap-3">
            {TYPICAL_USAGE.map((t, i) => (
              <button
                key={t.label}
                onClick={() => applyTypical(i)}
                className="btn-primary text-sm"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Electricity */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Electricity Usage (kWh)
              </label>
              <input
                type="number"
                value={elecUsage}
                onChange={(e) => setElecUsage(e.target.value)}
                className="input-field"
                min="0"
              />
              <select
                value={elecPeriod}
                onChange={(e) => setElecPeriod(e.target.value as Period)}
                className="input-field mt-2"
              >
                <option value="year">Per Year</option>
                <option value="month">Per Month</option>
              </select>
            </div>

            {/* Gas */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Gas Usage (kWh)
              </label>
              <input
                type="number"
                value={gasUsage}
                onChange={(e) => setGasUsage(e.target.value)}
                className="input-field"
                min="0"
              />
              <select
                value={gasPeriod}
                onChange={(e) => setGasPeriod(e.target.value as Period)}
                className="input-field mt-2"
              >
                <option value="year">Per Year</option>
                <option value="month">Per Month</option>
              </select>
            </div>

            {/* Tariff */}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Tariff Type
              </label>
              <select
                value={tariff}
                onChange={(e) => setTariff(e.target.value)}
                className="input-field"
              >
                <option value="svt">Standard Variable Tariff (SVT)</option>
                <option value="fixed">Fixed Tariff</option>
              </select>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Energy Bill
          </button>
        </div>

        {result && (
          <div className="mb-8">
            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Annual Total</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmt(result.totalAnnual)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Monthly Average</p>
                <p className="text-2xl font-bold text-green-700">{fmt(result.monthlyAvg)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Daily Average</p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>{fmt(result.dailyAvg)}</p>
              </div>
            </div>

            {/* Electricity breakdown */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Electricity Breakdown</h2>
              <table className="w-full text-sm border-collapse">
                <tbody>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Usage</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">
                      {result.elecKwhYear.toLocaleString()} kWh/year
                    </td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Standing Charge (61.64p/day)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result.elecStanding)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Unit Cost (24.50p/kWh)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result.elecUsage)}</td>
                  </tr>
                  <tr className="bg-blue-50">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total Electricity</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmt(result.elecTotal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Gas breakdown */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Gas Breakdown</h2>
              <table className="w-full text-sm border-collapse">
                <tbody>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Usage</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">
                      {result.gasKwhYear.toLocaleString()} kWh/year
                    </td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Standing Charge (31.65p/day)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result.gasStanding)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Unit Cost (6.76p/kWh)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result.gasUsage)}</td>
                  </tr>
                  <tr className="bg-blue-50">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total Gas</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmt(result.gasTotal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Switching saving */}
            {tariff === "svt" && result.fixedSaving > 0 && (
              <div className="result-card mb-6" style={{ background: "#fef9c3", borderColor: "#fde68a" }}>
                <h2 className="text-lg font-bold mb-2" style={{ color: "var(--foreground)" }}>Potential Saving</h2>
                <p style={{ color: "var(--muted)" }}>
                  Switching from Standard Variable Tariff to a typical fixed deal could save you approximately{" "}
                  <strong className="text-green-700">{fmt(result.fixedSaving)}/year</strong> on electricity alone.
                </p>
              </div>
            )}

            {/* Typical usage comparison */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Typical Usage Comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Household</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Elec (kWh)</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Gas (kWh)</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Est. Annual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TYPICAL_USAGE.map((t) => {
                      const annual =
                        (ELEC_STANDING_CHARGE_PENCE * 365) / 100 +
                        (t.elecKwh * ELEC_UNIT_RATE_PENCE) / 100 +
                        (GAS_STANDING_CHARGE_PENCE * 365) / 100 +
                        (t.gasKwh * GAS_UNIT_RATE_PENCE) / 100;
                      return (
                        <tr key={t.label} className="hover:bg-[var(--muted-bg)]">
                          <td className="border border-[var(--card-border)] px-3 py-2 font-semibold">{t.label}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{t.elecKwh.toLocaleString()}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{t.gasKwh.toLocaleString()}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(annual)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tips */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Tips to Reduce Your Energy Bill</h2>
              <ul className="list-disc pl-5 space-y-2 text-sm" style={{ color: "var(--muted)" }}>
                <li>Switch to a fixed tariff if the rate is lower than the price cap.</li>
                <li>Turn your thermostat down by 1&deg;C &mdash; this can save up to &pound;145/year.</li>
                <li>Use LED bulbs, which use up to 80% less energy than traditional incandescent bulbs.</li>
                <li>Turn off appliances at the plug rather than leaving them on standby.</li>
                <li>Draught-proof windows and doors to prevent heat loss.</li>
                <li>Use a smart meter to track your energy usage in real time.</li>
                <li>Wash clothes at 30&deg;C and avoid the tumble dryer when possible.</li>
                <li>Insulate your loft and cavity walls &mdash; grants may be available.</li>
              </ul>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>What Is the Energy Price Cap?</h2>
          <p>
            The energy price cap is a limit set by Ofgem on the maximum amount that energy suppliers can charge per unit of gas
            and electricity for customers on a default or standard variable tariff. The cap is updated quarterly and applies to
            around 29 million households across England, Scotland, and Wales. For the period starting October 2024, the price
            cap sets the electricity unit rate at 24.50p per kWh with a daily standing charge of 61.64p, while gas is set at
            6.76p per kWh with a 31.65p daily standing charge. This energy bill calculator UK tool uses these exact rates to
            give you an accurate estimate of how much your energy bill will cost.
          </p>

          <h2>How to Calculate Your UK Energy Bill</h2>
          <p>
            Your energy bill is made up of two components for each fuel: a standing charge (a fixed daily amount you pay
            regardless of usage) and a unit rate (the cost per kilowatt-hour of energy consumed). To calculate your electricity
            cost, multiply your annual kWh usage by the unit rate and add 365 days of standing charges. Do the same for gas.
            The total of both gives you your annual energy bill. This electricity cost calculator handles all the maths for you
            instantly.
          </p>

          <h2>Understanding Your Energy Usage</h2>
          <p>
            Ofgem defines typical domestic consumption values for UK households. A low-usage home (1-2 bedrooms) uses around
            1,800 kWh of electricity and 7,500 kWh of gas per year. A medium household (3 bedrooms) uses approximately 2,700
            kWh of electricity and 11,500 kWh of gas. High-usage properties (4+ bedrooms) can use 4,100 kWh of electricity and
            17,000 kWh of gas annually. You can find your actual usage on your energy bill or smart meter.
          </p>

          <h2>Standard Variable vs Fixed Tariffs</h2>
          <p>
            A standard variable tariff (SVT) is the default rate your supplier charges, which can change when the price cap is
            updated. Fixed tariffs lock in a rate for a set period (usually 12 or 24 months), protecting you from price rises.
            When the energy price cap calculator shows the SVT rate is high, switching to a competitive fixed deal can save
            hundreds of pounds per year. Always compare the unit rates and standing charges before switching.
          </p>

          <h2>How Much Is My Energy Bill?</h2>
          <p>
            The average UK household on a dual-fuel standard variable tariff pays approximately &pound;1,717 per year at the
            October 2024 price cap level. However, your actual bill depends on your home size, insulation quality, heating
            habits, and the number of people in your household. Using this gas bill calculator UK tool with your real kWh
            figures from your bill or smart meter gives the most accurate estimate. You can also compare against the typical
            usage benchmarks provided above to see if your consumption is above or below average.
          </p>

          <h2>Energy Efficiency Grants and Support</h2>
          <p>
            The UK government offers several schemes to help reduce energy bills, including the Warm Home Discount (a &pound;150
            rebate for eligible low-income households), the ECO4 scheme (free insulation and heating upgrades), and the Boiler
            Upgrade Scheme (&pound;7,500 towards a heat pump). Check GOV.UK for the latest eligibility criteria and how to apply.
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
            name: "UK Energy Bill Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-energy-bill`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
