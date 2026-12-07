"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "US Salary Calculator 2024 - Take Home Pay Calculator",
  description:
    "Free US salary calculator with federal tax, state tax, FICA, and deductions. Convert hourly to salary, calculate net pay for all 50 states. Paycheck calculator for weekly, biweekly, semi-monthly, and monthly pay.",
  keywords:
    "salary calculator, paycheck calculator, take home pay calculator, hourly to salary, salary to hourly, net pay calculator, us salary calculator, federal tax calculator, state tax calculator",
};

/* ─── 2024 Federal Tax Brackets ─── */
interface Bracket {
  min: number;
  max: number;
  rate: number;
}

const FEDERAL_BRACKETS: Record<string, Bracket[]> = {
  single: [
    { min: 0, max: 11600, rate: 0.10 },
    { min: 11600, max: 47150, rate: 0.12 },
    { min: 47150, max: 100525, rate: 0.22 },
    { min: 100525, max: 191950, rate: 0.24 },
    { min: 191950, max: 243725, rate: 0.32 },
    { min: 243725, max: 609350, rate: 0.35 },
    { min: 609350, max: Infinity, rate: 0.37 },
  ],
  married: [
    { min: 0, max: 23200, rate: 0.10 },
    { min: 23200, max: 94300, rate: 0.12 },
    { min: 94300, max: 201050, rate: 0.22 },
    { min: 201050, max: 383900, rate: 0.24 },
    { min: 383900, max: 487450, rate: 0.32 },
    { min: 487450, max: 731200, rate: 0.35 },
    { min: 731200, max: Infinity, rate: 0.37 },
  ],
  marriedSeparate: [
    { min: 0, max: 11600, rate: 0.10 },
    { min: 11600, max: 47150, rate: 0.12 },
    { min: 47150, max: 100525, rate: 0.22 },
    { min: 100525, max: 191950, rate: 0.24 },
    { min: 191950, max: 243725, rate: 0.32 },
    { min: 243725, max: 365600, rate: 0.35 },
    { min: 365600, max: Infinity, rate: 0.37 },
  ],
  headOfHousehold: [
    { min: 0, max: 16550, rate: 0.10 },
    { min: 16550, max: 63100, rate: 0.12 },
    { min: 63100, max: 100500, rate: 0.22 },
    { min: 100500, max: 191950, rate: 0.24 },
    { min: 191950, max: 243700, rate: 0.32 },
    { min: 243700, max: 609350, rate: 0.35 },
    { min: 609350, max: Infinity, rate: 0.37 },
  ],
};

const STANDARD_DEDUCTIONS: Record<string, number> = {
  single: 14600,
  married: 29200,
  marriedSeparate: 14600,
  headOfHousehold: 21900,
};

