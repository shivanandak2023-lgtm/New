"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "US Income Tax Calculator 2024 - Federal Tax & FICA",
  description:
    "Free US federal income tax calculator for 2024. Calculate federal tax, FICA (Social Security & Medicare), effective tax rate, and take-home pay with bracket breakdown.",
  keywords:
    "tax calculator, income tax calculator, federal tax calculator, US tax calculator 2024, how much tax do I owe, federal income tax, tax brackets 2024, FICA calculator, take home pay",
};

type FilingStatus = "single" | "mfj" | "mfs" | "hoh";

interface BracketResult {
  min: number;
  max: number | null;
  rate: number;
  taxableInBracket: number;
  taxInBracket: number;
}

const FILING_LABELS: Record<FilingStatus, string> = {
  single: "Single",
  mfj: "Married Filing Jointly",
  mfs: "Married Filing Separately",
  hoh: "Head of Household",
};

const STANDARD_DEDUCTIONS: Record<FilingStatus, number> = {
  single: 14600,
  mfj: 29200,
  mfs: 14600,
  hoh: 21900,
};

const FEDERAL_BRACKETS: Record<FilingStatus, { min: number; max: number; rate: number }[]> = {
  single: [
    { min: 0, max: 11600, rate: 0.10 },
    { min: 11600, max: 47150, rate: 0.12 },
    { min: 47150, max: 100525, rate: 0.22 },
    { min: 100525, max: 191950, rate: 0.24 },
    { min: 191950, max: 243725, rate: 0.32 },
    { min: 243725, max: 609350, rate: 0.35 },
    { min: 609350, max: Infinity, rate: 0.37 },
  ],
  mfj: [
    { min: 0, max: 23200, rate: 0.10 },
    { min: 23200, max: 94300, rate: 0.12 },
    { min: 94300, max: 201050, rate: 0.22 },
    { min: 201050, max: 383900, rate: 0.24 },
    { min: 383900, max: 487450, rate: 0.32 },
    { min: 487450, max: 731200, rate: 0.35 },
    { min: 731200, max: Infinity, rate: 0.37 },
  ],
  mfs: [
    { min: 0, max: 11600, rate: 0.10 },
    { min: 11600, max: 47150, rate: 0.12 },
    { min: 47150, max: 100525, rate: 0.22 },
    { min: 100525, max: 191950, rate: 0.24 },
    { min: 191950, max: 243725, rate: 0.32 },
    { min: 243725, max: 365600, rate: 0.35 },
    { min: 365600, max: Infinity, rate: 0.37 },
  ],
  hoh: [
    { min: 0, max: 16550, rate: 0.10 },
    { min: 16550, max: 63100, rate: 0.12 },
    { min: 63100, max: 100500, rate: 0.22 },
    { min: 100500, max: 191950, rate: 0.24 },
    { min: 191950, max: 243700, rate: 0.32 },
    { min: 243700, max: 609350, rate: 0.35 },
    { min: 609350, max: Infinity, rate: 0.37 },
  ],
};

const BRACKET_COLORS = [
  "#22c55e", // 10% green
  "#3b82f6", // 12% blue
  "#a855f7", // 22% purple
  "#f59e0b", // 24% amber
  "#f97316", // 32% orange
  "#ef4444", // 35% red
  "#dc2626", // 37% dark red
];

function calcFederalTax(
  taxableIncome: number,
  status: FilingStatus
): { brackets: BracketResult[]; totalTax: number; marginalRate: number } {
  const bracketDefs = FEDERAL_BRACKETS[status];
  const brackets: BracketResult[] = [];
  let totalTax = 0;
  let marginalRate = 0.10;

  for (let i = 0; i < bracketDefs.length; i++) {
    const b = bracketDefs[i];
    if (taxableIncome <= b.min) {
      brackets.push({
        min: b.min,
        max: b.max === Infinity ? null : b.max,
        rate: b.rate,
        taxableInBracket: 0,
        taxInBracket: 0,
      });
      continue;
    }
    const taxableInBracket = Math.min(taxableIncome, b.max) - b.min;
    const taxInBracket = taxableInBracket * b.rate;
    totalTax += taxInBracket;
    if (taxableInBracket > 0) marginalRate = b.rate;

    brackets.push({
      min: b.min,
      max: b.max === Infinity ? null : b.max,
      rate: b.rate,
      taxableInBracket,
      taxInBracket,
    });
  }

  return { brackets, totalTax, marginalRate };
}

