"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Brazil FGTS Calculator (Calculadora FGTS)",
  description:
    "Calculate your FGTS balance, saque-aniversário (birthday withdrawal), multa rescisória (severance penalty), and accumulated yield. Simulador FGTS gratuito com rendimento anual.",
  keywords:
    "calculadora FGTS, FGTS calculator, saldo FGTS, saque aniversário FGTS, FGTS balance calculator, simulador FGTS",
};

/* ---------- FGTS yield: TR + 3% per year ---------- */
const TR_ANNUAL = 0.14; // approximate TR rate (%)
const FGTS_ANNUAL_YIELD = 3 + TR_ANNUAL; // 3% + TR per year

/* ---------- Saque-Aniversário table ---------- */
interface WithdrawalBracket {
  min: number;
  max: number | null;
  pct: number;
  add: number;
  label: string;
}

const BIRTHDAY_BRACKETS: WithdrawalBracket[] = [
  { min: 0, max: 500, pct: 0.5, add: 0, label: "Up to R$500" },
  { min: 500.01, max: 1000, pct: 0.4, add: 50, label: "R$500.01 – R$1,000" },
  { min: 1000.01, max: 5000, pct: 0.3, add: 150, label: "R$1,000.01 – R$5,000" },
  { min: 5000.01, max: 10000, pct: 0.2, add: 650, label: "R$5,000.01 – R$10,000" },
  { min: 10000.01, max: 15000, pct: 0.15, add: 1150, label: "R$10,000.01 – R$15,000" },
  { min: 15000.01, max: 20000, pct: 0.1, add: 1900, label: "R$15,000.01 – R$20,000" },
  { min: 20000.01, max: null, pct: 0.05, add: 2900, label: "Above R$20,000" },
];

function calcBirthdayWithdrawal(balance: number): { amount: number; bracket: WithdrawalBracket } {
  for (const b of BIRTHDAY_BRACKETS) {
    if (b.max === null || balance <= b.max) {
      return { amount: balance * b.pct + b.add, bracket: b };
    }
  }
  const last = BIRTHDAY_BRACKETS[BIRTHDAY_BRACKETS.length - 1];
  return { amount: balance * last.pct + last.add, bracket: last };
}

/* ---------- Formatting ---------- */
const fmtBRL = (n: number) =>
  "R$\u00A0" +
  n.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/* ---------- Year row type ---------- */
interface YearRow {
  year: number;
  deposits: number;
  interest: number;
  cumulativeDeposits: number;
  balance: number;
}