/* ─── State Tax Rates (top marginal / flat rate) ─── */
const STATE_TAXES: { code: string; name: string; rate: number }[] = [
  { code: "AL", name: "Alabama", rate: 0.05 },
  { code: "AK", name: "Alaska", rate: 0 },
  { code: "AZ", name: "Arizona", rate: 0.025 },
  { code: "AR", name: "Arkansas", rate: 0.044 },
  { code: "CA", name: "California", rate: 0.133 },
  { code: "CO", name: "Colorado", rate: 0.044 },
  { code: "CT", name: "Connecticut", rate: 0.0699 },
  { code: "DE", name: "Delaware", rate: 0.066 },
  { code: "DC", name: "District of Columbia", rate: 0.1075 },
  { code: "FL", name: "Florida", rate: 0 },
  { code: "GA", name: "Georgia", rate: 0.0549 },
  { code: "HI", name: "Hawaii", rate: 0.11 },
  { code: "ID", name: "Idaho", rate: 0.058 },
  { code: "IL", name: "Illinois", rate: 0.0495 },
  { code: "IN", name: "Indiana", rate: 0.0305 },
  { code: "IA", name: "Iowa", rate: 0.057 },
  { code: "KS", name: "Kansas", rate: 0.057 },
  { code: "KY", name: "Kentucky", rate: 0.04 },
  { code: "LA", name: "Louisiana", rate: 0.0425 },
  { code: "ME", name: "Maine", rate: 0.0715 },
  { code: "MD", name: "Maryland", rate: 0.0575 },
  { code: "MA", name: "Massachusetts", rate: 0.05 },
  { code: "MI", name: "Michigan", rate: 0.0425 },
  { code: "MN", name: "Minnesota", rate: 0.0985 },
  { code: "MS", name: "Mississippi", rate: 0.05 },
  { code: "MO", name: "Missouri", rate: 0.048 },
  { code: "MT", name: "Montana", rate: 0.0675 },
  { code: "NE", name: "Nebraska", rate: 0.0584 },
  { code: "NV", name: "Nevada", rate: 0 },
  { code: "NH", name: "New Hampshire", rate: 0 },
  { code: "NJ", name: "New Jersey", rate: 0.1075 },
  { code: "NM", name: "New Mexico", rate: 0.059 },
  { code: "NY", name: "New York", rate: 0.109 },
  { code: "NC", name: "North Carolina", rate: 0.045 },
  { code: "ND", name: "North Dakota", rate: 0.0195 },
  { code: "OH", name: "Ohio", rate: 0.035 },
  { code: "OK", name: "Oklahoma", rate: 0.0475 },
  { code: "OR", name: "Oregon", rate: 0.099 },
  { code: "PA", name: "Pennsylvania", rate: 0.0307 },
  { code: "RI", name: "Rhode Island", rate: 0.0599 },
  { code: "SC", name: "South Carolina", rate: 0.064 },
  { code: "SD", name: "South Dakota", rate: 0 },
  { code: "TN", name: "Tennessee", rate: 0 },
  { code: "TX", name: "Texas", rate: 0 },
  { code: "UT", name: "Utah", rate: 0.0465 },
  { code: "VT", name: "Vermont", rate: 0.0875 },
  { code: "VA", name: "Virginia", rate: 0.0575 },
  { code: "WA", name: "Washington", rate: 0 },
  { code: "WV", name: "West Virginia", rate: 0.0512 },
  { code: "WI", name: "Wisconsin", rate: 0.0765 },
  { code: "WY", name: "Wyoming", rate: 0 },
];

/* ─── FICA constants ─── */
const SS_RATE = 0.062;
const SS_CAP = 168600;
const MEDICARE_RATE = 0.0145;
const MEDICARE_SURTAX_RATE = 0.009;
const MEDICARE_SURTAX_THRESHOLDS: Record<string, number> = {
  single: 200000,
  married: 250000,
  marriedSeparate: 125000,
  headOfHousehold: 200000,
};

/* ─── Pay frequencies ─── */
const PAY_FREQUENCIES = [
  { label: "Weekly", periods: 52 },
  { label: "Biweekly", periods: 26 },
  { label: "Semi-Monthly", periods: 24 },
  { label: "Monthly", periods: 12 },
];

/* ─── Input modes ─── */
type InputMode = "annual" | "monthly" | "biweekly" | "weekly" | "hourly";
const INPUT_MODES: { value: InputMode; label: string }[] = [
  { value: "annual", label: "Annual Salary" },
  { value: "monthly", label: "Monthly Salary" },
  { value: "biweekly", label: "Biweekly Pay" },
  { value: "weekly", label: "Weekly Pay" },
  { value: "hourly", label: "Hourly Rate" },
];

/* ─── Filing statuses ─── */
const FILING_STATUSES = [
  { value: "single", label: "Single" },
  { value: "married", label: "Married Filing Jointly" },
  { value: "marriedSeparate", label: "Married Filing Separately" },
  { value: "headOfHousehold", label: "Head of Household" },
];

