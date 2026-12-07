"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Redundancy Pay Calculator 2024-25",
  description:
    "Free UK redundancy pay calculator. Calculate statutory redundancy pay based on age, years of service, and weekly pay. Includes notice period calculation.",
  keywords:
    "redundancy pay calculator UK, redundancy calculator, statutory redundancy pay, redundancy pay 2024, how much redundancy pay, redundancy notice period, redundancy entitlement",
};

const WEEKLY_PAY_CAP = 643; // 2024-25 cap
const MAX_YEARS = 20;

interface RedundancyResult {
  age: number;
  yearsOfService: number;
  weeklyPay: number;
  cappedWeeklyPay: number;
  totalWeeks: number;
  statutoryPay: number;
  noticePeriod: number;
  noticePayWeeks: number;
  breakdown: { year: number; age: number; multiplier: number; weeklyAmount: number }[];
}

export default function UKRedundancyPayPage() {
  const [age, setAge] = useState("35");
  const [yearsOfService, setYearsOfService] = useState("5");
  const [weeklyPay, setWeeklyPay] = useState("500");
  const [result, setResult] = useState<RedundancyResult | null>(null);

  function calculate() {
    const ageVal = parseInt(age) || 0;
    const years = Math.min(parseInt(yearsOfService) || 0, MAX_YEARS);
    const pay = parseFloat(weeklyPay) || 0;
    if (ageVal <= 0 || years <= 0 || pay <= 0) return;

    const cappedPay = Math.min(pay, WEEKLY_PAY_CAP);
    let totalWeeks = 0;
    const breakdown: RedundancyResult["breakdown"] = [];

    // Calculate backwards from current age
    for (let i = 0; i < years; i++) {
      const ageForYear = ageVal - i;
      let multiplier = 1;
      if (ageForYear < 22) {
        multiplier = 0.5;
      } else if (ageForYear >= 41) {
        multiplier = 1.5;
      }
      totalWeeks += multiplier;
      breakdown.unshift({ year: i + 1, age: ageForYear, multiplier, weeklyAmount: cappedPay * multiplier });
    }

    const statutoryPay = totalWeeks * cappedPay;

    // Notice period: 1 week per year of service, minimum 1 week, max 12 weeks
    const noticePeriod = Math.min(Math.max(years, 1), 12);

    setResult({
      age: ageVal,
      yearsOfService: years,
      weeklyPay: pay,
      cappedWeeklyPay: cappedPay,
      totalWeeks,
      statutoryPay,
      noticePeriod,
      noticePayWeeks: noticePeriod,
      breakdown,
    });
  }

  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-redundancy-pay`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-redundancy-pay`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Redundancy Pay Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your statutory redundancy pay entitlement based on your age, years of service, and weekly pay. Includes notice period calculation and year-by-year breakdown.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-sm text-blue-800">
            <strong>2024-25 Rates:</strong> Weekly pay capped at &pound;{WEEKLY_PAY_CAP}. Max 20 years of service counted. Under 22: 0.5 week/year. 22-40: 1 week/year. 41+: 1.5 weeks/year.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Your Age</label>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="input-field" placeholder="e.g., 35" min="16" max="75" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Years of Service</label>
              <input type="number" value={yearsOfService} onChange={(e) => setYearsOfService(e.target.value)} className="input-field" placeholder="e.g., 5" min="2" max="40" />
              <p className="text-xs text-[var(--muted)] mt-1">Minimum 2 years to qualify. Max 20 counted.</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Weekly Pay (&pound;)</label>
              <input type="number" value={weeklyPay} onChange={(e) => setWeeklyPay(e.target.value)} className="input-field" placeholder="e.g., 500" min="0" />
              <p className="text-xs text-[var(--muted)] mt-1">Capped at &pound;{WEEKLY_PAY_CAP}/week</p>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">Calculate Redundancy Pay</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Statutory Redundancy Pay</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.statutoryPay)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Total Weeks&rsquo; Pay</p>
                <p className="text-2xl font-bold text-green-700">{result.totalWeeks} weeks</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Notice Period</p>
                <p className="text-2xl font-bold">{result.noticePeriod} weeks</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Redundancy Summary</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Age</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.age}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Years of Service (counted)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.yearsOfService} years</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Weekly Pay</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.weeklyPay)}</td>
                    </tr>
                    {result.weeklyPay > WEEKLY_PAY_CAP && (
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">Capped Weekly Pay</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-amber-700">{fmtExact(result.cappedWeeklyPay)}</td>
                      </tr>
                    )}
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Total Weeks Entitlement</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.totalWeeks}</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Statutory Redundancy Pay</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.statutoryPay)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Minimum Notice Period</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.noticePeriod} weeks</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Year-by-Year Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Year of Service</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">Age</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">Multiplier</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.breakdown.map((row) => (
                      <tr key={row.year} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">{row.year}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center">{row.age}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center">
                          {row.multiplier === 0.5 ? "0.5 (Under 22)" : row.multiplier === 1.5 ? "1.5 (41+)" : "1.0 (22-40)"}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(row.weeklyAmount)}</td>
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
          <h2>How Is Statutory Redundancy Pay Calculated?</h2>
          <p>
            Statutory redundancy pay in the UK is calculated using three factors: your age, your length of service, and your weekly pay (capped at &pound;643 for 2024-25). The formula works backwards from your current age: for each complete year of service when you were under 22, you get half a week&rsquo;s pay. For years when you were 22-40, you get one week&rsquo;s pay. For years when you were 41 or over, you get one and a half weeks&rsquo; pay. A maximum of 20 years of service is counted. This redundancy pay calculator UK tool shows you the exact amount.
          </p>

          <h2>Who Qualifies for Redundancy Pay?</h2>
          <p>
            To qualify for statutory redundancy pay you must be an employee (not a contractor or agency worker) who has worked continuously for your employer for at least 2 years. You must have been dismissed due to genuine redundancy, which means your employer needs fewer employees to do work of a particular kind, or the business is closing. If your employer offers suitable alternative employment and you unreasonably refuse it, you may lose your right to a redundancy payment.
          </p>

          <h2>Redundancy Notice Periods</h2>
          <p>
            When being made redundant, you are entitled to a minimum statutory notice period. If you have been employed for one month to 2 years, you get at least 1 week&rsquo;s notice. For 2 years or more, you get 1 week&rsquo;s notice for each complete year of service, up to a maximum of 12 weeks. For example, if you have worked for 7 years, you are entitled to at least 7 weeks&rsquo; notice. Your employment contract may provide for longer notice periods. This redundancy calculator includes your notice entitlement.
          </p>

          <h2>Tax on Redundancy Pay</h2>
          <p>
            Statutory redundancy pay is tax-free up to &pound;30,000. This &pound;30,000 threshold also covers any other non-contractual payments made as part of a settlement, such as an ex-gratia payment. Any amount above &pound;30,000 is taxed as income and is also subject to National Insurance contributions. Pay in lieu of notice (PILON) is always taxable as earnings, whether or not your contract includes a PILON clause. Holiday pay, bonuses, and other contractual payments are also taxed as normal earnings.
          </p>

          <h2>Enhanced Redundancy Packages</h2>
          <p>
            Many employers offer enhanced redundancy packages that go above the statutory minimum. These might include a higher multiplier per year of service, removal of the weekly pay cap, additional months of pay, or outplacement support. If you are offered an enhanced package, it is worth comparing it against the statutory minimum using this calculator. Any enhanced payment above the statutory amount still benefits from the &pound;30,000 tax-free threshold.
          </p>

          <h2>What to Do When Facing Redundancy</h2>
          <p>
            If you are at risk of redundancy, check that the process follows the correct legal procedure. Your employer must consult with you fairly, consider alternative roles within the business, and use fair selection criteria. You have the right to reasonable time off to look for another job or arrange training. If you have been with your employer for two or more years, check your statutory redundancy pay using this calculator. Consider taking professional legal advice, especially if the redundancy process seems unfair.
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
            name: "UK Redundancy Pay Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-redundancy-pay`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
