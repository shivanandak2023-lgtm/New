"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Minimum Wage Calculator 2024-25",
  description:
    "Free UK minimum wage calculator. Calculate hourly, daily, weekly, monthly, and annual earnings at National Living Wage and National Minimum Wage rates for all age groups.",
  keywords:
    "minimum wage calculator UK, national living wage 2024, UK minimum wage 2024, minimum wage by age UK, NLW calculator, NMW calculator, hourly rate UK",
};

type AgeGroup = "21plus" | "18to20" | "under18" | "apprentice";

interface WageRate {
  label: string;
  rate: number;
  description: string;
}

const WAGE_RATES: Record<AgeGroup, WageRate> = {
  "21plus": { label: "21 and over (National Living Wage)", rate: 11.44, description: "National Living Wage" },
  "18to20": { label: "18 to 20", rate: 8.60, description: "National Minimum Wage (18-20)" },
  under18: { label: "Under 18", rate: 6.40, description: "National Minimum Wage (Under 18)" },
  apprentice: { label: "Apprentice", rate: 6.40, description: "Apprentice Rate" },
};

const ALL_GROUPS: AgeGroup[] = ["21plus", "18to20", "under18", "apprentice"];

interface WageResult {
  ageGroup: AgeGroup;
  hourlyRate: number;
  hoursPerWeek: number;
  daily: number;
  weekly: number;
  monthly: number;
  annual: number;
}

export default function UKMinimumWagePage() {
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("21plus");
  const [hoursPerWeek, setHoursPerWeek] = useState("37.5");
  const [result, setResult] = useState<WageResult | null>(null);

  function calculate() {
    const hours = parseFloat(hoursPerWeek) || 0;
    if (hours <= 0) return;

    const rate = WAGE_RATES[ageGroup].rate;
    const weekly = rate * hours;
    const daily = weekly / 5;
    const monthly = (weekly * 52) / 12;
    const annual = weekly * 52;

    setResult({
      ageGroup,
      hourlyRate: rate,
      hoursPerWeek: hours,
      daily,
      weekly,
      monthly,
      annual,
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
      <link rel="canonical" href={`${SITE_URL}/tools/uk-minimum-wage`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-minimum-wage`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Minimum Wage Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your earnings at the UK National Living Wage or National Minimum Wage. See hourly, daily, weekly, monthly, and annual breakdowns for all age groups (2024-25 rates).
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Age Group</label>
              <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as AgeGroup)} className="input-field">
                {ALL_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {WAGE_RATES[g].label} &mdash; &pound;{WAGE_RATES[g].rate.toFixed(2)}/hr
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Hours per Week</label>
              <input type="number" value={hoursPerWeek} onChange={(e) => setHoursPerWeek(e.target.value)} className="input-field" placeholder="e.g., 37.5" min="1" max="60" step="0.5" />
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">Calculate Earnings</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Hourly Rate</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.hourlyRate)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Annual Earnings</p>
                <p className="text-2xl font-bold text-green-700">{fmtExact(result.annual)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Monthly Earnings</p>
                <p className="text-2xl font-bold">{fmtExact(result.monthly)}</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Earnings Breakdown &mdash; {WAGE_RATES[result.ageGroup].description}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Period</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Gross Earnings</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Hourly</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.hourlyRate)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Daily (5-day week)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.daily)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Weekly ({result.hoursPerWeek} hrs)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.weekly)}</td>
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
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Comparison Across All Age Groups ({result.hoursPerWeek} hrs/week)</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Age Group</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Hourly</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Weekly</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monthly</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Annual</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ALL_GROUPS.map((g) => {
                      const r = WAGE_RATES[g].rate;
                      const w = r * result.hoursPerWeek;
                      const m = (w * 52) / 12;
                      const a = w * 52;
                      return (
                        <tr key={g} className={g === result.ageGroup ? "bg-blue-50" : "hover:bg-[var(--muted-bg)]"}>
                          <td className="border border-[var(--card-border)] px-3 py-2 font-medium">{WAGE_RATES[g].label}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(r)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(w)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(m)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(a)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>UK Minimum Wage Rates 2024-25</h2>
          <p>
            The UK government sets minimum wage rates each April. From April 2024, the National Living Wage for workers aged 21 and over is &pound;11.44 per hour. The National Minimum Wage for 18 to 20-year-olds is &pound;8.60 per hour, while workers under 18 and apprentices receive &pound;6.40 per hour. These are the minimum amounts employers must legally pay. This minimum wage calculator UK tool helps you see exactly what you should earn based on your age group and hours.
          </p>

          <h2>National Living Wage vs National Minimum Wage</h2>
          <p>
            The National Living Wage (NLW) is the higher minimum rate that applies to workers aged 21 and over. It was originally introduced in 2016 for workers aged 25 and over at &pound;7.20 per hour and has increased significantly since then. The National Minimum Wage (NMW) covers younger workers aged 16-20. From April 2024, the NLW was extended to cover workers aged 21 and over, down from the previous threshold of 23. It is important not to confuse the government&rsquo;s National Living Wage with the separate &ldquo;Real Living Wage&rdquo; set by the Living Wage Foundation.
          </p>

          <h2>How Is Annual Salary Calculated from Minimum Wage?</h2>
          <p>
            To convert a minimum wage hourly rate to an annual salary, multiply the hourly rate by the number of hours worked per week, then multiply by 52 weeks. For example, at &pound;11.44 per hour working 37.5 hours per week: &pound;11.44 &times; 37.5 &times; 52 = &pound;22,308 per year. This is the gross annual figure before tax and National Insurance deductions. For part-time workers, adjust the weekly hours accordingly. This national living wage 2024 calculator does the maths for you.
          </p>

          <h2>Apprentice Minimum Wage</h2>
          <p>
            Apprentices aged under 19, or aged 19 and over in the first year of their apprenticeship, are entitled to the apprentice rate of &pound;6.40 per hour. After the first year, apprentices aged 19 or over move up to the age-appropriate National Minimum Wage or National Living Wage rate. It is worth noting that many employers choose to pay above the minimum apprentice rate to attract talented candidates.
          </p>

          <h2>What to Do If You Are Paid Below Minimum Wage</h2>
          <p>
            All UK workers are legally entitled to at least the National Minimum Wage or National Living Wage. If you believe you are being paid below the minimum rate for your age group, you can complain to HMRC&rsquo;s Pay and Work Rights helpline on 0300 123 1100. HMRC investigates every complaint and can require employers to pay back any arrears owed. Employers who fail to pay the minimum wage face penalties of up to 200% of the underpayment, plus naming and shaming by the government.
          </p>

          <h2>How Minimum Wage Has Changed Over Time</h2>
          <p>
            The National Minimum Wage was first introduced in the UK in April 1999 at &pound;3.60 per hour for workers aged 22 and over. It has increased every year since then, reaching &pound;11.44 per hour in 2024. The government&rsquo;s target is for the National Living Wage to reach two-thirds of median earnings. These regular increases mean it is important to check the current rates each April. Use this UK minimum wage 2024 calculator to stay up to date with your entitlement.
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
            name: "UK Minimum Wage Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-minimum-wage`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
