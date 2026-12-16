"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Marriage Tax Allowance Calculator 2024/25",
  description:
    "Free UK Marriage Allowance calculator. Check eligibility, calculate £252/year tax saving, and see backdated claims up to 4 years for 2024/25.",
  keywords:
    "marriage tax allowance calculator, marriage allowance UK, transfer tax allowance spouse, save £252 marriage, marriage tax allowance 2024",
};

const PERSONAL_ALLOWANCE = 12570;
const MARRIAGE_ALLOWANCE_TRANSFER = 1260;
const BASIC_RATE_LIMIT = 50270;
const TAX_SAVING_PER_YEAR = 252; // 20% of £1,260

/* Backdated savings by year */
const BACKDATE_YEARS = [
  { year: "2024/25", saving: 252 },
  { year: "2023/24", saving: 252 },
  { year: "2022/23", saving: 252 },
  { year: "2021/22", saving: 252 },
];

interface Results {
  eligible: boolean;
  reason: string;
  annualSaving: number;
  backdatedTotal: number;
  lowerEarnerIncome: number;
  higherEarnerIncome: number;
  lowerTaxBefore: number;
  lowerTaxAfter: number;
  higherTaxBefore: number;
  higherTaxAfter: number;
  lowerNewAllowance: number;
  higherNewAllowance: number;
}

