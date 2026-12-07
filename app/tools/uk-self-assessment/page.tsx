"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Self-Assessment Tax Calculator 2024-25",
  description:
    "Free UK self-assessment tax calculator for self-employed. Calculate income tax, Class 2 and Class 4 National Insurance, and payments on account for 2024-25.",
  keywords:
    "self assessment calculator, self employed tax calculator UK, HMRC tax calculator, self assessment tax return, Class 2 NI, Class 4 NI, payments on account",
};

interface SelfAssessmentResult {
  selfEmploymentIncome: number;
  otherIncome: number;
  totalIncome: number;
  expenses: number;
  pensionContributions: number;
  taxableProfit: number;
  personalAllowance: number;
  taxableIncome: number;
  incomeTax: number;
  class2NI: number;
  class4NI: number;
  totalNI: number;
  totalTax: number;
  netIncome: number;
  paymentsOnAccount: number;
  taxBands: { band: string; rate: string; taxable: number; tax: number }[];
}

export default function UKSelfAssessmentPage() {
  const [selfEmploymentIncome, setSelfEmploymentIncome] = useState<string>("50000");
  const [otherIncome, setOtherIncome] = useState<string>("0");
  const [expenses, setExpenses] = useState<string>("5000");
  const [pensionContributions, setPensionContributions] = useState<string>("0");
  const [result, setResult] = useState<SelfAssessmentResult | null>(null);

  function calculate() {
    const sei = parseFloat(selfEmploymentIncome) || 0;
    const other = parseFloat(otherIncome) || 0;
    const exp = parseFloat(expenses) || 0;
    const pension = parseFloat(pensionContributions) || 0;

    const taxableProfit = Math.max(0, sei - exp);
    const totalIncome = taxableProfit + other;
    const incomeAfterPension = Math.max(0, totalIncome - pension);

    // Personal allowance (tapers above £100,000)
    let personalAllowance = 12570;
    if (incomeAfterPension > 100000) {
      personalAllowance = Math.max(0, 12570 - (incomeAfterPension - 100000) / 2);
    }

    const taxableIncome = Math.max(0, incomeAfterPension - personalAllowance);

    // Income tax bands
    const taxBands: { band: string; rate: string; taxable: number; tax: number }[] = [];
    let remaining = taxableIncome;
    let incomeTax = 0;

    const bands = [
      { name: "Basic Rate", rate: 0.20, limit: 37700 },
      { name: "Higher Rate", rate: 0.40, limit: 87440 },
      { name: "Additional Rate", rate: 0.45, limit: Infinity },
    ];

    for (const band of bands) {
      if (remaining <= 0) break;
      const taxable = Math.min(remaining, band.limit);
      const tax = taxable * band.rate;
      taxBands.push({ band: band.name, rate: `${(band.rate * 100).toFixed(0)}%`, taxable, tax });
      incomeTax += tax;
      remaining -= taxable;
    }

    // Class 2 NI: £3.45/week if profits >= £12,570
    const class2NI = taxableProfit >= 12570 ? 3.45 * 52 : 0;

    // Class 4 NI: 9% on £12,570-£50,270, 2% above £50,270
    let class4NI = 0;
    if (taxableProfit > 12570) {
      const basicNIable = Math.min(taxableProfit, 50270) - 12570;
      class4NI += basicNIable * 0.09;
      if (taxableProfit > 50270) {
        class4NI += (taxableProfit - 50270) * 0.02;
      }
    }

    const totalNI = class2NI + class4NI;
    const totalTax = incomeTax + totalNI;
    const netIncome = totalIncome - totalTax;
    const paymentsOnAccount = totalTax >= 1000 ? totalTax / 2 : 0;

    setResult({
      selfEmploymentIncome: sei,
      otherIncome: other,
      totalIncome,
      expenses: exp,
      pensionContributions: pension,
      taxableProfit,
      personalAllowance,
      taxableIncome,
      incomeTax,
      class2NI,
      class4NI,
      totalNI,
      totalTax,
      netIncome,
      paymentsOnAccount,
      taxBands,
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
      <link rel="canonical" href={`${SITE_URL}/tools/uk-self-assessment`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-self-assessment`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Self-Assessment Tax Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Calculate your self-employment income tax, Class 2 and Class 4 National Insurance contributions, and payments on account for the 2024-25 tax year.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Self-Employment Income (&pound;)</label>
              <input type="number" value={selfEmploymentIncome} onChange={(e) => setSelfEmploymentIncome(e.target.value)} className="input-field" placeholder="e.g., 50000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Other Income (&pound;)</label>
              <input type="number" value={otherIncome} onChange={(e) => setOtherIncome(e.target.value)} className="input-field" placeholder="e.g., 0" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Allowable Expenses (&pound;)</label>
              <input type="number" value={expenses} onChange={(e) => setExpenses(e.target.value)} className="input-field" placeholder="e.g., 5000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Pension Contributions (&pound;)</label>
              <input type="number" value={pensionContributions} onChange={(e) => setPensionContributions(e.target.value)} className="input-field" placeholder="e.g., 0" min="0" />
            </div>
          </div>
          <button onClick={calculate} className="btn-primary mt-6">Calculate Tax</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Income Tax</p>
                <p className="text-2xl font-bold text-red-600">{fmtExact(result.incomeTax)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Total NI</p>
                <p className="text-2xl font-bold text-red-600">{fmtExact(result.totalNI)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Total Tax Bill</p>
                <p className="text-2xl font-bold text-red-700">{fmtExact(result.totalTax)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Net Income</p>
                <p className="text-2xl font-bold text-green-700">{fmtExact(result.netIncome)}</p>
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
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Self-Employment Income</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.selfEmploymentIncome)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Allowable Expenses</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(result.expenses)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 font-medium">Taxable Profit</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-medium">{fmt(result.taxableProfit)}</td></tr>
                    {result.otherIncome > 0 && <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Other Income</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">+{fmt(result.otherIncome)}</td></tr>}
                    {result.pensionContributions > 0 && <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Pension Contributions</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(result.pensionContributions)}</td></tr>}
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2">Personal Allowance</td><td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.personalAllowance)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 font-medium">Taxable Income</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-medium">{fmt(result.taxableIncome)}</td></tr>
                    <tr className="bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 font-bold" colSpan={2}>Deductions</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Income Tax</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmtExact(result.incomeTax)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Class 2 NI (&pound;3.45/week)</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmtExact(result.class2NI)}</td></tr>
                    <tr className="hover:bg-[var(--muted-bg)]"><td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Class 4 NI</td><td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmtExact(result.class4NI)}</td></tr>
                    <tr className="bg-blue-50"><td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total Tax &amp; NI</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-red-700">{fmtExact(result.totalTax)}</td></tr>
                    <tr className="bg-green-50"><td className="border border-[var(--card-border)] px-3 py-2 font-bold">Net Income</td><td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-green-700">{fmtExact(result.netIncome)}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="tool-card">
                <h2 className="text-lg font-bold mb-4">Income Tax Bands</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[var(--muted-bg)]">
                        <th className="border border-[var(--card-border)] px-3 py-2 text-left">Band</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Rate</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Tax</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">Personal Allowance</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">0%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(0)}</td>
                      </tr>
                      {result.taxBands.map((band, i) => (
                        <tr key={i} className="hover:bg-[var(--muted-bg)]">
                          <td className="border border-[var(--card-border)] px-3 py-2">{band.band}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{band.rate}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(band.tax)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {result.paymentsOnAccount > 0 && (
                <div className="tool-card">
                  <h2 className="text-lg font-bold mb-4">Payments on Account</h2>
                  <p className="text-sm text-[var(--muted)] mb-3">
                    If your tax bill is &pound;1,000 or more, HMRC requires payments on account &mdash; two advance payments towards next year&apos;s bill.
                  </p>
                  <div className="space-y-3">
                    <div className="result-card">
                      <p className="text-sm text-[var(--muted)]">1st Payment (31 Jan)</p>
                      <p className="text-xl font-bold">{fmtExact(result.paymentsOnAccount)}</p>
                    </div>
                    <div className="result-card">
                      <p className="text-sm text-[var(--muted)]">2nd Payment (31 Jul)</p>
                      <p className="text-xl font-bold">{fmtExact(result.paymentsOnAccount)}</p>
                    </div>
                    <div className="result-card" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                      <p className="text-sm text-[var(--muted)]">Total Due in First Year</p>
                      <p className="text-xl font-bold text-red-700">{fmtExact(result.totalTax + result.paymentsOnAccount * 2)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>How Does Self-Assessment Work in the UK?</h2>
          <p>
            Self-assessment is the system HMRC uses to collect income tax from people who are self-employed, have additional income beyond PAYE, or meet other criteria. If you are self-employed with income over &pound;1,000, you must register for self-assessment and file a tax return each year. The tax year runs from 6 April to 5 April, and returns must be filed by 31 January following the end of the tax year. This self assessment calculator helps you estimate your tax bill before you file.
          </p>

          <h2>Class 2 and Class 4 National Insurance</h2>
          <p>
            Self-employed workers pay two types of National Insurance. Class 2 NI is a flat rate of &pound;3.45 per week (around &pound;179 per year) if your profits are &pound;12,570 or more. Class 4 NI is charged at 9% on profits between &pound;12,570 and &pound;50,270, and 2% on profits above &pound;50,270. These contributions build your entitlement to the State Pension and certain benefits. This self employed tax calculator UK includes both NI classes in your total tax calculation.
          </p>

          <h2>Allowable Business Expenses</h2>
          <p>
            You can deduct allowable expenses from your self-employment income to reduce your tax bill. Common expenses include office costs, travel, stock and materials, marketing, professional services, and a proportion of household costs if you work from home. HMRC also offers a simplified expenses option with flat rates for home office use and business mileage. Keeping accurate records of all expenses is essential for completing your tax return correctly.
          </p>

          <h2>Payments on Account Explained</h2>
          <p>
            If your self-assessment tax bill is &pound;1,000 or more, HMRC requires you to make payments on account towards the following year&apos;s tax bill. Each payment is half of your previous year&apos;s total tax liability. The first payment is due on 31 January (along with any remaining balance from the previous year), and the second on 31 July. This means in your first year of self-employment, you may need to pay up to 150% of your annual tax bill. This HMRC tax calculator shows your payment on account amounts.
          </p>

          <h2>Pension Contributions and Tax Relief</h2>
          <p>
            Self-employed individuals can contribute to a personal pension and receive tax relief at their marginal rate. Contributions are deducted from your income before tax is calculated, reducing both your income tax and potentially your Class 4 NI liability. The annual allowance for pension contributions is &pound;60,000 for 2024-25, or 100% of your earnings if lower. Making pension contributions is one of the most effective ways to reduce your self-assessment tax bill while saving for retirement.
          </p>

          <h2>Key Self-Assessment Deadlines</h2>
          <p>
            Missing HMRC deadlines results in penalties and interest charges. Register for self-assessment by 5 October following the end of the tax year in which you became self-employed. File paper returns by 31 October and online returns by 31 January. Pay your tax bill by 31 January and your second payment on account by 31 July. Late filing incurs an automatic &pound;100 penalty, with further penalties for extended delays. Using this self-assessment calculator throughout the year helps you plan your cash flow and avoid surprises.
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
            name: "UK Self-Assessment Tax Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-self-assessment`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
