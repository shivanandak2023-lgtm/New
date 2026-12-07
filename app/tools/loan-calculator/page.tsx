"use client";

import { useState, useEffect, useCallback } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Loan Calculator - Monthly Payment & Amortization Schedule",
  description:
    "Free loan calculator with amortization schedule. Calculate monthly payments, total interest, compare loan scenarios, and see how extra payments save you money.",
  keywords:
    "loan calculator, loan payment calculator, loan amortization calculator, monthly payment calculator, loan interest calculator, extra payment calculator, loan comparison",
};

interface ScheduleRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

interface LoanResult {
  monthlyPayment: number;
  totalInterest: number;
  totalPayment: number;
  schedule: ScheduleRow[];
}

interface ExtraPaymentResult extends LoanResult {
  monthsSaved: number;
  interestSaved: number;
  actualMonths: number;
}

function calculateLoan(
  amount: number,
  annualRate: number,
  totalMonths: number
): LoanResult | null {
  if (amount <= 0 || annualRate < 0 || totalMonths <= 0) return null;

  const r = annualRate / 100 / 12;
  let monthlyPayment: number;

  if (r === 0) {
    monthlyPayment = amount / totalMonths;
  } else {
    monthlyPayment =
      (amount * r * Math.pow(1 + r, totalMonths)) /
      (Math.pow(1 + r, totalMonths) - 1);
  }

  const schedule: ScheduleRow[] = [];
  let balance = amount;
  let totalInterest = 0;

  for (let i = 1; i <= totalMonths; i++) {
    const interestPart = balance * r;
    const principalPart = monthlyPayment - interestPart;
    balance = Math.max(0, balance - principalPart);
    totalInterest += interestPart;

    schedule.push({
      month: i,
      payment: Math.round(monthlyPayment * 100) / 100,
      principal: Math.round(principalPart * 100) / 100,
      interest: Math.round(interestPart * 100) / 100,
      balance: Math.max(0, Math.round(balance * 100) / 100),
    });
  }

  return {
    monthlyPayment,
    totalInterest,
    totalPayment: monthlyPayment * totalMonths,
    schedule,
  };
}

function calculateWithExtraPayment(
  amount: number,
  annualRate: number,
  totalMonths: number,
  extraMonthly: number
): ExtraPaymentResult | null {
  const baseLoan = calculateLoan(amount, annualRate, totalMonths);
  if (!baseLoan) return null;

  const r = annualRate / 100 / 12;
  const baseMonthly = baseLoan.monthlyPayment;
  const totalPayment = baseMonthly + extraMonthly;

  const schedule: ScheduleRow[] = [];
  let balance = amount;
  let totalInterest = 0;
  let month = 0;

  while (balance > 0.01 && month < totalMonths) {
    month++;
    const interestPart = balance * r;
    let principalPart = totalPayment - interestPart;
    if (principalPart > balance) principalPart = balance;
    balance = Math.max(0, balance - principalPart);
    totalInterest += interestPart;

    schedule.push({
      month,
      payment: Math.round((interestPart + principalPart) * 100) / 100,
      principal: Math.round(principalPart * 100) / 100,
      interest: Math.round(interestPart * 100) / 100,
      balance: Math.max(0, Math.round(balance * 100) / 100),
    });
  }

  return {
    monthlyPayment: totalPayment,
    totalInterest,
    totalPayment: schedule.reduce((s, row) => s + row.payment, 0),
    schedule,
    monthsSaved: totalMonths - month,
    interestSaved: baseLoan.totalInterest - totalInterest,
    actualMonths: month,
  };
}

