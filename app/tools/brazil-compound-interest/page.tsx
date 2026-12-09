"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Brazil Compound Interest Calculator - Calculadora de Juros Compostos",
  description:
    "Calculate compound interest on Brazilian investments including CDI, Selic, CDB, LCI/LCA, Poupança, and Tesouro Selic with income tax deduction. Calculadora de juros compostos para investimentos no Brasil.",
  keywords:
    "juros compostos calculadora, compound interest calculator brazil, calculadora juros compostos, simulador investimento, CDI calculator, rendimento poupança",
};

/* ---------- Preset rates ---------- */
interface Preset {
  label: string;
  rate: number;
  taxFree: boolean;
}

const PRESETS: Preset[] = [
  { label: "Poupança (Savings) ~6.17%+TR", rate: 6.17, taxFree: true },
  { label: "CDI / Selic 13.75%", rate: 13.75, taxFree: false },
  { label: "CDB 100% CDI 13.75%", rate: 13.75, taxFree: false },
  { label: "CDB 110% CDI 15.13%", rate: 15.13, taxFree: false },
  { label: "LCI / LCA (tax-free) 13.75%", rate: 13.75, taxFree: true },
  { label: "Tesouro Selic 13.75%", rate: 13.75, taxFree: false },
  { label: "IPCA+6% ~10.63%", rate: 10.63, taxFree: false },
];

/* ---------- IR regressive table ---------- */
function getIRRate(days: number): number {
  if (days <= 180) return 0.225;
  if (days <= 360) return 0.20;
  if (days <= 720) return 0.175;
  return 0.15;
}

function getIRLabel(days: number): string {
  if (days <= 180) return "22.5%";
  if (days <= 360) return "20%";
  if (days <= 720) return "17.5%";
  return "15%";
}

/* ---------- Formatting ---------- */
const fmtBRL = (n: number) =>
  "R$" +
  n.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/* ---------- Month row type ---------- */
interface MonthRow {
  month: number;
  deposit: number;
  interestEarned: number;
  totalDeposited: number;
  balance: number;
}

/* ---------- Comparison row ---------- */
interface ComparisonRow {
  label: string;
  rate: number;
  grossBalance: number;
  totalDeposited: number;
  grossInterest: number;
  irRate: number;
  irAmount: number;
  netBalance: number;
  taxFree: boolean;
}