export default function BrazilFGTSCalculatorPage() {
  const [salary, setSalary] = useState<string>("3000");
  const [monthsWorked, setMonthsWorked] = useState<string>("24");
  const [currentBalance, setCurrentBalance] = useState<string>("");
  const [calculated, setCalculated] = useState(false);

  /* ---------- Core calculation ---------- */
  const result = useMemo(() => {
    if (!calculated) return null;
    const grossSalary = parseFloat(salary) || 0;
    const months = parseInt(monthsWorked) || 0;
    const existingBalance = parseFloat(currentBalance) || 0;
    if (grossSalary <= 0 || months <= 0) return null;

    const monthlyDeposit = grossSalary * 0.08;
    const monthlyYield = Math.pow(1 + FGTS_ANNUAL_YIELD / 100, 1 / 12) - 1;

    // Build month-by-month
    let balance = existingBalance;
    const yearRows: YearRow[] = [];
    let yearDeposits = 0;
    let yearInterest = 0;
    let totalDeposits = existingBalance;

    for (let m = 1; m <= months; m++) {
      const interest = balance * monthlyYield;
      balance += interest + monthlyDeposit;
      yearDeposits += monthlyDeposit;
      yearInterest += interest;
      totalDeposits += monthlyDeposit;

      if (m % 12 === 0 || m === months) {
        yearRows.push({
          year: Math.ceil(m / 12),
          deposits: yearDeposits,
          interest: yearInterest,
          cumulativeDeposits: totalDeposits,
          balance,
        });
        yearDeposits = 0;
        yearInterest = 0;
      }
    }

    const totalDepositedAmount = monthlyDeposit * months;
    const totalInterestEarned = balance - existingBalance - totalDepositedAmount;

    // Saque-Aniversário
    const birthday = calcBirthdayWithdrawal(balance);

    // Multa Rescisória
    const multaSemJustaCausa = balance * 0.4;
    const multaAcordoMutuo = balance * 0.2;

    return {
      monthlyDeposit,
      totalDepositedAmount,
      totalInterestEarned,
      finalBalance: balance,
      existingBalance,
      birthdayWithdrawal: birthday.amount,
      birthdayBracket: birthday.bracket,
      multaSemJustaCausa,
      multaAcordoMutuo,
      yearRows,
    };
  }, [calculated, salary, monthsWorked, currentBalance]);

  return (
    <>
      <title>
        {META.title} | {SITE_NAME}
      </title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/brazil-fgts-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: META.title,
            description: META.description,
            url: `${SITE_URL}/tools/brazil-fgts-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
            publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
          }),
        }}
      />

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Brazil FGTS Calculator (Calculadora FGTS)
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your FGTS balance (saldo FGTS), birthday withdrawal
          (saque-aniversário), and severance penalty (multa rescisória) with
          annual yield projection.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ---------- INPUTS ---------- */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Enter Your Details (Dados do Trabalhador)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Monthly Salary (Salário Bruto) R$
              </label>
              <input
                type="number"
                value={salary}
                onChange={(e) => { setSalary(e.target.value); setCalculated(false); }}
                className="input-field"
                placeholder="3000"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Months Worked (Meses Trabalhados)
              </label>
              <input
                type="number"
                value={monthsWorked}
                onChange={(e) => { setMonthsWorked(e.target.value); setCalculated(false); }}
                className="input-field"
                placeholder="24"
                min="1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Current FGTS Balance (Saldo Atual) R$ <span style={{ color: "var(--muted)" }}>(optional)</span>
              </label>
              <input
                type="number"
                value={currentBalance}
                onChange={(e) => { setCurrentBalance(e.target.value); setCalculated(false); }}
                className="input-field"
                placeholder="0"
                min="0"
              />
            </div>
          </div>

          <div className="mt-2 text-xs" style={{ color: "var(--muted)" }}>
            FGTS deposit = 8% of gross salary. Yield = TR + 3%/year (approx. {FGTS_ANNUAL_YIELD.toFixed(2)}%/year).
          </div>

          <button
            onClick={() => setCalculated(true)}
            className="btn-primary mt-6 w-full sm:w-auto"
          >
            Calculate FGTS (Calcular)
          </button>
        </div>

        {/* ---------- RESULTS ---------- */}
        {result && (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="result-card">
                <div className="text-sm font-medium mb-1" style={{ color: "var(--muted)" }}>
                  Monthly Deposit (Depósito Mensal)
                </div>
                <div className="text-2xl font-bold" style={{ color: "var(--primary)" }}>
                  {fmtBRL(result.monthlyDeposit)}
                </div>
                <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  8% of R$&nbsp;{parseFloat(salary).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="result-card">
                <div className="text-sm font-medium mb-1" style={{ color: "var(--muted)" }}>
                  Total Deposits (Total Depositado)
                </div>
                <div className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>
                  {fmtBRL(result.totalDepositedAmount)}
                </div>
                <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  Over {monthsWorked} months
                </div>
              </div>
              <div className="result-card">
                <div className="text-sm font-medium mb-1" style={{ color: "var(--muted)" }}>
                  FGTS Yield (Rendimento)
                </div>
                <div className="text-2xl font-bold" style={{ color: "#16a34a" }}>
                  {fmtBRL(result.totalInterestEarned)}
                </div>
                <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  TR + 3%/year = {FGTS_ANNUAL_YIELD.toFixed(2)}%/year
                </div>
              </div>
              <div className="result-card">
                <div className="text-sm font-medium mb-1" style={{ color: "var(--muted)" }}>
                  Accumulated Balance (Saldo Acumulado)
                </div>
                <div className="text-2xl font-bold" style={{ color: "var(--primary)" }}>
                  {fmtBRL(result.finalBalance)}
                </div>
                {result.existingBalance > 0 && (
                  <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                    Includes prior balance of {fmtBRL(result.existingBalance)}
                  </div>
                )}
              </div>
            </div>

            <div className="ad-placeholder mb-8">Advertisement</div>

            {/* ---------- Saque-Aniversário ---------- */}
            <div className="tool-card mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Saque-Aniversário (Birthday Withdrawal Simulator)
              </h2>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                Workers who opt into Saque-Aniversário can withdraw a portion of
                their FGTS balance each year during their birthday month. The
                withdrawal amount is based on the balance range below.
              </p>

              <div className="result-card mb-4">
                <div className="text-sm font-medium mb-1" style={{ color: "var(--muted)" }}>
                  Your Birthday Withdrawal Amount
                </div>
                <div className="text-2xl font-bold" style={{ color: "var(--primary)" }}>
                  {fmtBRL(result.birthdayWithdrawal)}
                </div>
                <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  Balance of {fmtBRL(result.finalBalance)} falls in bracket: {result.birthdayBracket.label} &mdash;{" "}
                  {(result.birthdayBracket.pct * 100).toFixed(0)}%
                  {result.birthdayBracket.add > 0 ? ` + ${fmtBRL(result.birthdayBracket.add)}` : ""}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--border)" }}>
                      <th className="text-left p-2" style={{ color: "var(--foreground)" }}>Balance Range (Faixa de Saldo)</th>
                      <th className="text-right p-2" style={{ color: "var(--foreground)" }}>Percentage (Alíquota)</th>
                      <th className="text-right p-2" style={{ color: "var(--foreground)" }}>Additional (Parcela Adicional)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {BIRTHDAY_BRACKETS.map((b, i) => (
                      <tr
                        key={i}
                        style={{
                          borderBottom: "1px solid var(--border)",
                          backgroundColor:
                            result.birthdayBracket === b ? "var(--primary-light, rgba(59,130,246,0.08))" : undefined,
                        }}
                      >
                        <td className="p-2" style={{ color: "var(--foreground)" }}>{b.label}</td>
                        <td className="p-2 text-right" style={{ color: "var(--foreground)" }}>
                          {(b.pct * 100).toFixed(0)}%
                        </td>
                        <td className="p-2 text-right" style={{ color: "var(--foreground)" }}>
                          {b.add > 0 ? fmtBRL(b.add) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ---------- Multa Rescisória ---------- */}
            <div className="tool-card mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Multa Rescisória (Severance Penalty)
              </h2>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                When an employee is dismissed, the employer must pay a penalty on
                the total FGTS balance. The rate depends on the type of
                termination.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="result-card">
                  <div className="text-sm font-medium mb-1" style={{ color: "var(--muted)" }}>
                    Dismissal Without Cause (Sem Justa Causa) — 40%
                  </div>
                  <div className="text-2xl font-bold" style={{ color: "#dc2626" }}>
                    {fmtBRL(result.multaSemJustaCausa)}
                  </div>
                  <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                    40% of {fmtBRL(result.finalBalance)}
                  </div>
                </div>
                <div className="result-card">
                  <div className="text-sm font-medium mb-1" style={{ color: "var(--muted)" }}>
                    Mutual Agreement (Acordo Mútuo) — 20%
                  </div>
                  <div className="text-2xl font-bold" style={{ color: "#ea580c" }}>
                    {fmtBRL(result.multaAcordoMutuo)}
                  </div>
                  <div className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                    20% of {fmtBRL(result.finalBalance)}
                  </div>
                </div>
              </div>
            </div>

            {/* ---------- Year-by-year table ---------- */}
            <div className="tool-card mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Year-by-Year Balance Growth (Evolução Anual do Saldo)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--border)" }}>
                      <th className="text-left p-2" style={{ color: "var(--foreground)" }}>Year (Ano)</th>
                      <th className="text-right p-2" style={{ color: "var(--foreground)" }}>Deposits (Depósitos)</th>
                      <th className="text-right p-2" style={{ color: "var(--foreground)" }}>Yield (Rendimento)</th>
                      <th className="text-right p-2" style={{ color: "var(--foreground)" }}>Total Deposited</th>
                      <th className="text-right p-2" style={{ color: "var(--foreground)" }}>Balance (Saldo)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.yearRows.map((row) => (
                      <tr key={row.year} style={{ borderBottom: "1px solid var(--border)" }}>
                        <td className="p-2" style={{ color: "var(--foreground)" }}>{row.year}</td>
                        <td className="p-2 text-right" style={{ color: "var(--foreground)" }}>
                          {fmtBRL(row.deposits)}
                        </td>
                        <td className="p-2 text-right" style={{ color: "#16a34a" }}>
                          {fmtBRL(row.interest)}
                        </td>
                        <td className="p-2 text-right" style={{ color: "var(--foreground)" }}>
                          {fmtBRL(row.cumulativeDeposits)}
                        </td>
                        <td className="p-2 text-right font-semibold" style={{ color: "var(--primary)" }}>
                          {fmtBRL(row.balance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ---------- When Can You Withdraw FGTS ---------- */}
            <div className="tool-card mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                When Can You Withdraw FGTS? (Quando Posso Sacar o FGTS?)
              </h2>
              <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>
                Brazilian workers can withdraw their FGTS balance under the
                following conditions established by Law 8.036/90:
              </p>
              <ul className="space-y-2 text-sm" style={{ color: "var(--foreground)" }}>
                {[
                  { pt: "Demissão sem justa causa", en: "Dismissal without just cause — employer pays 40% penalty" },
                  { pt: "Acordo mútuo (rescisão consensual)", en: "Mutual agreement termination — employer pays 20% penalty, worker withdraws 80% of balance" },
                  { pt: "Aposentadoria", en: "Retirement — full balance withdrawal" },
                  { pt: "Compra da casa própria", en: "Purchase of first home — can use full balance for down payment" },
                  { pt: "Doença grave (câncer, AIDS, etc.)", en: "Serious illness (cancer, AIDS, terminal stage disease)" },
                  { pt: "Conta inativa por 3 anos", en: "Inactive account for 3+ years (no deposits for 3 consecutive years)" },
                  { pt: "Idade igual ou superior a 70 anos", en: "Worker reaches 70 years of age" },
                  { pt: "Falecimento do titular", en: "Death of the account holder — heirs can withdraw" },
                  { pt: "Desastre natural", en: "Natural disaster affecting the worker's residence" },
                  { pt: "Saque-aniversário", en: "Birthday withdrawal (annual opt-in withdrawal during birth month)" },
                  { pt: "Término de contrato por prazo determinado", en: "End of fixed-term employment contract" },
                  { pt: "Necessidade pessoal (calamidade)", en: "Public calamity declared by government" },
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 text-green-600 flex-shrink-0">&#10003;</span>
                    <span>
                      <strong>{item.pt}</strong> — {item.en}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ---------- SEO CONTENT ---------- */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            What is FGTS? (O que é o FGTS?)
          </h2>
          <div className="prose max-w-none text-sm space-y-4" style={{ color: "var(--foreground)" }}>
            <p>
              The <strong>FGTS (Fundo de Garantia do Tempo de Serviço)</strong>{" "}
              is Brazil&#39;s mandatory employee severance fund, created in 1966
              under Law 5.107 and currently governed by Law 8.036/90. Every
              Brazilian employer with CLT-registered employees must deposit{" "}
              <strong>8% of the worker&#39;s gross monthly salary</strong> into a
              linked FGTS account managed by Caixa Econômica Federal. For
              apprentice contracts (contrato de aprendizagem), the rate is 2%
              instead of 8%.
            </p>

            <h3 className="text-lg font-semibold mt-4" style={{ color: "var(--foreground)" }}>
              How FGTS Deposits Work (Como Funciona o Depósito)
            </h3>
            <p>
              Each month, your employer deposits 8% of your salário bruto (gross
              salary) into your FGTS account. This deposit is{" "}
              <strong>not deducted from your paycheck</strong> — it is an
              additional cost borne entirely by the employer. The deposit covers
              your monthly salary, 13th salary (décimo terceiro), vacation pay
              (férias), and other compensation. For a worker earning R$3,000
              per month, the monthly FGTS deposit would be R$240.
            </p>

            <h3 className="text-lg font-semibold mt-4" style={{ color: "var(--foreground)" }}>
              FGTS Yield — TR + 3% Per Year (Rendimento do FGTS)
            </h3>
            <p>
              FGTS balances earn interest at the{" "}
              <strong>Taxa Referencial (TR) plus 3% per year</strong>. The TR
              rate has been historically very low — often near zero — which means
              the effective annual yield on FGTS is approximately 3.14% per year.
              This is significantly lower than other Brazilian investment options
              like CDI (around 13.75%), CDB, or even Poupança (savings). That is
              why understanding your FGTS balance and planning withdrawals is
              important for your overall financial strategy.
            </p>

            <h3 className="text-lg font-semibold mt-4" style={{ color: "var(--foreground)" }}>
              Saque-Aniversário — Birthday Withdrawal (O que é o Saque-Aniversário?)
            </h3>
            <p>
              Introduced in 2019, the <strong>Saque-Aniversário</strong> allows
              workers to withdraw a portion of their FGTS balance every year
              during their birthday month. The withdrawal amount follows a
              progressive table: workers with balances up to R$500 can withdraw
              50%, while those with balances above R$20,000 withdraw 5% plus a
              fixed R$2,900. Workers must opt in through the FGTS app or Caixa
              Econômica Federal website. Important: opting into Saque-Aniversário
              means you <strong>lose the right to withdraw the full balance</strong>{" "}
              upon dismissal without cause — you only receive the 40% multa
              rescisória penalty.
            </p>

            <h3 className="text-lg font-semibold mt-4" style={{ color: "var(--foreground)" }}>
              Multa Rescisória — Severance Penalty (Multa do FGTS)
            </h3>
            <p>
              When an employer dismisses a CLT worker{" "}
              <strong>sem justa causa (without just cause)</strong>, they must pay
              a penalty of <strong>40%</strong> of the total FGTS balance
              accumulated during the employment period. This penalty is deposited
              directly into the worker&#39;s FGTS account and can be withdrawn
              along with the full balance. Under the{" "}
              <strong>rescisão por acordo mútuo (mutual agreement)</strong>{" "}
              introduced by the 2017 Labor Reform, the penalty is reduced to{" "}
              <strong>20%</strong>, and the worker can withdraw up to 80% of the
              FGTS balance. If the worker is dismissed{" "}
              <strong>por justa causa (with cause)</strong>, no penalty is paid
              and the balance cannot be withdrawn immediately.
            </p>

            <h3 className="text-lg font-semibold mt-4" style={{ color: "var(--foreground)" }}>
              How to Check Your FGTS Balance (Como Consultar o Saldo do FGTS)
            </h3>
            <p>
              Workers can check their FGTS balance through several channels:
              the official <strong>FGTS app</strong> (available on Android and
              iOS), the <strong>Caixa Econômica Federal website</strong>, by
              calling <strong>0800-726-0101</strong>, or at any Caixa branch with
              your CPF and worker ID card (Carteira de Trabalho). The app also
              shows your complete deposit history, yield earned, and allows you
              to opt in or out of Saque-Aniversário.
            </p>

            <h3 className="text-lg font-semibold mt-4" style={{ color: "var(--foreground)" }}>
              Using This FGTS Calculator (Como Usar Esta Calculadora)
            </h3>
            <p>
              Enter your monthly gross salary (salário bruto) and the number of
              months worked to see your projected FGTS balance including the
              TR+3% annual yield. If you already have an existing FGTS balance,
              enter it in the optional field to include it in the projection. The
              calculator shows your total deposits, accumulated interest, birthday
              withdrawal amount (saque-aniversário), and severance penalties
              (multa rescisória) for both dismissal without cause (40%) and
              mutual agreement (20%). The year-by-year table helps you visualize
              how your FGTS grows over time — useful for planning home purchases
              or retirement strategies.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