function DonutChart({
  principal,
  interest,
}: {
  principal: number;
  interest: number;
}) {
  const total = principal + interest;
  if (total === 0) return null;

  const principalPct = principal / total;
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const principalDash = principalPct * circumference;
  const interestDash = (1 - principalPct) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width="180" height="180" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#ef4444"
          strokeWidth="20"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="20"
          strokeDasharray={`${principalDash} ${interestDash}`}
          strokeDashoffset={circumference / 4}
          transform="rotate(-90 60 60)"
        />
        <circle cx="60" cy="60" r="38" fill="var(--card-bg, #fff)" />
      </svg>
      <div className="flex gap-6 mt-3 text-sm">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-3 h-3 rounded-full"
            style={{ backgroundColor: "#3b82f6" }}
          ></span>
          <span style={{ color: "var(--foreground)" }}>
            Principal ({(principalPct * 100).toFixed(1)}%)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-3 h-3 rounded-full"
            style={{ backgroundColor: "#ef4444" }}
          ></span>
          <span style={{ color: "var(--foreground)" }}>
            Interest ({((1 - principalPct) * 100).toFixed(1)}%)
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LoanCalculatorPage() {
  const [loanAmount, setLoanAmount] = useState<string>("250000");
  const [interestRate, setInterestRate] = useState<string>("6.5");
  const [loanTermValue, setLoanTermValue] = useState<string>("30");
  const [termUnit, setTermUnit] = useState<"years" | "months">("years");
  const [startDate, setStartDate] = useState<string>("");
  const [extraPayment, setExtraPayment] = useState<string>("0");
  const [showExtraPayment, setShowExtraPayment] = useState(false);
  const [showAllRows, setShowAllRows] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [loanAmount2, setLoanAmount2] = useState<string>("250000");
  const [interestRate2, setInterestRate2] = useState<string>("5.5");
  const [loanTermValue2, setLoanTermValue2] = useState<string>("15");
  const [termUnit2, setTermUnit2] = useState<"years" | "months">("years");
  const [result, setResult] = useState<LoanResult | null>(null);
  const [extraResult, setExtraResult] = useState<ExtraPaymentResult | null>(null);
  const [result2, setResult2] = useState<LoanResult | null>(null);

  useEffect(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    setStartDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const fmt = useCallback((n: number) => {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }, []);

  const fmtShort = useCallback((n: number) => {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }, []);

  function getTotalMonths(value: string, unit: "years" | "months"): number {
    const v = parseFloat(value) || 0;
    return unit === "years" ? Math.round(v * 12) : Math.round(v);
  }

  function handleCalculate() {
    const amount = parseFloat(loanAmount) || 0;
    const rate = parseFloat(interestRate) || 0;
    const months = getTotalMonths(loanTermValue, termUnit);

    const res = calculateLoan(amount, rate, months);
    setResult(res);

    const extra = parseFloat(extraPayment) || 0;
    if (extra > 0 && res) {
      setExtraResult(calculateWithExtraPayment(amount, rate, months, extra));
    } else {
      setExtraResult(null);
    }

    if (compareMode) {
      const amount2 = parseFloat(loanAmount2) || 0;
      const rate2 = parseFloat(interestRate2) || 0;
      const months2 = getTotalMonths(loanTermValue2, termUnit2);
      setResult2(calculateLoan(amount2, rate2, months2));
    } else {
      setResult2(null);
    }
  }

  function getPaymentDate(monthIndex: number): string {
    if (!startDate) return "";
    const d = new Date(startDate + "T00:00:00");
    d.setMonth(d.getMonth() + monthIndex);
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short" });
  }

  const scheduleRows = result?.schedule ?? [];
  const displayRows = showAllRows ? scheduleRows : scheduleRows.slice(0, 24);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/loan-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/loan-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; All Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Loan Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate monthly loan payments, total interest, and view a full amortization schedule.
          Add extra payments to see how much time and money you can save.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Main Loan Inputs */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
            {compareMode ? "Loan Scenario A" : "Loan Details"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Loan Amount ($)
              </label>
              <input
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                className="input-field"
                placeholder="e.g., 250000"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Annual Interest Rate (%)
              </label>
              <input
                type="number"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                className="input-field"
                step="0.125"
                placeholder="e.g., 6.5"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Loan Term
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={loanTermValue}
                  onChange={(e) => setLoanTermValue(e.target.value)}
                  className="input-field flex-1"
                  placeholder={termUnit === "years" ? "e.g., 30" : "e.g., 360"}
                  min="1"
                />
                <select
                  value={termUnit}
                  onChange={(e) => setTermUnit(e.target.value as "years" | "months")}
                  className="input-field w-28"
                >
                  <option value="years">Years</option>
                  <option value="months">Months</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          {/* Extra Payment Toggle */}
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              onClick={() => setShowExtraPayment(!showExtraPayment)}
              className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
                showExtraPayment
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "border-[var(--card-border)] hover:bg-[var(--muted-bg)]"
              }`}
              style={!showExtraPayment ? { color: "var(--foreground)" } : undefined}
            >
              {showExtraPayment ? "- Hide Extra Payment" : "+ Extra Payment"}
            </button>
            <button
              onClick={() => setCompareMode(!compareMode)}
              className={`text-sm px-4 py-2 rounded-lg border transition-colors ${
                compareMode
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "border-[var(--card-border)] hover:bg-[var(--muted-bg)]"
              }`}
              style={!compareMode ? { color: "var(--foreground)" } : undefined}
            >
              {compareMode ? "- Hide Comparison" : "+ Compare Loans"}
            </button>
          </div>

          {showExtraPayment && (
            <div className="mt-4 p-4 rounded-lg bg-[var(--muted-bg)]">
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Extra Monthly Payment ($)
              </label>
              <input
                type="number"
                value={extraPayment}
                onChange={(e) => setExtraPayment(e.target.value)}
                className="input-field"
                placeholder="e.g., 200"
                min="0"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Adding extra payments each month reduces your loan term and total interest paid.
              </p>
            </div>
          )}
        </div>

        {/* Comparison Scenario B */}
        {compareMode && (
          <div className="tool-card mb-8">
            <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
              Loan Scenario B
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Loan Amount ($)
                </label>
                <input
                  type="number"
                  value={loanAmount2}
                  onChange={(e) => setLoanAmount2(e.target.value)}
                  className="input-field"
                  placeholder="e.g., 250000"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Annual Interest Rate (%)
                </label>
                <input
                  type="number"
                  value={interestRate2}
                  onChange={(e) => setInterestRate2(e.target.value)}
                  className="input-field"
                  step="0.125"
                  placeholder="e.g., 5.5"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Loan Term
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={loanTermValue2}
                    onChange={(e) => setLoanTermValue2(e.target.value)}
                    className="input-field flex-1"
                    placeholder={termUnit2 === "years" ? "e.g., 15" : "e.g., 180"}
                    min="1"
                  />
                  <select
                    value={termUnit2}
                    onChange={(e) => setTermUnit2(e.target.value as "years" | "months")}
                    className="input-field w-28"
                  >
                    <option value="years">Years</option>
                    <option value="months">Months</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        <button onClick={handleCalculate} className="btn-primary mb-8">
          Calculate Loan
        </button>

        {/* Results */}
        {result && (
          <div className="mb-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Monthly Payment</p>
                <p className="text-2xl font-bold text-[var(--primary)]">
                  {fmt(result.monthlyPayment)}
                </p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Interest</p>
                <p className="text-2xl font-bold text-red-600">
                  {fmtShort(result.totalInterest)}
                </p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Payment</p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>
                  {fmtShort(result.totalPayment)}
                </p>
              </div>
            </div>

            {/* Donut Chart */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Principal vs Interest
              </h2>
              <DonutChart
                principal={parseFloat(loanAmount) || 0}
                interest={result.totalInterest}
              />
            </div>

            {/* Extra Payment Savings */}
            {extraResult && (
              <div className="tool-card mb-6" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <h2 className="text-lg font-bold mb-4 text-green-800">
                  Extra Payment Savings
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-green-700 mb-1">New Monthly Payment</p>
                    <p className="text-xl font-bold text-green-800">
                      {fmt(extraResult.monthlyPayment)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-green-700 mb-1">Interest Saved</p>
                    <p className="text-xl font-bold text-green-800">
                      {fmtShort(extraResult.interestSaved)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-green-700 mb-1">Time Saved</p>
                    <p className="text-xl font-bold text-green-800">
                      {extraResult.monthsSaved > 0
                        ? `${Math.floor(extraResult.monthsSaved / 12)}y ${extraResult.monthsSaved % 12}m`
                        : "0 months"}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-green-700 mt-3 text-center">
                  Loan paid off in {Math.floor(extraResult.actualMonths / 12)} years and{" "}
                  {extraResult.actualMonths % 12} months instead of{" "}
                  {Math.floor(getTotalMonths(loanTermValue, termUnit) / 12)} years
                </p>
              </div>
            )}

            {/* Comparison Table */}
            {compareMode && result2 && (
              <div className="tool-card mb-6">
                <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                  Loan Comparison
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[var(--muted-bg)]">
                        <th className="border border-[var(--card-border)] px-3 py-2 text-left" style={{ color: "var(--foreground)" }}>
                          Detail
                        </th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right text-blue-700">
                          Scenario A
                        </th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right text-purple-700">
                          Scenario B
                        </th>
                        <th className="border border-[var(--card-border)] px-3 py-2 text-right" style={{ color: "var(--foreground)" }}>
                          Difference
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2" style={{ color: "var(--foreground)" }}>Loan Amount</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtShort(parseFloat(loanAmount) || 0)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtShort(parseFloat(loanAmount2) || 0)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">
                          {fmtShort(Math.abs((parseFloat(loanAmount) || 0) - (parseFloat(loanAmount2) || 0)))}
                        </td>
                      </tr>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2" style={{ color: "var(--foreground)" }}>Interest Rate</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{interestRate}%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{interestRate2}%</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">
                          {Math.abs((parseFloat(interestRate) || 0) - (parseFloat(interestRate2) || 0)).toFixed(2)}%
                        </td>
                      </tr>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2" style={{ color: "var(--foreground)" }}>Loan Term</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">
                          {getTotalMonths(loanTermValue, termUnit)} months
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">
                          {getTotalMonths(loanTermValue2, termUnit2)} months
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">
                          {Math.abs(getTotalMonths(loanTermValue, termUnit) - getTotalMonths(loanTermValue2, termUnit2))} months
                        </td>
                      </tr>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2" style={{ color: "var(--foreground)" }}>Monthly Payment</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result.monthlyPayment)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmt(result2.monthlyPayment)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">
                          {fmt(Math.abs(result.monthlyPayment - result2.monthlyPayment))}
                        </td>
                      </tr>
                      <tr className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2" style={{ color: "var(--foreground)" }}>Total Interest</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-red-600">{fmtShort(result.totalInterest)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-red-600">{fmtShort(result2.totalInterest)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold text-green-700">
                          {fmtShort(Math.abs(result.totalInterest - result2.totalInterest))}
                        </td>
                      </tr>
                      <tr className="bg-blue-50">
                        <td className="border border-[var(--card-border)] px-3 py-2 font-bold" style={{ color: "var(--foreground)" }}>Total Payment</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold">{fmtShort(result.totalPayment)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold">{fmtShort(result2.totalPayment)}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-green-700">
                          {fmtShort(Math.abs(result.totalPayment - result2.totalPayment))}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Amortization Schedule */}
            <div className="tool-card overflow-x-auto mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Amortization Schedule
              </h2>
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left" style={{ color: "var(--foreground)" }}>
                      Month
                    </th>
                    {startDate && (
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left" style={{ color: "var(--foreground)" }}>
                        Date
                      </th>
                    )}
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right" style={{ color: "var(--foreground)" }}>
                      Payment
                    </th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right" style={{ color: "var(--foreground)" }}>
                      Principal
                    </th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right" style={{ color: "var(--foreground)" }}>
                      Interest
                    </th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right" style={{ color: "var(--foreground)" }}>
                      Balance
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {displayRows.map((row) => (
                    <tr key={row.month} className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2" style={{ color: "var(--foreground)" }}>
                        {row.month}
                      </td>
                      {startDate && (
                        <td className="border border-[var(--card-border)] px-3 py-2 text-sm" style={{ color: "var(--muted)" }}>
                          {getPaymentDate(row.month)}
                        </td>
                      )}
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold" style={{ color: "var(--foreground)" }}>
                        {fmt(row.payment)}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmt(row.principal)}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmt(row.interest)}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmtShort(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {scheduleRows.length > 24 && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => setShowAllRows(!showAllRows)}
                    className="text-sm text-[var(--primary)] hover:underline font-medium"
                  >
                    {showAllRows
                      ? "Show First 24 Months"
                      : `Show All ${scheduleRows.length} Months`}
                  </button>
                  {!showAllRows && (
                    <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                      Showing first 24 of {scheduleRows.length} months
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>How Does a Loan Calculator Work?</h2>
          <p>
            A loan calculator uses the standard amortization formula to determine your fixed monthly payment
            based on three key inputs: the loan amount (principal), the annual interest rate, and the loan
            term in years or months. Once these values are entered, the calculator computes the exact monthly
            payment needed to fully pay off the loan over the specified term. It also generates a complete
            amortization schedule that shows how each payment is split between principal and interest over
            the life of the loan.
          </p>

          <h2>The Loan Payment Formula</h2>
          <p>The monthly payment for a fixed-rate loan is calculated using this formula:</p>
          <p><strong>M = P[r(1+r)^n] / [(1+r)^n - 1]</strong></p>
          <ul>
            <li><strong>M</strong> = Monthly payment amount</li>
            <li><strong>P</strong> = Principal (the original loan amount)</li>
            <li><strong>r</strong> = Monthly interest rate (annual rate divided by 12)</li>
            <li><strong>n</strong> = Total number of monthly payments (loan term in months)</li>
          </ul>
          <p>
            For example, a $250,000 loan at 6.5% annual interest over 30 years (360 monthly payments) results
            in a monthly payment of approximately $1,580.17. Over the full 30-year term, you would pay roughly
            $318,861 in interest alone, bringing the total repayment to about $568,861.
          </p>

          <h2>Understanding Your Amortization Schedule</h2>
          <p>
            An amortization schedule is a detailed table showing every payment over the life of your loan. In the
            early years, a larger portion of each payment goes toward interest. As the loan matures, more of
            each payment is applied to the principal. This is why making extra payments early in a loan can
            dramatically reduce the total interest you pay. For instance, adding just $200 per month in extra
            payments to the example above could save you over $80,000 in interest and shorten the loan by nearly
            8 years.
          </p>

          <h3>Why Extra Payments Make a Big Difference</h3>
          <p>
            When you make extra payments on a loan, the entire extra amount goes directly toward reducing your
            principal balance. Because interest is calculated on the remaining balance, a lower balance means
            less interest accrues each month. This creates a compounding effect where every extra dollar you pay
            today saves you multiple dollars in future interest charges. Even small additional payments of $50 or
            $100 per month can add up to thousands of dollars in savings over the life of a typical loan.
          </p>

          <h3>Comparing Loan Scenarios</h3>
          <p>
            When shopping for a loan, it is essential to compare different offers side by side. A lower interest
            rate might seem like the obvious choice, but the loan term also plays a critical role. A 15-year loan
            at 5.5% will have higher monthly payments than a 30-year loan at 6.5%, but the total interest paid
            will be significantly less. Use the comparison mode in this calculator to evaluate two loan scenarios
            and make an informed decision. Consider your monthly budget, how long you plan to hold the loan, and
            your overall financial goals when deciding between options.
          </p>

          <h3>Types of Loans This Calculator Covers</h3>
          <ul>
            <li><strong>Personal loans</strong> - Unsecured loans for debt consolidation, home improvement, or major purchases</li>
            <li><strong>Auto loans</strong> - Car and vehicle financing with typical terms of 3 to 7 years</li>
            <li><strong>Home loans</strong> - Mortgage calculations for home purchases or refinancing</li>
            <li><strong>Student loans</strong> - Education financing with various repayment periods</li>
            <li><strong>Business loans</strong> - Small business financing for equipment, expansion, or working capital</li>
          </ul>

          <h3>Tips for Getting the Best Loan Terms</h3>
          <p>
            Your credit score is the single most important factor in determining the interest rate a lender will
            offer. Before applying for a loan, check your credit report for errors and take steps to improve your
            score. Shop around with at least three to five lenders, including banks, credit unions, and online
            lenders. Consider the total cost of the loan, not just the monthly payment. A longer term means lower
            monthly payments but more interest paid overall. Finally, avoid taking on more debt than you can
            comfortably afford. Financial advisors generally recommend that your total monthly debt payments,
            including the new loan, should not exceed 36% of your gross monthly income.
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
            name: "Loan Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/loan-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
