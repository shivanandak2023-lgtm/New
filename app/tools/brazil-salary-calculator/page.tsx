"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Brazil CLT Salary Calculator - Calculadora Salário Líquido",
  description:
    "Free Brazil CLT net salary calculator. Calculate salário líquido after INSS and IRRF deductions with 13th salary, vacation bonus, and FGTS. Calculadora salário líquido CLT 2026.",
  keywords:
    "brazil salary calculator, calculadora salário líquido, CLT salary calculator, INSS calculator, IRRF calculator, salário líquido CLT 2026, salário líquido, FGTS, 13o salário",
};

/* ── INSS Progressive Brackets (2025 rates) ── */
const INSS_BANDS = [
  { min: 0, max: 1518.0, rate: 0.075 },
  { min: 1518.0, max: 2793.88, rate: 0.09 },
  { min: 2793.88, max: 4190.83, rate: 0.12 },
  { min: 4190.83, max: 8157.41, rate: 0.14 },
];
const INSS_CAP = 951.63;

/* ── IRRF Brackets (after INSS + dependent deductions) ── */
const IRRF_BANDS = [
  { min: 0, max: 2259.2, rate: 0, deduction: 0 },
  { min: 2259.2, max: 2826.65, rate: 0.075, deduction: 169.44 },
  { min: 2826.65, max: 3751.05, rate: 0.15, deduction: 381.44 },
  { min: 3751.05, max: 4664.68, rate: 0.225, deduction: 662.77 },
  { min: 4664.68, max: Infinity, rate: 0.275, deduction: 896.0 },
];
const DEPENDENT_DEDUCTION = 189.59;
const FGTS_RATE = 0.08;

/* ── Comparison table salary list ── */
const COMPARISON_SALARIES = [
  1500, 2000, 2500, 3000, 3500, 4000, 5000, 6000, 7000, 8000, 10000, 12000,
  15000,
];

/* ── Helpers ── */
interface INSSBandResult {
  min: number;
  max: number;
  rate: number;
  taxable: number;
  contribution: number;
}

interface CalcResult {
  gross: number;
  inssTotal: number;
  inssBands: INSSBandResult[];
  irrfBase: number;
  dependentDeduction: number;
  irrfBracketRate: number;
  irrfBracketDeduction: number;
  irrfGross: number;
  irrfTotal: number;
  netSalary: number;
  fgts: number;
  annual: {
    grossAnnual: number;
    thirteenthGross: number;
    vacationBonus: number;
    totalGross: number;
    totalINSS: number;
    totalIRRF: number;
    totalNet: number;
    totalFGTS: number;
  };
}

function calculateINSS(gross: number): { total: number; bands: INSSBandResult[] } {
  const capped = Math.min(gross, 8157.41);
  let total = 0;
  const bands: INSSBandResult[] = [];

  for (const band of INSS_BANDS) {
    if (capped <= band.min) break;
    const taxable = Math.min(capped, band.max) - band.min;
    const contribution = taxable * band.rate;
    total += contribution;
    bands.push({ min: band.min, max: band.max, rate: band.rate, taxable, contribution });
  }

  total = Math.min(total, INSS_CAP);
  return { total, bands };
}

function calculateIRRF(
  gross: number,
  inss: number,
  dependents: number
): {
  irrfBase: number;
  dependentDeduction: number;
  bracketRate: number;
  bracketDeduction: number;
  irrfGross: number;
  irrfTotal: number;
} {
  const dependentDeduction = dependents * DEPENDENT_DEDUCTION;
  const irrfBase = gross - inss - dependentDeduction;

  if (irrfBase <= 0) {
    return { irrfBase: Math.max(irrfBase, 0), dependentDeduction, bracketRate: 0, bracketDeduction: 0, irrfGross: 0, irrfTotal: 0 };
  }

  let bracket = IRRF_BANDS[0];
  for (const b of IRRF_BANDS) {
    if (irrfBase > b.min) bracket = b;
  }

  const irrfGross = irrfBase * bracket.rate;
  const irrfTotal = Math.max(irrfGross - bracket.deduction, 0);

  return { irrfBase, dependentDeduction, bracketRate: bracket.rate, bracketDeduction: bracket.deduction, irrfGross, irrfTotal };
}

