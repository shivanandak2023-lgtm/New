"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Rental Yield Calculator 2024-25",
  description:
    "Free UK rental yield calculator. Calculate gross yield, net yield, annual profit, ROI, and buy-to-let mortgage cash flow for investment properties.",
  keywords:
    "rental yield calculator UK, buy to let calculator, property yield calculator, gross yield, net yield, rental income calculator, buy to let mortgage, rental ROI",
};

interface RentalResult {
  propertyPrice: number;
  annualRent: number;
  annualCosts: number;
  grossYield: number;
  netYield: number;
  annualProfit: number;
  roi: number;
  // BTL mortgage section
  btlLoanAmount: number;
  btlMonthlyInterest: number;
  btlAnnualInterest: number;
  btlMonthlyCashFlow: number;
  btlAnnualCashFlow: number;
  btlCashOnCashReturn: number;
}

export default function UKRentalYieldPage() {
  const [propertyPrice, setPropertyPrice] = useState<string>("250000");
  const [monthlyRent, setMonthlyRent] = useState<string>("1200");
  const [managementFees, setManagementFees] = useState<string>("1440");
  const [insurance, setInsurance] = useState<string>("300");
  const [maintenance, setMaintenance] = useState<string>("1000");
  const [voidWeeks, setVoidWeeks] = useState<string>("2");
  const [btlDeposit, setBtlDeposit] = useState<string>("25");
  const [btlRate, setBtlRate] = useState<string>("5.5");
  const [result, setResult] = useState<RentalResult | null>(null);

  function calculate() {
    const price = parseFloat(propertyPrice) || 0;
    const rent = parseFloat(monthlyRent) || 0;
    const mgmt = parseFloat(managementFees) || 0;
    const ins = parseFloat(insurance) || 0;
    const maint = parseFloat(maintenance) || 0;
    const voids = parseFloat(voidWeeks) || 0;
    const depPct = parseFloat(btlDeposit) || 25;
    const rate = parseFloat(btlRate) || 5.5;

    if (price <= 0 || rent <= 0) return;

    const annualRentFull = rent * 12;
    const voidLoss = (rent * voids) / 4.33;
    const annualRent = annualRentFull - voidLoss;
    const annualCosts = mgmt + ins + maint;
    const netIncome = annualRent - annualCosts;

    const grossYield = (annualRentFull / price) * 100;
    const netYield = (netIncome / price) * 100;

    // BTL mortgage (interest-only)
    const deposit = price * (depPct / 100);
    const btlLoanAmount = price - deposit;
    const btlMonthlyInterest = (btlLoanAmount * (rate / 100)) / 12;
    const btlAnnualInterest = btlMonthlyInterest * 12;
    const btlMonthlyCashFlow = rent - btlMonthlyInterest - annualCosts / 12;
    const btlAnnualCashFlow = netIncome - btlAnnualInterest;
    const btlCashOnCashReturn = deposit > 0 ? (btlAnnualCashFlow / deposit) * 100 : 0;

    setResult({
      propertyPrice: price,
      annualRent,
      annualCosts,
      grossYield,
      netYield,
      annualProfit: netIncome,
      roi: netYield,
      btlLoanAmount,
      btlMonthlyInterest,
      btlAnnualInterest,
      btlMonthlyCashFlow,
      btlAnnualCashFlow,
      btlCashOnCashReturn,
    });
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-rental-yield`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-rental-yield`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Rental Yield Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate gross and net rental yield, annual profit, and buy-to-let mortgage cash flow for UK investment properties.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4">Property Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Property Price (&pound;)</label>
              <input type="number" value={propertyPrice} onChange={(e) => setPropertyPrice(e.target.value)} className="input-field" placeholder="e.g., 250000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Monthly Rent (&pound;)</label>
              <input type="number" value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} className="input-field" placeholder="e.g., 1200" min="0" />
            </div>
          </div>
          <h3 className="text-md font-semibold mt-6 mb-3">Annual Costs</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Management Fees (&pound;/year)</label>
              <input type="number" value={managementFees} onChange={(e) => setManagementFees(e.target.value)} className="input-field" placeholder="e.g., 1440" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Insurance (&pound;/year)</label>
              <input type="number" value={insurance} onChange={(e) => setInsurance(e.target.value)} className="input-field" placeholder="e.g., 300" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Maintenance (&pound;/year)</label>
              <input type="number" value={maintenance} onChange={(e) => setMaintenance(e.target.value)} className="input-field" placeholder="e.g., 1000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Void Periods (weeks/year)</label>
              <input type="number" value={voidWeeks} onChange={(e) => setVoidWeeks(e.target.value)} className="input-field" placeholder="e.g., 2" min="0" max="52" />
            </div>
          </div>
          <h3 className="text-md font-semibold mt-6 mb-3">Buy-to-Let Mortgage</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Deposit (%)</label>
              <input type="number" value={btlDeposit} onChange={(e) => setBtlDeposit(e.target.value)} className="input-field" placeholder="e.g., 25" min="0" max="100" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mortgage Rate (%)</label>
              <input type="number" value={btlRate} onChange={(e) => setBtlRate(e.target.value)} className="input-field" placeholder="e.g., 5.5" min="0" step="0.1" />
            </div>
          </div>
          <button onClick={calculate} className="btn-primary mt-6">Calculate Yield</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Gross Yield</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{result.grossYield.toFixed(2)}%</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Net Yield</p>
                <p className="text-2xl font-bold text-green-700">{result.netYield.toFixed(2)}%</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Annual Profit</p>
                <p className={`text-2xl font-bold ${result.annualProfit >= 0 ? "text-green-700" : "text-red-600"}`}>{fmtExact(result.annualProfit)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Cash-on-Cash Return</p>
                <p className={`text-2xl font-bold ${result.btlCashOnCashReturn >= 0 ? "text-green-700" : "text-red-600"}`}>{result.btlCashOnCashReturn.toFixed(2)}%</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Income &amp; Costs Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Item</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Annual</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monthly</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Rental Income (after voids)</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(result.annualRent)}</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(result.annualRent / 12)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Total Costs</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.annualCosts)}</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.annualCosts / 12)}</td></tr>
                    <tr className="bg-green-50"><td className="border border-[var(--card-border)] px-3 py-2 font-bold">Net Profit (before mortgage)</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-green-700">{fmtExact(result.annualProfit)}</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-green-700">{fmtExact(result.annualProfit / 12)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Buy-to-Let Mortgage Cash Flow</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Item</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Annual</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monthly</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Mortgage Amount</td><td className="border border-[var(--card-border)] px-3 py-2 text-right" colSpan={2}>{fmt(result.btlLoanAmount)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Interest-Only Payment</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.btlAnnualInterest)}</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.btlMonthlyInterest)}</td></tr>
                    <tr className={`${result.btlAnnualCashFlow >= 0 ? "bg-green-50" : "bg-red-50"}`}><td className="border border-[var(--card-border)] px-3 py-2 font-bold">Cash Flow (after mortgage)</td><td className={`border border-[var(--card-border)] px-3 py-2 text-right font-bold ${result.btlAnnualCashFlow >= 0 ? "text-green-700" : "text-red-600"}`}>{fmtExact(result.btlAnnualCashFlow)}</td><td className={`border border-[var(--card-border)] px-3 py-2 text-right font-bold ${result.btlMonthlyCashFlow >= 0 ? "text-green-700" : "text-red-600"}`}>{fmtExact(result.btlMonthlyCashFlow)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>What Is Rental Yield?</h2>
          <p>
            Rental yield is the annual rental income expressed as a percentage of the property value. It is the most common measure used by UK property investors to evaluate whether a buy-to-let property is a good investment. Gross yield is calculated by dividing the annual rent by the property price. Net yield accounts for annual costs such as management fees, insurance, maintenance, and void periods. This rental yield calculator UK helps you calculate both metrics instantly to compare properties.
          </p>

          <h2>Gross Yield vs Net Yield</h2>
          <p>
            Gross yield is a quick indicator that ignores costs, calculated as (annual rent / property price) x 100. A good gross yield in the UK is typically 5% or above. Net yield gives a more accurate picture by deducting annual running costs from the rental income before dividing by the property price. The difference between gross and net yield can be 1-3 percentage points depending on costs. Always use net yield when making investment decisions, as this property yield calculator shows both figures clearly.
          </p>

          <h2>Buy-to-Let Mortgages in the UK</h2>
          <p>
            Most buy-to-let mortgages in the UK are interest-only, meaning you only pay the interest each month and the full loan amount remains outstanding. Lenders typically require a minimum 25% deposit, and most require the rental income to cover at least 125-145% of the mortgage interest payment. Buy-to-let mortgage rates are usually 1-2% higher than residential rates. This buy to let calculator includes an interest-only mortgage section so you can see your actual monthly cash flow after the mortgage payment.
          </p>

          <h2>Understanding Cash-on-Cash Return</h2>
          <p>
            Cash-on-cash return measures the annual cash flow relative to the total cash invested (your deposit plus purchase costs). It is a more useful metric than yield for leveraged investments because it accounts for the mortgage. For example, if you invest a &pound;62,500 deposit and generate &pound;3,000 annual cash flow after all costs and mortgage payments, your cash-on-cash return is 4.8%. This is the true return on your invested capital and is essential for comparing buy-to-let investments.
          </p>

          <h2>Costs Every Landlord Should Account For</h2>
          <p>
            When calculating net yield, include all operating costs: letting agent management fees (typically 10-15% of rent), landlord insurance (&pound;200-500 per year), maintenance and repairs (budget 1-2% of property value annually), void periods (typically 2-4 weeks per year), gas safety certificates, electrical checks, and energy performance certificates. Ground rent and service charges apply to leasehold properties. Failing to account for all costs is the most common mistake new landlords make.
          </p>

          <h2>Tax Implications for UK Landlords</h2>
          <p>
            Rental income is taxable in the UK. You can deduct allowable expenses including mortgage interest (as a 20% tax credit), repairs, insurance, agent fees, and other running costs. Since April 2020, mortgage interest relief has been restricted to a basic-rate tax credit of 20%, which means higher-rate taxpayers pay more tax than before. You may also need to pay capital gains tax when selling the property. Understanding the full tax picture is essential when evaluating buy-to-let investments in the UK market.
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
            name: "UK Rental Yield Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-rental-yield`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