function calcFICA(grossIncome: number): {
  socialSecurity: number;
  medicare: number;
  additionalMedicare: number;
  totalFICA: number;
} {
  const ssWageCap = 168600;
  const socialSecurity = Math.min(grossIncome, ssWageCap) * 0.062;
  const medicare = grossIncome * 0.0145;
  const additionalMedicare = grossIncome > 200000 ? (grossIncome - 200000) * 0.009 : 0;
  return {
    socialSecurity,
    medicare,
    additionalMedicare,
    totalFICA: socialSecurity + medicare + additionalMedicare,
  };
}

function fmt(n: number): string {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtPct(n: number): string {
  return n.toFixed(2) + "%";
}

function fmtBracketRange(min: number, max: number | null): string {
  if (max === null) return `$${min.toLocaleString()}+`;
  return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
}

export default function USTaxCalculatorPage() {
  const [filingStatus, setFilingStatus] = useState<FilingStatus>("single");
  const [grossIncome, setGrossIncome] = useState<string>("75000");
  const [deductionType, setDeductionType] = useState<"standard" | "itemized">("standard");
  const [itemizedAmount, setItemizedAmount] = useState<string>("0");

  const gross = parseFloat(grossIncome) || 0;
  const standardDed = STANDARD_DEDUCTIONS[filingStatus];
  const deduction = deductionType === "standard" ? standardDed : Math.max(0, parseFloat(itemizedAmount) || 0);
  const taxableIncome = Math.max(0, gross - deduction);

  const { brackets, totalTax: federalTax, marginalRate } = calcFederalTax(taxableIncome, filingStatus);
  const fica = calcFICA(gross);
  const effectiveRate = gross > 0 ? (federalTax / gross) * 100 : 0;
  const totalTax = federalTax + fica.totalFICA;
  const takeHomeAnnual = gross - totalTax;
  const takeHomeMonthly = takeHomeAnnual / 12;
  const takeHomeBiweekly = takeHomeAnnual / 26;

  const maxBracketTax = Math.max(...brackets.map((b) => b.taxInBracket), 1);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/us-tax-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/us-tax-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          US Income Tax Calculator 2024
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your federal income tax, FICA taxes, effective tax rate, and take-home pay using the 2024 tax brackets. Supports all filing statuses with standard or itemized deductions.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Section */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Tax Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Filing Status</label>
              <select
                value={filingStatus}
                onChange={(e) => setFilingStatus(e.target.value as FilingStatus)}
                className="input-field"
              >
                {(Object.keys(FILING_LABELS) as FilingStatus[]).map((s) => (
                  <option key={s} value={s}>{FILING_LABELS[s]}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Gross Annual Income ($)</label>
              <input
                type="number"
                value={grossIncome}
                onChange={(e) => setGrossIncome(e.target.value)}
                className="input-field"
                placeholder="e.g., 75000"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Deduction Type</label>
              <div className="flex gap-2">
                {(["standard", "itemized"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setDeductionType(t)}
                    className={`px-4 py-2 rounded-lg border font-medium transition-colors ${
                      deductionType === t
                        ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                        : "bg-white text-[var(--foreground)] border-[var(--card-border)] hover:border-[var(--primary)]"
                    }`}
                  >
                    {t === "standard" ? `Standard (${fmt(standardDed)})` : "Itemized"}
                  </button>
                ))}
              </div>
            </div>

            {deductionType === "itemized" && (
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Itemized Deduction Amount ($)</label>
                <input
                  type="number"
                  value={itemizedAmount}
                  onChange={(e) => setItemizedAmount(e.target.value)}
                  className="input-field"
                  placeholder="e.g., 20000"
                  min="0"
                />
              </div>
            )}
          </div>
        </div>

        {/* Summary Results */}
        {gross > 0 && (
          <div className="mb-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Taxable Income</p>
                <p className="text-xl font-bold text-[var(--primary)]">{fmt(taxableIncome)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Federal Tax</p>
                <p className="text-xl font-bold text-red-600">{fmt(federalTax)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Effective Tax Rate</p>
                <p className="text-xl font-bold text-amber-600">{fmtPct(effectiveRate)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Marginal Tax Rate</p>
                <p className="text-xl font-bold text-purple-600">{fmtPct(marginalRate * 100)}</p>
              </div>
            </div>

            {/* Bracket Breakdown Table */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Federal Tax Bracket Breakdown ({FILING_LABELS[filingStatus]})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Tax Rate</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Bracket Range</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Taxable Amount</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Tax</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brackets.map((b, i) => (
                      <tr key={i} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2 font-medium">
                          <span
                            className="inline-block w-3 h-3 rounded-sm mr-2"
                            style={{ backgroundColor: BRACKET_COLORS[i] }}
                          />
                          {fmtPct(b.rate * 100)}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2">{fmtBracketRange(b.min, b.max)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(b.taxableInBracket)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(b.taxInBracket)}</td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50 font-semibold">
                      <td className="border border-[var(--card-border)] px-3 py-2" colSpan={2}>Total Federal Tax</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(taxableIncome)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmt(federalTax)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Visual Bracket Breakdown */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Visual Tax Breakdown</h2>
              <div className="space-y-3">
                {brackets.map((b, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-sm font-medium w-12 text-right" style={{ color: "var(--foreground)" }}>
                      {fmtPct(b.rate * 100)}
                    </span>
                    <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${maxBracketTax > 0 ? (b.taxInBracket / maxBracketTax) * 100 : 0}%`,
                          backgroundColor: BRACKET_COLORS[i],
                          minWidth: b.taxInBracket > 0 ? "8px" : "0px",
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium w-28 text-right" style={{ color: "var(--foreground)" }}>
                      {fmt(b.taxInBracket)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* FICA Breakdown */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>FICA Taxes</h2>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">Tax</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">Rate</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Social Security</td>
                    <td className="border border-[var(--card-border)] px-3 py-2">6.2% (up to $168,600)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(fica.socialSecurity)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Medicare</td>
                    <td className="border border-[var(--card-border)] px-3 py-2">1.45%</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(fica.medicare)}</td>
                  </tr>
                  {fica.additionalMedicare > 0 && (
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Additional Medicare</td>
                      <td className="border border-[var(--card-border)] px-3 py-2">0.9% (over $200,000)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(fica.additionalMedicare)}</td>
                    </tr>
                  )}
                  <tr className="bg-blue-50 font-semibold">
                    <td className="border border-[var(--card-border)] px-3 py-2" colSpan={2}>Total FICA</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmt(fica.totalFICA)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Total Tax Summary & Take-Home Pay */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Total Tax & Take-Home Pay</h2>
              <table className="w-full text-sm border-collapse">
                <tbody>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Gross Annual Income</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(gross)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Deduction ({deductionType === "standard" ? "Standard" : "Itemized"})</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">-{fmt(deduction)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Taxable Income</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(taxableIncome)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Federal Income Tax</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(federalTax)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-medium">FICA (Social Security + Medicare)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(fica.totalFICA)}</td>
                  </tr>
                  <tr className="bg-red-50 font-semibold">
                    <td className="border border-[var(--card-border)] px-3 py-2">Total Tax</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(totalTax)}</td>
                  </tr>
                  <tr className="bg-green-50 font-bold">
                    <td className="border border-[var(--card-border)] px-3 py-2">Take-Home Pay (Annual)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right text-green-700">{fmt(takeHomeAnnual)}</td>
                  </tr>
                  <tr className="bg-green-50">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Take-Home Pay (Monthly)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right text-green-700">{fmt(takeHomeMonthly)}</td>
                  </tr>
                  <tr className="bg-green-50">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Take-Home Pay (Biweekly)</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right text-green-700">{fmt(takeHomeBiweekly)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Pie-style Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Federal Tax</p>
                <p className="text-2xl font-bold text-red-600">{fmt(federalTax)}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>{fmtPct(effectiveRate)} effective</p>
              </div>
              <div className="result-card text-center" style={{ background: "#fff7ed", borderColor: "#fed7aa" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>FICA Taxes</p>
                <p className="text-2xl font-bold text-orange-600">{fmt(fica.totalFICA)}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>{fmtPct(gross > 0 ? (fica.totalFICA / gross) * 100 : 0)} of gross</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Take-Home Pay</p>
                <p className="text-2xl font-bold text-green-700">{fmt(takeHomeAnnual)}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>{fmtPct(gross > 0 ? (takeHomeAnnual / gross) * 100 : 0)} of gross</p>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Understanding the US Federal Income Tax System</h2>
          <p>
            The United States federal income tax system is a progressive tax structure administered by the Internal Revenue Service (IRS). Under this system, your income is divided into portions called brackets, and each portion is taxed at a progressively higher rate. This means that only the income within each bracket is taxed at that bracket&apos;s rate, not your entire income. For the 2024 tax year (filed in 2025), there are seven federal income tax brackets: 10%, 12%, 22%, 24%, 32%, 35%, and 37%.
          </p>

          <h2>2024 Federal Tax Brackets Explained</h2>
          <p>
            The dollar ranges for each bracket depend on your filing status. For example, a single filer pays 10% on the first $11,600 of taxable income, 12% on income from $11,601 to $47,150, 22% on income from $47,151 to $100,525, 24% on income from $100,526 to $191,950, 32% on income from $191,951 to $243,725, 35% on income from $243,726 to $609,350, and 37% on any income exceeding $609,350. Married couples filing jointly enjoy wider bracket ranges, effectively lowering their tax burden compared to filing as single individuals at the same combined income level.
          </p>

          <h2>Standard Deduction vs. Itemized Deductions</h2>
          <p>
            Before your income is taxed, you can reduce your taxable income through deductions. The standard deduction for 2024 is $14,600 for single filers, $29,200 for married filing jointly, $14,600 for married filing separately, and $21,900 for head of household. Alternatively, you can choose to itemize deductions if your qualifying expenses (such as mortgage interest, state and local taxes up to $10,000, charitable contributions, and medical expenses exceeding 7.5% of AGI) total more than the standard deduction. Most taxpayers benefit from taking the standard deduction since the Tax Cuts and Jobs Act of 2017 significantly increased these amounts.
          </p>

          <h2>FICA Taxes: Social Security and Medicare</h2>
          <p>
            In addition to federal income tax, most workers pay FICA (Federal Insurance Contributions Act) taxes. These include Social Security tax at 6.2% on earnings up to the wage base limit of $168,600 in 2024, and Medicare tax at 1.45% on all earnings with no cap. High earners face an additional 0.9% Medicare surtax on wages exceeding $200,000 for single filers ($250,000 for married filing jointly). Your employer matches the Social Security and Medicare portions, effectively doubling the total contribution to these programs.
          </p>

          <h3>Marginal vs. Effective Tax Rate</h3>
          <p>
            Your marginal tax rate is the rate applied to your last dollar of taxable income, which corresponds to the highest bracket your income reaches. Your effective tax rate is the actual percentage of your total gross income paid in federal tax, calculated by dividing your total federal tax by your gross income. The effective rate is always lower than the marginal rate because lower portions of income are taxed at lower rates. Understanding both rates is essential for financial planning, estimating quarterly tax payments, and making informed decisions about retirement contributions, deductions, and investment strategies.
          </p>

          <h3>How to Use This Calculator</h3>
          <p>
            Enter your gross annual income, select your filing status, and choose between the standard or itemized deduction. The calculator instantly shows your taxable income, federal tax amount, effective and marginal tax rates, FICA breakdown, total tax liability, and take-home pay on an annual, monthly, and biweekly basis. The bracket breakdown table and visual bars let you see exactly how much of your income falls into each tax bracket and the corresponding tax for each portion.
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
            name: "US Income Tax Calculator 2024",
            description: META.description,
            url: `${SITE_URL}/tools/us-tax-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
