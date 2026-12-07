"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Mortgage Affordability Calculator 2024-25",
  description:
    "Free UK mortgage affordability calculator. Find out how much you can borrow based on income, outgoings, and deposit with stress test at higher rates.",
  keywords:
    "how much can I borrow mortgage UK, mortgage affordability calculator UK, how much mortgage can I get, mortgage borrowing calculator, mortgage income multiple",
};

interface AffordabilityResult {
  totalIncome: number;
  multiplier: number;
  maxBorrowing: number;
  deposit: number;
  maxPropertyPrice: number;
  monthlyPayment: number;
  monthlyPaymentStress: number;
  stressRate: number;
  affordableAfterOutgoings: boolean;
}

export default function UKMortgageAffordabilityPage() {
  const [annualIncome, setAnnualIncome] = useState<string>("45000");
  const [partnerIncome, setPartnerIncome] = useState<string>("0");
  const [monthlyOutgoings, setMonthlyOutgoings] = useState<string>("500");
  const [deposit, setDeposit] = useState<string>("30000");
  const [interestRate, setInterestRate] = useState<string>("4.5");
  const [result, setResult] = useState<AffordabilityResult | null>(null);

  function calculateMonthlyPayment(loan: number, rate: number, years: number): number {
    const monthlyRate = rate / 100 / 12;
    const totalPayments = years * 12;
    return (loan * monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / (Math.pow(1 + monthlyRate, totalPayments) - 1);
  }

  function calculate() {
    const income1 = parseFloat(annualIncome) || 0;
    const income2 = parseFloat(partnerIncome) || 0;
    const outgoings = parseFloat(monthlyOutgoings) || 0;
    const dep = parseFloat(deposit) || 0;
    const rate = parseFloat(interestRate) || 4.5;

    if (income1 <= 0) return;

    const totalIncome = income1 + income2;
    const multiplier = 4.5;
    const maxBorrowing = totalIncome * multiplier;
    const maxPropertyPrice = maxBorrowing + dep;
    const monthlyPayment = calculateMonthlyPayment(maxBorrowing, rate, 25);
    const stressRate = rate + 3;
    const monthlyPaymentStress = calculateMonthlyPayment(maxBorrowing, stressRate, 25);
    const monthlyNet = totalIncome / 12;
    const affordableAfterOutgoings = monthlyPaymentStress < (monthlyNet - outgoings) * 0.5;

    setResult({
      totalIncome,
      multiplier,
      maxBorrowing,
      deposit: dep,
      maxPropertyPrice,
      monthlyPayment,
      monthlyPaymentStress,
      stressRate,
      affordableAfterOutgoings,
    });
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  const incomeMultiples = [3.0, 3.5, 4.0, 4.5, 5.0, 5.5];

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/uk-mortgage-affordability`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-mortgage-affordability`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">UK Mortgage Affordability Calculator</h1>
        <p className="text-[var(--muted)] mb-8">
          Find out how much you can borrow for a UK mortgage based on your income, partner&apos;s income, monthly outgoings, and deposit. Includes stress test at higher interest rates.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Your Annual Income (&pound;)</label>
              <input type="number" value={annualIncome} onChange={(e) => setAnnualIncome(e.target.value)} className="input-field" placeholder="e.g., 45000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Partner&apos;s Annual Income (&pound;)</label>
              <input type="number" value={partnerIncome} onChange={(e) => setPartnerIncome(e.target.value)} className="input-field" placeholder="e.g., 0" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Monthly Outgoings (&pound;)</label>
              <input type="number" value={monthlyOutgoings} onChange={(e) => setMonthlyOutgoings(e.target.value)} className="input-field" placeholder="e.g., 500" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Deposit (&pound;)</label>
              <input type="number" value={deposit} onChange={(e) => setDeposit(e.target.value)} className="input-field" placeholder="e.g., 30000" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Interest Rate (%)</label>
              <input type="number" value={interestRate} onChange={(e) => setInterestRate(e.target.value)} className="input-field" placeholder="e.g., 4.5" min="0" step="0.1" />
            </div>
          </div>
          <button onClick={calculate} className="btn-primary mt-6">Check Affordability</button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm text-[var(--muted)] mb-1">Max Borrowing (4.5x)</p>
                <p className="text-2xl font-bold text-green-700">{fmt(result.maxBorrowing)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Max Property Price</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmt(result.maxPropertyPrice)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Monthly Payment</p>
                <p className="text-2xl font-bold">{fmtExact(result.monthlyPayment)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm text-[var(--muted)] mb-1">Stress Test ({result.stressRate.toFixed(1)}%)</p>
                <p className={`text-2xl font-bold ${result.affordableAfterOutgoings ? "text-green-700" : "text-red-600"}`}>{fmtExact(result.monthlyPaymentStress)}</p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Borrowing by Income Multiple</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Multiple</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Max Mortgage</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Property Price</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monthly Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incomeMultiples.map((m) => {
                      const mortgage = result.totalIncome * m;
                      const pp = mortgage + result.deposit;
                      const mp = calculateMonthlyPayment(mortgage, parseFloat(interestRate) || 4.5, 25);
                      return (
                        <tr key={m} className={m === 4.5 ? "bg-blue-50 font-semibold" : "hover:bg-[var(--muted-bg)]"}>
                          <td className="border border-[var(--card-border)] px-3 py-2">{m.toFixed(1)}x income{m === 4.5 ? " (typical)" : ""}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(mortgage)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(pp)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(mp)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4">Affordability Stress Test</h2>
              <p className="text-sm text-[var(--muted)] mb-3">
                Lenders test whether you could still afford payments if interest rates rose by 3%. This checks your affordability at {result.stressRate.toFixed(1)}%.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="result-card">
                  <p className="text-sm text-[var(--muted)]">Payment at Current Rate ({interestRate}%)</p>
                  <p className="text-xl font-bold">{fmtExact(result.monthlyPayment)}</p>
                </div>
                <div className="result-card">
                  <p className="text-sm text-[var(--muted)]">Payment at Stress Rate ({result.stressRate.toFixed(1)}%)</p>
                  <p className="text-xl font-bold text-red-600">{fmtExact(result.monthlyPaymentStress)}</p>
                </div>
              </div>
              <div className={`mt-4 p-3 rounded-lg text-sm font-medium ${result.affordableAfterOutgoings ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                {result.affordableAfterOutgoings
                  ? "Your mortgage looks affordable even at the stress-tested rate after outgoings."
                  : "Warning: The stress-tested payment may exceed what lenders consider affordable after your outgoings."}
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>How Much Can I Borrow for a Mortgage in the UK?</h2>
          <p>
            UK mortgage lenders typically offer between 4 and 4.5 times your annual household income. For example, with a combined income of &pound;60,000, you could borrow between &pound;240,000 and &pound;270,000. Some specialist lenders may offer up to 5 or even 5.5 times income for higher earners or certain professions such as doctors, solicitors, and accountants. This mortgage affordability calculator UK tool shows borrowing amounts at multiple income multiples so you can see the full range.
          </p>

          <h2>What Do Lenders Look at for Affordability?</h2>
          <p>
            Beyond the income multiple, lenders assess your monthly outgoings to ensure you can comfortably afford the mortgage payments. They consider credit card payments, loan repayments, childcare costs, bills, living expenses, and any other regular commitments. Lenders also factor in your credit score, employment type (employed vs self-employed), and the size of your deposit. A larger deposit means a lower LTV ratio, which can unlock better rates and higher borrowing amounts.
          </p>

          <h2>The Stress Test: Why It Matters</h2>
          <p>
            Since 2014, UK mortgage lenders have been required to stress-test your affordability at a rate typically 3 percentage points above the actual mortgage rate. This means even if you can afford payments at 4.5%, the lender checks whether you could cope at 7.5%. If you fail the stress test, your borrowing amount will be reduced. This how much can I borrow mortgage UK calculator includes the stress test so you can see both the standard and stressed payment amounts.
          </p>

          <h2>How Your Deposit Affects Affordability</h2>
          <p>
            Your deposit is added to your maximum borrowing to determine the most expensive property you can purchase. A larger deposit not only increases the total property price you can afford but also reduces your LTV ratio, which typically gives you access to lower interest rates. For example, with a &pound;30,000 deposit and &pound;180,000 borrowing, you could purchase a &pound;210,000 property. Saving a bigger deposit is one of the most effective ways to increase your buying power in the UK property market.
          </p>

          <h2>Joint Mortgages and Partner Income</h2>
          <p>
            Applying for a mortgage jointly with a partner significantly increases your borrowing capacity. Both incomes are combined when calculating the income multiple, and both partners are equally responsible for the mortgage. For example, two earners on &pound;35,000 each have a combined income of &pound;70,000, potentially borrowing up to &pound;315,000 at 4.5x. However, both partners&apos; credit histories are assessed, so a poor credit score from either applicant could affect the application.
          </p>

          <h2>Tips to Improve Your Mortgage Affordability</h2>
          <p>
            To maximise what you can borrow, reduce existing debts before applying, as monthly commitments lower your disposable income in the lender&apos;s eyes. Close unused credit cards, cancel subscriptions you do not use, and avoid taking on new credit in the months before your application. Consider extending the mortgage term to 30 or 35 years to reduce monthly payments, though this increases total interest. Using a mortgage broker can also help, as they know which lenders are most flexible for your circumstances.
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
            name: "UK Mortgage Affordability Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-mortgage-affordability`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
