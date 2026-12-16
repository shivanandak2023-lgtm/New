"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Child Benefit Calculator 2024/25",
  description:
    "Free UK child benefit calculator. Calculate weekly, monthly, and annual child benefit plus High Income Child Benefit Charge (HICBC) for 2024/25 tax year.",
  keywords:
    "child benefit calculator UK, child benefit 2024, high income child benefit charge, HICBC calculator, child benefit amount",
};

/* 2024/25 rates */
const FIRST_CHILD_WEEKLY = 25.6;
const ADDITIONAL_CHILD_WEEKLY = 16.95;
const HICBC_THRESHOLD = 60000;
const HICBC_FULL_CLAWBACK = 80000;

interface Results {
  numChildren: number;
  weeklyBenefit: number;
  monthlyBenefit: number;
  annualBenefit: number;
  hicbcRate: number;
  hicbcAmount: number;
  netAnnual: number;
  netMonthly: number;
  breakevenIncome: number;
  worthClaiming: boolean;
}

export default function UKChildBenefitPage() {
  const [numChildren, setNumChildren] = useState<string>("2");
  const [income, setIncome] = useState<string>("50000");
  const [result, setResult] = useState<Results | null>(null);

  function calculate() {
    const children = Math.max(1, parseInt(numChildren) || 1);
    const adj = parseFloat(income) || 0;

    const weeklyBenefit =
      FIRST_CHILD_WEEKLY + Math.max(0, children - 1) * ADDITIONAL_CHILD_WEEKLY;
    const annualBenefit = weeklyBenefit * 52;
    const monthlyBenefit = annualBenefit / 12;

    let hicbcRate = 0;
    if (adj > HICBC_THRESHOLD) {
      const excess = adj - HICBC_THRESHOLD;
      hicbcRate = Math.min(100, Math.floor(excess / 200));
    }
    const hicbcAmount = (annualBenefit * hicbcRate) / 100;
    const netAnnual = annualBenefit - hicbcAmount;

    setResult({
      numChildren: children,
      weeklyBenefit,
      monthlyBenefit,
      annualBenefit,
      hicbcRate,
      hicbcAmount,
      netAnnual,
      netMonthly: netAnnual / 12,
      breakevenIncome: HICBC_FULL_CLAWBACK,
      worthClaiming: netAnnual > 0,
    });
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="/tools/uk-child-benefit" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          UK Child Benefit Calculator 2024/25
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Calculate your UK Child Benefit entitlement and check whether the High Income Child Benefit Charge (HICBC)
          applies. See weekly, monthly, and annual amounts for the 2024/25 tax year.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Number of Children
              </label>
              <input
                type="number"
                value={numChildren}
                onChange={(e) => setNumChildren(e.target.value)}
                className="input-field"
                min="1"
                max="20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Adjusted Net Income of Higher Earner (&pound;/year)
              </label>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="input-field"
                min="0"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                HICBC applies if either partner earns above &pound;60,000
              </p>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Child Benefit
          </button>
        </div>

        {result && (
          <div className="mb-8">
            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Weekly</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmt(result.weeklyBenefit)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Monthly</p>
                <p className="text-2xl font-bold text-green-700">{fmt(result.monthlyBenefit)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Annual</p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>{fmt(result.annualBenefit)}</p>
              </div>
            </div>

            {/* Detailed breakdown */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Benefit Breakdown</h2>
              <table className="w-full text-sm border-collapse">
                <tbody>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">First child (&pound;25.60/week)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(FIRST_CHILD_WEEKLY * 52)}/year</td>
                  </tr>
                  {result.numChildren > 1 && (
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">
                        Additional {result.numChildren - 1} child{result.numChildren > 2 ? "ren" : ""} (&pound;16.95/week each)
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">
                        {fmt((result.numChildren - 1) * ADDITIONAL_CHILD_WEEKLY * 52)}/year
                      </td>
                    </tr>
                  )}
                  <tr className="bg-blue-50">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Gross Annual Benefit</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmt(result.annualBenefit)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* HICBC section */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                High Income Child Benefit Charge (HICBC)
              </h2>
              {result.hicbcRate > 0 ? (
                <>
                  <table className="w-full text-sm border-collapse mb-4">
                    <tbody>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">Clawback Rate</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-red-600">{result.hicbcRate}%</td>
                      </tr>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">HICBC Amount (via Self Assessment)</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-red-600">-{fmt(result.hicbcAmount)}</td>
                      </tr>
                      <tr className="bg-blue-50">
                        <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Net Annual Benefit</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmt(result.netAnnual)}</td>
                      </tr>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">Net Monthly Benefit</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result.netMonthly)}</td>
                      </tr>
                    </tbody>
                  </table>
                  <p className="text-sm" style={{ color: "var(--muted)" }}>
                    At &pound;{HICBC_FULL_CLAWBACK.toLocaleString()} income, the charge equals 100% of the benefit, making the net benefit &pound;0.
                  </p>
                </>
              ) : (
                <div className="result-card" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                  <p className="text-green-700 font-semibold">No HICBC applies.</p>
                  <p className="text-sm" style={{ color: "var(--muted)" }}>
                    Neither partner earns above &pound;60,000, so you keep the full benefit with no tax charge.
                  </p>
                </div>
              )}
            </div>

            {/* Decision helper */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>Is It Worth Claiming?</h2>
              {result.worthClaiming ? (
                <div className="result-card" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                  <p className="font-semibold text-green-700">Yes &mdash; it is worth claiming.</p>
                  <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                    Even with the HICBC, your net benefit is {fmt(result.netAnnual)}/year.
                    Always claim to protect your National Insurance record and State Pension entitlement.
                  </p>
                </div>
              ) : (
                <div className="result-card" style={{ background: "#fef9c3", borderColor: "#fde68a" }}>
                  <p className="font-semibold" style={{ color: "var(--foreground)" }}>The charge offsets the full benefit, but you should still consider claiming.</p>
                  <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                    Claiming Child Benefit protects National Insurance credits for the non-working or lower-earning parent,
                    safeguarding their State Pension. You can opt out of receiving payments while keeping the NI credit.
                  </p>
                </div>
              )}
            </div>

            {/* Rates reference */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>2024/25 Child Benefit Rates</h2>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">Child</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Weekly</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">4-Weekly</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Annual</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">First / eldest child</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">&pound;25.60</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">&pound;102.40</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">&pound;1,331.20</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Each additional child</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">&pound;16.95</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">&pound;67.80</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">&pound;881.40</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>What Is UK Child Benefit?</h2>
          <p>
            Child Benefit is a tax-free payment from HMRC that you can claim for each child you are responsible for. It is
            available to anyone bringing up a child, regardless of income, although higher earners may face a tax charge
            known as the High Income Child Benefit Charge (HICBC). For the 2024/25 tax year, the first or eldest child
            attracts a payment of &pound;25.60 per week (&pound;1,331.20 per year), while each additional child receives
            &pound;16.95 per week (&pound;881.40 per year). This child benefit calculator UK tool helps you see exactly how
            much you will receive.
          </p>

          <h2>High Income Child Benefit Charge (HICBC) Explained</h2>
          <p>
            From the 2024/25 tax year, the HICBC threshold increased to &pound;60,000. If either you or your partner has an
            adjusted net income above &pound;60,000, a tax charge applies. The charge is 1% of the total Child Benefit for
            every &pound;200 of income above &pound;60,000. This means the charge gradually increases until income reaches
            &pound;80,000, at which point the charge equals 100% of the benefit. The HICBC is paid through Self Assessment.
            This HICBC calculator shows you the exact clawback percentage and amount.
          </p>

          <h2>Should You Still Claim Child Benefit?</h2>
          <p>
            Even if the HICBC wipes out the financial benefit, HMRC strongly recommends claiming Child Benefit. The reason is
            that the parent who claims and is not working (or earning below the NI threshold) receives National Insurance credits
            that count towards their State Pension. Without these credits, they could miss out on thousands of pounds of pension
            over their retirement. You can choose to receive the payments and pay the charge, or opt out of payments while still
            registering for the NI credit. This child benefit 2024 tool helps you make that decision.
          </p>

          <h2>How to Claim Child Benefit</h2>
          <p>
            You can claim Child Benefit online through GOV.UK or by post using form CH2. You will need your National Insurance
            number and your child&rsquo;s birth or adoption certificate. Claims can be backdated up to 3 months. If you have a new
            baby, you can claim as soon as you have registered the birth. The benefit amount depends on the number of qualifying
            children, and this child benefit amount calculator gives you the total for your family.
          </p>

          <h2>Child Benefit and Adjusted Net Income</h2>
          <p>
            Adjusted net income is your total taxable income minus certain deductions such as pension contributions and gift aid
            donations. Making additional pension contributions is a common strategy to bring adjusted net income below
            &pound;60,000 and avoid the HICBC entirely. For example, if you earn &pound;65,000, contributing &pound;5,000
            extra to your pension would bring your adjusted net income to &pound;60,000, keeping the full child benefit. This
            strategy is particularly effective because pension contributions also receive tax relief.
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
            name: "UK Child Benefit Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-child-benefit`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
