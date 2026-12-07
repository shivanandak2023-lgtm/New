"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK ISA Calculator 2024-25",
  description:
    "Free UK ISA calculator. Project growth for Cash ISA, Stocks & Shares ISA, and Lifetime ISA with 25% government bonus. Compare ISA vs non-ISA savings.",
  keywords:
    "ISA calculator UK, stocks and shares ISA calculator, LISA calculator, lifetime ISA calculator, cash ISA calculator, ISA allowance 2024, tax free savings UK",
};

type IsaType = "cash" | "stocks" | "lifetime";

interface IsaResult {
  isaType: IsaType;
  projectedValue: number;
  totalContributed: number;
  totalGrowth: number;
  govBonus: number;
  nonIsaValue: number;
  nonIsaTax: number;
  taxSaved: number;
  yearByYear: { year: number; contributed: number; bonus: number; growth: number; balance: number }[];
}

export default function UKIsaCalculatorPage() {
  const [isaType, setIsaType] = useState<IsaType>("cash");
  const [annualContribution, setAnnualContribution] = useState("10000");
  const [existingBalance, setExistingBalance] = useState("0");
  const [expectedReturn, setExpectedReturn] = useState("4.5");
  const [years, setYears] = useState("10");
  const [result, setResult] = useState<IsaResult | null>(null);

  function calculate() {
    const annual = parseFloat(annualContribution) || 0;
    const existing = parseFloat(existingBalance) || 0;
    const rate = (parseFloat(expectedReturn) || 0) / 100;
    const numYears = parseInt(years) || 0;
    if (numYears <= 0) return;

    const maxContribution = isaType === "lifetime" ? Math.min(annual, 4000) : Math.min(annual, 20000);
    const bonusRate = isaType === "lifetime" ? 0.25 : 0;
    const taxRate = 0.20; // Assume basic rate for non-ISA comparison

    let balance = existing;
    let totalContributed = existing;
    let totalBonus = 0;
    const yearByYear: IsaResult["yearByYear"] = [];

    for (let y = 1; y <= numYears; y++) {
      const contribution = maxContribution;
      const bonus = contribution * bonusRate;
      balance += contribution + bonus;
      totalContributed += contribution;
      totalBonus += bonus;

      const growth = balance * rate;
      balance += growth;

      yearByYear.push({
        year: y,
        contributed: totalContributed,
        bonus: totalBonus,
        growth,
        balance,
      });
    }

    // Non-ISA comparison (taxed interest)
    let nonIsaBalance = existing;
    let nonIsaTotalTax = 0;
    for (let y = 1; y <= numYears; y++) {
      nonIsaBalance += maxContribution;
      const grossInterest = nonIsaBalance * rate;
      const tax = grossInterest * taxRate;
      nonIsaTotalTax += tax;
      nonIsaBalance += grossInterest - tax;
    }

    setResult({
      isaType,
      projectedValue: balance,
      totalContributed,
      totalGrowth: balance - totalContributed - totalBonus,
      govBonus: totalBonus,
      nonIsaValue: nonIsaBalance,
      nonIsaTax: nonIsaTotalTax,
      taxSaved: balance - nonIsaBalance,
      yearByYear,
    });
  }

  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-isa-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-isa-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK ISA Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Project your ISA growth tax-free. Compare Cash ISA, Stocks &amp; Shares ISA, and Lifetime ISA with the 25% government bonus. See how much tax you save versus a standard savings account.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="flex flex-wrap gap-3 mb-6">
            {(["cash", "stocks", "lifetime"] as IsaType[]).map((type) => (
              <button
                key={type}
                onClick={() => setIsaType(type)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                  isaType === type
                    ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                    : "bg-white text-[var(--foreground)] border-[var(--card-border)]"
                }`}
              >
                {type === "cash" ? "Cash ISA" : type === "stocks" ? "Stocks & Shares ISA" : "Lifetime ISA (LISA)"}
              </button>
            ))}
          </div>

          {isaType === "lifetime" && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-sm text-blue-800">
              Lifetime ISA: Max &pound;4,000/year contribution. 25% government bonus added on top. Must be aged 18-39 to open. Penalty for non-qualifying withdrawals (25%).
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">
                Annual Contribution (&pound;) {isaType === "lifetime" ? "(max £4,000)" : "(max £20,000)"}
              </label>
              <input type="number" value={annualContribution} onChange={(e) => setAnnualContribution(e.target.value)} className="input-field" placeholder={isaType === "lifetime" ? "e.g., 4000" : "e.g., 10000"} min="0" max={isaType === "lifetime" ? "4000" : "20000"} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Existing ISA Balance (&pound;)</label>
              <input type="number" value={existingBalance} onChange={(e) => setExistingBalance(e.target.value)} className="input-field" placeholder="e.g., 0" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Expected Annual Return (%)</label>
              <input type="number" value={expectedReturn} onChange={(e) => setExpectedReturn(e.target.value)} className="input-field" placeholder="e.g., 4.5" min="0" step="0.1" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Investment Period (Years)</label>
              <input type="number" value={years} onChange={(e) => setYears(e.target.value)} className="input-field" placeholder="e.g., 10" min="1" max="50" />
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">Calculate ISA Growth</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Projected ISA Value</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.projectedValue)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Tax-Free Growth</p>
                <p className="text-2xl font-bold text-green-700">{fmtExact(result.totalGrowth)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">{result.isaType === "lifetime" ? "Gov Bonus" : "Tax Saved vs Non-ISA"}</p>
                <p className="text-2xl font-bold">{fmtExact(result.isaType === "lifetime" ? result.govBonus : result.taxSaved)}</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">ISA vs Non-ISA Comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Total Contributed</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.totalContributed)}</td>
                    </tr>
                    {result.isaType === "lifetime" && (
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">Government Bonus (25%)</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-green-700">{fmtExact(result.govBonus)}</td>
                      </tr>
                    )}
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Tax-Free Growth</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.totalGrowth)}</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">ISA Final Value</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.projectedValue)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Non-ISA Final Value (20% tax on interest)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.nonIsaValue)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Tax Paid (Non-ISA)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-red-600">{fmtExact(result.nonIsaTax)}</td>
                    </tr>
                    <tr className="bg-green-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">ISA Advantage</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-green-700">{fmtExact(result.taxSaved)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Year-by-Year Projection</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Year</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Contributed</th>
                      {result.isaType === "lifetime" && <th className="border border-[var(--card-border)] px-3 py-2 text-right">Bonus</th>}
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Growth</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.yearByYear.map((row) => (
                      <tr key={row.year} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">{row.year}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(row.contributed)}</td>
                        {result.isaType === "lifetime" && <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(row.bonus)}</td>}
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(row.growth)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(row.balance)}</td>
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
          <h2>What Is an ISA?</h2>
          <p>
            An Individual Savings Account (ISA) is a tax-efficient wrapper offered by the UK government that lets you save or invest without paying income tax or capital gains tax on the returns. Every UK resident aged 18 or over (16 for Cash ISAs) can contribute up to &pound;20,000 per tax year across all ISA types combined. This ISA calculator UK tool helps you project how your money could grow tax-free over time.
          </p>

          <h2>Types of ISA</h2>
          <p>
            There are four main types of ISA available in the UK. A Cash ISA works like a regular savings account but with tax-free interest. A Stocks and Shares ISA lets you invest in funds, shares, and bonds with tax-free growth. A Lifetime ISA (LISA) offers a 25% government bonus on contributions up to &pound;4,000 per year for first-time home buyers or retirement savings. An Innovative Finance ISA allows peer-to-peer lending. This stocks and shares ISA calculator helps you model returns for all three main types.
          </p>

          <h2>Lifetime ISA (LISA) Explained</h2>
          <p>
            The Lifetime ISA is a powerful savings tool for those aged 18 to 39. You can contribute up to &pound;4,000 per year and receive a 25% government bonus, meaning the government adds up to &pound;1,000 per year for free. The LISA calculator shows how this bonus compounds over time. Withdrawals for a first home (up to &pound;450,000) or after age 60 are penalty-free. Early withdrawals for other purposes incur a 25% penalty on the amount withdrawn, which effectively means you lose the bonus and some of your own money.
          </p>

          <h2>ISA vs Regular Savings Account</h2>
          <p>
            The key advantage of an ISA is that all growth is completely tax-free, forever. With a regular savings account, once your interest exceeds the Personal Savings Allowance (&pound;1,000 for basic rate, &pound;500 for higher rate), you pay tax on the excess. For higher rate taxpayers with large savings pots, this can mean a significant tax saving. Over a 10-year period, a higher rate taxpayer could save thousands of pounds in tax by using their ISA allowance each year.
          </p>

          <h2>How to Maximise Your ISA</h2>
          <p>
            To get the most from your ISA, use the full &pound;20,000 allowance each tax year as it cannot be carried forward. Consider your risk appetite: Cash ISAs are safer but historically offer lower returns, while Stocks and Shares ISAs typically outperform over longer periods of five years or more. If eligible, the LISA gives you an instant 25% return via the government bonus. Split your allowance across ISA types to balance risk and return for your financial goals.
          </p>

          <h2>ISA Allowance and Rules 2024-25</h2>
          <p>
            For the 2024-25 tax year, the total ISA allowance is &pound;20,000 across all ISA types. You can split this however you like between Cash, Stocks and Shares, Innovative Finance, and Lifetime ISAs, but the LISA is capped at &pound;4,000 within the overall &pound;20,000. From April 2024, you can subscribe to multiple ISAs of the same type in a single tax year, making it easier to diversify across different providers and products. This ISA calculator UK tool helps you plan the most effective strategy.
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
            name: "UK ISA Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-isa-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