export default function BrazilCompoundInterestPage() {
  const [initialInvestment, setInitialInvestment] = useState<string>("10000");
  const [monthlyContribution, setMonthlyContribution] = useState<string>("500");
  const [annualRate, setAnnualRate] = useState<string>("13.75");
  const [period, setPeriod] = useState<string>("24");
  const [periodUnit, setPeriodUnit] = useState<"months" | "years">("months");
  const [taxExempt, setTaxExempt] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string>("custom");
  const [adjustInflation, setAdjustInflation] = useState(false);
  const [showMonthlyTable, setShowMonthlyTable] = useState(false);
  const [calculated, setCalculated] = useState(false);

  const IPCA = 4.63;

  function applyPreset(idx: string) {
    setSelectedPreset(idx);
    if (idx === "custom") return;
    const p = PRESETS[parseInt(idx)];
    setAnnualRate(p.rate.toString());
    setTaxExempt(p.taxFree);
  }

  const totalMonths = useMemo(() => {
    const p = parseFloat(period) || 0;
    return periodUnit === "years" ? Math.round(p * 12) : Math.round(p);
  }, [period, periodUnit]);

  const totalDays = totalMonths * 30;

  /* ---------- Core calculation ---------- */
  const result = useMemo(() => {
    if (!calculated) return null;
    const P = parseFloat(initialInvestment) || 0;
    const M = parseFloat(monthlyContribution) || 0;
    const r = (parseFloat(annualRate) || 0) / 100;
    const months = totalMonths;
    if (months <= 0) return null;

    const monthlyRate = Math.pow(1 + r, 1 / 12) - 1;
    const rows: MonthRow[] = [];
    let balance = P;

    for (let m = 1; m <= months; m++) {
      const interest = balance * monthlyRate;
      balance += interest;
      if (m > 1 || M > 0) {
        balance += M;
      }
      const totalDeposited = P + M * m;
      rows.push({
        month: m,
        deposit: m === 1 ? P + M : M,
        interestEarned: interest,
        totalDeposited,
        balance,
      });
    }

    // Adjust first month deposit display
    if (rows.length > 0) {
      rows[0].deposit = P + M;
    }

    const totalDeposited = P + M * months;
    const grossBalance = balance;
    const grossInterest = grossBalance - totalDeposited;
    const irRateVal = taxExempt ? 0 : getIRRate(totalDays);
    const irAmount = taxExempt ? 0 : grossInterest * irRateVal;
    const netBalance = grossBalance - irAmount;
    const netInterest = grossInterest - irAmount;

    // Inflation-adjusted values
    const inflationFactor = Math.pow(1 + IPCA / 100, months / 12);
    const realNetBalance = netBalance / inflationFactor;

    return {
      grossBalance,
      totalDeposited,
      grossInterest,
      irRate: irRateVal,
      irLabel: taxExempt ? "Exempt" : getIRLabel(totalDays),
      irAmount,
      netBalance,
      netInterest,
      realNetBalance,
      rows,
    };
  }, [calculated, initialInvestment, monthlyContribution, annualRate, totalMonths, totalDays, taxExempt, adjustInflation]);

  /* ---------- Comparison across all presets ---------- */
  const comparison = useMemo((): ComparisonRow[] | null => {
    if (!calculated) return null;
    const P = parseFloat(initialInvestment) || 0;
    const M = parseFloat(monthlyContribution) || 0;
    const months = totalMonths;
    if (months <= 0) return null;

    return PRESETS.map((preset) => {
      const r = preset.rate / 100;
      const monthlyRate = Math.pow(1 + r, 1 / 12) - 1;
      let balance = P;
      for (let m = 1; m <= months; m++) {
        balance += balance * monthlyRate;
        balance += M;
      }
      const totalDeposited = P + M * months;
      const grossInterest = balance - totalDeposited;
      const irRateVal = preset.taxFree ? 0 : getIRRate(totalDays);
      const irAmount = preset.taxFree ? 0 : grossInterest * irRateVal;
      const netBalance = balance - irAmount;
      return {
        label: preset.label,
        rate: preset.rate,
        grossBalance: balance,
        totalDeposited,
        grossInterest,
        irRate: irRateVal,
        irAmount,
        netBalance,
        taxFree: preset.taxFree,
      };
    });
  }, [calculated, initialInvestment, monthlyContribution, totalMonths, totalDays]);

  /* ---------- Bar chart data for principal vs interest ---------- */
  const chartData = useMemo(() => {
    if (!result) return [];
    const step = Math.max(1, Math.floor(result.rows.length / 12));
    const points: { month: number; principal: number; interest: number }[] = [];
    for (let i = 0; i < result.rows.length; i += step) {
      const row = result.rows[i];
      points.push({
        month: row.month,
        principal: row.totalDeposited,
        interest: row.balance - row.totalDeposited,
      });
    }
    // Always include last month
    const last = result.rows[result.rows.length - 1];
    if (points.length === 0 || points[points.length - 1].month !== last.month) {
      points.push({
        month: last.month,
        principal: last.totalDeposited,
        interest: last.balance - last.totalDeposited,
      });
    }
    return points;
  }, [result]);

  const maxChartValue = useMemo(() => {
    if (chartData.length === 0) return 1;
    return Math.max(...chartData.map((d) => d.principal + d.interest));
  }, [chartData]);

  return (
    <>
      <title>
        {META.title} | {SITE_NAME}
      </title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link
        rel="canonical"
        href={`${SITE_URL}/tools/brazil-compound-interest`}
      />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta
        property="og:url"
        content={`${SITE_URL}/tools/brazil-compound-interest`}
      />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a
            href="/"
            className="text-sm text-[var(--primary)] hover:underline"
          >
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Brazil Compound Interest Calculator (Calculadora de Juros Compostos)
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate compound interest on Brazilian investments including CDI,
          Selic, CDB, LCI/LCA, and Poupan&ccedil;a with regressive income tax
          (IR).
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ---------- INPUTS ---------- */}
        <div className="tool-card mb-8">
          {/* Preset selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
              Investment Type (Tipo de Investimento)
            </label>
            <select
              value={selectedPreset}
              onChange={(e) => applyPreset(e.target.value)}
              className="input-field"
            >
              <option value="custom">Custom Rate</option>
              {PRESETS.map((p, i) => (
                <option key={i} value={i.toString()}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Initial Investment (Investimento Inicial) R$
              </label>
              <input
                type="number"
                value={initialInvestment}
                onChange={(e) => {
                  setInitialInvestment(e.target.value);
                  setCalculated(false);
                }}
                className="input-field"
                placeholder="10000"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Monthly Contribution (Aporte Mensal) R$
              </label>
              <input
                type="number"
                value={monthlyContribution}
                onChange={(e) => {
                  setMonthlyContribution(e.target.value);
                  setCalculated(false);
                }}
                className="input-field"
                placeholder="500"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Annual Interest Rate (Taxa Anual) %
              </label>
              <input
                type="number"
                value={annualRate}
                onChange={(e) => {
                  setAnnualRate(e.target.value);
                  setSelectedPreset("custom");
                  setCalculated(false);
                }}
                className="input-field"
                placeholder="13.75"
                step="0.01"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Period (Per&iacute;odo)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={period}
                  onChange={(e) => {
                    setPeriod(e.target.value);
                    setCalculated(false);
                  }}
                  className="input-field flex-1"
                  placeholder="24"
                  min="1"
                />
                <select
                  value={periodUnit}
                  onChange={(e) => {
                    setPeriodUnit(e.target.value as "months" | "years");
                    setCalculated(false);
                  }}
                  className="input-field w-28"
                >
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 mt-5">
            <label className="flex items-center gap-2 cursor-pointer text-sm" style={{ color: "var(--foreground)" }}>
              <input
                type="checkbox"
                checked={taxExempt}
                onChange={(e) => {
                  setTaxExempt(e.target.checked);
                  setCalculated(false);
                }}
                className="w-4 h-4"
              />
              Tax-Free (LCI/LCA/Poupan&ccedil;a &mdash; isento de IR)
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm" style={{ color: "var(--foreground)" }}>
              <input
                type="checkbox"
                checked={adjustInflation}
                onChange={(e) => {
                  setAdjustInflation(e.target.checked);
                  setCalculated(false);
                }}
                className="w-4 h-4"
              />
              Adjust for Inflation (IPCA {IPCA}%)
            </label>
          </div>

          <button
            onClick={() => setCalculated(true)}
            className="btn-primary mt-6 w-full sm:w-auto"
          >
            Calculate (Calcular)
          </button>
        </div>

        {/* ---------- RESULTS ---------- */}
        {result && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              <div
                className="result-card"
                style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}
              >
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Final Amount (Gross)
                </p>
                <p className="text-xl font-bold text-green-700">
                  {fmtBRL(result.grossBalance)}
                </p>
              </div>
              <div
                className="result-card"
                style={{ background: "#fef3c7", borderColor: "#fde68a" }}
              >
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  IR Deduction ({result.irLabel})
                </p>
                <p className="text-xl font-bold text-amber-700">
                  {taxExempt ? "Isento (Exempt)" : fmtBRL(result.irAmount)}
                </p>
              </div>
              <div
                className="result-card"
                style={{ background: "#eff6ff", borderColor: "#bfdbfe" }}
              >
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Net Amount (L&iacute;quido)
                </p>
                <p className="text-xl font-bold text-blue-700">
                  {fmtBRL(result.netBalance)}
                </p>
              </div>
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Total Invested
                </p>
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {fmtBRL(result.totalDeposited)}
                </p>
              </div>
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Total Interest Earned
                </p>
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {fmtBRL(result.grossInterest)}
                </p>
              </div>
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Net Interest (after IR)
                </p>
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {fmtBRL(result.netInterest)}
                </p>
              </div>
            </div>

            {adjustInflation && (
              <div
                className="result-card mb-8"
                style={{ background: "#fef9c3", borderColor: "#fde047" }}
              >
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Inflation-Adjusted Net Amount (Valor Real - IPCA {IPCA}%)
                </p>
                <p className="text-xl font-bold text-yellow-700">
                  {fmtBRL(result.realNetBalance)}
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  Purchasing power of your net balance in today&apos;s reais
                </p>
              </div>
            )}

            {/* ---------- BAR CHART ---------- */}
            <div className="tool-card mb-8">
              <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Principal vs Interest Over Time
              </h3>
              <div className="flex items-end gap-1 sm:gap-2 overflow-x-auto pb-2" style={{ minHeight: 200 }}>
                {chartData.map((d, i) => {
                  const totalHeight = 180;
                  const principalH =
                    (d.principal / maxChartValue) * totalHeight;
                  const interestH =
                    (d.interest / maxChartValue) * totalHeight;
                  return (
                    <div
                      key={i}
                      className="flex flex-col items-center"
                      style={{ minWidth: 32 }}
                    >
                      <div
                        className="flex flex-col-reverse w-6 sm:w-8"
                        style={{ height: totalHeight }}
                      >
                        <div
                          style={{
                            height: principalH,
                            background: "#3b82f6",
                            borderRadius: "2px 2px 0 0",
                          }}
                          title={`Principal: ${fmtBRL(d.principal)}`}
                        />
                        <div
                          style={{
                            height: interestH,
                            background: "#22c55e",
                            borderRadius: "2px 2px 0 0",
                          }}
                          title={`Interest: ${fmtBRL(d.interest)}`}
                        />
                      </div>
                      <span
                        className="text-xs mt-1"
                        style={{ color: "var(--muted)" }}
                      >
                        {d.month}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-4 mt-3 text-sm">
                <span className="flex items-center gap-1">
                  <span
                    style={{
                      display: "inline-block",
                      width: 12,
                      height: 12,
                      background: "#3b82f6",
                      borderRadius: 2,
                    }}
                  />
                  <span style={{ color: "var(--foreground)" }}>Principal</span>
                </span>
                <span className="flex items-center gap-1">
                  <span
                    style={{
                      display: "inline-block",
                      width: 12,
                      height: 12,
                      background: "#22c55e",
                      borderRadius: 2,
                    }}
                  />
                  <span style={{ color: "var(--foreground)" }}>Interest</span>
                </span>
              </div>
            </div>

            {/* ---------- COMPARISON TABLE ---------- */}
            {comparison && (
              <div className="tool-card mb-8">
                <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                  Comparison Across All Investment Types
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[var(--card-border)]">
                        <th className="text-left py-2 pr-3" style={{ color: "var(--foreground)" }}>Investment</th>
                        <th className="text-right py-2 pr-3" style={{ color: "var(--foreground)" }}>Rate</th>
                        <th className="text-right py-2 pr-3" style={{ color: "var(--foreground)" }}>Gross</th>
                        <th className="text-right py-2 pr-3" style={{ color: "var(--foreground)" }}>IR</th>
                        <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Net</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.map((c, i) => (
                        <tr
                          key={i}
                          className="border-b border-[var(--card-border)]"
                        >
                          <td className="py-2 pr-3" style={{ color: "var(--foreground)" }}>
                            {c.label}
                            {c.taxFree && (
                              <span className="ml-1 text-xs text-green-600 font-medium">
                                (Isento)
                              </span>
                            )}
                          </td>
                          <td className="py-2 pr-3 text-right" style={{ color: "var(--foreground)" }}>
                            {c.rate.toFixed(2)}%
                          </td>
                          <td className="py-2 pr-3 text-right" style={{ color: "var(--foreground)" }}>
                            {fmtBRL(c.grossBalance)}
                          </td>
                          <td className="py-2 pr-3 text-right text-amber-600">
                            {c.taxFree
                              ? "Isento"
                              : fmtBRL(c.irAmount)}
                          </td>
                          <td className="py-2 text-right font-bold text-green-700">
                            {fmtBRL(c.netBalance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ---------- MONTH-BY-MONTH TABLE ---------- */}
            <div className="tool-card mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                  Month-by-Month Growth
                </h3>
                <button
                  onClick={() => setShowMonthlyTable(!showMonthlyTable)}
                  className="text-sm text-[var(--primary)] hover:underline"
                >
                  {showMonthlyTable ? "Hide Table" : "Show Table"}
                </button>
              </div>
              {showMonthlyTable && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[var(--card-border)]">
                        <th className="text-left py-2 pr-3" style={{ color: "var(--foreground)" }}>Month</th>
                        <th className="text-right py-2 pr-3" style={{ color: "var(--foreground)" }}>Deposit</th>
                        <th className="text-right py-2 pr-3" style={{ color: "var(--foreground)" }}>Interest</th>
                        <th className="text-right py-2 pr-3" style={{ color: "var(--foreground)" }}>Total Deposited</th>
                        <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.rows.map((row) => (
                        <tr
                          key={row.month}
                          className="border-b border-[var(--card-border)]"
                        >
                          <td className="py-2 pr-3" style={{ color: "var(--foreground)" }}>{row.month}</td>
                          <td className="py-2 pr-3 text-right" style={{ color: "var(--foreground)" }}>
                            {fmtBRL(row.deposit)}
                          </td>
                          <td className="py-2 pr-3 text-right text-green-600">
                            {fmtBRL(row.interestEarned)}
                          </td>
                          <td className="py-2 pr-3 text-right" style={{ color: "var(--muted)" }}>
                            {fmtBRL(row.totalDeposited)}
                          </td>
                          <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>
                            {fmtBRL(row.balance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ---------- IR TABLE ---------- */}
            <div className="tool-card mb-8">
              <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Income Tax on Investments (Imposto de Renda - Tabela Regressiva)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--card-border)]">
                      <th className="text-left py-2 pr-4" style={{ color: "var(--foreground)" }}>Period</th>
                      <th className="text-right py-2" style={{ color: "var(--foreground)" }}>IR Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>Up to 180 days (6 months)</td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>22.5%</td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>181 to 360 days (6-12 months)</td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>20%</td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>361 to 720 days (1-2 years)</td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>17.5%</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>721+ days (2+ years)</td>
                      <td className="py-2 text-right font-medium text-green-600">15%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>
                LCI, LCA, and Poupan&ccedil;a are exempt from income tax (isentos de IR).
              </p>
            </div>
          </>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ---------- SEO CONTENT ---------- */}
        <div className="seo-content tool-card">
          <h2 style={{ color: "var(--foreground)" }}>What Are Compound Interest (Juros Compostos)?</h2>
          <p style={{ color: "var(--foreground)" }}>
            Compound interest, or <strong>juros compostos</strong> in Portuguese, is the foundation of
            virtually every investment in Brazil. Unlike simple interest (juros simples), where returns
            are calculated only on the original principal, compound interest reinvests your earnings
            so that each period&apos;s interest is calculated on the accumulated balance. This means
            your money grows exponentially over time &mdash; a principle Albert Einstein reportedly
            called the &quot;eighth wonder of the world.&quot; In Brazil, compound interest governs
            savings accounts (poupan&ccedil;a), CDBs, LCIs, LCAs, Tesouro Direto bonds, and virtually
            all fixed-income products offered by banks and brokerages.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>CDI and Selic: The Core Brazilian Rates</h2>
          <p style={{ color: "var(--foreground)" }}>
            The <strong>Selic rate</strong> is Brazil&apos;s benchmark interest rate set by the
            Central Bank&apos;s COPOM (Comit&ecirc; de Pol&iacute;tica Monet&aacute;ria). As of the
            most recent meeting, Selic stands at <strong>13.75% per year</strong>. The <strong>CDI</strong>{" "}
            (Certificado de Dep&oacute;sito Interbanc&aacute;rio) closely tracks the Selic and is used
            as the benchmark for most fixed-income investments. When a CDB offers &quot;100% CDI,&quot;
            it means the investment yields the full CDI rate. Some aggressive CDBs from smaller banks
            offer 110% or even 120% CDI to attract investors, compensating for slightly higher credit
            risk. Understanding the relationship between Selic and CDI is essential for any investor
            comparing products in Brazil.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>Poupan&ccedil;a vs CDB: Which Is Better?</h2>
          <p style={{ color: "var(--foreground)" }}>
            Poupan&ccedil;a (savings account) is Brazil&apos;s most traditional investment, used by
            millions. When the Selic rate is above 8.5%, poupan&ccedil;a yields 0.5% per month plus
            the TR (Taxa Referencial), resulting in roughly 6.17% annually. While poupan&ccedil;a is
            <strong> exempt from income tax (isenta de IR)</strong>, its yield is significantly lower
            than CDBs. A CDB paying 100% CDI at 13.75% &mdash; even after the maximum 22.5% IR for
            short-term holdings &mdash; still yields approximately 10.66% net, far outpacing
            poupan&ccedil;a. For longer holding periods where the IR drops to 15%, the advantage of
            CDBs becomes even more pronounced. The main advantage of poupan&ccedil;a is simplicity,
            FGC (Fundo Garantidor de Cr&eacute;ditos) protection, and tax exemption, but
            cost-conscious investors consistently choose CDBs for superior returns.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>LCI and LCA: Tax-Free Fixed Income</h2>
          <p style={{ color: "var(--foreground)" }}>
            <strong>LCI</strong> (Letra de Cr&eacute;dito Imobili&aacute;rio) and <strong>LCA</strong>{" "}
            (Letra de Cr&eacute;dito do Agroneg&oacute;cio) are fixed-income securities backed by
            real estate and agribusiness loans, respectively. Their biggest advantage is <strong>
            complete income tax exemption</strong> for individuals. An LCI or LCA paying 90% CDI
            tax-free can outperform a CDB paying 100% CDI after IR is applied. This calculator helps
            you compare net returns across all these instruments side by side. LCI/LCA typically
            require a minimum investment and have a lock-up period (car&ecirc;ncia), but they remain
            one of the most attractive options for Brazilian investors seeking tax efficiency.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>Income Tax on Investments (IR - Imposto de Renda)</h2>
          <p style={{ color: "var(--foreground)" }}>
            Brazil applies a <strong>regressive income tax table</strong> on most fixed-income
            investments. The rate starts at 22.5% for holdings up to 180 days and decreases to 15%
            for holdings exceeding 720 days. This incentivizes long-term investing. The tax is
            applied only on the <em>earnings</em> (rendimento), not on the principal. Products like
            LCI, LCA, and poupan&ccedil;a are exempt. When comparing investments, always consider
            the net return after IR to get an accurate picture of your actual gains. Tesouro Selic
            and CDB earnings are automatically taxed at source (retido na fonte), so the net amount
            you receive already reflects the IR deduction. Use this calculator to see exactly how
            much IR you will pay and what your net return will be for any investment period.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>How to Use This Calculator (Como Usar)</h2>
          <p style={{ color: "var(--foreground)" }}>
            Enter your initial investment amount in reais (R$), your planned monthly contribution,
            select a preset rate (CDI, Selic, CDB, LCI/LCA, Poupan&ccedil;a, IPCA+6%) or type a
            custom annual rate, choose the investment period in months or years, and toggle income
            tax exemption if applicable. Click &quot;Calculate&quot; to see your gross and net returns,
            the IR deduction, a month-by-month growth table, a visual chart of principal vs interest,
            and a comparison across all major Brazilian investment types. Enable inflation adjustment
            to see your returns in real terms using the current IPCA rate of 4.63%.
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
            name: "Brazil Compound Interest Calculator - Juros Compostos",
            description: META.description,
            url: `${SITE_URL}/tools/brazil-compound-interest`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
          }),
        }}
      />
    </>
  );
}
