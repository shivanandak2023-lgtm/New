"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Corporation Tax Calculator 2024-25",
  description:
    "Free UK corporation tax calculator for 2024-25. Calculate corporation tax with small profits rate 19%, main rate 25%, and marginal relief for profits £50K-£250K.",
  keywords:
    "corporation tax calculator UK, company tax calculator, corporation tax rate 2024, marginal relief corporation tax, small profits rate, UK company tax",
};

interface CorpTaxResult {
  taxableProfit: number;
  corporationTax: number;
  marginalRelief: number;
  effectiveRate: number;
  profitAfterTax: number;
  band: string;
  breakdown: { description: string; amount: number }[];
}

export default function UKCorporationTaxPage() {
  const [taxableProfit, setTaxableProfit] = useState<string>("100000");
  const [associatedCompanies, setAssociatedCompanies] = useState<string>("0");
  const [result, setResult] = useState<CorpTaxResult | null>(null);

  function calculate() {
    const profit = parseFloat(taxableProfit) || 0;
    const assoc = (parseInt(associatedCompanies) || 0) + 1; // include this company

    if (profit <= 0) return;

    // Thresholds adjusted for associated companies
    const lowerLimit = 50000 / assoc;
    const upperLimit = 250000 / assoc;

    const breakdown: { description: string; amount: number }[] = [];
    let corporationTax: number;
    let marginalRelief = 0;
    let band: string;

    if (profit <= lowerLimit) {
      // Small profits rate: 19%
      corporationTax = profit * 0.19;
      band = "Small Profits Rate (19%)";
      breakdown.push({ description: `${profit.toLocaleString("en-GB")} x 19%`, amount: corporationTax });
    } else if (profit > upperLimit) {
      // Main rate: 25%
      corporationTax = profit * 0.25;
      band = "Main Rate (25%)";
      breakdown.push({ description: `${profit.toLocaleString("en-GB")} x 25%`, amount: corporationTax });
    } else {
      // Marginal relief
      // Tax at main rate first
      const mainRateTax = profit * 0.25;
      // Marginal relief formula: 3/200 x (Upper Limit - Profit) x (Profit / Profit)
      // Simplified: 3/200 x (Upper Limit - Profit)
      marginalRelief = (3 / 200) * (upperLimit - profit);
      corporationTax = mainRateTax - marginalRelief;
      band = "Marginal Relief Band";
      breakdown.push({ description: `Tax at main rate: ${profit.toLocaleString("en-GB")} x 25%`, amount: mainRateTax });
      breakdown.push({ description: `Marginal relief: 3/200 x (${upperLimit.toLocaleString("en-GB")} - ${profit.toLocaleString("en-GB")})`, amount: -marginalRelief });
    }

    const effectiveRate = profit > 0 ? (corporationTax / profit) * 100 : 0;
    const profitAfterTax = profit - corporationTax;

    setResult({
      taxableProfit: profit,
      corporationTax,
      marginalRelief,
      effectiveRate,
      profitAfterTax,
      band,
      breakdown,
    });
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  // Comparison table for different profit levels
  const profitLevels = [25000, 50000, 75000, 100000, 150000, 200000, 250000, 500000, 1000000];

  function quickCalcTax(profit: number): { tax: number; effectiveRate: number } {
    const assoc = (parseInt(associatedCompanies) || 0) + 1;
    const lower = 50000 / assoc;
    const upper = 250000 / assoc;
    let tax: number;
    if (profit <= lower) {
      tax = profit * 0.19;
    } else if (profit > upper) {
      tax = profit * 0.25;
    } else {
      tax = profit * 0.25 - (3 / 200) * (upper - profit);
    }
    return { tax, effectiveRate: profit > 0 ? (tax / profit) * 100 : 0 };
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-corporation-tax`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-corporation-tax`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Corporation Tax Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your UK corporation tax for 2024-25 with the small profits rate (19%), main rate (25%), and marginal relief for profits between &pound;50,000 and &pound;250,000.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Taxable Profit (&pound;)</label>
              <input type="number" value={taxableProfit} onChange={(e) => setTaxableProfit(e.target.value)} className="input-field" placeholder="e.g., 100000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Associated Companies (excluding this one)</label>
              <input type="number" value={associatedCompanies} onChange={(e) => setAssociatedCompanies(e.target.value)} className="input-field" placeholder="e.g., 0" min="0" />
              <p className="text-xs text-[var(--muted)] mt-1">Thresholds are divided by number of associated companies + 1</p>
            </div>
          </div>
          <button onClick={calculate} className="btn-primary mt-6">Calculate Corporation Tax</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Taxable Profit</p>
                <p className="text-2xl font-bold">{fmt(result.taxableProfit)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Corporation Tax</p>
                <p className="text-2xl font-bold text-red-700">{fmtExact(result.corporationTax)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Effective Rate</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{result.effectiveRate.toFixed(2)}%</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Profit After Tax</p>
                <p className="text-2xl font-bold text-green-700">{fmt(result.profitAfterTax)}</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-2">Tax Band: {result.band}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Calculation</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.breakdown.map((item, i) => (
                      <tr key={i} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">{item.description}</td>
                        <td className={`border border-[var(--card-border)] px-3 py-2 text-right ${item.amount < 0 ? "text-green-600" : "text-red-600"}`}>{item.amount < 0 ? `-${fmtExact(Math.abs(item.amount))}` : fmtExact(item.amount)}</td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Corporation Tax Payable</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-red-700">{fmtExact(result.corporationTax)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {result.marginalRelief > 0 && (
                <div className="mt-3 p-3 bg-green-50 rounded-lg text-sm">
                  <strong>Marginal Relief Saved:</strong> {fmtExact(result.marginalRelief)} &mdash; This reduces your effective rate from 25% to {result.effectiveRate.toFixed(2)}%.
                </div>
              )}
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Corporation Tax at Different Profit Levels</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Profit</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Tax</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Effective Rate</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">After Tax</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profitLevels.map((p) => {
                      const { tax, effectiveRate: er } = quickCalcTax(p);
                      return (
                        <tr key={p} className={p === result.taxableProfit ? "bg-blue-50 font-semibold" : "hover:bg-[var(--muted-bg)]"}>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(p)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(tax)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{er.toFixed(2)}%</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(p - tax)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Corporation Tax Rates 2024-25</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Band</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Profit Range</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Small Profits Rate</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">Up to &pound;50,000</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">19%</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Marginal Relief</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">&pound;50,001 &ndash; &pound;250,000</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">19% &ndash; 25%</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Main Rate</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">Over &pound;250,000</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">25%</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>UK Corporation Tax Rates for 2024-25</h2>
          <p>
            From April 2023, the UK corporation tax system introduced two rates. The small profits rate of 19% applies to companies with taxable profits of &pound;50,000 or less. The main rate of 25% applies to companies with profits over &pound;250,000. For companies with profits between these thresholds, marginal relief applies to create a gradual transition between the two rates. This corporation tax calculator UK tool handles all three scenarios and shows you the exact amount of tax and your effective rate.
          </p>

          <h2>How Marginal Relief Works</h2>
          <p>
            Marginal relief is designed to provide a smooth transition between the 19% small profits rate and the 25% main rate. The formula is: Marginal Relief = 3/200 x (Upper Limit - Taxable Profits) x (Taxable Profits / Taxable Profits). In practice, this simplifies to 3/200 x (Upper Limit - Profits). For example, a company with &pound;100,000 profit pays 25% tax (&pound;25,000) minus marginal relief of 3/200 x (&pound;250,000 - &pound;100,000) = &pound;2,250, resulting in tax of &pound;22,750 and an effective rate of 22.75%.
          </p>

          <h2>The Marginal Rate Trap</h2>
          <p>
            Between &pound;50,000 and &pound;250,000, the marginal effective tax rate is actually 26.5%, not between 19% and 25% as you might expect. This is because marginal relief is withdrawn as profits increase, creating a steeper effective rate on each additional pound of profit within this band. If your company&apos;s profits are just above &pound;50,000, it may be worth considering whether pension contributions, charitable donations, or other tax-efficient strategies could bring profits back below the threshold.
          </p>

          <h2>Associated Companies and Thresholds</h2>
          <p>
            If you control or are associated with other companies, the &pound;50,000 and &pound;250,000 thresholds are divided between all associated companies. For example, if you have one associated company, the lower limit becomes &pound;25,000 and the upper limit &pound;125,000. This prevents business owners from splitting activities across multiple companies solely to benefit from the small profits rate. Dormant companies and certain holding companies may be excluded from the count.
          </p>

          <h2>Reducing Your Corporation Tax Bill</h2>
          <p>
            Legitimate ways to reduce corporation tax include claiming all allowable business expenses, making pension contributions from the company (which are deductible and avoid the marginal rate trap), claiming capital allowances on equipment and vehicles, using the Annual Investment Allowance (AIA) of &pound;1 million for qualifying capital expenditure, and claiming R&amp;D tax credits if your company undertakes qualifying research and development activities. The Super Deduction ended in March 2023, but Full Expensing at 100% for qualifying plant and machinery investments continues.
          </p>

          <h2>When to Pay Corporation Tax</h2>
          <p>
            Most companies must pay corporation tax 9 months and 1 day after the end of their accounting period. Large companies (profits over &pound;1.5 million) must make quarterly instalment payments. You must file your Company Tax Return (CT600) within 12 months of the end of your accounting period. Late payment incurs interest, and late filing results in automatic penalties starting at &pound;100 for returns up to 3 months late, increasing to &pound;500 and then 10% of the unpaid tax for longer delays. Use this company tax calculator to plan your payments accurately.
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
            name: "UK Corporation Tax Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-corporation-tax`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
