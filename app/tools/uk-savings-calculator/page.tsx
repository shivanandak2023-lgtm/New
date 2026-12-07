"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Savings Calculator 2024-25",
  description:
    "Free UK savings calculator with compound interest, Personal Savings Allowance tax calculation, and simple vs compound interest comparison. Calculate your savings growth.",
  keywords:
    "savings calculator UK, compound interest calculator UK, savings interest calculator, personal savings allowance, UK savings tax, interest rate calculator UK",
};

type TaxBand = "basic" | "higher" | "additional";
type InterestFreq = "monthly" | "annual";

interface SavingsResult {
  totalDeposited: number;
  interestEarned: number;
  compoundFinal: number;
  simpleFinal: number;
  simpleInterest: number;
  taxOnInterest: number;
  afterTaxFinal: number;
  psa: number;
  yearByYear: { year: number; balance: number; interestThisYear: number; deposited: number }[];
}

export default function UKSavingsCalculatorPage() {
  const [initialDeposit, setInitialDeposit] = useState("5000");
  const [monthlyContribution, setMonthlyContribution] = useState("200");
  const [interestRate, setInterestRate] = useState("4.5");
  const [term, setTerm] = useState("5");
  const [interestFreq, setInterestFreq] = useState<InterestFreq>("monthly");
  const [taxBand, setTaxBand] = useState<TaxBand>("basic");
  const [result, setResult] = useState<SavingsResult | null>(null);

  function calculate() {
    const deposit = parseFloat(initialDeposit) || 0;
    const monthly = parseFloat(monthlyContribution) || 0;
    const rate = (parseFloat(interestRate) || 0) / 100;
    const years = parseInt(term) || 0;
    if (years <= 0 || rate < 0) return;

    const psa = taxBand === "basic" ? 1000 : taxBand === "higher" ? 500 : 0;
    const taxRate = taxBand === "basic" ? 0.20 : taxBand === "higher" ? 0.40 : 0.45;

    // Compound interest calculation
    const yearByYear: SavingsResult["yearByYear"] = [];
    let balance = deposit;
    let totalDeposited = deposit;
    let totalInterest = 0;

    for (let y = 1; y <= years; y++) {
      let interestThisYear = 0;
      if (interestFreq === "monthly") {
        for (let m = 0; m < 12; m++) {
          balance += monthly;
          totalDeposited += monthly;
          const monthlyInterest = balance * (rate / 12);
          balance += monthlyInterest;
          interestThisYear += monthlyInterest;
        }
      } else {
        for (let m = 0; m < 12; m++) {
          balance += monthly;
          totalDeposited += monthly;
        }
        const annualInterest = balance * rate;
        balance += annualInterest;
        interestThisYear = annualInterest;
      }
      totalInterest += interestThisYear;
      yearByYear.push({ year: y, balance, interestThisYear, deposited: totalDeposited });
    }

    // Simple interest calculation
    const totalContributions = deposit + monthly * 12 * years;
    const avgBalance = deposit + (monthly * 12 * years) / 2;
    const simpleInterest = avgBalance * rate * years;
    const simpleFinal = totalContributions + simpleInterest;

    // Tax on interest
    const taxableInterest = Math.max(0, totalInterest - psa * years);
    const taxOnInterest = taxableInterest * taxRate;
    const afterTaxFinal = balance - taxOnInterest;

    setResult({
      totalDeposited,
      interestEarned: totalInterest,
      compoundFinal: balance,
      simpleFinal,
      simpleInterest,
      taxOnInterest,
      afterTaxFinal,
      psa,
      yearByYear,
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
      <link rel="canonical" href={`${SITE_URL}/tools/uk-savings-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-savings-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Savings Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your savings growth with compound interest, see the tax impact via the Personal Savings Allowance, and compare compound vs simple interest over time.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Initial Deposit (&pound;)</label>
              <input type="number" value={initialDeposit} onChange={(e) => setInitialDeposit(e.target.value)} className="input-field" placeholder="e.g., 5000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Monthly Contribution (&pound;)</label>
              <input type="number" value={monthlyContribution} onChange={(e) => setMonthlyContribution(e.target.value)} className="input-field" placeholder="e.g., 200" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Annual Interest Rate (%)</label>
              <input type="number" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} className="input-field" placeholder="e.g., 4.5" min="0" step="0.1" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Term (Years)</label>
              <input type="number" value={term} onChange={(e) => setTerm(e.target.value)} className="input-field" placeholder="e.g., 5" min="1" max="50" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Interest Frequency</label>
              <select value={interestFreq} onChange={(e) => setInterestFreq(e.target.value as InterestFreq)} className="input-field">
                <option value="monthly">Monthly (Compounded Monthly)</option>
                <option value="annual">Annual (Compounded Annually)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tax Band (for PSA)</label>
              <select value={taxBand} onChange={(e) => setTaxBand(e.target.value as TaxBand)} className="input-field">
                <option value="basic">Basic Rate (&pound;1,000 PSA)</option>
                <option value="higher">Higher Rate (&pound;500 PSA)</option>
                <option value="additional">Additional Rate (&pound;0 PSA)</option>
              </select>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">Calculate Savings</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Final Balance</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.compoundFinal)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Interest Earned</p>
                <p className="text-2xl font-bold text-green-700">{fmtExact(result.interestEarned)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">After Tax</p>
                <p className="text-2xl font-bold">{fmtExact(result.afterTaxFinal)}</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Savings Summary</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Total Deposited</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.totalDeposited)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Compound Interest Earned</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.interestEarned)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Compound Interest Final Balance</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.compoundFinal)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Personal Savings Allowance (annual)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result.psa)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Estimated Tax on Interest</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-red-600">{fmtExact(result.taxOnInterest)}</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">After-Tax Final Balance</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.afterTaxFinal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Compound vs Simple Interest</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                  <p className="text-sm text-[var(--muted)] mb-1">Compound Interest Total</p>
                  <p className="text-xl font-bold text-green-700">{fmtExact(result.compoundFinal)}</p>
                </div>
                <div className="result-card text-center">
                  <p className="text-sm text-[var(--muted)] mb-1">Simple Interest Total</p>
                  <p className="text-xl font-bold">{fmtExact(result.simpleFinal)}</p>
                </div>
              </div>
              <p className="text-sm text-[var(--muted)] mt-3 text-center">
                Compound interest earns you <strong>{fmtExact(result.compoundFinal - result.simpleFinal)}</strong> more than simple interest over the term.
              </p>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Year-by-Year Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Year</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Total Deposited</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Interest This Year</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.yearByYear.map((row) => (
                      <tr key={row.year} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">{row.year}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(row.deposited)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(row.interestThisYear)}</td>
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
          <h2>How Does the UK Savings Calculator Work?</h2>
          <p>
            This free UK savings calculator helps you project how your money will grow over time by factoring in your initial deposit, regular monthly contributions, the interest rate offered by your savings account, and whether interest is compounded monthly or annually. It also calculates the tax you may owe on your interest based on HMRC&rsquo;s Personal Savings Allowance rules, giving you a realistic picture of your true take-home savings.
          </p>

          <h2>Compound Interest vs Simple Interest</h2>
          <p>
            Compound interest means you earn interest on your interest, not just on the original deposit. For example, if you save &pound;10,000 at 5% compounded monthly, after one year you would have approximately &pound;10,512 rather than &pound;10,500 with simple interest. Over longer periods, this compounding effect becomes much more significant. A savings calculator UK tool like this shows you exactly how much extra compound interest earns you compared to simple interest over your chosen term.
          </p>

          <h2>Personal Savings Allowance (PSA)</h2>
          <p>
            The Personal Savings Allowance was introduced in April 2016 and allows UK taxpayers to earn a certain amount of savings interest tax-free each year. Basic rate taxpayers get &pound;1,000 of tax-free interest, higher rate taxpayers get &pound;500, and additional rate taxpayers receive no PSA at all. Any interest earned above your PSA is taxed at your marginal income tax rate. This savings interest calculator factors in the PSA to give you an accurate after-tax figure.
          </p>

          <h2>Best Savings Rates in the UK</h2>
          <p>
            UK savings rates fluctuate based on the Bank of England base rate. As of 2024, easy-access accounts typically offer between 4% and 5% AER, while fixed-rate bonds can offer even higher returns for locking your money away. When using this compound interest calculator UK tool, try different interest rates to see how even a small difference in rate can significantly impact your final balance over several years.
          </p>

          <h2>Tips for Maximising Your Savings</h2>
          <p>
            To get the most from your savings, consider using your full ISA allowance (&pound;20,000 per year) for tax-free growth, compare accounts regularly to ensure you are getting the best interest rate, set up a standing order for monthly contributions to benefit from pound-cost averaging, and consider fixed-rate bonds if you do not need immediate access to your funds. Regular saving, even small amounts, adds up significantly thanks to the power of compound interest over time.
          </p>

          <h2>How Is Tax on Savings Interest Calculated?</h2>
          <p>
            HMRC taxes savings interest above your Personal Savings Allowance at your marginal rate. Banks and building societies report your interest to HMRC automatically, and any tax owed is typically collected through your PAYE tax code or via self-assessment. If you are a basic rate taxpayer earning &pound;1,500 in interest, only &pound;500 would be taxable (&pound;1,500 minus &pound;1,000 PSA), resulting in &pound;100 tax at 20%. This calculator estimates the total tax impact over your full savings term.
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
            name: "UK Savings Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-savings-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
