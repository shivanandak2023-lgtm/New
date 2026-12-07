"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Dividend Tax Calculator 2024-25",
  description:
    "Free UK dividend tax calculator for 2024-25. Calculate dividend tax with £1,000 allowance, income tax, NI, and optimal salary vs dividend split for directors.",
  keywords:
    "dividend tax calculator UK, dividend calculator, salary vs dividends, dividend tax rates 2024, dividend allowance, company director tax, limited company tax",
};

interface DividendResult {
  salary: number;
  dividendIncome: number;
  totalIncome: number;
  personalAllowance: number;
  // Salary taxes
  salaryIncomeTax: number;
  salaryNI: number;
  employerNI: number;
  // Dividend taxes
  dividendAllowance: number;
  taxableDividend: number;
  dividendTaxBasic: number;
  dividendTaxHigher: number;
  dividendTaxAdditional: number;
  totalDividendTax: number;
  // Totals
  totalTax: number;
  totalNetIncome: number;
  effectiveRate: number;
  // Bands
  dividendBands: { band: string; rate: string; amount: number; tax: number }[];
}

export default function UKDividendTaxPage() {
  const [salary, setSalary] = useState<string>("12570");
  const [dividendIncome, setDividendIncome] = useState<string>("50000");
  const [result, setResult] = useState<DividendResult | null>(null);

  function calculate() {
    const sal = parseFloat(salary) || 0;
    const div = parseFloat(dividendIncome) || 0;

    if (sal + div <= 0) return;

    const totalIncome = sal + div;

    // Personal allowance
    let personalAllowance = 12570;
    if (totalIncome > 100000) {
      personalAllowance = Math.max(0, 12570 - (totalIncome - 100000) / 2);
    }

    // Salary income tax
    const taxableSalary = Math.max(0, sal - personalAllowance);
    let salaryIncomeTax = 0;
    let salRemaining = taxableSalary;
    if (salRemaining > 0) {
      const basic = Math.min(salRemaining, 37700);
      salaryIncomeTax += basic * 0.20;
      salRemaining -= basic;
    }
    if (salRemaining > 0) {
      const higher = Math.min(salRemaining, 87440);
      salaryIncomeTax += higher * 0.40;
      salRemaining -= higher;
    }
    if (salRemaining > 0) {
      salaryIncomeTax += salRemaining * 0.45;
    }

    // Salary NI (employee)
    let salaryNI = 0;
    if (sal > 12570) {
      salaryNI += (Math.min(sal, 50270) - 12570) * 0.08;
      if (sal > 50270) salaryNI += (sal - 50270) * 0.02;
    }

    // Employer NI
    let employerNI = 0;
    if (sal > 9100) {
      employerNI = (sal - 9100) * 0.138;
    }

    // Dividend tax
    const dividendAllowance = 1000;
    const taxableDividend = Math.max(0, div - dividendAllowance);

    // Work out how much of the basic rate band is used by salary
    const salaryAbovePA = Math.max(0, sal - personalAllowance);
    const basicBandRemaining = Math.max(0, 37700 - salaryAbovePA);
    const higherBandLimit = 125140 - personalAllowance - 37700;

    let divRemaining = taxableDividend;
    let dividendTaxBasic = 0;
    let dividendTaxHigher = 0;
    let dividendTaxAdditional = 0;
    const dividendBands: { band: string; rate: string; amount: number; tax: number }[] = [];

    // Basic rate on dividends: 8.75%
    if (divRemaining > 0 && basicBandRemaining > 0) {
      const inBasic = Math.min(divRemaining, basicBandRemaining);
      dividendTaxBasic = inBasic * 0.0875;
      if (inBasic > 0) dividendBands.push({ band: "Basic Rate", rate: "8.75%", amount: inBasic, tax: dividendTaxBasic });
      divRemaining -= inBasic;
    }

    // Higher rate on dividends: 33.75%
    if (divRemaining > 0) {
      const higherUsedBySalary = Math.max(0, salaryAbovePA - 37700);
      const higherBandRemaining = Math.max(0, higherBandLimit - higherUsedBySalary);
      const inHigher = Math.min(divRemaining, higherBandRemaining);
      dividendTaxHigher = inHigher * 0.3375;
      if (inHigher > 0) dividendBands.push({ band: "Higher Rate", rate: "33.75%", amount: inHigher, tax: dividendTaxHigher });
      divRemaining -= inHigher;
    }

    // Additional rate on dividends: 39.35%
    if (divRemaining > 0) {
      dividendTaxAdditional = divRemaining * 0.3935;
      dividendBands.push({ band: "Additional Rate", rate: "39.35%", amount: divRemaining, tax: dividendTaxAdditional });
    }

    const totalDividendTax = dividendTaxBasic + dividendTaxHigher + dividendTaxAdditional;
    const totalTax = salaryIncomeTax + salaryNI + totalDividendTax;
    const totalNetIncome = totalIncome - totalTax;
    const effectiveRate = totalIncome > 0 ? (totalTax / totalIncome) * 100 : 0;

    setResult({
      salary: sal,
      dividendIncome: div,
      totalIncome,
      personalAllowance,
      salaryIncomeTax,
      salaryNI,
      employerNI,
      dividendAllowance,
      taxableDividend,
      dividendTaxBasic,
      dividendTaxHigher,
      dividendTaxAdditional,
      totalDividendTax,
      totalTax,
      totalNetIncome,
      effectiveRate,
      dividendBands,
    });
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  // Optimal split scenarios
  const scenarios = [
    { label: "Min salary (NI threshold)", salary: 12570, dividend: (parseFloat(dividendIncome) || 0) + (parseFloat(salary) || 0) - 12570 },
    { label: "No salary, all dividends", salary: 0, dividend: (parseFloat(dividendIncome) || 0) + (parseFloat(salary) || 0) },
    { label: "Full PA salary", salary: 12570, dividend: (parseFloat(dividendIncome) || 0) + (parseFloat(salary) || 0) - 12570 },
  ];

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-dividend-tax`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-dividend-tax`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Dividend Tax Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your dividend tax for 2024-25, including the &pound;1,000 dividend allowance, income tax, and National Insurance. See the optimal salary vs dividend split for company directors.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Annual Salary (&pound;)</label>
              <input type="number" value={salary} onChange={(e) => setSalary(e.target.value)} className="input-field" placeholder="e.g., 12570" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Dividend Income (&pound;)</label>
              <input type="number" value={dividendIncome} onChange={(e) => setDividendIncome(e.target.value)} className="input-field" placeholder="e.g., 50000" min="0" />
            </div>
          </div>
          <button onClick={calculate} className="btn-primary mt-6">Calculate Dividend Tax</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Total Income</p>
                <p className="text-2xl font-bold">{fmt(result.totalIncome)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Total Tax</p>
                <p className="text-2xl font-bold text-red-700">{fmtExact(result.totalTax)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Net Income</p>
                <p className="text-2xl font-bold text-green-700">{fmtExact(result.totalNetIncome)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Effective Tax Rate</p>
                <p className="text-2xl font-bold">{result.effectiveRate.toFixed(1)}%</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Tax Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Component</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 font-bold" colSpan={2}>Salary: {fmt(result.salary)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Income Tax on Salary</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmtExact(result.salaryIncomeTax)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Employee NI</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmtExact(result.salaryNI)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-orange-600">Employer NI (company cost)</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-orange-600">{fmtExact(result.employerNI)}</td></tr>
                    <tr className="bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 font-bold" colSpan={2}>Dividends: {fmt(result.dividendIncome)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Dividend Allowance</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-green-600">{fmt(result.dividendAllowance)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Taxable Dividends</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.taxableDividend)}</td></tr>
                    {result.dividendBands.map((band, i) => (
                      <tr key={i} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Dividend Tax ({band.band} {band.rate})</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmtExact(band.tax)}</td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50"><td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total Personal Tax</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-red-700">{fmtExact(result.totalTax)}</td></tr>
                    <tr className="bg-green-50"><td className="border border-[var(--card-border)] px-3 py-2 font-bold">Net Income</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-green-700">{fmtExact(result.totalNetIncome)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Dividend Tax Bands</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Band</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Rate</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Amount</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Tax</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Dividend Allowance</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">0%</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(Math.min(result.dividendIncome, result.dividendAllowance))}</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(0)}</td></tr>
                    {result.dividendBands.map((band, i) => (
                      <tr key={i} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">{band.band}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{band.rate}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(band.amount)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(band.tax)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>How Does UK Dividend Tax Work?</h2>
          <p>
            Dividends in the UK are taxed separately from other income. For 2024-25, the first &pound;1,000 of dividend income is covered by the tax-free dividend allowance. Above that, dividends are taxed at 8.75% for basic-rate taxpayers, 33.75% for higher-rate taxpayers, and 39.35% for additional-rate taxpayers. The rate you pay depends on your total income including salary, so your salary uses up your personal allowance and basic-rate band first. This dividend tax calculator UK tool handles these interactions automatically.
          </p>

          <h2>Salary vs Dividends for Company Directors</h2>
          <p>
            Most limited company directors in the UK take a combination of a low salary and dividends to minimise their overall tax burden. The optimal salary is typically &pound;12,570, which uses the full personal allowance without incurring income tax or employee National Insurance. However, employer NI starts at &pound;9,100, so there is a small company cost. Dividends do not attract National Insurance contributions, making them more tax-efficient than salary for extracting profits. This salary vs dividends calculator shows the tax impact of your chosen split.
          </p>

          <h2>The Dividend Allowance</h2>
          <p>
            The dividend allowance has been reduced significantly in recent years. For 2024-25, it is &pound;1,000, down from &pound;2,000 in 2022-23 and &pound;5,000 in earlier years. This means more of your dividend income is now taxable. The allowance applies equally to all taxpayers regardless of their tax band. Dividends within the allowance still count towards your total income for determining which tax band applies to the rest of your income, but no tax is charged on them.
          </p>

          <h2>Corporation Tax on Profits Before Dividends</h2>
          <p>
            Before you can pay dividends, your company must first pay corporation tax on its profits. For 2024-25, this is 19% for profits up to &pound;50,000, 25% for profits over &pound;250,000, with marginal relief in between. The dividend you receive is from post-tax profits. When you add personal dividend tax on top, the combined effective tax rate on company profits distributed as dividends can be substantial, especially for higher-rate taxpayers. Consider this total burden when comparing employment versus self-employment structures.
          </p>

          <h2>Planning Your Dividend Strategy</h2>
          <p>
            Effective dividend planning involves timing withdrawals to stay within lower tax bands where possible. If you have a spouse who is also a shareholder, splitting dividends can utilise both personal allowances and dividend allowances, potentially saving thousands in tax. You can also retain profits in the company and draw them in future years when your income may be lower. Pension contributions from the company are another tax-efficient way to extract profits. Always consult an accountant for personalised advice on your dividend strategy.
          </p>

          <h2>Changes to Dividend Tax Rates</h2>
          <p>
            Dividend tax rates increased by 1.25 percentage points in April 2022 (from 7.5%, 32.5%, and 38.1% to 8.75%, 33.75%, and 39.35%) to fund the Health and Social Care Levy. Combined with the reduced dividend allowance, company directors are now paying significantly more tax on dividends than in previous years. Staying up to date with these changes is essential for tax planning, and using this dividend calculator regularly helps you understand the impact on your take-home income.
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
            name: "UK Dividend Tax Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-dividend-tax`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
