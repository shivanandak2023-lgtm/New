"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Brazil Fuel Calculator — Ethanol vs Gasoline (Alcool ou Gasolina)",
  description:
    "Calculate whether ethanol or gasoline is cheaper for your car using the 70% rule. Free Brazil fuel cost comparison calculator. Calculadora alcool ou gasolina.",
  keywords:
    "ethanol vs gasoline calculator, alcool ou gasolina, calculadora combustivel, etanol ou gasolina vale a pena, flex fuel calculator brazil",
};

const QUICK_REF: { ethanol: number; gasoline: number }[] = [
  { ethanol: 3.49, gasoline: 5.49 },
  { ethanol: 3.79, gasoline: 5.79 },
  { ethanol: 3.99, gasoline: 5.99 },
  { ethanol: 4.19, gasoline: 5.99 },
  { ethanol: 4.29, gasoline: 6.29 },
  { ethanol: 4.49, gasoline: 6.49 },
  { ethanol: 4.69, gasoline: 6.49 },
  { ethanol: 4.89, gasoline: 6.79 },
  { ethanol: 4.99, gasoline: 6.99 },
  { ethanol: 5.29, gasoline: 6.99 },
];

function fmtBRL(n: number): string {
  return `R$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtPct(n: number): string {
  return `${(n * 100).toFixed(1)}%`;
}

export default function BrazilFuelCalculatorPage() {
  const [ethanolPrice, setEthanolPrice] = useState<string>("3.99");
  const [gasolinePrice, setGasolinePrice] = useState<string>("5.99");
  const [useE30, setUseE30] = useState<boolean>(false);
  const [gasEfficiency, setGasEfficiency] = useState<string>("12");
  const [ethanolEfficiency, setEthanolEfficiency] = useState<string>("8.5");
  const [monthlyKm, setMonthlyKm] = useState<string>("1000");

  const threshold = useE30 ? 0.73 : 0.70;

  const result = useMemo(() => {
    const ep = parseFloat(ethanolPrice);
    const gp = parseFloat(gasolinePrice);
    const ge = parseFloat(gasEfficiency);
    const ee = parseFloat(ethanolEfficiency);
    const km = parseFloat(monthlyKm);

    if (!ep || !gp || ep <= 0 || gp <= 0) return null;

    const ratio = ep / gp;
    const useEthanol = ratio <= threshold;

    const costPerKmGas = ge > 0 ? gp / ge : 0;
    const costPerKmEthanol = ee > 0 ? ep / ee : 0;

    const monthlyCostGas = km > 0 && ge > 0 ? (km / ge) * gp : 0;
    const monthlyCostEthanol = km > 0 && ee > 0 ? (km / ee) * ep : 0;
    const monthlySavings = Math.abs(monthlyCostGas - monthlyCostEthanol);
    const annualSavings = monthlySavings * 12;

    return {
      ratio,
      useEthanol,
      costPerKmGas,
      costPerKmEthanol,
      monthlyCostGas,
      monthlyCostEthanol,
      monthlySavings,
      annualSavings,
      cheaperFuel: useEthanol ? "ethanol" : "gasoline",
    };
  }, [ethanolPrice, gasolinePrice, gasEfficiency, ethanolEfficiency, monthlyKm, threshold]);

  /* Gauge calculation */
  const gaugePercent = result ? Math.min(Math.max(result.ratio * 100, 40), 100) : 50;
  const gaugeClamp = Math.min(Math.max(gaugePercent, 40), 100);
  const gaugePosition = ((gaugeClamp - 40) / 60) * 100; // map 40-100 range to 0-100%

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/brazil-fuel-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/brazil-fuel-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Brazil Fuel Calculator &mdash; Ethanol vs Gasoline (Alcool ou Gasolina)
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Find out whether ethanol (alcool) or gasoline (gasolina) is the better deal for your flex-fuel vehicle using the 70% rule.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── PRICE INPUTS ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>Fuel Prices</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Ethanol Price per Litre (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={ethanolPrice}
                onChange={(e) => setEthanolPrice(e.target.value)}
                className="input-field"
                placeholder="e.g. 3.99"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Gasoline Price per Litre (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={gasolinePrice}
                onChange={(e) => setGasolinePrice(e.target.value)}
                className="input-field"
                placeholder="e.g. 5.99"
              />
            </div>
          </div>

          {/* E30 Toggle */}
          <div className="flex items-center gap-3 mt-2">
            <button
              onClick={() => setUseE30(!useE30)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                useE30 ? "bg-green-600" : "bg-gray-300"
              }`}
              role="switch"
              aria-checked={useE30}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  useE30 ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span className="text-sm" style={{ color: "var(--foreground)" }}>
              E30 Adjusted (73% threshold) &mdash; <span style={{ color: "var(--muted)" }}>for newer vehicles with E30 gasoline (since Aug 2025)</span>
            </span>
          </div>

          <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
            Standard threshold: 70% &bull; E30 adjusted: 73%. Current mode: <strong>{useE30 ? "E30 (73%)" : "Standard (70%)"}</strong>
          </p>
        </div>

        {/* ── BIG RESULT CARD ── */}
        {result && (
          <div
            className="result-card mb-8 text-center py-8 px-6"
            style={{
              background: result.useEthanol ? "#f0fdf4" : "#eff6ff",
              borderColor: result.useEthanol ? "#86efac" : "#93c5fd",
              borderWidth: "2px",
              borderStyle: "solid",
              borderRadius: "12px",
            }}
          >
            <p className="text-lg font-semibold mb-2" style={{ color: "var(--muted)" }}>
              Recommendation
            </p>
            <p
              className="text-4xl font-extrabold mb-3"
              style={{ color: result.useEthanol ? "#16a34a" : "#2563eb" }}
            >
              {result.useEthanol ? "USE ETHANOL" : "USE GASOLINE"} &#10003;
            </p>
            <p className="text-2xl font-bold mb-1" style={{ color: "var(--foreground)" }}>
              Ratio: {fmtPct(result.ratio)}
            </p>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              {result.useEthanol
                ? `${fmtPct(result.ratio)} is at or below the ${fmtPct(threshold)} threshold — ethanol wins!`
                : `${fmtPct(result.ratio)} is above the ${fmtPct(threshold)} threshold — gasoline wins!`}
            </p>
          </div>
        )}

        {/* ── VISUAL GAUGE ── */}
        {result && (
          <div className="tool-card mb-8">
            <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
              Ratio Gauge
            </h3>
            <div className="relative w-full h-8 rounded-full overflow-hidden bg-gray-200 mb-2">
              {/* Green zone (ethanol region) */}
              <div
                className="absolute left-0 top-0 h-full"
                style={{
                  width: `${((threshold * 100 - 40) / 60) * 100}%`,
                  background: "linear-gradient(90deg, #22c55e, #86efac)",
                }}
              />
              {/* Blue zone (gasoline region) */}
              <div
                className="absolute top-0 h-full right-0"
                style={{
                  left: `${((threshold * 100 - 40) / 60) * 100}%`,
                  background: "linear-gradient(90deg, #93c5fd, #3b82f6)",
                }}
              />
              {/* Threshold line */}
              <div
                className="absolute top-0 h-full w-0.5 bg-gray-800"
                style={{ left: `${((threshold * 100 - 40) / 60) * 100}%` }}
              />
              {/* Needle */}
              <div
                className="absolute top-0 h-full w-1 bg-red-600 rounded"
                style={{ left: `${gaugePosition}%`, transform: "translateX(-50%)" }}
              />
            </div>
            <div className="flex justify-between text-xs" style={{ color: "var(--muted)" }}>
              <span>40%</span>
              <span className="font-bold">{fmtPct(threshold)} threshold</span>
              <span>100%</span>
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span style={{ color: "#16a34a" }}>Ethanol Zone</span>
              <span style={{ color: "#2563eb" }}>Gasoline Zone</span>
            </div>
          </div>
        )}

        {/* ── COST PER KM ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Cost per Kilometre Comparison
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Gasoline Efficiency (km/L)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={gasEfficiency}
                onChange={(e) => setGasEfficiency(e.target.value)}
                className="input-field"
                placeholder="Default: 12"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Ethanol Efficiency (km/L)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={ethanolEfficiency}
                onChange={(e) => setEthanolEfficiency(e.target.value)}
                className="input-field"
                placeholder="Default: 8.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
              Monthly Distance (km)
            </label>
            <input
              type="number"
              step="100"
              min="0"
              value={monthlyKm}
              onChange={(e) => setMonthlyKm(e.target.value)}
              className="input-field"
              placeholder="Default: 1000"
            />
          </div>

          {result && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <div className="result-card" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Ethanol Cost/km</p>
                <p className="text-xl font-bold" style={{ color: "#16a34a" }}>
                  {fmtBRL(result.costPerKmEthanol)}/km
                </p>
                <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                  Monthly: {fmtBRL(result.monthlyCostEthanol)}
                </p>
              </div>
              <div className="result-card" style={{ background: "#eff6ff", borderColor: "#bfdbfe" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Gasoline Cost/km</p>
                <p className="text-xl font-bold" style={{ color: "#2563eb" }}>
                  {fmtBRL(result.costPerKmGas)}/km
                </p>
                <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                  Monthly: {fmtBRL(result.monthlyCostGas)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── MONTHLY & ANNUAL SAVINGS ── */}
        {result && (
          <div className="tool-card mb-8">
            <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
              Savings Estimate
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Monthly Savings</p>
                <p className="text-2xl font-bold" style={{ color: "#16a34a" }}>
                  {fmtBRL(result.monthlySavings)}
                </p>
                <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                  by using {result.cheaperFuel}
                </p>
              </div>
              <div className="result-card" style={{ background: "#fefce8", borderColor: "#fde68a" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Annual Savings Projection</p>
                <p className="text-2xl font-bold" style={{ color: "#b45309" }}>
                  {fmtBRL(result.annualSavings)}
                </p>
                <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                  estimated over 12 months
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── QUICK REFERENCE TABLE ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Quick Reference Table
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            Common price combinations showing which fuel is better (using the {useE30 ? "73%" : "70%"} threshold).
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--card-border)]">
                  <th className="text-left py-2 pr-4" style={{ color: "var(--foreground)" }}>Ethanol (R$/L)</th>
                  <th className="text-left py-2 pr-4" style={{ color: "var(--foreground)" }}>Gasoline (R$/L)</th>
                  <th className="text-left py-2 pr-4" style={{ color: "var(--foreground)" }}>Ratio</th>
                  <th className="text-left py-2" style={{ color: "var(--foreground)" }}>Better Choice</th>
                </tr>
              </thead>
              <tbody>
                {QUICK_REF.map((row, i) => {
                  const r = row.ethanol / row.gasoline;
                  const better = r <= threshold ? "Ethanol" : "Gasoline";
                  return (
                    <tr key={i} className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4">{fmtBRL(row.ethanol)}</td>
                      <td className="py-2 pr-4">{fmtBRL(row.gasoline)}</td>
                      <td className="py-2 pr-4">{fmtPct(r)}</td>
                      <td
                        className="py-2 font-semibold"
                        style={{ color: better === "Ethanol" ? "#16a34a" : "#2563eb" }}
                      >
                        {better} &#10003;
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── TIPS ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Tips
          </h2>
          <ul className="space-y-2 text-sm" style={{ color: "var(--foreground)" }}>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">&#9679;</span>
              <span>Ethanol has approximately 70% of gasoline&apos;s energy density, which is why the 70% threshold exists.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">&#9679;</span>
              <span>Flex-fuel vehicles (veiculos flex) can run on either ethanol or gasoline, or any blend of both.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">&#9679;</span>
              <span>Always check prices at multiple local stations &mdash; prices can vary significantly even within the same city.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">&#9679;</span>
              <span>Since August 2025, Brazil increased the mandatory anhydrous ethanol blend in gasoline from 27% to 30% (E30), which may shift the break-even ratio closer to 73% for newer vehicles.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-600 mt-0.5">&#9679;</span>
              <span>Ethanol tends to be cheaper in sugarcane-producing states like Sao Paulo, Goias, and Mato Grosso do Sul.</span>
            </li>
          </ul>
        </div>

        {/* ── SEO CONTENT ── */}
        <div className="seo-content tool-card mb-8">
          <h2 style={{ color: "var(--foreground)" }}>
            The 70% Rule: Ethanol vs Gasoline in Brazil
          </h2>
          <p style={{ color: "var(--foreground)" }}>
            In Brazil, millions of drivers own flex-fuel vehicles (veiculos flex) that can run on either hydrous ethanol
            (alcool, also called etanol) or gasoline (gasolina). The key question every driver faces at the pump is:
            should I fill up with ethanol or gasoline? The answer lies in a simple calculation known as the &quot;70%
            rule&quot; (regra dos 70%).
          </p>
          <p style={{ color: "var(--foreground)" }}>
            The rule is straightforward: divide the price of ethanol by the price of gasoline. If the result is 0.70 (70%)
            or less, ethanol is the more economical choice. If it is above 70%, gasoline offers better value for money.
            This threshold exists because ethanol contains roughly 70% of the energy per litre compared to gasoline. A
            flex-fuel car typically travels about 70% of the distance on a litre of ethanol compared to a litre of gasoline.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>
            E30 Gasoline and the Updated Threshold
          </h2>
          <p style={{ color: "var(--foreground)" }}>
            Since August 2025, Brazil has mandated that all gasoline sold at the pump contain 30% anhydrous ethanol (up
            from 27%). This blend, known as E30 or &quot;gasolina C&quot; with 30% ethanol, slightly reduces the energy
            gap between pump gasoline and hydrous ethanol. As a result, some automotive engineers and consumer groups
            now suggest that the break-even threshold should be adjusted to approximately 73% for vehicles optimised for
            E30 gasoline. This calculator lets you toggle between the standard 70% threshold and the E30-adjusted 73%
            threshold to see how the recommendation changes.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>
            Flex-Fuel Vehicles in Brazil
          </h2>
          <p style={{ color: "var(--foreground)" }}>
            Brazil is the world&apos;s largest market for flex-fuel vehicles. Since their introduction in 2003, flex-fuel
            cars have become the dominant vehicle type, accounting for over 80% of new car sales. These vehicles use
            sensors to detect the ethanol-gasoline ratio in the fuel tank and automatically adjust engine parameters
            such as ignition timing and fuel injection for optimal performance. Major manufacturers including Fiat,
            Volkswagen, Chevrolet (GM), Hyundai, and Toyota all offer flex-fuel models for the Brazilian market.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>
            Regional Price Differences in Brazil
          </h2>
          <p style={{ color: "var(--foreground)" }}>
            Fuel prices in Brazil vary significantly by state and region. Ethanol tends to be considerably cheaper in
            the Centre-West and Southeast regions, particularly in sugarcane-producing states like Sao Paulo, Goias,
            Minas Gerais, and Mato Grosso do Sul, where it is produced in large quantities. In contrast, ethanol
            prices in the North and Northeast can be much higher due to transportation costs, often making gasoline
            the better option in those areas. The ANP (Agencia Nacional do Petroleo, Gas Natural e Biocombustiveis)
            publishes weekly price surveys that help consumers compare prices across the country.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>
            Environmental Benefits of Ethanol
          </h2>
          <p style={{ color: "var(--foreground)" }}>
            Beyond economics, ethanol offers significant environmental advantages. Sugarcane ethanol produced in Brazil
            reduces greenhouse gas emissions by up to 90% compared to gasoline over its lifecycle. The sugarcane plant
            absorbs CO2 as it grows, partially offsetting the emissions from burning the fuel. Brazil&apos;s ethanol
            programme (Pro-Alcool, now RenovaBio) has been instrumental in reducing the country&apos;s dependence on
            fossil fuels since the 1970s. The RenovaBio programme, launched in 2017, uses decarbonisation credits
            (CBIOs) to incentivise cleaner biofuel production. When ethanol and gasoline are similarly priced,
            choosing ethanol can be a greener decision even if the financial savings are marginal.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>
            How to Use This Calculator
          </h2>
          <p style={{ color: "var(--foreground)" }}>
            Enter the current ethanol and gasoline prices at your local station (in R$ per litre). The calculator
            instantly determines the price ratio and tells you which fuel to choose. For a more detailed comparison,
            enter your vehicle&apos;s fuel efficiency for each fuel type (in km/L) and your estimated monthly driving
            distance. The tool then calculates cost per kilometre, monthly fuel expenses, and projected annual savings.
            Use the E30 toggle if your vehicle was manufactured after 2025 and is optimised for the higher ethanol blend
            in gasoline.
          </p>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>
      </div>

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Brazil Fuel Calculator — Ethanol vs Gasoline",
            description: META.description,
            url: `${SITE_URL}/tools/brazil-fuel-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
