"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "UK Income Tax Calculator 2026/27",
  description:
    "Free UK income tax calculator for 2026/27. Calculate PAYE income tax, National Insurance, student loan deductions, and take-home pay with Scottish rates support.",
  keywords:
    "UK income tax calculator 2026, PAYE calculator 2026/27, UK tax calculator, how much tax will I pay UK, income tax bands 2026, Scottish tax calculator, national insurance calculator 2026",
};

type StudentLoanPlan = "none" | "plan1" | "plan2" | "plan4" | "plan5" | "postgrad";

interface TaxResult {
  grossAnnual: number;
  personalAllowance: number;
  taxableIncome: number;
  incomeTax: number;
  nationalInsurance: number;
  pensionContribution: number;
  studentLoanDeduction: number;
  netAnnual: number;
  netMonthly: number;
  netWeekly: number;
  effectiveTaxRate: number;
  taxBands: { band: string; from: number; to: number; rate: number; taxable: number; tax: number }[];
  niBands: { band: string; rate: string; taxable: number; ni: number }[];
  pieData: { label: string; value: number; color: string }[];
}

const STUDENT_LOAN_THRESHOLDS: Record<string, { threshold: number; rate: number; label: string }> = {
  plan1: { threshold: 24990, rate: 0.09, label: "Plan 1" },
  plan2: { threshold: 27295, rate: 0.09, label: "Plan 2" },
  plan4: { threshold: 31395, rate: 0.09, label: "Plan 4" },
  plan5: { threshold: 25000, rate: 0.09, label: "Plan 5" },
  postgrad: { threshold: 21000, rate: 0.06, label: "Postgrad" },
};

const PERSONAL_ALLOWANCE = 12570;
const NI_PRIMARY_THRESHOLD = 12570;
const NI_UPPER_LIMIT = 50270;

const ENG_TAX_BANDS = [
  { name: "Personal Allowance", rate: 0, from: 0, to: 12570, limit: 12570 },
  { name: "Basic Rate", rate: 0.20, from: 12571, to: 50270, limit: 37700 },
  { name: "Higher Rate", rate: 0.40, from: 50271, to: 125140, limit: 74870 },
  { name: "Additional Rate", rate: 0.45, from: 125141, to: Infinity, limit: Infinity },
];

const SCOT_TAX_BANDS = [
  { name: "Personal Allowance", rate: 0, from: 0, to: 12570, limit: 12570 },
  { name: "Starter Rate", rate: 0.19, from: 12571, to: 14876, limit: 2306 },
  { name: "Basic Rate", rate: 0.20, from: 14877, to: 26561, limit: 11685 },
  { name: "Intermediate Rate", rate: 0.21, from: 26562, to: 43662, limit: 17101 },
  { name: "Higher Rate", rate: 0.42, from: 43663, to: 75000, limit: 31338 },
  { name: "Advanced Rate", rate: 0.45, from: 75001, to: 125140, limit: 50140 },
  { name: "Top Rate", rate: 0.47, from: 125141, to: Infinity, limit: Infinity },
];

const PIE_COLORS = ["#22c55e", "#ef4444", "#f97316", "#3b82f6", "#a855f7", "#64748b"];