export default function UKMarriageAllowancePage() {
  const [lowerIncome, setLowerIncome] = useState<string>("10000");
  const [higherIncome, setHigherIncome] = useState<string>("30000");
  const [isMarried, setIsMarried] = useState<boolean>(true);
  const [result, setResult] = useState<Results | null>(null);

  function calculateTax(income: number, personalAllowance: number): number {
    const taxable = Math.max(0, income - personalAllowance);
    const basicRate = Math.min(taxable, BASIC_RATE_LIMIT - PERSONAL_ALLOWANCE);
    return basicRate * 0.2;
  }

  function calculate() {
    const lower = parseFloat(lowerIncome) || 0;
    const higher = parseFloat(higherIncome) || 0;

    // Eligibility checks
    if (!isMarried) {
      setResult({
        eligible: false,
        reason: "You must be married or in a civil partnership to claim Marriage Allowance.",
        annualSaving: 0,
        backdatedTotal: 0,
        lowerEarnerIncome: lower,
        higherEarnerIncome: higher,
        lowerTaxBefore: 0,
        lowerTaxAfter: 0,
        higherTaxBefore: 0,
        higherTaxAfter: 0,
        lowerNewAllowance: PERSONAL_ALLOWANCE,
        higherNewAllowance: PERSONAL_ALLOWANCE,
      });
      return;
    }

    if (lower > PERSONAL_ALLOWANCE) {
      setResult({
        eligible: false,
        reason: `The lower earner's income (£${lower.toLocaleString()}) exceeds the Personal Allowance of £${PERSONAL_ALLOWANCE.toLocaleString()}. The lower earner must earn below £${PERSONAL_ALLOWANCE.toLocaleString()} to transfer their unused allowance.`,
        annualSaving: 0,
        backdatedTotal: 0,
        lowerEarnerIncome: lower,
        higherEarnerIncome: higher,
        lowerTaxBefore: 0,
        lowerTaxAfter: 0,
        higherTaxBefore: 0,
        higherTaxAfter: 0,
        lowerNewAllowance: PERSONAL_ALLOWANCE,
        higherNewAllowance: PERSONAL_ALLOWANCE,
      });
      return;
    }

    if (higher > BASIC_RATE_LIMIT) {
      setResult({
        eligible: false,
        reason: `The higher earner's income (£${higher.toLocaleString()}) exceeds the basic rate limit of £${BASIC_RATE_LIMIT.toLocaleString()}. The receiving partner must be a basic rate (20%) taxpayer, not a higher or additional rate taxpayer.`,
        annualSaving: 0,
        backdatedTotal: 0,
        lowerEarnerIncome: lower,
        higherEarnerIncome: higher,
        lowerTaxBefore: 0,
        lowerTaxAfter: 0,
        higherTaxBefore: 0,
        higherTaxAfter: 0,
        lowerNewAllowance: PERSONAL_ALLOWANCE,
        higherNewAllowance: PERSONAL_ALLOWANCE,
      });
      return;
    }

    if (higher <= PERSONAL_ALLOWANCE) {
      setResult({
        eligible: false,
        reason: `The higher earner's income (£${higher.toLocaleString()}) is below the Personal Allowance. They already pay no income tax, so there is no benefit to transferring allowance.`,
        annualSaving: 0,
        backdatedTotal: 0,
        lowerEarnerIncome: lower,
        higherEarnerIncome: higher,
        lowerTaxBefore: 0,
        lowerTaxAfter: 0,
        higherTaxBefore: 0,
        higherTaxAfter: 0,
        lowerNewAllowance: PERSONAL_ALLOWANCE,
        higherNewAllowance: PERSONAL_ALLOWANCE,
      });
      return;
    }

    // Calculate tax before and after
    const lowerTaxBefore = calculateTax(lower, PERSONAL_ALLOWANCE);
    const higherTaxBefore = calculateTax(higher, PERSONAL_ALLOWANCE);

    const lowerNewAllowance = PERSONAL_ALLOWANCE - MARRIAGE_ALLOWANCE_TRANSFER;
    const higherNewAllowance = PERSONAL_ALLOWANCE + MARRIAGE_ALLOWANCE_TRANSFER;

    const lowerTaxAfter = calculateTax(lower, lowerNewAllowance);
    const higherTaxAfter = calculateTax(higher, higherNewAllowance);

    const totalTaxBefore = lowerTaxBefore + higherTaxBefore;
    const totalTaxAfter = lowerTaxAfter + higherTaxAfter;
    const annualSaving = totalTaxBefore - totalTaxAfter;

    const backdatedTotal = BACKDATE_YEARS.reduce((sum, y) => sum + y.saving, 0);

    setResult({
      eligible: true,
      reason: "You are eligible for Marriage Allowance.",
      annualSaving: Math.max(0, annualSaving),
      backdatedTotal,
      lowerEarnerIncome: lower,
      higherEarnerIncome: higher,
      lowerTaxBefore,
      lowerTaxAfter,
      higherTaxBefore,
      higherTaxAfter,
      lowerNewAllowance,
      higherNewAllowance,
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
      <meta property="og:url" content="/tools/uk-marriage-allowance" />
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
          UK Marriage Tax Allowance Calculator
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Check if you&rsquo;re eligible for Marriage Allowance and calculate your annual tax saving of up to &pound;252.
          You can also backdate your claim for up to 4 years.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Lower Earner&rsquo;s Annual Income (&pound;)
              </label>
              <input
                type="number"
                value={lowerIncome}
                onChange={(e) => setLowerIncome(e.target.value)}
                className="input-field"
                min="0"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Must be below &pound;12,570 to transfer allowance
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Higher Earner&rsquo;s Annual Income (&pound;)
              </label>
              <input
                type="number"
                value={higherIncome}
                onChange={(e) => setHigherIncome(e.target.value)}
                className="input-field"
                min="0"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Must be between &pound;12,571 and &pound;50,270
              </p>
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium" style={{ color: "var(--foreground)" }}>
                <input
                  type="checkbox"
                  checked={isMarried}
                  onChange={(e) => setIsMarried(e.target.checked)}
                />
                Married or in a civil partnership
              </label>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Check Eligibility &amp; Calculate
          </button>
        </div>

        {result && (
          <div className="mb-8">
            {/* Eligibility result */}
            {result.eligible ? (
              <>
                <div className="result-card mb-6" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                  <h2 className="text-lg font-bold text-green-700 mb-2">Eligible for Marriage Allowance</h2>
                  <p style={{ color: "var(--muted)" }}>
                    You can save <strong className="text-green-700">{fmt(result.annualSaving)}/year</strong> by transferring
                    &pound;1,260 of Personal Allowance to your spouse.
                  </p>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Annual Saving</p>
                    <p className="text-2xl font-bold text-[var(--primary)]">{fmt(result.annualSaving)}</p>
                  </div>
                  <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Backdated (4 years)</p>
                    <p className="text-2xl font-bold text-green-700">{fmt(result.backdatedTotal)}</p>
                  </div>
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Potential</p>
                    <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>
                      {fmt(result.annualSaving + result.backdatedTotal)}
                    </p>
                  </div>
                </div>

                {/* Tax comparison */}
                <div className="tool-card mb-6">
                  <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Tax Before &amp; After Transfer</h2>
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[var(--muted-bg)]">
                        <th className="border border-[var(--card-border)] px-3 py-2 text-left">Partner</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Personal Allowance</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Tax Before</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Tax After</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">Lower Earner ({fmt(result.lowerEarnerIncome)})</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">
                          &pound;{PERSONAL_ALLOWANCE.toLocaleString()} &rarr; &pound;{result.lowerNewAllowance.toLocaleString()}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.lowerTaxBefore)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.lowerTaxAfter)}</td>
                      </tr>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">Higher Earner ({fmt(result.higherEarnerIncome)})</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">
                          &pound;{PERSONAL_ALLOWANCE.toLocaleString()} &rarr; &pound;{result.higherNewAllowance.toLocaleString()}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.higherTaxBefore)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.higherTaxAfter)}</td>
                      </tr>
                      <tr className="bg-blue-50">
                        <td className="border border-[var(--card-border)] px-3 py-2 font-bold" colSpan={2}>Total Tax Saving</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right" colSpan={2}>
                          <span className="font-bold text-green-700">{fmt(result.annualSaving)}/year</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Backdated claims */}
                <div className="tool-card mb-6">
                  <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Backdated Claims</h2>
                  <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>
                    You can backdate your claim for up to 4 previous tax years:
                  </p>
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[var(--muted-bg)]">
                        <th className="border border-[var(--card-border)] px-3 py-2 text-left">Tax Year</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Saving</th>
                      </tr>
                    </thead>
                    <tbody>
                      {BACKDATE_YEARS.map((y) => (
                        <tr key={y.year} className="hover:bg-[var(--muted-bg)]">
                          <td className="border border-[var(--card-border)] px-3 py-2">{y.year}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(y.saving)}</td>
                        </tr>
                      ))}
                      <tr className="bg-blue-50">
                        <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Total Backdated</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmt(result.backdatedTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* How to apply */}
                <div className="tool-card mb-6">
                  <h2 className="text-lg font-bold mb-3" style={{ color: "var(--foreground)" }}>How to Apply</h2>
                  <ol className="list-decimal pl-5 space-y-2 text-sm" style={{ color: "var(--muted)" }}>
                    <li>Visit <strong>GOV.UK</strong> and search for &ldquo;Marriage Allowance&rdquo;</li>
                    <li>The <strong>lower earner</strong> applies to transfer &pound;1,260 of their allowance</li>
                    <li>You will need both partners&rsquo; National Insurance numbers</li>
                    <li>The transfer applies automatically through PAYE or Self Assessment</li>
                    <li>Remember to tick the box to <strong>backdate</strong> up to 4 years</li>
                  </ol>
                </div>
              </>
            ) : (
              <div className="result-card mb-6" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                <h2 className="text-lg font-bold text-red-700 mb-2">Not Eligible</h2>
                <p style={{ color: "var(--muted)" }}>{result.reason}</p>
              </div>
            )}
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>What Is Marriage Tax Allowance?</h2>
          <p>
            Marriage Allowance (also called the Marriage Tax Allowance) is a UK tax benefit that allows one partner in a
            marriage or civil partnership to transfer &pound;1,260 of their Personal Allowance to the other partner. This
            reduces the recipient&rsquo;s tax bill by up to &pound;252 per year. The transfer is available for the 2024/25
            tax year and can be backdated for up to four previous years, potentially saving up to &pound;1,258 in total.
            This marriage tax allowance calculator helps you check eligibility and calculate your exact saving.
          </p>

          <h2>Who Is Eligible for Marriage Allowance?</h2>
          <p>
            To qualify for Marriage Allowance, you must be married or in a civil partnership. The lower earner (the person
            transferring the allowance) must have an annual income below the Personal Allowance of &pound;12,570, meaning
            they pay no income tax. The higher earner (the person receiving the allowance) must be a basic rate taxpayer,
            earning between &pound;12,571 and &pound;50,270. If the higher earner pays tax at the higher rate (40%) or
            additional rate (45%), they are not eligible. This marriage allowance UK calculator checks all these conditions.
          </p>

          <h2>How Does the &pound;252 Saving Work?</h2>
          <p>
            The lower earner transfers exactly &pound;1,260 of their &pound;12,570 Personal Allowance to their spouse,
            reducing their own allowance to &pound;11,310. The higher earner&rsquo;s Personal Allowance increases to
            &pound;13,830. Since the higher earner is a basic rate taxpayer (20%), the extra &pound;1,260 of allowance
            saves them 20% &times; &pound;1,260 = &pound;252 in income tax per year. If the lower earner was already
            below &pound;11,310, transferring the allowance costs them nothing in extra tax, making it a pure saving for
            the household.
          </p>

          <h2>Can I Backdate My Claim?</h2>
          <p>
            Yes, you can backdate your Marriage Allowance claim for up to four previous tax years. Each year you backdate is
            worth up to &pound;252 (the exact amount varies by year as rates have changed slightly). For 2024/25, backdating
            four years could net you up to &pound;1,258 as a one-off tax refund paid directly to the higher earner. This is
            one of the most commonly missed tax reliefs in the UK, with HMRC estimating that over 2 million eligible couples
            have not yet claimed. This marriage tax allowance 2024 calculator shows you the full backdated amount.
          </p>

          <h2>Marriage Allowance vs Married Couple&rsquo;s Allowance</h2>
          <p>
            Marriage Allowance should not be confused with the Married Couple&rsquo;s Allowance, which is a different and
            older relief available only to couples where at least one partner was born before 6 April 1935. The Married
            Couple&rsquo;s Allowance can reduce your tax bill by between &pound;401 and &pound;1,037.50 per year. You
            cannot claim both reliefs simultaneously. Most couples will use Marriage Allowance as it has much broader
            eligibility criteria and simpler application process.
          </p>

          <h2>Common Scenarios Where Marriage Allowance Applies</h2>
          <p>
            Typical couples who benefit from Marriage Allowance include: one partner works part-time and earns under
            &pound;12,570 while the other works full-time on a basic rate salary; one partner is a stay-at-home parent
            with no or low income; one partner is retired with a small pension below the Personal Allowance; or one
            partner is a student with minimal earnings. In all cases, the key requirement is that one partner earns
            below &pound;12,570 and the other earns between &pound;12,571 and &pound;50,270 as a basic rate taxpayer.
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
            name: "UK Marriage Tax Allowance Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/uk-marriage-allowance`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
