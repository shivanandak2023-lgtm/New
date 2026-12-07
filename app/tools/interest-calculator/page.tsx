"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Interest Calculator - Simple & Compound Interest",
  description:
    "Free online interest calculator for simple and compound interest. Calculate total interest earned, final amount, effective annual rate, and view year-by-year growth with charts.",
  keywords:
    "interest calculator, simple interest calculator, interest rate calculator, how much interest will I earn, savings interest calculator, compound interest, interest formula, loan interest calculator",
};

type Tab = "simple" | "compound";
type TimePeriodUnit = "years" | "months";
type CompoundFrequency = "daily" | "monthly" | "quarterly" | "annually";

const COMPOUND_FREQ_MAP: Record<CompoundFrequency, number> = {
  daily: 365,
  monthly: 12,
  quarterly: 4,
  annually: 1,
};

interface YearRow {
  year: number;
  deposits: number;
  interest: number;
  balance: number;
}

interface CalcResult {
  totalInterest: number;
  finalAmount: number;
  effectiveAnnualRate: number;
  schedule: YearRow[];
}

function computeSimple(
  principal: number,
  rate: number,
  timeYears: number,
  monthlyDeposit: number
): CalcResult {
  const schedule: YearRow[] = [];
  let balance = principal;
  let totalInterest = 0;
  let totalDeposits = principal;

  for (let y = 1; y <= Math.ceil(timeYears); y++) {
    const fraction = y <= timeYears ? 1 : timeYears - Math.floor(timeYears);
    const yearDeposit = monthlyDeposit * 12 * fraction;
    totalDeposits += yearDeposit;
    // Simple interest on the running principal balance (deposits made at start of year)
    const yearInterest = (balance + yearDeposit) * (rate / 100) * fraction;
    totalInterest += yearInterest;
    balance += yearDeposit + yearInterest;

    schedule.push({
      year: y,
      deposits: Math.round(yearDeposit * 100) / 100,
      interest: Math.round(yearInterest * 100) / 100,
      balance: Math.round(balance * 100) / 100,
    });
  }

  const effectiveAnnualRate = rate;

  return {
    totalInterest: Math.round(totalInterest * 100) / 100,
    finalAmount: Math.round(balance * 100) / 100,
    effectiveAnnualRate: Math.round(effectiveAnnualRate * 1000) / 1000,
    schedule,
  };
}

function computeCompound(
  principal: number,
  rate: number,
  timeYears: number,
  frequency: CompoundFrequency,
  monthlyDeposit: number
): CalcResult {
  const n = COMPOUND_FREQ_MAP[frequency];
  const r = rate / 100;
  const schedule: YearRow[] = [];
  let balance = principal;
  let totalInterest = 0;

  for (let y = 1; y <= Math.ceil(timeYears); y++) {
    let yearInterest = 0;
    let yearDeposits = 0;
    const periodsThisYear = y <= timeYears ? n : Math.round(n * (timeYears - Math.floor(timeYears)));

    for (let p = 0; p < periodsThisYear; p++) {
      const periodInterest = balance * (r / n);
      yearInterest += periodInterest;
      balance += periodInterest;

      const monthsInPeriod = 12 / n;
      const periodDeposit = monthlyDeposit * monthsInPeriod;
      balance += periodDeposit;
      yearDeposits += periodDeposit;
    }

    totalInterest += yearInterest;

    schedule.push({
      year: y,
      deposits: Math.round(yearDeposits * 100) / 100,
      interest: Math.round(yearInterest * 100) / 100,
      balance: Math.round(balance * 100) / 100,
    });
  }

  // Effective annual rate = (1 + r/n)^n - 1
  const effectiveAnnualRate = (Math.pow(1 + r / n, n) - 1) * 100;

  return {
    totalInterest: Math.round(totalInterest * 100) / 100,
    finalAmount: Math.round(balance * 100) / 100,
    effectiveAnnualRate: Math.round(effectiveAnnualRate * 1000) / 1000,
    schedule,
  };
}

