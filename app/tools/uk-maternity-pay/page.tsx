"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Maternity Pay Calculator 2024-25",
  description:
    "Free UK maternity pay calculator. Calculate Statutory Maternity Pay (SMP) with weekly breakdown for 39 paid weeks. See total SMP entitlement at 2024-25 rates.",
  keywords:
    "maternity pay calculator UK, SMP calculator, how much maternity pay, statutory maternity pay 2024, maternity pay weekly breakdown, maternity allowance calculator",
};

const SMP_FLAT_RATE = 172.48; // 2024-25 weekly rate

interface MaternityResult {
  averageWeeklyEarnings: number;
  qualifies: boolean;
  first6WeeksRate: number;
  remaining33WeeksRate: number;
  weeklyBreakdown: { week: number; rate: number; amount: number; type: string }[];
  totalSMP: number;
  totalFirst6: number;
  totalRemaining33: number;
  unpaidWeeks: number;
}

export default function UKMaternityPayPage() {
  const [weeklyEarnings, setWeeklyEarnings] = useState("600");
  const [result, setResult] = useState<MaternityResult | null>(null);

  function calculate() {
    const awe = parseFloat(weeklyEarnings) || 0;
    if (awe <= 0) return;

    // Must earn at least lower earnings limit (£123/week in 2024-25) to qualify
    const qualifies = awe >= 123;

    const first6Rate = awe * 0.9; // 90% of AWE
    const remaining33Rate = Math.min(SMP_FLAT_RATE, awe * 0.9); // £172.48 or 90% if lower

    const weeklyBreakdown: MaternityResult["weeklyBreakdown"] = [];
    let totalSMP = 0;
    let totalFirst6 = 0;
    let totalRemaining33 = 0;

    for (let w = 1; w <= 39; w++) {
      if (w <= 6) {
        const amount = first6Rate;
        weeklyBreakdown.push({ week: w, rate: 90, amount, type: "90% of AWE" });
        totalSMP += amount;
        totalFirst6 += amount;
      } else {
        const amount = remaining33Rate;
        weeklyBreakdown.push({ week: w, rate: 0, amount, type: remaining33Rate < SMP_FLAT_RATE ? "90% of AWE" : `£${SMP_FLAT_RATE}/wk` });
        totalSMP += amount;
        totalRemaining33 += amount;
      }
    }

    setResult({
      averageWeeklyEarnings: awe,
      qualifies,
      first6WeeksRate: first6Rate,
      remaining33WeeksRate: remaining33Rate,
      weeklyBreakdown,
      totalSMP,
      totalFirst6,
      totalRemaining33,
      unpaidWeeks: 13,
    });
  }

  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-maternity-pay`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-maternity-pay`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Maternity Pay Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your Statutory Maternity Pay (SMP) entitlement. See your weekly payments across the full 39-week paid period with 2024-25 rates.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-sm text-blue-800">
            <strong>SMP Structure:</strong> First 6 weeks at 90% of average weekly earnings (AWE), then 33 weeks at &pound;{SMP_FLAT_RATE}/week or 90% of AWE (whichever is lower). Total: 39 weeks paid + 13 weeks unpaid.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Average Weekly Earnings (&pound;)</label>
              <input type="number" value={weeklyEarnings} onChange={(e) => setWeeklyEarnings(e.target.value)} className="input-field" placeholder="e.g., 600" min="0" step="1" />
              <p className="text-xs text-[var(--muted)] mt-1">Calculated over 8 weeks before the qualifying week (15th week before due date)</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">SMP Flat Rate (2024-25)</label>
              <input type="text" value={`£${SMP_FLAT_RATE}`} className="input-field bg-gray-50" disabled />
              <p className="text-xs text-[var(--muted)] mt-1">Lower earnings limit: &pound;123/week to qualify</p>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">Calculate Maternity Pay</button>
        </div>

        {result && (
          <div className="mb-8">
            {!result.qualifies && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-sm text-red-800">
                <strong>Note:</strong> Average weekly earnings of {fmtExact(result.averageWeeklyEarnings)} are below the lower earnings limit of &pound;123/week. You may not qualify for SMP but could claim Maternity Allowance (&pound;172.48/week for up to 39 weeks) instead.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Total SMP (39 weeks)</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.totalSMP)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">First 6 Weeks (90%)</p>
                <p className="text-2xl font-bold text-green-700">{fmtExact(result.first6WeeksRate)}/wk</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Weeks 7-39</p>
                <p className="text-2xl font-bold">{fmtExact(result.remaining33WeeksRate)}/wk</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">SMP Summary</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Average Weekly Earnings</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.averageWeeklyEarnings)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Weeks 1-6 (90% of AWE)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.totalFirst6)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Weeks 7-39 ({fmtExact(result.remaining33WeeksRate)}/wk)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(result.totalRemaining33)}</td>
                    </tr>
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total SMP (39 weeks)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.totalSMP)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Unpaid Maternity Leave</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{result.unpaidWeeks} weeks</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Total Maternity Leave</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">52 weeks</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Weekly Breakdown</h2>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="sticky top-0">
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Week</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Rate Type</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Weekly Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.weeklyBreakdown.map((row) => (
                      <tr key={row.week} className={row.week <= 6 ? "bg-green-50" : "hover:bg-[var(--muted-bg)]"}>
                        <td className="border border-[var(--card-border)] px-3 py-2">Week {row.week}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2">{row.type}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(row.amount)}</td>
                      </tr>
                    ))}
                    {Array.from({ length: 13 }, (_, i) => (
                      <tr key={`unpaid-${i}`} className="bg-gray-50">
                        <td className="border border-[var(--card-border)] px-3 py-2">Week {40 + i}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-[var(--muted)]">Unpaid</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-[var(--muted)]">&pound;0.00</td>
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
          <h2>What Is Statutory Maternity Pay (SMP)?</h2>
          <p>
            Statutory Maternity Pay is the minimum amount your employer must pay you during your maternity leave if you qualify. SMP is paid for up to 39 weeks. For the first 6 weeks, you receive 90% of your average weekly earnings (AWE) before tax. For the remaining 33 weeks, you receive &pound;172.48 per week or 90% of your AWE, whichever is lower. This SMP calculator helps you work out exactly how much maternity pay you will receive.
          </p>

          <h2>Who Qualifies for SMP?</h2>
          <p>
            To qualify for Statutory Maternity Pay you must have been continuously employed by your employer for at least 26 weeks by the end of the 15th week before your due date (known as the &ldquo;qualifying week&rdquo;). You must also earn at least &pound;123 per week on average (the lower earnings limit for 2024-25). You need to give your employer at least 28 days notice, and provide proof of pregnancy such as a MATB1 certificate from your midwife or GP.
          </p>

          <h2>Maternity Allowance vs SMP</h2>
          <p>
            If you do not qualify for SMP because you have not been with your employer long enough or you are self-employed, you may be able to claim Maternity Allowance from the government instead. Maternity Allowance is paid at &pound;172.48 per week or 90% of your average weekly earnings (whichever is less) for up to 39 weeks. To qualify, you need to have been employed or self-employed for at least 26 weeks in the 66 weeks before your due date.
          </p>

          <h2>How Average Weekly Earnings Are Calculated</h2>
          <p>
            Your average weekly earnings (AWE) are calculated over the 8-week period ending on the last normal pay day before the Saturday at the end of the qualifying week. This includes basic pay, overtime, bonuses, and holiday pay received during this period. If you normally receive monthly pay, HMRC converts this to a weekly figure. The qualifying week is the 15th week before your expected week of childbirth. This maternity pay calculator UK uses your AWE figure to work out your full SMP entitlement.
          </p>

          <h2>Maternity Leave Duration</h2>
          <p>
            Eligible employees can take up to 52 weeks of maternity leave, divided into 26 weeks of Ordinary Maternity Leave and 26 weeks of Additional Maternity Leave. While the leave period is 52 weeks, SMP is only paid for 39 weeks, meaning the final 13 weeks are unpaid. You can start your maternity leave up to 11 weeks before your due date. The earliest SMP can start is the 11th week before the expected week of childbirth. Many employers offer enhanced maternity pay above the statutory minimum.
          </p>

          <h2>Tax and National Insurance on Maternity Pay</h2>
          <p>
            SMP is treated as earnings, so income tax and National Insurance contributions are deducted in the normal way through PAYE. Your employer pays SMP in the same way as your regular wages. Employers can reclaim 92% of SMP from HMRC (or 103% if they qualify for Small Employers Relief). SMP does not affect your other entitlements such as child benefit or tax credits. You continue to build up holiday entitlement during the full 52 weeks of maternity leave.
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
            name: "UK Maternity Pay Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-maternity-pay`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