function fullCalc(gross: number, dependents: number): CalcResult {
  const { total: inssTotal, bands: inssBands } = calculateINSS(gross);
  const irrf = calculateIRRF(gross, inssTotal, dependents);
  const netSalary = gross - inssTotal - irrf.irrfTotal;
  const fgts = gross * FGTS_RATE;

  /* Annual: 12 months + 13th salary + 1/3 vacation bonus */
  const thirteenthGross = gross;
  const vacationBonus = gross / 3;
  const totalGross = gross * 12 + thirteenthGross + vacationBonus;

  const thirteenthINSS = calculateINSS(thirteenthGross).total;
  const thirteenthIRRF = calculateIRRF(thirteenthGross, thirteenthINSS, dependents).irrfTotal;

  const vacationGross = gross + vacationBonus;
  const vacationINSS = calculateINSS(vacationGross).total;
  const vacationIRRF = calculateIRRF(vacationGross, vacationINSS, dependents).irrfTotal;

  /* 11 normal months + 1 vacation month (salary + 1/3) + 13th */
  const totalINSS = inssTotal * 11 + vacationINSS + thirteenthINSS;
  const totalIRRF = irrf.irrfTotal * 11 + vacationIRRF + thirteenthIRRF;
  const totalNet = totalGross - totalINSS - totalIRRF;
  const totalFGTS = gross * 12 * FGTS_RATE + thirteenthGross * FGTS_RATE;

  return {
    gross,
    inssTotal,
    inssBands,
    irrfBase: irrf.irrfBase,
    dependentDeduction: irrf.dependentDeduction,
    irrfBracketRate: irrf.bracketRate,
    irrfBracketDeduction: irrf.bracketDeduction,
    irrfGross: irrf.irrfGross,
    irrfTotal: irrf.irrfTotal,
    netSalary,
    fgts,
    annual: {
      grossAnnual: totalGross,
      thirteenthGross,
      vacationBonus,
      totalGross,
      totalINSS,
      totalIRRF,
      totalNet,
      totalFGTS,
    },
  };
}