/* ─── Helpers ─── */
function calcBracketTax(taxableIncome: number, brackets: Bracket[]): number {
  let tax = 0;
  for (const b of brackets) {
    if (taxableIncome <= b.min) break;
    const taxable = Math.min(taxableIncome, b.max) - b.min;
    tax += taxable * b.rate;
  }
  return tax;
}

function fmt(n: number): string {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtPct(n: number): string {
  return (n * 100).toFixed(2) + "%";
}

export default function USSalaryCalculatorPage() {
  const [inputMode, setInputMode] = useState<InputMode>("annual");
  const [inputValue, setInputValue] = useState<string>("75000");
  const [hoursPerWeek, setHoursPerWeek] = useState<string>("40");
  const [filingStatus, setFilingStatus] = useState<string>("single");
  const [stateIdx, setStateIdx] = useState<number>(43); // Texas default (0% state tax)
  const [payFreqIdx, setPayFreqIdx] = useState<number>(1); // Biweekly
  const [contribution401k, setContribution401k] = useState<string>("0");
  const [healthInsurance, setHealthInsurance] = useState<string>("0");

  const results = useMemo(() => {
    const val = parseFloat(inputValue) || 0;
    const hrs = parseFloat(hoursPerWeek) || 40;
    const k401 = parseFloat(contribution401k) || 0;
    const health = parseFloat(healthInsurance) || 0;

    // Convert input to annual gross salary
    let annualGross = 0;
    switch (inputMode) {
      case "annual":
        annualGross = val;
        break;
      case "monthly":
        annualGross = val * 12;
        break;
      case "biweekly":
        annualGross = val * 26;
        break;
      case "weekly":
        annualGross = val * 52;
        break;
      case "hourly":
        annualGross = val * hrs * 52;
        break;
    }

    // All-mode conversions
    const monthly = annualGross / 12;
    const biweekly = annualGross / 26;
    const weekly = annualGross / 52;
    const hourly = hrs > 0 ? annualGross / (hrs * 52) : 0;

    // Pre-tax deductions (annual)
    const annual401k = Math.min(k401, 23000); // 2024 limit
    const annualHealth = health * 12; // health entered as monthly
    const totalPreTaxDeductions = annual401k + annualHealth;

    // Taxable income for federal
    const standardDeduction = STANDARD_DEDUCTIONS[filingStatus] || 14600;
    const federalTaxableIncome = Math.max(0, annualGross - totalPreTaxDeductions - standardDeduction);
    const federalTax = calcBracketTax(federalTaxableIncome, FEDERAL_BRACKETS[filingStatus] || FEDERAL_BRACKETS.single);

    // State tax (flat rate on income after pre-tax deductions for simplicity)
    const state = STATE_TAXES[stateIdx];
    const stateTaxableIncome = Math.max(0, annualGross - totalPreTaxDeductions);
    const stateTax = stateTaxableIncome * state.rate;

    // FICA: Social Security
    const ssWages = Math.max(0, annualGross - annual401k); // 401k reduces SS wages in some cases; simplified: use gross
    const socialSecurity = Math.min(annualGross, SS_CAP) * SS_RATE;

    // FICA: Medicare
    const medicareSurtaxThreshold = MEDICARE_SURTAX_THRESHOLDS[filingStatus] || 200000;
    let medicare = annualGross * MEDICARE_RATE;
    if (annualGross > medicareSurtaxThreshold) {
      medicare += (annualGross - medicareSurtaxThreshold) * MEDICARE_SURTAX_RATE;
    }
    const totalFICA = socialSecurity + medicare;

    // Net annual pay
    const totalDeductions = federalTax + stateTax + totalFICA + totalPreTaxDeductions;
    const netAnnual = annualGross - totalDeductions;
    const effectiveRate = annualGross > 0 ? (federalTax + stateTax + totalFICA) / annualGross : 0;

    // Per paycheck based on selected frequency
    const freq = PAY_FREQUENCIES[payFreqIdx];
    const perPaycheck = {
      gross: annualGross / freq.periods,
      federal: federalTax / freq.periods,
      state: stateTax / freq.periods,
      fica: totalFICA / freq.periods,
      deductions: totalPreTaxDeductions / freq.periods,
      net: netAnnual / freq.periods,
    };

    // Hourly net
    const annualWorkHours = hrs * 52;
    const netHourly = annualWorkHours > 0 ? netAnnual / annualWorkHours : 0;

    return {
      annualGross,
      monthly,
      biweekly,
      weekly,
      hourly,
      federalTax,
      stateTax,
      socialSecurity,
      medicare,
      totalFICA,
      totalPreTaxDeductions,
      totalDeductions,
      netAnnual,
      effectiveRate,
      perPaycheck,
      netHourly,
      netMonthly: netAnnual / 12,
      stateName: state.name,
      stateRate: state.rate,
      freq,
    };
  }, [inputMode, inputValue, hoursPerWeek, filingStatus, stateIdx, payFreqIdx, contribution401k, healthInsurance]);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/us-salary-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/us-salary-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>US Salary Calculator 2024</h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your take-home pay after federal tax, state tax, Social Security, Medicare, and pre-tax deductions. Enter any pay rate and see all conversions instantly.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ─── Input Section ─── */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Income Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Input Mode</label>
              <select
                value={inputMode}
                onChange={(e) => setInputMode(e.target.value as InputMode)}
                className="input-field"
              >
                {INPUT_MODES.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                {inputMode === "hourly" ? "Hourly Rate ($)" : "Amount ($)"}
              </label>
              <input
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="input-field"
                placeholder="e.g., 75000"
                min="0"
                step="0.01"
              />
            </div>
            {inputMode === "hourly" && (
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Hours Per Week</label>
                <input
                  type="number"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(e.target.value)}
                  className="input-field"
                  placeholder="40"
                  min="1"
                  max="168"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Filing Status</label>
              <select
                value={filingStatus}
                onChange={(e) => setFilingStatus(e.target.value)}
                className="input-field"
              >
                {FILING_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>State</label>
              <select
                value={stateIdx}
                onChange={(e) => setStateIdx(parseInt(e.target.value))}
                className="input-field"
              >
                {STATE_TAXES.map((s, i) => (
                  <option key={s.code} value={i}>
                    {s.name} ({s.rate === 0 ? "No Income Tax" : (s.rate * 100).toFixed(2) + "%"})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Pay Frequency (for results)</label>
              <select
                value={payFreqIdx}
                onChange={(e) => setPayFreqIdx(parseInt(e.target.value))}
                className="input-field"
              >
                {PAY_FREQUENCIES.map((f, i) => (
                  <option key={f.label} value={i}>{f.label} ({f.periods}x/year)</option>
                ))}
              </select>
            </div>
          </div>

          <h3 className="text-md font-semibold mt-6 mb-3" style={{ color: "var(--foreground)" }}>Pre-Tax Deductions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>401(k) Contribution (Annual $)</label>
              <input
                type="number"
                value={contribution401k}
                onChange={(e) => setContribution401k(e.target.value)}
                className="input-field"
                placeholder="0"
                min="0"
                max="23000"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>2024 limit: $23,000</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Health Insurance (Monthly $)</label>
              <input
                type="number"
                value={healthInsurance}
                onChange={(e) => setHealthInsurance(e.target.value)}
                className="input-field"
                placeholder="0"
                min="0"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>Pre-tax monthly premium</p>
            </div>
          </div>
        </div>

        {/* ─── Salary Conversion Summary ─── */}
        {results.annualGross > 0 && (
          <>
            <div className="tool-card mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Salary Conversion</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                <div className="result-card text-center">
                  <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Annual</p>
                  <p className="text-lg font-bold text-[var(--primary)]">{fmt(results.annualGross)}</p>
                </div>
                <div className="result-card text-center">
                  <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Monthly</p>
                  <p className="text-lg font-bold text-[var(--primary)]">{fmt(results.monthly)}</p>
                </div>
                <div className="result-card text-center">
                  <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Biweekly</p>
                  <p className="text-lg font-bold text-[var(--primary)]">{fmt(results.biweekly)}</p>
                </div>
                <div className="result-card text-center">
                  <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Weekly</p>
                  <p className="text-lg font-bold text-[var(--primary)]">{fmt(results.weekly)}</p>
                </div>
                <div className="result-card text-center">
                  <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Hourly</p>
                  <p className="text-lg font-bold text-[var(--primary)]">{fmt(results.hourly)}</p>
                </div>
              </div>
            </div>

            {/* ─── Key Figures ─── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Net Pay Per Paycheck</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmt(results.perPaycheck.net)}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>{results.freq.label}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Annual Take-Home Pay</p>
                <p className="text-2xl font-bold text-green-700">{fmt(results.netAnnual)}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#fefce8", borderColor: "#fef08a" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Effective Tax Rate</p>
                <p className="text-2xl font-bold text-amber-700">{fmtPct(results.effectiveRate)}</p>
              </div>
            </div>

            {/* ─── Full Breakdown Table ─── */}
            <div className="tool-card mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Pay Breakdown</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Item</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Per Paycheck ({results.freq.label})</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Monthly</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">Annual</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="hover:bg-[var(--muted-bg)] font-semibold">
                      <td className="border border-[var(--card-border)] px-3 py-2">Gross Pay</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(results.perPaycheck.gross)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(results.annualGross / 12)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{fmt(results.annualGross)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Federal Income Tax</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.perPaycheck.federal)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.federalTax / 12)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.federalTax)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 text-red-600">State Tax ({results.stateName})</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.perPaycheck.state)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.stateTax / 12)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.stateTax)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Social Security (6.2%)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.socialSecurity / results.freq.periods)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.socialSecurity / 12)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.socialSecurity)}</td>
                    </tr>
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 text-red-600">Medicare (1.45%+)</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.medicare / results.freq.periods)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.medicare / 12)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-red-600">-{fmt(results.medicare)}</td>
                    </tr>
                    {results.totalPreTaxDeductions > 0 && (
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2 text-orange-600">Pre-Tax Deductions (401k + Health)</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-orange-600">-{fmt(results.perPaycheck.deductions)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-orange-600">-{fmt(results.totalPreTaxDeductions / 12)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right text-orange-600">-{fmt(results.totalPreTaxDeductions)}</td>
                      </tr>
                    )}
                    <tr className="bg-green-50 font-bold hover:bg-green-100">
                      <td className="border border-[var(--card-border)] px-3 py-2 text-green-700">Net (Take-Home) Pay</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-green-700">{fmt(results.perPaycheck.net)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-green-700">{fmt(results.netMonthly)}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right text-green-700">{fmt(results.netAnnual)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* ─── Hourly Net Breakdown ─── */}
            <div className="tool-card mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Hourly Net Pay Breakdown</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="result-card text-center">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Gross Hourly Rate</p>
                  <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>{fmt(results.hourly)}</p>
                </div>
                <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Net Hourly Rate</p>
                  <p className="text-xl font-bold text-green-700">{fmt(results.netHourly)}</p>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ─── SEO Content ─── */}
        <div className="seo-content tool-card">
          <h2>How the US Salary Calculator Works</h2>
          <p>
            This free US salary calculator estimates your take-home pay after all federal and state taxes,
            Social Security, Medicare, and voluntary pre-tax deductions. Whether you earn an annual salary,
            get paid hourly, or receive biweekly paychecks, this tool converts your pay into every frequency
            so you can plan your finances with confidence.
          </p>

          <h2>Understanding Federal Income Tax Brackets (2024)</h2>
          <p>
            The United States uses a progressive federal income tax system with seven brackets ranging from
            10% to 37%. Your filing status determines the income thresholds for each bracket. For tax year
            2024, a single filer pays 10% on the first $11,600 of taxable income, 12% on income between
            $11,600 and $47,150, 22% on income up to $100,525, and so on through the top bracket of 37%
            on income above $609,350. Married couples filing jointly enjoy wider brackets, with the 10%
            bracket extending to $23,200 and the 12% bracket reaching $94,300. Your taxable income is your
            gross salary minus the standard deduction and any pre-tax contributions like 401(k) plans.
          </p>

          <h2>FICA Taxes: Social Security and Medicare</h2>
          <p>
            FICA (Federal Insurance Contributions Act) taxes fund Social Security and Medicare. Every
            employee pays 6.2% of their wages toward Social Security on the first $168,600 of earnings
            in 2024 — wages above that cap are exempt. Medicare takes an additional 1.45% on all earnings
            with no cap. High earners face an Additional Medicare Tax of 0.9% on wages exceeding $200,000
            for single filers ($250,000 for married filing jointly). Together, FICA taxes account for
            7.65% of most workers&apos; pay, making them the second-largest deduction after federal income tax.
          </p>

          <h2>State Income Tax by State</h2>
          <p>
            State income tax varies dramatically across the US. Nine states charge no income tax at all:
            Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington, and Wyoming.
            On the other end, California&apos;s top rate reaches 13.3%, New York&apos;s is 10.9%, and New Jersey&apos;s
            tops out at 10.75%. This calculator applies each state&apos;s top marginal rate as a simplified
            flat rate, giving you a reasonable estimate. For a more precise figure, consult your state&apos;s
            tax authority, as many states use progressive brackets, local surtaxes, or additional credits
            that can lower your effective rate.
          </p>

          <h2>Pre-Tax Deductions: 401(k) and Health Insurance</h2>
          <p>
            Pre-tax deductions reduce your taxable income before federal and state taxes are calculated.
            The most common pre-tax deductions are employer-sponsored retirement plans like the 401(k),
            with a 2024 contribution limit of $23,000 ($30,500 for those aged 50 and over), and
            employer-sponsored health insurance premiums. Contributing to a 401(k) not only helps build
            your retirement savings but also lowers your current tax bill. For example, contributing
            $10,000 annually to a 401(k) on a $75,000 salary could save you over $2,200 in federal taxes
            alone if you are in the 22% bracket. Health insurance premiums paid through an employer plan
            are typically deducted pre-tax under Section 125 cafeteria plans.
          </p>

          <h2>Hourly to Salary Conversion</h2>
          <p>
            Converting between hourly wages and annual salary is straightforward. Multiply your hourly rate
            by the number of hours worked per week, then multiply by 52 weeks. For example, an hourly rate
            of $25 at 40 hours per week equals $52,000 annually ($25 &times; 40 &times; 52). This calculator
            handles the conversion automatically in both directions, so you can enter any pay rate and
            instantly see the equivalent annual, monthly, biweekly, weekly, and hourly amounts. This is
            especially useful when comparing job offers that quote different pay frequencies.
          </p>

          <h2>How to Maximize Your Take-Home Pay</h2>
          <p>
            Several strategies can help you keep more of your paycheck. First, choose the correct filing
            status on your W-4 — filing jointly as a married couple often results in lower taxes than filing
            separately. Second, maximize pre-tax deductions: every dollar contributed to a 401(k) or HSA
            reduces your taxable income. Third, consider living and working in a state with no income tax;
            the difference between California&apos;s 13.3% and Texas&apos;s 0% can amount to thousands of dollars
            per year. Finally, review your W-4 withholding periodically to avoid overpaying federal taxes
            throughout the year, which essentially gives the government an interest-free loan.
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
            name: "US Salary Calculator 2024",
            description: META.description,
            url: `${SITE_URL}/tools/us-salary-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
