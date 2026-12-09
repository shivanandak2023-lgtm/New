"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Brazil Rescisao Calculator - Calculadora Rescisao Trabalhista",
  description:
    "Free Brazil rescisao calculator. Calculate CLT employment termination pay including saldo de salario, 13o proporcional, ferias proporcionais, aviso previo, FGTS multa, INSS and IRRF deductions. Calculadora de rescisao trabalhista completa.",
  keywords:
    "brazil rescisao calculator, calculadora rescisao trabalhista, rescisao CLT calculator, severance pay brazil, FGTS multa calculator, rescisao CLT 2026",
};

type TerminationType = "sem_justa_causa" | "pedido_demissao" | "acordo" | "justa_causa";

const TERMINATION_LABELS: Record<TerminationType, string> = {
  sem_justa_causa: "Sem Justa Causa (Without Just Cause)",
  pedido_demissao: "Pedido de Demissao (Voluntary Resignation)",
  acordo: "Por Acordo (Mutual Agreement - Art 484-A CLT)",
  justa_causa: "Justa Causa (With Cause)",
};

const TERMINATION_RIGHTS: Record<TerminationType, {
  saldoSalario: boolean;
  decimoTerceiro: boolean;
  feriasProp: boolean;
  feriasVencidas: boolean;
  avisoPrevio: boolean;
  fgtsMulta: number;
  fgtsSaque: boolean;
  seguroDesemprego: boolean;
}> = {
  sem_justa_causa: {
    saldoSalario: true, decimoTerceiro: true, feriasProp: true, feriasVencidas: true,
    avisoPrevio: true, fgtsMulta: 0.40, fgtsSaque: true, seguroDesemprego: true,
  },
  pedido_demissao: {
    saldoSalario: true, decimoTerceiro: true, feriasProp: true, feriasVencidas: true,
    avisoPrevio: false, fgtsMulta: 0, fgtsSaque: false, seguroDesemprego: false,
  },
  acordo: {
    saldoSalario: true, decimoTerceiro: true, feriasProp: true, feriasVencidas: true,
    avisoPrevio: true, fgtsMulta: 0.20, fgtsSaque: true, seguroDesemprego: false,
  },
  justa_causa: {
    saldoSalario: true, decimoTerceiro: false, feriasProp: false, feriasVencidas: true,
    avisoPrevio: false, fgtsMulta: 0, fgtsSaque: false, seguroDesemprego: false,
  },
};

// INSS 2024 progressive bands
const INSS_BANDS = [
  { min: 0, max: 1412.00, rate: 0.075 },
  { min: 1412.00, max: 2666.68, rate: 0.09 },
  { min: 2666.68, max: 4000.03, rate: 0.12 },
  { min: 4000.03, max: 7786.02, rate: 0.14 },
];

// IRRF 2024 bands (applied after INSS deduction)
const IRRF_BANDS = [
  { min: 0, max: 2259.20, rate: 0, deduction: 0 },
  { min: 2259.20, max: 2826.65, rate: 0.075, deduction: 169.44 },
  { min: 2826.65, max: 3751.05, rate: 0.15, deduction: 381.44 },
  { min: 3751.05, max: 4664.68, rate: 0.225, deduction: 662.77 },
  { min: 4664.68, max: Infinity, rate: 0.275, deduction: 896.00 },
];

function calcINSS(base: number): number {
  const capped = Math.min(base, 7786.02);
  let total = 0;
  for (const band of INSS_BANDS) {
    if (capped <= band.min) break;
    const taxable = Math.min(capped, band.max) - band.min;
    total += taxable * band.rate;
  }
  return total;
}

function calcIRRF(base: number, inssDeduction: number): number {
  const taxable = base - inssDeduction;
  if (taxable <= 0) return 0;
  for (let i = IRRF_BANDS.length - 1; i >= 0; i--) {
    if (taxable > IRRF_BANDS[i].min) {
      return Math.max(0, taxable * IRRF_BANDS[i].rate - IRRF_BANDS[i].deduction);
    }
  }
  return 0;
}