export default function UKIncomeTax2026Page() {
  const [grossSalary, setGrossSalary] = useState<string>("35000");
  const [pensionPercent, setPensionPercent] = useState<string>("5");
  const [studentLoan, setStudentLoan] = useState<StudentLoanPlan>("none");
  const [scottishTax, setScottishTax] = useState<boolean>(false);
  const [blindPersonAllowance, setBlindPersonAllowance] = useState<boolean>(false);
  const [result, setResult] = useState<TaxResult | null>(null);

  function calculateIncomeTax(
    taxableIncome: number,
    isScottish: boolean
  ): { total: number; bands: TaxResult["taxBands"] } {
    const bands: TaxResult["taxBands"] = [];
    let remaining = taxableIncome;
    let total = 0;

    const taxBands = isScottish
      ? [
          { name: "Starter Rate", rate: 0.19, limit: 2306 },
          { name: "Basic Rate", rate: 0.20, limit: 11685 },
          { name: "Intermediate Rate", rate: 0.21, limit: 17101 },
          { name: "Higher Rate", rate: 0.42, limit: 31338 },
          { name: "Advanced Rate", rate: 0.45, limit: 50140 },
          { name: "Top Rate", rate: 0.47, limit: Infinity },
        ]
      : [
          { name: "Basic Rate", rate: 0.20, limit: 37700 },
          { name: "Higher Rate", rate: 0.40, limit: 74870 },
          { name: "Additional Rate", rate: 0.45, limit: Infinity },
        ];

    for (const band of taxBands) {
      if (remaining <= 0) break;
      const taxable = Math.min(remaining, band.limit);
      const tax = taxable * band.rate;
      bands.push({
        band: band.name,
        from: 0,
        to: 0,
        rate: band.rate * 100,
        taxable,
        tax,
      });
      total += tax;
      remaining -= taxable;
    }

    return { total, bands };
  }

  function calculateNI(grossAnnual: number): { total: number; bands: TaxResult["niBands"] } {
    const bands: TaxResult["niBands"] = [];
    let total = 0;

    if (grossAnnual > NI_PRIMARY_THRESHOLD) {
      const basicNIable = Math.min(grossAnnual, NI_UPPER_LIMIT) - NI_PRIMARY_THRESHOLD;
      const basicNI = basicNIable * 0.08;
      bands.push({ band: "\u00A312,570 - \u00A350,270", rate: "8%", taxable: basicNIable, ni: basicNI });
      total += basicNI;

      if (grossAnnual > NI_UPPER_LIMIT) {
        const upperNIable = grossAnnual - NI_UPPER_LIMIT;
        const upperNI = upperNIable * 0.02;
        bands.push({ band: "Above \u00A350,270", rate: "2%", taxable: upperNIable, ni: upperNI });
        total += upperNI;
      }
    }

    return { total, bands };
  }

  function calculate() {
    const gross = parseFloat(grossSalary) || 0;
    if (gross <= 0) return;

    const pension = gross * ((parseFloat(pensionPercent) || 0) / 100);
    const taxableGross = gross - pension;

    let personalAllowance = PERSONAL_ALLOWANCE;
    if (blindPersonAllowance) personalAllowance += 3070;
    if (gross > 100000) {
      personalAllowance = Math.max(0, personalAllowance - (gross - 100000) / 2);
    }

    const taxableIncome = Math.max(0, taxableGross - personalAllowance);
    const { total: incomeTax, bands: taxBands } = calculateIncomeTax(taxableIncome, scottishTax);
    const { total: nationalInsurance, bands: niBands } = calculateNI(gross);

    let studentLoanDeduction = 0;
    if (studentLoan !== "none") {
      const plan = STUDENT_LOAN_THRESHOLDS[studentLoan];
      if (gross > plan.threshold) {
        studentLoanDeduction = (gross - plan.threshold) * plan.rate;
      }
    }

    const netAnnual = gross - incomeTax - nationalInsurance - pension - studentLoanDeduction;
    const netMonthly = netAnnual / 12;
    const netWeekly = netAnnual / 52;

    const totalDeductions = incomeTax + nationalInsurance + pension + studentLoanDeduction;
    const effectiveTaxRate = gross > 0 ? (totalDeductions / gross) * 100 : 0;

    const pieData: TaxResult["pieData"] = [
      { label: "Take Home", value: netAnnual, color: PIE_COLORS[0] },
      { label: "Income Tax", value: incomeTax, color: PIE_COLORS[1] },
      { label: "National Insurance", value: nationalInsurance, color: PIE_COLORS[2] },
    ];
    if (pension > 0) pieData.push({ label: "Pension", value: pension, color: PIE_COLORS[3] });
    if (studentLoanDeduction > 0) pieData.push({ label: "Student Loan", value: studentLoanDeduction, color: PIE_COLORS[4] });

    setResult({
      grossAnnual: gross,
      personalAllowance,
      taxableIncome,
      incomeTax,
      nationalInsurance,
      pensionContribution: pension,
      studentLoanDeduction,
      netAnnual,
      netMonthly,
      netWeekly,
      effectiveTaxRate,
      taxBands,
      niBands,
      pieData,
    });
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);

  const fmtExact = (n: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  function quickCalcNet(gross: number): { net: number; tax: number; ni: number; sl: number; pen: number } {
    const pen = gross * ((parseFloat(pensionPercent) || 0) / 100);
    let pa = PERSONAL_ALLOWANCE;
    if (blindPersonAllowance) pa += 3070;
    if (gross > 100000) pa = Math.max(0, pa - (gross - 100000) / 2);
    const taxable = Math.max(0, gross - pen - pa);

    let tax = 0;
    if (scottishTax) {
      const sBands = [2306, 11685, 17101, 31338, 50140];
      const sRates = [0.19, 0.20, 0.21, 0.42, 0.45, 0.47];
      let rem = taxable;
      for (let i = 0; i < sRates.length; i++) {
        const limit = i < sBands.length ? sBands[i] : Infinity;
        const t = Math.min(rem, limit);
        tax += t * sRates[i];
        rem -= t;
        if (rem <= 0) break;
      }
    } else {
      const eBands = [37700, 74870];
      const eRates = [0.20, 0.40, 0.45];
      let rem = taxable;
      for (let i = 0; i < eRates.length; i++) {
        const limit = i < eBands.length ? eBands[i] : Infinity;
        const t = Math.min(rem, limit);
        tax += t * eRates[i];
        rem -= t;
        if (rem <= 0) break;
      }
    }

    let ni = 0;
    if (gross > NI_PRIMARY_THRESHOLD) {
      ni += (Math.min(gross, NI_UPPER_LIMIT) - NI_PRIMARY_THRESHOLD) * 0.08;
      if (gross > NI_UPPER_LIMIT) ni += (gross - NI_UPPER_LIMIT) * 0.02;
    }

    let sl = 0;
    if (studentLoan !== "none") {
      const plan = STUDENT_LOAN_THRESHOLDS[studentLoan];
      if (gross > plan.threshold) sl = (gross - plan.threshold) * plan.rate;
    }

    return { net: gross - tax - ni - pen - sl, tax, ni, sl, pen };
  }

  const comparisonSalaries = [20000, 25000, 30000, 35000, 40000, 50000, 60000, 75000, 100000];

  const displayBands = useMemo(() => (scottishTax ? SCOT_TAX_BANDS : ENG_TAX_BANDS), [scottishTax]);

  function PieChart({ data }: { data: TaxResult["pieData"] }) {
    const total = data.reduce((s, d) => s + d.value, 0);
    if (total === 0) return null;
    let cumulativePercent = 0;

    function getCoordinatesForPercent(percent: number) {
      const x = Math.cos(2 * Math.PI * percent);
      const y = Math.sin(2 * Math.PI * percent);
      return [x, y];
    }

    return (
      <div className="flex flex-col items-center gap-4">
        <svg viewBox="-1.1 -1.1 2.2 2.2" width="220" height="220" style={{ transform: "rotate(-90deg)" }}>
          {data.map((slice, i) => {
            const slicePercent = slice.value / total;
            if (slicePercent === 0) return null;
            const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
            cumulativePercent += slicePercent;
            const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
            const largeArcFlag = slicePercent > 0.5 ? 1 : 0;
            const pathData = [
              `M ${startX} ${startY}`,
              `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
              `L 0 0`,
            ].join(" ");
            return <path key={i} d={pathData} fill={slice.color} stroke="white" strokeWidth="0.02" />;
          })}
        </svg>
        <div className="flex flex-wrap justify-center gap-3">
          {data.map((slice, i) => (
            <div key={i} className="flex items-center gap-1.5 text-sm">
              <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: slice.color }} />
              <span style={{ color: "var(--foreground)" }}>
                {slice.label}: {((slice.value / total) * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/uk-income-tax-2026`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          UK Income Tax Calculator 2026/27
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Calculate your UK income tax, National Insurance, student loan repayments, and take-home pay for the 2026/27 tax year. Supports English/Welsh and Scottish tax bands, pension contributions, and blind person&apos;s allowance.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Form */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Annual Gross Salary (&pound;)
              </label>
              <input
                type="number"
                value={grossSalary}
                onChange={(e) => setGrossSalary(e.target.value)}
                className="input-field"
                placeholder="e.g., 35000"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Pension Contribution (%)
              </label>
              <input
                type="number"
                value={pensionPercent}
                onChange={(e) => setPensionPercent(e.target.value)}
                className="input-field"
                placeholder="e.g., 5"
                min="0"
                max="100"
                step="0.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Student Loan Plan
              </label>
              <select
                value={studentLoan}
                onChange={(e) => setStudentLoan(e.target.value as StudentLoanPlan)}
                className="input-field"
              >
                <option value="none">No Student Loan</option>
                <option value="plan1">Plan 1 (&pound;24,990 threshold, 9%)</option>
                <option value="plan2">Plan 2 (&pound;27,295 threshold, 9%)</option>
                <option value="plan4">Plan 4 (&pound;31,395 threshold, 9%)</option>
                <option value="plan5">Plan 5 (&pound;25,000 threshold, 9%)</option>
                <option value="postgrad">Postgraduate (&pound;21,000 threshold, 6%)</option>
              </select>
            </div>

            <div className="flex flex-col gap-3 justify-end">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="scottishTax"
                  checked={scottishTax}
                  onChange={(e) => setScottishTax(e.target.checked)}
                  className="w-5 h-5 accent-[var(--primary)]"
                />
                <label htmlFor="scottishTax" className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                  Scottish taxpayer
                </label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="blindPerson"
                  checked={blindPersonAllowance}
                  onChange={(e) => setBlindPersonAllowance(e.target.checked)}
                  className="w-5 h-5 accent-[var(--primary)]"
                />
                <label htmlFor="blindPerson" className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                  Blind person&apos;s allowance (+&pound;3,070)
                </label>
              </div>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Tax
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="mb-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Gross Annual Salary</p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>{fmtExact(result.grossAnnual)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Annual Take Home</p>
                <p className="text-2xl font-bold text-green-700">{fmtExact(result.netAnnual)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Monthly Take Home</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtExact(result.netMonthly)}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Weekly Take Home</p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>{fmtExact(result.netWeekly)}</p>
              </div>
            </div>

            {/* Pie Chart */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Where Your Salary Goes</h2>
              <PieChart data={result.pieData} />
              <p className="text-center text-sm mt-3" style={{ color: "var(--muted)" }}>
                Effective deduction rate: {result.effectiveTaxRate.toFixed(1)}%
              </p>
            </div>

            {/* Full Breakdown Table */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Full Pay Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Component</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Annual</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monthly</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Weekly</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-medium">Gross Salary</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(result.grossAnnual)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(result.grossAnnual / 12)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(result.grossAnnual / 52)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Income Tax</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.incomeTax)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.incomeTax / 12)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.incomeTax / 52)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 text-red-600">National Insurance</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.nationalInsurance)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.nationalInsurance / 12)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.nationalInsurance / 52)}</td>
                    </tr>
                    {result.pensionContribution > 0 && (
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Pension ({pensionPercent}%)</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.pensionContribution)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.pensionContribution / 12)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.pensionContribution / 52)}</td>
                      </tr>
                    )}
                    {result.studentLoanDeduction > 0 && (
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Student Loan ({STUDENT_LOAN_THRESHOLDS[studentLoan]?.label})</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.studentLoanDeduction)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.studentLoanDeduction / 12)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmtExact(result.studentLoanDeduction / 52)}</td>
                      </tr>
                    )}
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Take Home Pay</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.netAnnual)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.netMonthly)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtExact(result.netWeekly)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tax Band Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="tool-card">
                <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                  Income Tax Bands {scottishTax ? "(Scottish)" : "(England/Wales/NI)"}
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[var(--muted-bg)]">
                        <th className="border border-[var(--card-border)] px-3 py-2 text-left">Band</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Rate</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Taxable</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Tax</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">Personal Allowance</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">0%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(result.personalAllowance)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(0)}</td>
                      </tr>
                      {result.taxBands.map((band, i) => (
                        <tr key={i} className="hover:bg-[var(--muted-bg)]">
                          <td className="border border-[var(--card-border)] px-3 py-2">{band.band}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{band.rate}%</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(band.taxable)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(band.tax)}</td>
                        </tr>
                      ))}
                      <tr className="bg-red-50">
                        <td className="border border-[var(--card-border)] px-3 py-2 font-bold" colSpan={3}>Total Income Tax</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-red-600">{fmtExact(result.incomeTax)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="tool-card">
                <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>National Insurance Bands</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[var(--muted-bg)]">
                        <th className="border border-[var(--card-border)] px-3 py-2 text-left">Band</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Rate</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">Earnings</th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right">NI</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">Below &pound;12,570</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">0%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(Math.min(result.grossAnnual, NI_PRIMARY_THRESHOLD))}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(0)}</td>
                      </tr>
                      {result.niBands.map((band, i) => (
                        <tr key={i} className="hover:bg-[var(--muted-bg)]">
                          <td className="border border-[var(--card-border)] px-3 py-2">{band.band}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{band.rate}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmtExact(band.taxable)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtExact(band.ni)}</td>
                        </tr>
                      ))}
                      <tr className="bg-orange-50">
                        <td className="border border-[var(--card-border)] px-3 py-2 font-bold" colSpan={3}>Total National Insurance</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-orange-600">{fmtExact(result.nationalInsurance)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 2026/27 Tax Bands Reference */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                2026/27 Tax Bands Reference {scottishTax ? "(Scottish Rates)" : "(England, Wales & NI)"}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Band</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Rate</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">From</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">To</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayBands.map((band, i) => (
                      <tr key={i} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">{band.name}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{(band.rate * 100).toFixed(0)}%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(band.from)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">{band.to === Infinity ? "Unlimited" : fmt(band.to)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Salary Comparison Table */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Salary Comparison: &pound;20K &ndash; &pound;100K Take-Home Pay
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Gross Annual</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Income Tax</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">NI</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Net Annual</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Net Monthly</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Deduction %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonSalaries.map((sal) => {
                      const r = quickCalcNet(sal);
                      const deductPct = ((sal - r.net) / sal * 100).toFixed(1);
                      const isHighlighted = result && sal === result.grossAnnual;
                      return (
                        <tr key={sal} className={isHighlighted ? "bg-blue-50 font-semibold" : "hover:bg-[var(--muted-bg)]"}>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(sal)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">{fmt(r.tax)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right text-orange-600">{fmt(r.ni)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right font-medium">{fmt(r.net)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(r.net / 12)}</td>
                          <td className="border border-[var(--card-border)] px-3 py-2 text-right">{deductPct}%</td>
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

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2 style={{ color: "var(--foreground)" }}>UK Income Tax Rates and Bands for 2026/27</h2>
          <p style={{ color: "var(--foreground)" }}>
            For the 2026/27 tax year (6 April 2026 to 5 April 2027), UK income tax continues to operate on a progressive system where you pay more tax on higher portions of your earnings. In England, Wales, and Northern Ireland, the personal allowance remains at &pound;12,570, meaning you can earn this amount before paying any income tax. The basic rate of 20% applies on taxable income from &pound;12,571 to &pound;50,270, the higher rate of 40% from &pound;50,271 to &pound;125,140, and the additional rate of 45% on income above &pound;125,140. This UK income tax calculator 2026 applies all these bands automatically to give you an accurate breakdown of your PAYE deductions.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>Personal Allowance Taper for High Earners</h2>
          <p style={{ color: "var(--foreground)" }}>
            If your annual income exceeds &pound;100,000, your personal allowance is reduced by &pound;1 for every &pound;2 of income above that threshold. This means your personal allowance is completely eliminated when your income reaches &pound;125,140. This taper creates an effective marginal tax rate of 60% on income between &pound;100,000 and &pound;125,140, making it one of the highest marginal tax rates in the UK system. Our PAYE calculator 2026/27 accounts for this taper so you can see the real impact on your take-home pay. If you are entitled to the blind person&apos;s allowance, an additional &pound;3,070 is added before the taper is applied.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>Scottish Income Tax Rates 2026/27</h2>
          <p style={{ color: "var(--foreground)" }}>
            Scottish taxpayers are subject to different income tax rates set by the Scottish Parliament. For 2026/27, Scotland has six tax bands above the personal allowance: the starter rate at 19% on the first &pound;2,306 of taxable income, the basic rate at 20% on the next &pound;11,685, the intermediate rate at 21% on the next &pound;17,101, the higher rate at 42% on the next &pound;31,338, the advanced rate at 45% on the next &pound;50,140, and the top rate at 47% on taxable income above &pound;125,140. If you live in Scotland, toggle the Scottish taxpayer option in this UK tax calculator to see your accurate deductions.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>National Insurance Contributions 2026/27</h2>
          <p style={{ color: "var(--foreground)" }}>
            National Insurance (NI) is a separate deduction from your salary that funds the state pension, NHS, and other benefits. For 2026/27, employees pay Class 1 NI at 8% on earnings between &pound;12,570 and &pound;50,270 per year, and 2% on all earnings above &pound;50,270. NI is calculated on your gross pay before pension contributions are deducted. Understanding your NI liability is essential for calculating how much tax you will pay UK, and this calculator shows you the exact NI breakdown alongside your income tax.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>Student Loan Repayment Thresholds 2026/27</h2>
          <p style={{ color: "var(--foreground)" }}>
            Student loan repayments are collected through PAYE once your income exceeds the repayment threshold. Plan 1 (pre-2012 England/Wales, all NI) starts at &pound;24,990 with a 9% repayment rate. Plan 2 (post-2012 England/Wales) starts at &pound;27,295 at 9%. Plan 4 (Scotland) starts at &pound;31,395 at 9%. Plan 5 (from 2023 onwards) starts at &pound;25,000 at 9%. Postgraduate loans start at &pound;21,000 with a 6% repayment rate. If you have both an undergraduate and postgraduate loan, both are deducted simultaneously. This calculator factors in your chosen plan so you can see the exact student loan deduction from your salary.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>Pension Contributions and Tax Relief</h2>
          <p style={{ color: "var(--foreground)" }}>
            Workplace pension contributions reduce your taxable income, providing tax relief at your marginal rate. Under auto-enrolment, the minimum employee contribution is typically 5% of qualifying earnings. If your employer operates a salary sacrifice pension scheme, your contributions are deducted before tax and NI calculations, giving you additional NI savings. Higher and additional rate taxpayers benefit more from pension contributions because they receive relief at 40% or 45% rather than the basic 20%. Increasing your pension percentage can be an effective way to reduce your overall tax bill while building retirement savings. The income tax bands 2026 reference table above shows exactly where each pound of your salary is taxed, helping you plan your pension contributions strategically.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>How to Use This UK Tax Calculator</h2>
          <p style={{ color: "var(--foreground)" }}>
            Enter your annual gross salary, set your pension contribution percentage, choose your student loan plan if applicable, and toggle the Scottish taxpayer or blind person&apos;s allowance options if they apply. Click &ldquo;Calculate Tax&rdquo; to see a comprehensive breakdown of your income tax, National Insurance, pension deductions, student loan repayments, and net take-home pay. The results include annual, monthly, and weekly figures, a visual pie chart showing where your salary goes, a detailed tax band breakdown, and a comparison table so you can see how take-home pay changes at different salary levels. All figures are based on the 2026/27 tax year rates and thresholds. This tool is for guidance only and should not replace professional tax advice.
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
            name: "UK Income Tax Calculator 2026/27",
            description: META.description,
            url: `${SITE_URL}/tools/uk-income-tax-2026`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          }),
        }}
      />
    </>
  );
}
