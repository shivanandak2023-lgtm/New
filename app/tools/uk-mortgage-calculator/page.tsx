"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Mortgage Calculator 2024-25",
  description:
    "Free UK mortgage calculator. Calculate monthly repayments, total interest, LTV ratio, and stamp duty estimate for repayment and interest-only mortgages.",
  keywords:
    "UK mortgage calculator, mortgage calculator UK, how much is my mortgage, mortgage repayment calculator, interest only mortgage calculator, LTV calculator, stamp duty estimate",
};

interface MortgageResult {
  propertyPrice: number;
  deposit: number;
  loanAmount: number;
  ltv: number;
  monthlyRepayment: number;
  totalRepaid: number;
  totalInterest: number;
  monthlyInterestOnly: number;
  totalInterestOnly: number;
  stampDuty: number;
}

export default function UKMortgageCalculatorPage() {
  const [propertyPrice, setPropertyPrice] = useState<string>("300000");
  const [depositPercent, setDepositPercent] = useState<string>("10");
  const [interestRate, setInterestRate] = useState<string>("4.5");
  const [term, setTerm] = useState<string>("25");
  const [mortgageType, setMortgageType] = useState<string>("repayment");
  const [isFirstTimeBuyer, setIsFirstTimeBuyer] = useState<boolean>(false);
  const [result, setResult] = useState<MortgageResult | null>(null);

  function calculateStampDuty(price: number, ftb: boolean): number {
    if (ftb && price <= 425000) {
      if (price <= 300000) return 0;
      return (price - 300000) * 0.05;
    }
    let duty = 0;
    const bands = [
      { limit: 250000, rate: 0 },
      { limit: 925000, rate: 0.05 },
      { limit: 1500000, rate: 0.10 },
      { limit: Infinity, rate: 0.12 },
    ];
    let prev = 0;
    for (const band of bands) {
      if (price <= prev) break;
      const taxable = Math.min(price, band.limit) - prev;
      duty += Math.max(0, taxable) * band.rate;
      prev = band.limit;
    }
    return duty;
  }

  function calculate() {
    const price = parseFloat(propertyPrice) || 0;
    const depPct = parseFloat(depositPercent) || 0;
    const rate = parseFloat(interestRate) || 0;
    const years = parseInt(term) || 25;
    if (price <= 0 || rate <= 0) return;

    const deposit = price * (depPct / 100);
    const loanAmount = price - deposit;
    const ltv = (loanAmount / price) * 100;
    const monthlyRate = rate / 100 / 12;
    const totalPayments = years * 12;

    // Repayment mortgage
    const monthlyRepayment =
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) /
      (Math.pow(1 + monthlyRate, totalPayments) - 1);
    const totalRepaid = monthlyRepayment * totalPayments;
    const totalInterest = totalRepaid - loanAmount;

    // Interest-only
    const monthlyInterestOnly = loanAmount * monthlyRate;
    const totalInterestOnly = monthlyInterestOnly * totalPayments;

    const stampDuty = calculateStampDuty(price, isFirstTimeBuyer);

    setResult({
      propertyPrice: price,
      deposit,
      loanAmount,
      ltv,
      monthlyRepayment,
      totalRepaid,
      totalInterest,
      monthlyInterestOnly,
      totalInterestOnly,
      stampDuty,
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
      <link rel="canonical" href={`${SITE_URL}/tools/uk-mortgage-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-mortgage-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Mortgage Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your monthly mortgage repayments, total interest paid, LTV ratio, and stamp duty estimate. Compare repayment and interest-only mortgages for 2024-25.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Property Price (&pound;)</label>
              <input type="number" value={propertyPrice} onChange={(e) => setPropertyPrice(e.target.value)} className="input-field" placeholder="e.g., 300000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Deposit (%)</label>
              <input type="number" value={depositPercent} onChange={(e) => setDepositPercent(e.target.value)} className="input-field" placeholder="e.g., 10" min="0" max="100" step="1" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Interest Rate (%)</label>
              <input type="number" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} className="input-field" placeholder="e.g., 4.5" min="0" step="0.1" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mortgage Term (years)</label>
              <select value={term} onChange={(e) => setTerm(e.target.value)} className="input-field">
                <option value="15">15 years</option>
                <option value="20">20 years</option>
                <option value="25">25 years</option>
                <option value="30">30 years</option>
                <option value="35">35 years</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mortgage Type</label>
              <select value={mortgageType} onChange={(e) => setMortgageType(e.target.value)} className="input-field">
                <option value="repayment">Repayment</option>
                <option value="interest-only">Interest-Only</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <input type="checkbox" id="ftb" checked={isFirstTimeBuyer} onChange={(e) => setIsFirstTimeBuyer(e.target.checked)} className="w-5 h-5 accent-[var(--primary)]" />
            <label htmlFor="ftb" className="text-sm font-medium">First-time buyer (stamp duty relief)</label>
          </div>
          <button onClick={calculate} className="btn-primary mt-6">Calculate Mortgage</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Monthly Payment</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(mortgageType === "repayment" ? result.monthlyRepayment : result.monthlyInterestOnly)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Total Repaid</p>
                <p className="text-2xl font-bold text-green-700">{fmt(mortgageType === "repayment" ? result.totalRepaid : result.totalInterestOnly + result.loanAmount)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Total Interest</p>
                <p className="text-2xl font-bold">{fmt(mortgageType === "repayment" ? result.totalInterest : result.totalInterestOnly)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">LTV Ratio</p>
                <p className="text-2xl font-bold">{result.ltv.toFixed(1)}%</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Mortgage Summary</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Detail</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Property Price</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.propertyPrice)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Deposit ({depositPercent}%)</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.deposit)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Loan Amount</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold">{fmt(result.loanAmount)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">LTV Ratio</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{result.ltv.toFixed(1)}%</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Stamp Duty Estimate</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.stampDuty)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Repayment vs Interest-Only Comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Type</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monthly Payment</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Total Interest</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Total Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Repayment</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(result.monthlyRepayment)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.totalInterest)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.totalRepaid)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Interest-Only</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(result.monthlyInterestOnly)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.totalInterestOnly)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.totalInterestOnly + result.loanAmount)}</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Difference</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.monthlyRepayment - result.monthlyInterestOnly)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-green-700">{fmt(result.totalInterest - result.totalInterestOnly)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-green-700">{fmt(result.totalRepaid - (result.totalInterestOnly + result.loanAmount))}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-[var(--muted)]">With interest-only, you must repay the full loan amount ({fmt(result.loanAmount)}) at the end of the term.</p>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>How Does a UK Mortgage Work?</h2>
          <p>
            A mortgage is a secured loan used to purchase property in the UK. With a repayment mortgage, your monthly payment covers both interest and a portion of the capital, so you gradually pay off the full loan over the term. With an interest-only mortgage, you only pay interest each month and must repay the full loan amount at the end of the term. This UK mortgage calculator helps you compare both options and understand the total cost of your mortgage over its full term.
          </p>

          <h2>Understanding LTV (Loan-to-Value) Ratio</h2>
          <p>
            The loan-to-value ratio is the percentage of the property price you borrow as a mortgage. For example, if you buy a &pound;300,000 property with a &pound;30,000 deposit (10%), your LTV is 90%. Lower LTV ratios typically mean better interest rates from lenders, because you present less risk. Most UK lenders require a minimum 5% deposit (95% LTV), though the best rates are usually available at 60% LTV or below. This mortgage calculator UK tool shows your LTV alongside your monthly payments.
          </p>

          <h2>Stamp Duty Land Tax (SDLT)</h2>
          <p>
            When buying property in England or Northern Ireland, you pay Stamp Duty Land Tax on purchases above &pound;250,000. First-time buyers pay no stamp duty on the first &pound;300,000 for properties up to &pound;425,000. The standard rates are 0% up to &pound;250,000, 5% on the portion from &pound;250,001 to &pound;925,000, 10% on &pound;925,001 to &pound;1,500,000, and 12% above &pound;1,500,000. This calculator includes a quick stamp duty estimate to help you understand the full upfront cost of purchasing a property.
          </p>

          <h2>Repayment vs Interest-Only Mortgages</h2>
          <p>
            With a repayment mortgage, you pay off the entire loan by the end of the term, meaning you own your property outright. Monthly payments are higher, but you build equity over time and pay less interest overall. Interest-only mortgages have lower monthly payments but you must have a plan to repay the capital at the end. The comparison table in this how much is my mortgage calculator shows the significant difference in total cost between the two types, helping you make an informed decision.
          </p>

          <h2>How Interest Rates Affect Your Mortgage</h2>
          <p>
            Even small changes in interest rates can have a large impact on your monthly payments and total cost. For example, on a &pound;270,000 mortgage over 25 years, the difference between 4% and 5% interest is roughly &pound;150 per month and over &pound;45,000 in total interest. Fixed-rate mortgages lock your rate for a set period (typically 2 or 5 years), while variable-rate mortgages can change with the Bank of England base rate. Use this mortgage repayment calculator to test different rates and see how they affect your costs.
          </p>

          <h2>Tips for Getting the Best UK Mortgage Deal</h2>
          <p>
            To secure the best mortgage rate in the UK, aim for the lowest LTV you can afford, as rates drop significantly at key thresholds like 90%, 85%, 80%, 75%, and 60%. Check your credit report before applying and correct any errors. Consider using a mortgage broker who can access deals not available directly. Factor in arrangement fees, valuation fees, and solicitor costs alongside the interest rate. Remember that the cheapest monthly payment is not always the best deal when you account for fees and total cost over the full term.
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
            name: "UK Mortgage Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-mortgage-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