function fmtBRL(n: number): string {
  return "R$" + n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

interface RescisaoResult {
  saldoSalario: number;
  decimoTerceiro: number;
  feriasProp: number;
  tercoConstitucional: number;
  feriasVencidas: number;
  feriasVencidasTerco: number;
  avisoPrevioDays: number;
  avisoPrevioValue: number;
  fgtsBalance: number;
  fgtsMulta: number;
  grossTotal: number;
  inssDeduction: number;
  irrfDeduction: number;
  netTotal: number;
  monthsWorked: number;
  monthsCurrentYear: number;
  monthsSinceVacation: number;
  yearsOfService: number;
  daysInFinalMonth: number;
  hasVencidas: boolean;
}

export default function BrazilRescisaoCalculatorPage() {
  const [salary, setSalary] = useState<string>("5000");
  const [hireDate, setHireDate] = useState<string>("");
  const [termDate, setTermDate] = useState<string>("");
  const [termType, setTermType] = useState<TerminationType>("sem_justa_causa");
  const [avisoPrevioWorked, setAvisoPrevioWorked] = useState<boolean>(false);
  const [result, setResult] = useState<RescisaoResult | null>(null);

  useEffect(() => {
    const now = new Date();
    const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    setHireDate(toDateStr(oneYearAgo));
    setTermDate(toDateStr(now));
  }, []);

  function calculate() {
    const monthlySalary = parseFloat(salary);
    if (!monthlySalary || monthlySalary <= 0 || !hireDate || !termDate) return;

    const hire = new Date(hireDate + "T00:00:00");
    const term = new Date(termDate + "T00:00:00");
    if (term <= hire) return;

    const rights = TERMINATION_RIGHTS[termType];

    // Years of service (full years)
    let yearsOfService = term.getFullYear() - hire.getFullYear();
    if (
      term.getMonth() < hire.getMonth() ||
      (term.getMonth() === hire.getMonth() && term.getDate() < hire.getDate())
    ) {
      yearsOfService--;
    }
    yearsOfService = Math.max(0, yearsOfService);

    // Total months worked (approximate)
    const totalMonths =
      (term.getFullYear() - hire.getFullYear()) * 12 +
      (term.getMonth() - hire.getMonth()) +
      (term.getDate() >= hire.getDate() ? 0 : -1);

    // Days worked in final month
    const daysInFinalMonth = term.getDate();

    // 1. Saldo de Salario
    const dailySalary = monthlySalary / 30;
    const saldoSalario = rights.saldoSalario ? daysInFinalMonth * dailySalary : 0;

    // 2. 13o Proporcional - months worked in the current year (count month if 15+ days)
    let monthsCurrentYear = term.getMonth(); // months completed (0-indexed = Jan is 0 completed months before it)
    if (term.getDate() >= 15) monthsCurrentYear += 1;
    const decimoTerceiro = rights.decimoTerceiro ? (monthsCurrentYear / 12) * monthlySalary : 0;

    // 3. Ferias Proporcionais - months since last vacation anniversary
    let lastAnniversary = new Date(hire);
    lastAnniversary.setFullYear(term.getFullYear());
    if (lastAnniversary > term) {
      lastAnniversary.setFullYear(term.getFullYear() - 1);
    }
    let monthsSinceVacation =
      (term.getFullYear() - lastAnniversary.getFullYear()) * 12 +
      (term.getMonth() - lastAnniversary.getMonth());
    if (term.getDate() >= 15 && term.getDate() > lastAnniversary.getDate()) {
      monthsSinceVacation += 1;
    }
    monthsSinceVacation = Math.min(12, Math.max(0, monthsSinceVacation));

    const feriasProp = rights.feriasProp ? (monthsSinceVacation / 12) * monthlySalary : 0;
    const tercoConstitucional = feriasProp / 3;

    // 4. Ferias Vencidas (if more than 1 year of service and vacation period elapsed)
    const hasVencidas = yearsOfService >= 1;
    const feriasVencidas = rights.feriasVencidas && hasVencidas ? monthlySalary : 0;
    const feriasVencidasTerco = feriasVencidas / 3;

    // 5. Aviso Previo Indenizado
    const avisoPrevioDays = Math.min(90, 30 + 3 * yearsOfService);
    let avisoPrevioValue = 0;
    if (rights.avisoPrevio && !avisoPrevioWorked) {
      avisoPrevioValue = monthlySalary * (avisoPrevioDays / 30);
      if (termType === "acordo") {
        avisoPrevioValue = avisoPrevioValue / 2; // 50% for mutual agreement
      }
    }

    // 6. FGTS balance estimate (8% per month)
    const fgtsBalance = 0.08 * monthlySalary * Math.max(0, totalMonths);

    // 7. FGTS Multa
    const fgtsMulta = fgtsBalance * rights.fgtsMulta;

    // Gross total
    const grossTotal =
      saldoSalario +
      decimoTerceiro +
      feriasProp +
      tercoConstitucional +
      feriasVencidas +
      feriasVencidasTerco +
      avisoPrevioValue +
      fgtsMulta;

    // Deductions: INSS applies on saldo de salario + 13o + aviso previo
    const inssBase = saldoSalario + decimoTerceiro + avisoPrevioValue;
    const inssDeduction = calcINSS(inssBase);

    // IRRF on taxable components (saldo salario + 13o + aviso previo - INSS)
    const irrfDeduction = calcIRRF(inssBase, inssDeduction);

    const netTotal = grossTotal - inssDeduction - irrfDeduction;

    setResult({
      saldoSalario,
      decimoTerceiro,
      feriasProp,
      tercoConstitucional,
      feriasVencidas,
      feriasVencidasTerco,
      avisoPrevioDays,
      avisoPrevioValue,
      fgtsBalance,
      fgtsMulta,
      grossTotal,
      inssDeduction,
      irrfDeduction,
      netTotal,
      monthsWorked: Math.max(0, totalMonths),
      monthsCurrentYear,
      monthsSinceVacation,
      yearsOfService,
      daysInFinalMonth,
      hasVencidas,
    });
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/brazil-rescisao-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="/tools/brazil-rescisao-calculator" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Brazil Rescisao Calculator (Calculadora de Rescisao Trabalhista)
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your Brazilian CLT employment termination pay, including saldo de salario, 13o proporcional, ferias, aviso previo, FGTS penalty, and deductions.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Form */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Monthly Salary (R$)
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
                Termination Type (Tipo de Rescisao)
              </label>
              <select
                value={termType}
                onChange={(e) => setTermType(e.target.value as TerminationType)}
                className="input-field"
              >
                {Object.entries(TERMINATION_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Hire Date (Data de Admissao)
              </label>
              <input
                type="date"
                value={hireDate}
                onChange={(e) => setHireDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Termination Date (Data de Demissao)
              </label>
              <input
                type="date"
                value={termDate}
                onChange={(e) => setTermDate(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          {/* Aviso Previo toggle */}
          {(termType === "sem_justa_causa" || termType === "acordo") && (
            <div className="mt-4">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                Aviso Previo (Notice Period)
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="avisoPrevio"
                    checked={!avisoPrevioWorked}
                    onChange={() => setAvisoPrevioWorked(false)}
                  />
                  <span className="text-sm" style={{ color: "var(--foreground)" }}>Indenizado (Indemnified)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="avisoPrevio"
                    checked={avisoPrevioWorked}
                    onChange={() => setAvisoPrevioWorked(true)}
                  />
                  <span className="text-sm" style={{ color: "var(--foreground)" }}>Trabalhado (Worked)</span>
                </label>
              </div>
            </div>
          )}

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Rescisao
          </button>
        </div>

        {/* Results */}
        {result && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="result-card" style={{ background: "#dbeafe", borderColor: "#93c5fd" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Gross Rescisao (Bruto)</p>
                <p className="text-xl font-bold text-blue-700">{fmtBRL(result.grossTotal)}</p>
              </div>
              <div className="result-card" style={{ background: "#fef3c7", borderColor: "#fde68a" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Deductions (INSS + IRRF)</p>
                <p className="text-xl font-bold text-amber-700">{fmtBRL(result.inssDeduction + result.irrfDeduction)}</p>
              </div>
              <div className="result-card" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Net Rescisao (Liquido)</p>
                <p className="text-xl font-bold text-green-700">{fmtBRL(result.netTotal)}</p>
              </div>
            </div>

            {/* Detailed Breakdown */}
            <div className="tool-card mb-8">
              <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Detailed Breakdown (Detalhamento)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--card-border)]">
                      <th className="text-left py-2 pr-4" style={{ color: "var(--foreground)" }}>Component</th>
                      <th className="text-left py-2 pr-4" style={{ color: "var(--foreground)" }}>Details</th>
                      <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>Saldo de Salario</td>
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>{result.daysInFinalMonth} days in final month</td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.saldoSalario)}</td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>13o Proporcional</td>
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>{result.monthsCurrentYear}/12 months in {new Date(termDate + "T00:00:00").getFullYear()}</td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.decimoTerceiro)}</td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>Ferias Proporcionais</td>
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>{result.monthsSinceVacation}/12 months since anniversary</td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.feriasProp)}</td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>1/3 Constitucional</td>
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>Vacation bonus (ferias x 1/3)</td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.tercoConstitucional)}</td>
                    </tr>
                    {result.hasVencidas && (
                      <>
                        <tr className="border-b border-[var(--card-border)]">
                          <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>Ferias Vencidas</td>
                          <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>Accrued unpaid vacation</td>
                          <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.feriasVencidas)}</td>
                        </tr>
                        <tr className="border-b border-[var(--card-border)]">
                          <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>1/3 Ferias Vencidas</td>
                          <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>Vacation bonus on accrued</td>
                          <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.feriasVencidasTerco)}</td>
                        </tr>
                      </>
                    )}
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>Aviso Previo Indenizado</td>
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
                        {result.avisoPrevioValue > 0
                          ? `${result.avisoPrevioDays} days (30 + 3x${result.yearsOfService} yrs)${termType === "acordo" ? " x 50%" : ""}`
                          : avisoPrevioWorked ? "Worked (no payment)" : "Not applicable"
                        }
                      </td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.avisoPrevioValue)}</td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>FGTS Balance (est.)</td>
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>8% x {result.monthsWorked} months</td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.fgtsBalance)}</td>
                    </tr>
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-4" style={{ color: "var(--foreground)" }}>Multa FGTS</td>
                      <td className="py-2 pr-4" style={{ color: "var(--muted)" }}>
                        {TERMINATION_RIGHTS[termType].fgtsMulta * 100}% of FGTS
                      </td>
                      <td className="py-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.fgtsMulta)}</td>
                    </tr>
                    <tr className="font-bold border-t-2 border-[var(--card-border)]">
                      <td className="py-2 pr-4" colSpan={2} style={{ color: "var(--foreground)" }}>Gross Total (Bruto)</td>
                      <td className="py-2 text-right text-blue-700">{fmtBRL(result.grossTotal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Deductions */}
            <div className="tool-card mb-8">
              <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Deductions (Descontos)</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span style={{ color: "var(--foreground)" }}>Gross Rescisao</span>
                  <span className="font-medium" style={{ color: "var(--foreground)" }}>{fmtBRL(result.grossTotal)}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>- INSS Contribution</span>
                  <span className="font-medium">-{fmtBRL(result.inssDeduction)}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>- IRRF (Income Tax)</span>
                  <span className="font-medium">-{fmtBRL(result.irrfDeduction)}</span>
                </div>
                <div className="flex justify-between font-bold border-t border-[var(--card-border)] pt-2">
                  <span style={{ color: "var(--foreground)" }}>Net Rescisao (Liquido)</span>
                  <span className="text-green-700">{fmtBRL(result.netTotal)}</span>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="result-card mb-8" style={{ background: "#fef3c7", borderColor: "#fde68a" }}>
              <p className="text-sm font-bold mb-1" style={{ color: "var(--foreground)" }}>Payment Deadline (Prazo de Pagamento)</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                Employer must pay within 10 business days from the termination date (Art. 477 CLT). Failure to pay on time results in a penalty equal to one additional salary.
              </p>
            </div>

            {/* Comparison Table */}
            <div className="tool-card mb-8">
              <h3 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Rights by Termination Type (Direitos por Tipo de Rescisao)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--card-border)]">
                      <th className="text-left py-2 pr-2" style={{ color: "var(--foreground)" }}>Right</th>
                      <th className="text-center py-2 px-2" style={{ color: "var(--foreground)" }}>Sem Justa Causa</th>
                      <th className="text-center py-2 px-2" style={{ color: "var(--foreground)" }}>Pedido Demissao</th>
                      <th className="text-center py-2 px-2" style={{ color: "var(--foreground)" }}>Acordo</th>
                      <th className="text-center py-2 px-2" style={{ color: "var(--foreground)" }}>Justa Causa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: "Saldo de Salario", key: "saldoSalario" as const },
                      { label: "13o Proporcional", key: "decimoTerceiro" as const },
                      { label: "Ferias Proporcionais + 1/3", key: "feriasProp" as const },
                      { label: "Ferias Vencidas + 1/3", key: "feriasVencidas" as const },
                      { label: "Aviso Previo", key: "avisoPrevio" as const },
                      { label: "FGTS Withdrawal", key: "fgtsSaque" as const },
                      { label: "Seguro Desemprego", key: "seguroDesemprego" as const },
                    ].map((row) => (
                      <tr key={row.key} className="border-b border-[var(--card-border)]">
                        <td className="py-2 pr-2" style={{ color: "var(--foreground)" }}>{row.label}</td>
                        {(["sem_justa_causa", "pedido_demissao", "acordo", "justa_causa"] as TerminationType[]).map((type) => {
                          const val = TERMINATION_RIGHTS[type][row.key];
                          return (
                            <td key={type} className="py-2 text-center px-2">
                              {val ? (
                                <span className="text-green-600 font-bold">Yes</span>
                              ) : (
                                <span className="text-red-500">No</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    <tr className="border-b border-[var(--card-border)]">
                      <td className="py-2 pr-2" style={{ color: "var(--foreground)" }}>Multa FGTS</td>
                      <td className="py-2 text-center px-2"><span className="text-green-600 font-bold">40%</span></td>
                      <td className="py-2 text-center px-2"><span className="text-red-500">0%</span></td>
                      <td className="py-2 text-center px-2"><span className="text-green-600 font-bold">20%</span></td>
                      <td className="py-2 text-center px-2"><span className="text-red-500">0%</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2 style={{ color: "var(--foreground)" }}>What Is Rescisao Trabalhista? Understanding Brazilian Employment Termination Pay</h2>
          <p style={{ color: "var(--foreground)" }}>
            Rescisao trabalhista (employment termination settlement) is the comprehensive payment an employer must make to an employee when their CLT (Consolidacao das Leis do Trabalho) employment contract ends in Brazil. The rescisao includes multiple components mandated by Brazilian labor law, and the exact amounts depend on the type of termination, length of service, and the employee&apos;s salary. This calculator helps you estimate your total rescisao, including the saldo de salario (remaining salary balance), 13o salario proporcional (proportional 13th salary), ferias proporcionais (proportional vacation), aviso previo (notice period), FGTS multa (severance fund penalty), and applicable deductions for INSS and IRRF.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>Types of Termination Under Brazilian CLT Law</h2>
          <p style={{ color: "var(--foreground)" }}>
            Brazilian labor law recognizes four main types of employment termination, each with different rights and obligations. <strong>Sem Justa Causa</strong> (dismissal without just cause) provides the most comprehensive benefits to the employee, including 40% FGTS penalty, full aviso previo, and access to seguro desemprego (unemployment insurance). <strong>Pedido de Demissao</strong> (voluntary resignation) means the employee initiates the departure and receives only basic entitlements like proportional 13th salary and vacation. <strong>Por Acordo</strong> (mutual agreement under Art. 484-A CLT, introduced by the 2017 labor reform) provides partial benefits including 20% FGTS penalty and 50% of the aviso previo indenizado. <strong>Justa Causa</strong> (termination with just cause) results in minimal rights, covering only the saldo de salario and any accrued unpaid vacation (ferias vencidas).
          </p>

          <h2 style={{ color: "var(--foreground)" }}>How Is Aviso Previo Calculated?</h2>
          <p style={{ color: "var(--foreground)" }}>
            The aviso previo (notice period) is calculated as 30 days plus 3 additional days for each full year of service, up to a maximum of 90 days. This is known as aviso previo proporcional, established by Law 12.506/2011. If the notice is indemnified (indenizado), the employer pays the employee the equivalent salary for the notice period without requiring them to work. If worked (trabalhado), the employee continues working during the notice period. For terminations by mutual agreement (Art. 484-A), the indemnified aviso previo is reduced to 50% of the calculated amount. The aviso previo period also counts for FGTS contributions and the proportional 13th salary calculation.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>Understanding FGTS and the Multa Rescisoria</h2>
          <p style={{ color: "var(--foreground)" }}>
            The FGTS (Fundo de Garantia do Tempo de Servico) is a mandatory savings fund where the employer deposits 8% of the employee&apos;s gross salary each month. When an employee is dismissed without just cause (sem justa causa), they are entitled to withdraw the entire FGTS balance plus a 40% penalty (multa rescisoria) paid by the employer on top of the accumulated balance. For terminations by mutual agreement, the penalty is reduced to 20%, and the employee can withdraw up to 80% of the FGTS balance. For voluntary resignation or justa causa, there is no FGTS penalty and the balance remains in the account until future withdrawal conditions are met.
          </p>

          <h2 style={{ color: "var(--foreground)" }}>Payment Deadline and Penalties Under Art. 477 CLT</h2>
          <p style={{ color: "var(--foreground)" }}>
            According to Article 477 of the CLT, the employer must pay all termination amounts within 10 business days from the end of the employment contract, regardless of the type of termination. If the employer fails to pay within this deadline, they must pay an additional penalty equivalent to one monthly salary of the employee. The payment must be made via bank deposit, money order, or in person at the labor union. The employer is also required to provide the employee with the TRCT (Termo de Rescisao do Contrato de Trabalho), which details all amounts paid, as well as the guias for FGTS withdrawal and seguro desemprego where applicable. Workers can use the rescisao calculator above to verify their entitlements before signing the termination documents.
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
            name: "Brazil Rescisao Calculator - Calculadora Rescisao Trabalhista",
            description: META.description,
            url: `${SITE_URL}/tools/brazil-rescisao-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
