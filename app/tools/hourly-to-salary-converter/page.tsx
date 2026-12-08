"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import CurrencySelector from "@/components/CurrencySelector";
import { type Currency, getCurrencyFromStorage, formatCurrency } from "@/lib/currency";

const META = {
  title: "Hourly to Salary Converter - Calculate Annual Pay from Hourly Wage",
  description:
    "Free hourly to salary converter. Convert hourly wage to annual salary and salary to hourly rate. See daily, weekly, biweekly, and monthly income breakdowns.",
  keywords:
    "hourly to salary, salary to hourly, annual salary calculator, hourly wage calculator, yearly salary from hourly, wage converter, pay calculator",
};

export default function HourlyToSalaryConverterPage() {
  const [currency, setCurrency] = useState<Currency>(getCurrencyFromStorage);
  const [mode, setMode] = useState<"hourly" | "salary">("hourly");
  const [hourlyRate, setHourlyRate] = useState<string>("25");
  const [annualSalary, setAnnualSalary] = useState<string>("52000");
  const [hoursPerWeek, setHoursPerWeek] = useState<string>("40");
  const [weeksPerYear, setWeeksPerYear] = useState<string>("52");
  const [result, setResult] = useState<{
    hourly: number;
    daily: number;
    weekly: number;
    biweekly: number;
    monthly: number;
    annual: number;
  } | null>(null);

  function calculate() {
    const hpw = parseFloat(hoursPerWeek) || 40;
    const wpy = parseFloat(weeksPerYear) || 52;

    if (mode === "hourly") {
      const rate = parseFloat(hourlyRate);
      if (!rate || rate <= 0) return;
      const annual = rate * hpw * wpy;
      setResult({
        hourly: rate,
        daily: rate * (hpw / 5),
        weekly: rate * hpw,
        biweekly: rate * hpw * 2,
        monthly: annual / 12,
        annual,
      });
    } else {
      const salary = parseFloat(annualSalary);
      if (!salary || salary <= 0) return;
      const hourly = salary / (hpw * wpy);
      setResult({
        hourly,
        daily: salary / (wpy * 5),
        weekly: salary / wpy,
        biweekly: (salary / wpy) * 2,
        monthly: salary / 12,
        annual: salary,
      });
    }
  }

  useEffect(() => { setCurrency(getCurrencyFromStorage()); }, []);
  const fmt = (n: number) => formatCurrency(n, currency);
  const fmtExact = (n: number) => formatCurrency(n, currency);

  return (
    <>
      
        <title>{META.title} | {SITE_NAME}</title>
        <meta name="description" content={META.description} />
        <meta name="keywords" content={META.keywords} />
        <link rel="canonical" href={`${SITE_URL}/tools/hourly-to-salary-converter`} />
        <meta property="og:title" content={META.title} />
        <meta property="og:description" content={META.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`/tools/hourly-to-salary-converter`} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={META.title} />
        <meta name="twitter:description" content={META.description} />
      

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Hourly to Salary Converter</h1>
        <p className="text-[var(--muted)] mb-8">
          Convert hourly wage to annual salary or annual salary to hourly rate. See your income broken down by hour, day, week, biweekly, month, and year.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <CurrencySelector onChange={setCurrency} className="mb-4" />
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setMode("hourly")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${mode === "hourly" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
            >
              Hourly to Salary
            </button>
            <button
              onClick={() => setMode("salary")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${mode === "salary" ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"}`}
            >
              Salary to Hourly
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {mode === "hourly" ? (
              <div>
                <label className="block text-sm font-medium mb-1">Hourly Rate ({currency.symbol})</label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(e.target.value)}
                  className="input-field"
                  placeholder="e.g., 25"
                  step="0.25"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium mb-1">Annual Salary ({currency.symbol})</label>
                <input
                  type="number"
                  value={annualSalary}
                  onChange={(e) => setAnnualSalary(e.target.value)}
                  className="input-field"
                  placeholder="e.g., 52000"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Hours per Week</label>
              <input
                type="number"
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(e.target.value)}
                className="input-field"
                placeholder="e.g., 40"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Weeks per Year</label>
              <input
                type="number"
                value={weeksPerYear}
                onChange={(e) => setWeeksPerYear(e.target.value)}
                className="input-field"
                placeholder="e.g., 52"
              />
              <p className="text-xs text-[var(--muted)] mt-1">Use 50 for 2 weeks unpaid vacation</p>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Convert
          </button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Hourly Rate</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.hourly)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Annual Salary</p>
                <p className="text-2xl font-bold text-green-700">{fmt(result.annual)}</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Income Breakdown</h2>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">Period</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Hourly</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.hourly)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Daily (8 hrs)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.daily)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Weekly</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.weekly)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Biweekly</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.biweekly)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Monthly</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.monthly)}</td>
                  </tr>
                  <tr className="bg-blue-50">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Annual</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.annual)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Common Hourly to Salary Conversions</h2>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">Hourly Rate</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Weekly (40 hrs)</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monthly</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Annual (52 wks)</th>
                  </tr>
                </thead>
                <tbody>
                  {[15, 20, 25, 30, 35, 40, 50, 75, 100].map((rate) => (
                    <tr key={rate} className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">{fmtExact(rate)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(rate * 40)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt((rate * 40 * 52) / 12)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(rate * 40 * 52)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>How to Convert Hourly Wage to Annual Salary</h2>
          <p>
            Converting an hourly wage to an annual salary is essential when comparing job offers, budgeting, or negotiating pay.
            The standard formula multiplies your hourly rate by the number of hours worked per week and the number of weeks
            worked per year. For a typical full-time employee in the US or UK, this means 40 hours per week and 52 weeks per year,
            giving a total of 2,080 working hours annually. For example, an hourly rate of $25 translates to $25 × 40 × 52 = $52,000
            per year before taxes.
          </p>

          <h2>The Conversion Formulas</h2>
          <p><strong>Hourly to Annual:</strong> Annual Salary = Hourly Rate × Hours per Week × Weeks per Year</p>
          <p><strong>Annual to Hourly:</strong> Hourly Rate = Annual Salary ÷ (Hours per Week × Weeks per Year)</p>
          <p>
            For quick mental math: multiply your hourly rate by 2,080 to get your annual salary, or divide your annual
            salary by 2,080 to find your hourly rate. A $30/hour job pays $62,400/year. A $50,000 salary equals roughly $24.04/hour.
          </p>

          <h2>US vs UK Working Hours</h2>
          <p>
            In the United States, the standard full-time workweek is 40 hours with no federal requirement for paid vacation,
            though most employers offer 10-15 days. The Fair Labor Standards Act (FLSA) requires overtime pay at 1.5× for
            hours exceeding 40 per week. In the United Kingdom, the standard full-time workweek is 37.5 to 40 hours, and
            employees receive a statutory minimum of 28 days paid holiday (including bank holidays) for full-time workers.
            When converting hourly to salary in the UK, you may want to use 46-48 working weeks instead of 52 to account
            for annual leave.
          </p>

          <h2>Key Considerations When Comparing Pay</h2>
          <ul>
            <li><strong>Benefits package:</strong> Salaried positions often include health insurance, pension contributions, and paid time off that hourly roles may not — this can add 20-30% to the total compensation value.</li>
            <li><strong>Overtime eligibility:</strong> Hourly workers in the US earning below $35,568/year are entitled to overtime pay at 1.5× their regular rate under FLSA. Salaried workers above this threshold are often exempt.</li>
            <li><strong>Tax implications:</strong> Your gross salary is not your take-home pay. Federal, state, and local taxes, plus Social Security and Medicare (FICA) in the US, or Income Tax and National Insurance in the UK, reduce your actual earnings by 20-35%.</li>
            <li><strong>Part-time adjustments:</strong> If you work fewer than 40 hours per week, your annual equivalent will be proportionally lower. A 30-hour week at $20/hour equals $31,200/year, not $41,600.</li>
            <li><strong>Unpaid time off:</strong> If your employer does not offer paid vacation, use 50 weeks (or fewer) instead of 52 for a more accurate annual figure.</li>
          </ul>

          <h2>Common Hourly Wage Benchmarks</h2>
          <p>
            The US federal minimum wage is $7.25/hour ($15,080/year), though many states set higher rates — California
            and New York are above $15/hour. The UK National Living Wage for workers aged 21+ is £11.44/hour (2024-25),
            equating to roughly £23,795/year for a 40-hour week. The median hourly wage in the US is approximately
            $22.50/hour ($46,800/year), while in the UK it is around £14.50/hour (£30,160/year). Understanding where
            your rate falls relative to these benchmarks helps you evaluate whether a job offer is competitive.
          </p>

          <h2>When to Use This Calculator</h2>
          <p>
            This converter is useful when comparing a salaried job offer against a freelance or contract rate, calculating
            your effective hourly rate for budgeting purposes, determining how much a raise is worth in annual terms,
            or figuring out the minimum hourly rate you need to meet your annual income goals. It also helps freelancers
            and contractors set their rates — if you need $60,000/year and work 48 billable weeks, you need to charge
            at least $31.25/hour.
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
            name: "Hourly to Salary Converter",
            description: META.description,
            url: `${SITE_URL}/tools/hourly-to-salary-converter`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