const fmtBRL = (n: number) =>
  "R$ " +
  n.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function BrazilSalaryCalculatorPage() {
  const [salary, setSalary] = useState("5000");
  const [dependents, setDependents] = useState("0");
  const [result, setResult] = useState<CalcResult | null>(null);

  function handleCalculate() {
    const gross = parseFloat(salary);
    const deps = parseInt(dependents, 10) || 0;
    if (!gross || gross <= 0) return;
    setResult(fullCalc(gross, deps));
  }

  /* Comparison table */
  const comparisonRows = useMemo(() => {
    const deps = parseInt(dependents, 10) || 0;
    return COMPARISON_SALARIES.map((g) => {
      const r = fullCalc(g, deps);
      return { gross: g, inss: r.inssTotal, irrf: r.irrfTotal, net: r.netSalary };
    });
  }, [dependents]);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/brazil-salary-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/brazil-salary-calculator`} />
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
          Brazil CLT Salary Calculator (Calculadora Sal&aacute;rio L&iacute;quido)
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your Brazilian CLT net salary (sal&aacute;rio l&iacute;quido) after INSS and IRRF
          deductions. Includes 13th salary, vacation bonus, and FGTS.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── Input Form ── */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Gross Monthly Salary (R$)
              </label>
              <input
                type="number"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="input-field"
                placeholder="Enter gross monthly salary"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Number of Dependents
              </label>
              <input
                type="number"
                value={dependents}
                onChange={(e) => setDependents(e.target.value)}
                className="input-field"
                placeholder="0"
                min="0"
                max="20"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Each dependent deducts R$ 189,59 from IRRF base
              </p>
            </div>
          </div>

          <button onClick={handleCalculate} className="btn-primary mt-6">
            Calculate Net Salary
          </button>
        </div>

        {/* ── Results ── */}
        {result && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Gross Salary
                </p>
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {fmtBRL(result.gross)}
                </p>
              </div>
              <div className="result-card" style={{ background: "#fef3c7", borderColor: "#fde68a" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  INSS Deduction
                </p>
                <p className="text-xl font-bold text-amber-700">{fmtBRL(result.inssTotal)}</p>
              </div>
              <div className="result-card" style={{ background: "#fef2f2", borderColor: "#fecaca" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  IRRF Deduction
                </p>
                <p className="text-xl font-bold text-red-700">{fmtBRL(result.irrfTotal)}</p>
              </div>
              <div className="result-card" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Net Salary (Sal&aacute;rio L&iacute;quido)
                </p>
                <p className="text-xl font-bold text-green-700">{fmtBRL(result.netSalary)}</p>
              </div>
            </div>

            {/* INSS Bracket Breakdown */}
            <div className="tool-card mb-8">
              <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                INSS Bracket Breakdown
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--card-border)]">
                      <th className="text-left py-2 pr-4">Band</th>
                      <th className="text-left py-2 pr-4">Salary Range</th>
                      <th className="text-left py-2 pr-4">Rate</th>
                      <th className="text-right py-2 pr-4">Taxable Amount</th>
                      <th className="text-right py-2">Contribution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.inssBands.map((b, i) => (
                      <tr key={i} className="border-b border-[var(--card-border)]">
                        <td className="py-2 pr-4">{i + 1}</td>
                        <td className="py-2 pr-4">
                          {fmtBRL(b.min)} &ndash; {fmtBRL(b.max)}
                        </td>
                        <td className="py-2 pr-4">{(b.rate * 100).toFixed(1)}%</td>
                        <td className="py-2 pr-4 text-right">{fmtBRL(b.taxable)}</td>
                        <td className="py-2 text-right font-medium">{fmtBRL(b.contribution)}</td>
                      </tr>
                    ))}
                    <tr className="font-bold">
                      <td className="py-2 pr-4" colSpan={4}>
                        Total INSS{" "}
                        <span className="font-normal text-xs" style={{ color: "var(--muted)" }}>
                          (cap: R$ 951,63)
                        </span>
                      </td>
                      <td className="py-2 text-right">{fmtBRL(result.inssTotal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* IRRF Step-by-Step */}
            <div className="tool-card mb-8">
              <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                IRRF Calculation (Step by Step)
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>Gross Salary</span>
                  <span style={{ color: "var(--foreground)" }}>{fmtBRL(result.gross)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>&minus; INSS Deduction</span>
                  <span style={{ color: "var(--foreground)" }}>&minus; {fmtBRL(result.inssTotal)}</span>
                </div>
                {result.dependentDeduction > 0 && (
                  <div className="flex justify-between">
                    <span style={{ color: "var(--muted)" }}>
                      &minus; Dependent Deduction ({dependents} &times; R$ 189,59)
                    </span>
                    <span style={{ color: "var(--foreground)" }}>&minus; {fmtBRL(result.dependentDeduction)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[var(--card-border)] pt-2">
                  <span className="font-medium" style={{ color: "var(--foreground)" }}>IRRF Taxable Base</span>
                  <span className="font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.irrfBase)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: "var(--muted)" }}>
                    Bracket Rate: {(result.irrfBracketRate * 100).toFixed(1)}%
                    {result.irrfBracketRate === 0 ? " (Exempt)" : ""}
                  </span>
                  <span style={{ color: "var(--foreground)" }}>{fmtBRL(result.irrfGross)}</span>
                </div>
                {result.irrfBracketDeduction > 0 && (
                  <div className="flex justify-between">
                    <span style={{ color: "var(--muted)" }}>&minus; Bracket Deduction</span>
                    <span style={{ color: "var(--foreground)" }}>&minus; {fmtBRL(result.irrfBracketDeduction)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[var(--card-border)] pt-2">
                  <span className="font-bold" style={{ color: "var(--foreground)" }}>IRRF Due</span>
                  <span className="font-bold text-red-600">{fmtBRL(result.irrfTotal)}</span>
                </div>
              </div>
            </div>

            {/* FGTS Reference */}
            <div className="tool-card mb-8">
              <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                FGTS (Reference &mdash; Not Deducted)
              </h3>
              <div className="flex justify-between text-sm">
                <span style={{ color: "var(--muted)" }}>
                  Monthly FGTS Deposit (8% of gross)
                </span>
                <span className="font-medium" style={{ color: "var(--foreground)" }}>
                  {fmtBRL(result.fgts)}
                </span>
              </div>
              <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
                FGTS (Fundo de Garantia do Tempo de Servi&ccedil;o) is deposited by the employer into your
                FGTS account. It is not deducted from your salary.
              </p>
            </div>

            {/* Annual View */}
            <div className="tool-card mb-8">
              <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Annual View (13th Salary + Vacation Bonus)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <tbody>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
                        12 Monthly Salaries
                      </td>
                      <td className="py-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmtBRL(result.gross * 12)}
                      </td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
                        13th Salary (D&eacute;cimo Terceiro)
                      </td>
                      <td className="py-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmtBRL(result.annual.thirteenthGross)}
                      </td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
                        Vacation Bonus (1/3 of Salary)
                      </td>
                      <td className="py-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmtBRL(result.annual.vacationBonus)}
                      </td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)] font-bold">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>
                        Total Annual Gross
                      </td>
                      <td className="py-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmtBRL(result.annual.totalGross)}
                      </td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
                        Total Annual INSS
                      </td>
                      <td className="py-2 text-right text-amber-700">
                        &minus; {fmtBRL(result.annual.totalINSS)}
                      </td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
                        Total Annual IRRF
                      </td>
                      <td className="py-2 text-right text-red-700">
                        &minus; {fmtBRL(result.annual.totalIRRF)}
                      </td>
                    </tr>
                    <tr className="font-bold">
                      <td className="py-2 pr-4 text-green-700">Total Annual Net</td>
                      <td className="py-2 text-right text-green-700">
                        {fmtBRL(result.annual.totalNet)}
                      </td>
                    </tr>
                    <tr className="border-t border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
                        Total Annual FGTS Deposits
                      </td>
                      <td className="py-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmtBRL(result.annual.totalFGTS)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── Comparison Table ── */}
        <div className="tool-card mb-8">
          <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Gross vs Net Salary Comparison Table
          </h3>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            Quick reference showing net salary for common gross salary levels (
            {parseInt(dependents, 10) || 0} dependent{(parseInt(dependents, 10) || 0) !== 1 ? "s" : ""}).
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--card-border)]">
                  <th className="text-left py-2 pr-4">Gross Salary</th>
                  <th className="text-right py-2 pr-4">INSS</th>
                  <th className="text-right py-2 pr-4">IRRF</th>
                  <th className="text-right py-2">Net Salary</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.gross} className="border-b border-[var(--card-border)]">
                    <td className="py-2 pr-4 font-medium" style={{ color: "var(--foreground)" }}>
                      {fmtBRL(row.gross)}
                    </td>
                    <td className="py-2 pr-4 text-right text-amber-700">{fmtBRL(row.inss)}</td>
                    <td className="py-2 pr-4 text-right text-red-700">{fmtBRL(row.irrf)}</td>
                    <td className="py-2 text-right font-medium text-green-700">{fmtBRL(row.net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── SEO Content ── */}
        <div className="seo-content tool-card">
          <h2 style={{ color: "var(--foreground)" }}>
            Understanding Your Brazilian CLT Net Salary (Sal&aacute;rio L&iacute;quido)
          </h2>
          <p style={{ color: "var(--foreground)" }}>
            In Brazil, employees hired under the CLT (Consolida&ccedil;&atilde;o das Leis do Trabalho)
            regime receive a gross salary (sal&aacute;rio bruto) from which mandatory deductions are
            subtracted to arrive at the net salary, known as the sal&aacute;rio l&iacute;quido. The two
            primary deductions are INSS (social security contribution) and IRRF (income tax withheld at
            source). This Brazil CLT salary calculator computes both deductions using the official
            progressive brackets, giving you an accurate estimate of your take-home pay.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>INSS: Social Security Contribution</h2>
          <p style={{ color: "var(--foreground)" }}>
            INSS (Instituto Nacional do Seguro Social) is Brazil&rsquo;s mandatory social security
            contribution. Since 2020, INSS uses progressive rates, meaning each salary band is taxed at
            its own rate rather than a flat rate on the total salary. The 2025 INSS brackets are: up to
            R$ 1.518,00 at 7.5%, from R$ 1.518,01 to R$ 2.793,88 at 9%, from R$ 2.793,89 to
            R$ 4.190,83 at 12%, and from R$ 4.190,84 to R$ 8.157,41 at 14%. The maximum monthly INSS
            contribution is capped at R$ 951,63. Any salary above the ceiling of R$ 8.157,41 does not
            incur additional INSS charges.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>IRRF: Income Tax Withholding</h2>
          <p style={{ color: "var(--foreground)" }}>
            IRRF (Imposto de Renda Retido na Fonte) is the Brazilian income tax withheld directly from
            your paycheck each month. The taxable base for IRRF is calculated by subtracting the INSS
            contribution and any dependent deductions (R$ 189,59 per dependent) from the gross salary.
            The IRRF brackets range from 0% (exempt for taxable income up to R$ 2.259,20) to 27.5% for
            income above R$ 4.664,68. Each bracket has a corresponding deduction amount that is
            subtracted from the calculated tax to ensure only the marginal income within each range is
            taxed at the higher rate.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>13th Salary and Vacation Bonus</h2>
          <p style={{ color: "var(--foreground)" }}>
            Brazilian CLT workers are entitled to a 13th salary (d&eacute;cimo terceiro sal&aacute;rio),
            which is an extra month&rsquo;s salary paid in two installments, typically in November and
            December. Additionally, when employees take their 30-day annual vacation (f&eacute;rias),
            they receive a vacation bonus (abono pecuni&aacute;rio or ter&ccedil;o de f&eacute;rias)
            equal to one-third of their monthly salary. Both the 13th salary and the vacation bonus are
            subject to INSS and IRRF deductions. This calculator includes these amounts in the annual
            view to give you a complete picture of your yearly compensation and net earnings.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>FGTS: Guarantee Fund</h2>
          <p style={{ color: "var(--foreground)" }}>
            FGTS (Fundo de Garantia do Tempo de Servi&ccedil;o) is a mandatory severance fund
            maintained by the employer. Each month, 8% of the gross salary is deposited into the
            employee&rsquo;s FGTS account. Unlike INSS and IRRF, FGTS is not deducted from the
            employee&rsquo;s pay &mdash; it is an additional cost borne by the employer. FGTS funds can
            be withdrawn under specific circumstances such as termination without cause, home purchase,
            retirement, or serious illness. This calculator shows the monthly FGTS deposit and the
            annual total as a reference, since it represents real financial value accumulated on behalf
            of the worker.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>How to Use This Calculator</h2>
          <p style={{ color: "var(--foreground)" }}>
            Enter your gross monthly salary in Brazilian Reais (R$) and the number of dependents you
            have registered with your employer. Click &ldquo;Calculate Net Salary&rdquo; to see a full
            breakdown of INSS and IRRF deductions, your monthly net salary (sal&aacute;rio
            l&iacute;quido), and an annual projection including 13th salary and vacation bonus. The
            comparison table below allows you to quickly see how different gross salary levels translate
            into net pay. All values follow Brazilian currency formatting (R$ X.XXX,XX) and use the
            official 2025 tax brackets applicable to CLT employees throughout Brazil.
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
            name: "Brazil CLT Salary Calculator - Calculadora Salário Líquido",
            description: META.description,
            url: `${SITE_URL}/tools/brazil-salary-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