export default function InterestCalculatorPage() {
  const [tab, setTab] = useState<Tab>("simple");
  const [principal, setPrincipal] = useState("10000");
  const [rate, setRate] = useState("6");
  const [timePeriod, setTimePeriod] = useState("5");
  const [timePeriodUnit, setTimePeriodUnit] = useState<TimePeriodUnit>("years");
  const [compoundFrequency, setCompoundFrequency] = useState<CompoundFrequency>("monthly");
  const [monthlyDeposit, setMonthlyDeposit] = useState("0");

  const [simpleResult, setSimpleResult] = useState<CalcResult | null>(null);
  const [compoundResult, setCompoundResult] = useState<CalcResult | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const fmt = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function getTimeYears(): number {
    const val = parseFloat(timePeriod) || 0;
    return timePeriodUnit === "months" ? val / 12 : val;
  }

  function calculate() {
    const P = parseFloat(principal) || 0;
    const R = parseFloat(rate) || 0;
    const T = getTimeYears();
    const MD = parseFloat(monthlyDeposit) || 0;

    if (P <= 0 || R <= 0 || T <= 0) return;

    const simple = computeSimple(P, R, T, MD);
    const compound = computeCompound(P, R, T, compoundFrequency, MD);

    setSimpleResult(simple);
    setCompoundResult(compound);
  }

  const activeResult = tab === "simple" ? simpleResult : compoundResult;

  // SVG bar chart
  function renderBarChart(schedule: YearRow[]) {
    if (schedule.length === 0) return null;
    const maxBalance = Math.max(...schedule.map((r) => r.balance));
    const chartWidth = 600;
    const chartHeight = 250;
    const barPadding = 4;
    const barWidth = Math.max(8, Math.min(40, (chartWidth - 60) / schedule.length - barPadding));
    const startX = 50;
    const startY = 20;
    const graphHeight = chartHeight - 50;

    return (
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full" style={{ maxHeight: 280 }}>
        {/* Y-axis labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = startY + graphHeight - frac * graphHeight;
          const val = frac * maxBalance;
          return (
            <g key={frac}>
              <line x1={startX - 5} y1={y} x2={chartWidth - 10} y2={y} stroke="var(--card-border)" strokeWidth="0.5" />
              <text x={startX - 8} y={y + 4} textAnchor="end" fontSize="9" fill="var(--muted)">
                {val >= 1000 ? `$${Math.round(val / 1000)}k` : `$${Math.round(val)}`}
              </text>
            </g>
          );
        })}
        {/* Bars */}
        {schedule.map((row, i) => {
          const barHeight = (row.balance / maxBalance) * graphHeight;
          const x = startX + i * (barWidth + barPadding);
          const y = startY + graphHeight - barHeight;
          return (
            <g key={row.year}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={2}
                fill="var(--primary)"
                opacity={0.85}
              />
              {schedule.length <= 20 && (
                <text x={x + barWidth / 2} y={startY + graphHeight + 14} textAnchor="middle" fontSize="8" fill="var(--muted)">
                  Y{row.year}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  useEffect(() => {
    // auto-calculate on mount with defaults
    calculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/interest-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/interest-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Interest Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate simple and compound interest on your savings, loans, or investments. See how much interest you will earn over time with optional monthly deposits and different compounding frequencies.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Tabs */}
        <div className="tool-card mb-8">
          <div className="flex border-b border-[var(--card-border)] mb-6">
            <button
              onClick={() => setTab("simple")}
              className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
                tab === "simple"
                  ? "border-[var(--primary)] text-[var(--primary)]"
                  : "border-transparent hover:border-gray-300"
              }`}
              style={tab !== "simple" ? { color: "var(--muted)" } : undefined}
            >
              Simple Interest
            </button>
            <button
              onClick={() => setTab("compound")}
              className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${
                tab === "compound"
                  ? "border-[var(--primary)] text-[var(--primary)]"
                  : "border-transparent hover:border-gray-300"
              }`}
              style={tab !== "compound" ? { color: "var(--muted)" } : undefined}
            >
              Compound Interest
            </button>
          </div>

          {/* Input Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Principal Amount ($)
              </label>
              <input
                type="number"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                className="input-field"
                placeholder="e.g., 10000"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Annual Interest Rate (%)
              </label>
              <input
                type="number"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="input-field"
                placeholder="e.g., 6"
                step="0.1"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Time Period
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={timePeriod}
                  onChange={(e) => setTimePeriod(e.target.value)}
                  className="input-field flex-1"
                  placeholder="e.g., 5"
                  min="1"
                />
                <select
                  value={timePeriodUnit}
                  onChange={(e) => setTimePeriodUnit(e.target.value as TimePeriodUnit)}
                  className="input-field w-28"
                >
                  <option value="years">Years</option>
                  <option value="months">Months</option>
                </select>
              </div>
            </div>
            {tab === "compound" && (
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Compounding Frequency
                </label>
                <select
                  value={compoundFrequency}
                  onChange={(e) => setCompoundFrequency(e.target.value as CompoundFrequency)}
                  className="input-field"
                >
                  <option value="daily">Daily (365x/year)</option>
                  <option value="monthly">Monthly (12x/year)</option>
                  <option value="quarterly">Quarterly (4x/year)</option>
                  <option value="annually">Annually (1x/year)</option>
                </select>
              </div>
            )}
            <div className={tab === "simple" ? "" : "md:col-span-2"}>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Monthly Deposit ($) <span style={{ color: "var(--muted)" }} className="text-xs font-normal">(optional)</span>
              </label>
              <input
                type="number"
                value={monthlyDeposit}
                onChange={(e) => setMonthlyDeposit(e.target.value)}
                className="input-field"
                placeholder="e.g., 100"
                min="0"
              />
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Interest
          </button>
        </div>

        {/* Results */}
        {activeResult && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Interest Earned</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmt(activeResult.totalInterest)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Final Amount</p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>{fmt(activeResult.finalAmount)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Effective Annual Rate</p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>{activeResult.effectiveAnnualRate}%</p>
              </div>
            </div>

            {/* Bar Chart */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Balance Growth Over Time
              </h2>
              {renderBarChart(activeResult.schedule)}
            </div>

            {/* Year-by-Year Breakdown */}
            <div className="tool-card overflow-x-auto mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Year-by-Year Breakdown
              </h2>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">Year</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Deposits</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Interest</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {activeResult.schedule.map((row) => (
                    <tr key={row.year} className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">{row.year}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(row.deposits)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(row.interest)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(row.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Simple vs Compound Comparison */}
            {simpleResult && compoundResult && (
              <div className="tool-card mb-6">
                <button
                  onClick={() => setShowComparison(!showComparison)}
                  className="flex items-center gap-2 text-lg font-bold w-full text-left"
                  style={{ color: "var(--foreground)" }}
                >
                  <span>{showComparison ? "Hide" : "Show"} Simple vs Compound Comparison</span>
                  <span className="text-xs" style={{ color: "var(--muted)" }}>{showComparison ? "[-]" : "[+]"}</span>
                </button>
                {showComparison && (
                  <div className="mt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      <div className="result-card">
                        <h3 className="font-semibold mb-2 text-center" style={{ color: "var(--foreground)" }}>Simple Interest</h3>
                        <p className="text-sm" style={{ color: "var(--muted)" }}>Interest Earned: <span className="font-bold text-[var(--primary)]">{fmt(simpleResult.totalInterest)}</span></p>
                        <p className="text-sm" style={{ color: "var(--muted)" }}>Final Amount: <span className="font-bold" style={{ color: "var(--foreground)" }}>{fmt(simpleResult.finalAmount)}</span></p>
                        <p className="text-sm" style={{ color: "var(--muted)" }}>Effective Rate: <span className="font-bold" style={{ color: "var(--foreground)" }}>{simpleResult.effectiveAnnualRate}%</span></p>
                      </div>
                      <div className="result-card">
                        <h3 className="font-semibold mb-2 text-center" style={{ color: "var(--foreground)" }}>Compound Interest</h3>
                        <p className="text-sm" style={{ color: "var(--muted)" }}>Interest Earned: <span className="font-bold text-[var(--primary)]">{fmt(compoundResult.totalInterest)}</span></p>
                        <p className="text-sm" style={{ color: "var(--muted)" }}>Final Amount: <span className="font-bold" style={{ color: "var(--foreground)" }}>{fmt(compoundResult.finalAmount)}</span></p>
                        <p className="text-sm" style={{ color: "var(--muted)" }}>Effective Rate: <span className="font-bold" style={{ color: "var(--foreground)" }}>{compoundResult.effectiveAnnualRate}%</span></p>
                      </div>
                    </div>
                    <div className="result-card text-center">
                      <p className="text-sm" style={{ color: "var(--muted)" }}>
                        Compound interest earns you{" "}
                        <span className="font-bold text-[var(--primary)]">
                          {fmt(compoundResult.totalInterest - simpleResult.totalInterest)}
                        </span>{" "}
                        more than simple interest over {timePeriod} {timePeriodUnit}.
                      </p>
                    </div>

                    {/* Side-by-side table */}
                    <div className="overflow-x-auto mt-4">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="bg-[var(--muted-bg)]">
                            <th className="border border-[var(--card-border)] px-3 py-2 text-left">Year</th>
                            <th className="border border-[var(--card-border)] px-3 py-2 text-right">Simple Balance</th>
                            <th className="border border-[var(--card-border)] px-3 py-2 text-right">Compound Balance</th>
                            <th className="border border-[var(--card-border)] px-3 py-2 text-right">Difference</th>
                          </tr>
                        </thead>
                        <tbody>
                          {simpleResult.schedule.map((sRow, i) => {
                            const cRow = compoundResult.schedule[i];
                            return (
                              <tr key={sRow.year} className="hover:bg-[var(--muted-bg)]">
                                <td className="border border-[var(--card-border)] px-3 py-2">{sRow.year}</td>
                                <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(sRow.balance)}</td>
                                <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(cRow.balance)}</td>
                                <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-[var(--primary)]">
                                  {fmt(cRow.balance - sRow.balance)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Understanding Interest: A Complete Guide</h2>
          <p>
            Interest is the cost of borrowing money or the reward for saving and investing it. Whether you are opening a
            savings account, taking out a mortgage, or investing in bonds, understanding how interest works is essential for
            making informed financial decisions. Interest can be calculated in two primary ways: simple interest and compound
            interest. Each method has different implications for how quickly your money grows or how much you owe on a loan.
          </p>

          <h2>What Is Simple Interest?</h2>
          <p>
            Simple interest is calculated only on the original principal amount. The formula is straightforward:
            <strong> Interest = P x R x T / 100</strong>, where P is the principal, R is the annual interest rate, and T is the
            time in years. Simple interest is commonly used for short-term loans, auto loans, and some personal loans. Because
            interest is not compounded, the total interest earned or paid grows linearly over time. For example, if you deposit
            $10,000 at a 6% annual simple interest rate for 5 years, you earn $600 each year, totaling $3,000 in interest.
          </p>

          <h2>What Is Compound Interest?</h2>
          <p>
            Compound interest is calculated on both the initial principal and the accumulated interest from previous periods.
            The formula is <strong>A = P(1 + r/n)^(nt)</strong>, where A is the final amount, P is the principal, r is the
            annual interest rate as a decimal, n is the number of compounding periods per year, and t is the time in years.
            Compound interest is what makes long-term savings and investments grow exponentially. It is often described as
            "interest on interest" and is used by most savings accounts, certificates of deposit, and investment accounts.
          </p>

          <h2>Compounding Frequency Explained</h2>
          <p>
            The frequency at which interest is compounded has a significant impact on the total interest earned. Daily
            compounding adds interest every day, monthly compounding adds interest 12 times per year, quarterly compounding
            adds interest 4 times per year, and annual compounding adds interest once per year. The more frequently interest
            compounds, the more you earn, because each interest payment starts earning its own interest sooner. The difference
            between daily and monthly compounding is typically small, but over long periods and with large principal amounts,
            the gap can be meaningful.
          </p>

          <h2>Effective Annual Rate (EAR)</h2>
          <p>
            The effective annual rate accounts for the effect of compounding and gives you a true comparison between different
            interest rate offers. If a bank offers 6% compounded monthly, the effective annual rate is approximately 6.168%.
            This is higher than the stated nominal rate because of the compounding effect. When comparing financial products,
            always look at the effective annual rate rather than the nominal rate to understand the actual return or cost.
          </p>

          <h2>How Monthly Deposits Accelerate Growth</h2>
          <p>
            Adding regular monthly deposits to your savings dramatically increases the final amount. Even modest monthly
            contributions benefit from compound interest over time. This principle is the foundation of dollar-cost averaging
            and retirement savings strategies. Starting early and contributing consistently, even in small amounts, can lead
            to substantially larger savings compared to making a single lump-sum deposit. Use this calculator to experiment
            with different deposit amounts and see how regular contributions change your projections.
          </p>

          <h3>Tips for Maximizing Your Interest Earnings</h3>
          <ul>
            <li>Start saving and investing as early as possible to maximize the time component</li>
            <li>Choose accounts with higher compounding frequencies when rates are similar</li>
            <li>Make regular monthly deposits to take advantage of consistent growth</li>
            <li>Compare effective annual rates rather than nominal rates between products</li>
            <li>Reinvest earned interest rather than withdrawing it</li>
            <li>Consider high-yield savings accounts or CDs for better interest rates</li>
          </ul>

          <h2>Simple vs Compound Interest: When Does It Matter?</h2>
          <p>
            For short time periods and low interest rates, the difference between simple and compound interest is minimal. However,
            as the time horizon lengthens and rates increase, compound interest generates significantly more returns. Over a 30-year
            period, compound interest can earn more than double what simple interest would produce on the same principal. This is
            why compound interest is sometimes called the "eighth wonder of the world." Use the comparison feature above to see
            exactly how much more compound interest earns for your specific situation.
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
            name: "Interest Calculator - Simple & Compound",
            description: META.description,
            url: `${SITE_URL}/tools/interest-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
