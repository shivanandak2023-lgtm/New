"use client";

import { useState } from "react";
import Link from "next/link";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "住宅ローン計算 — 月々の返済額をシミュレーション",
  description:
    "住宅ローンの月々の返済額・ボーナス払い・繰上返済・金利比較をシミュレーション。元利均等返済・元金均等返済に対応した無料計算ツール。",
  keywords:
    "住宅ローン計算, 住宅ローンシミュレーション, ローン返済額計算, ボーナス払い計算, 住宅ローン金利計算",
};

function formatYen(amount: number): string {
  return "¥" + Math.round(amount).toLocaleString("ja-JP");
}

function formatManYen(amount: number): string {
  const man = amount / 10000;
  if (man >= 10000) {
    return (man / 10000).toFixed(1) + "億円";
  }
  return man.toLocaleString("ja-JP") + "万円";
}

// Equal payment (元利均等返済) monthly payment calculation
function calcEqualPayment(principal: number, annualRate: number, months: number): number {
  if (annualRate === 0) return principal / months;
  const r = annualRate / 100 / 12;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

// Equal principal (元金均等返済) - first month payment
function calcEqualPrincipalPayment(principal: number, annualRate: number, months: number, month: number): number {
  const r = annualRate / 100 / 12;
  const principalPart = principal / months;
  const remainingBalance = principal - principalPart * (month - 1);
  const interestPart = remainingBalance * r;
  return principalPart + interestPart;
}

interface AmortizationYear {
  year: number;
  principalTotal: number;
  interestTotal: number;
  endBalance: number;
}

interface CalculationResult {
  monthlyPayment: number;
  bonusMonthPayment: number;
  totalPayment: number;
  totalInterest: number;
  schedule: AmortizationYear[];
  monthlyBase: number;
  bonusBase: number;
}

function calculateMortgage(
  loanAmount: number,
  annualRate: number,
  termYears: number,
  bonusAmount: number,
  method: "equal_payment" | "equal_principal"
): CalculationResult {
  const months = termYears * 12;
  const regularPrincipal = loanAmount - bonusAmount * termYears * 2;
  const bonusPrincipal = bonusAmount * termYears * 2;

  const regularPrincipalSafe = Math.max(0, regularPrincipal);
  const bonusPrincipalSafe = Math.max(0, bonusPrincipal);

  const schedule: AmortizationYear[] = [];

  if (method === "equal_payment") {
    const monthlyPayment = calcEqualPayment(regularPrincipalSafe, annualRate, months);
    const bonusSemiannual = bonusPrincipalSafe > 0 ? calcEqualPayment(bonusPrincipalSafe, annualRate, termYears * 2) : 0;

    let regularBalance = regularPrincipalSafe;
    let bonusBalance = bonusPrincipalSafe;
    const r = annualRate / 100 / 12;
    const rBonus = annualRate / 100 / 2;

    let totalInterest = 0;
    let bonusPaymentCount = 0;

    for (let year = 1; year <= termYears; year++) {
      let yearPrincipal = 0;
      let yearInterest = 0;

      for (let m = 1; m <= 12; m++) {
        const monthNum = (year - 1) * 12 + m;
        if (monthNum > months) break;

        // Regular monthly payment
        if (regularBalance > 0 && r > 0) {
          const interestPart = regularBalance * r;
          const principalPart = monthlyPayment - interestPart;
          regularBalance = Math.max(0, regularBalance - principalPart);
          yearInterest += interestPart;
          yearPrincipal += principalPart;
          totalInterest += interestPart;
        } else if (regularBalance > 0) {
          const principalPart = regularPrincipalSafe / months;
          regularBalance = Math.max(0, regularBalance - principalPart);
          yearPrincipal += principalPart;
        }

        // Bonus payment in June (m=6) and December (m=12)
        if ((m === 6 || m === 12) && bonusBalance > 0) {
          bonusPaymentCount++;
          if (rBonus > 0) {
            const bInterest = bonusBalance * rBonus;
            const bPrincipal = bonusSemiannual - bInterest;
            bonusBalance = Math.max(0, bonusBalance - bPrincipal);
            yearInterest += bInterest;
            yearPrincipal += bPrincipal;
            totalInterest += bInterest;
          } else {
            const bPrincipal = bonusPrincipalSafe / (termYears * 2);
            bonusBalance = Math.max(0, bonusBalance - bPrincipal);
            yearPrincipal += bPrincipal;
          }
        }
      }

      schedule.push({
        year,
        principalTotal: yearPrincipal,
        interestTotal: yearInterest,
        endBalance: regularBalance + bonusBalance,
      });
    }

    const totalPayment = loanAmount + totalInterest;
    const bonusMonthPayment = monthlyPayment + bonusSemiannual;

    return {
      monthlyPayment,
      bonusMonthPayment,
      totalPayment,
      totalInterest,
      schedule,
      monthlyBase: monthlyPayment,
      bonusBase: bonusSemiannual,
    };
  } else {
    // Equal principal method
    const r = annualRate / 100 / 12;
    const rBonus = annualRate / 100 / 2;
    const monthlyPrincipalPart = regularPrincipalSafe / months;
    const bonusPrincipalPart = bonusPrincipalSafe > 0 ? bonusPrincipalSafe / (termYears * 2) : 0;

    let regularBalance = regularPrincipalSafe;
    let bonusBalance = bonusPrincipalSafe;
    let totalInterest = 0;
    let firstMonthPayment = 0;
    let firstBonusMonthPayment = 0;

    for (let year = 1; year <= termYears; year++) {
      let yearPrincipal = 0;
      let yearInterest = 0;

      for (let m = 1; m <= 12; m++) {
        const monthNum = (year - 1) * 12 + m;
        if (monthNum > months) break;

        let monthPayment = 0;

        // Regular payment
        if (regularBalance > 0) {
          const interestPart = regularBalance * r;
          regularBalance = Math.max(0, regularBalance - monthlyPrincipalPart);
          yearInterest += interestPart;
          yearPrincipal += monthlyPrincipalPart;
          totalInterest += interestPart;
          monthPayment = monthlyPrincipalPart + interestPart;
        }

        if (monthNum === 1) firstMonthPayment = monthPayment;

        // Bonus payment
        if ((m === 6 || m === 12) && bonusBalance > 0) {
          const bInterest = bonusBalance * rBonus;
          bonusBalance = Math.max(0, bonusBalance - bonusPrincipalPart);
          yearInterest += bInterest;
          yearPrincipal += bonusPrincipalPart;
          totalInterest += bInterest;

          if (firstBonusMonthPayment === 0) {
            firstBonusMonthPayment = monthPayment + bonusPrincipalPart + bInterest;
          }
        }
      }

      schedule.push({
        year,
        principalTotal: yearPrincipal,
        interestTotal: yearInterest,
        endBalance: regularBalance + bonusBalance,
      });
    }

    const totalPayment = loanAmount + totalInterest;

    return {
      monthlyPayment: firstMonthPayment,
      bonusMonthPayment: firstBonusMonthPayment || firstMonthPayment,
      totalPayment,
      totalInterest,
      schedule,
      monthlyBase: firstMonthPayment,
      bonusBase: bonusPrincipalPart > 0 ? bonusPrincipalPart + bonusPrincipalSafe * rBonus : 0,
    };
  }
}

interface PrepaymentResult {
  yearsSaved: number;
  interestSaved: number;
  newTotalInterest: number;
  newTermMonths: number;
}

function calculatePrepayment(
  loanAmount: number,
  annualRate: number,
  termYears: number,
  prepaymentAmount: number
): PrepaymentResult {
  const months = termYears * 12;
  const r = annualRate / 100 / 12;
  if (r === 0) {
    const originalTotalInterest = 0;
    const newPrincipal = Math.max(0, loanAmount - prepaymentAmount);
    const monthlyPayment = loanAmount / months;
    const newMonths = monthlyPayment > 0 ? Math.ceil(newPrincipal / monthlyPayment) : 0;
    return { yearsSaved: (months - newMonths) / 12, interestSaved: 0, newTotalInterest: 0, newTermMonths: newMonths };
  }

  const monthlyPayment = calcEqualPayment(loanAmount, annualRate, months);

  // Original total interest
  let balance = loanAmount;
  let originalTotalInterest = 0;
  for (let i = 0; i < months; i++) {
    const interest = balance * r;
    const principal = monthlyPayment - interest;
    balance -= principal;
    originalTotalInterest += interest;
  }

  // With prepayment (applied immediately to principal)
  let newBalance = loanAmount - prepaymentAmount;
  if (newBalance <= 0) {
    return { yearsSaved: termYears, interestSaved: originalTotalInterest, newTotalInterest: 0, newTermMonths: 0 };
  }

  let newTotalInterest = 0;
  let newMonths = 0;
  for (let i = 0; i < months; i++) {
    if (newBalance <= 0) break;
    const interest = newBalance * r;
    const principal = monthlyPayment - interest;
    newBalance -= principal;
    newTotalInterest += interest;
    newMonths++;
  }

  const monthsSaved = months - newMonths;
  const interestSaved = originalTotalInterest - newTotalInterest;

  return {
    yearsSaved: monthsSaved / 12,
    interestSaved,
    newTotalInterest,
    newTermMonths: newMonths,
  };
}

export default function JpMortgageCalculatorPage() {
  const [loanAmount, setLoanAmount] = useState<string>("30000000");
  const [interestRate, setInterestRate] = useState<string>("1.5");
  const [termYears, setTermYears] = useState<string>("35");
  const [method, setMethod] = useState<"equal_payment" | "equal_principal">("equal_payment");
  const [bonusAmount, setBonusAmount] = useState<string>("0");
  const [prepaymentAmount, setPrepaymentAmount] = useState<string>("0");

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [prepaymentResult, setPrepaymentResult] = useState<PrepaymentResult | null>(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showQuickRef, setShowQuickRef] = useState(false);

  function handleCalculate() {
    const amount = parseFloat(loanAmount);
    const rate = parseFloat(interestRate);
    const term = parseInt(termYears);
    const bonus = parseFloat(bonusAmount) || 0;

    if (!amount || amount <= 0 || rate < 0 || !term || term <= 0) return;

    const res = calculateMortgage(amount, rate, term, bonus, method);
    setResult(res);

    const prepay = parseFloat(prepaymentAmount) || 0;
    if (prepay > 0) {
      const pRes = calculatePrepayment(amount, rate, term, prepay);
      setPrepaymentResult(pRes);
    } else {
      setPrepaymentResult(null);
    }
  }

  // Rate comparison data
  const comparisonRates = [0.5, 1.0, 1.5, 2.0];
  function getComparisonData() {
    const amount = parseFloat(loanAmount) || 30000000;
    const term = parseInt(termYears) || 35;
    return comparisonRates.map((rate) => {
      const res = calculateMortgage(amount, rate, term, 0, "equal_payment");
      return { rate, monthlyPayment: res.monthlyPayment, totalInterest: res.totalInterest, totalPayment: res.totalPayment };
    });
  }

  // Quick reference data
  const quickAmounts = [20000000, 30000000, 40000000, 50000000];
  function getQuickRefData() {
    const rate = parseFloat(interestRate) || 1.5;
    return quickAmounts.map((amount) => {
      const res = calculateMortgage(amount, rate, 35, 0, "equal_payment");
      return { amount, monthlyPayment: res.monthlyPayment, totalPayment: res.totalPayment };
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: META.title,
    description: META.description,
    url: `${SITE_URL}/tools/jp-mortgage-calculator`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "All",
    inLanguage: "ja",
    offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "2rem 1rem" }}>
        {/* Back link */}
        <Link
          href="/tools"
          style={{ color: "var(--muted)", textDecoration: "none", fontSize: "0.95rem" }}
        >
          ← すべてのツール
        </Link>

        <h1 style={{ marginTop: "1rem", fontSize: "2rem", color: "var(--foreground)" }}>
          🏠 住宅ローン計算 — 月々の返済額をシミュレーション
        </h1>
        <p style={{ color: "var(--muted)", marginBottom: "2rem" }}>
          借入金額・金利・返済期間を入力して、月々の返済額やボーナス払いを簡単にシミュレーション。元利均等返済・元金均等返済・繰上返済にも対応。
        </p>

        {/* Input Section */}
        <div className="tool-card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
          <h2 style={{ color: "var(--foreground)", marginBottom: "1rem", fontSize: "1.3rem" }}>
            ローン条件を入力
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            {/* Loan Amount */}
            <div>
              <label style={{ display: "block", marginBottom: "0.3rem", color: "var(--foreground)", fontWeight: 600 }}>
                借入金額（円）
              </label>
              <input
                type="number"
                className="input-field"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                placeholder="例: 30000000"
                style={{ width: "100%" }}
              />
              <small style={{ color: "var(--muted)" }}>
                {loanAmount && parseFloat(loanAmount) > 0 ? formatManYen(parseFloat(loanAmount)) : ""}
              </small>
            </div>

            {/* Interest Rate */}
            <div>
              <label style={{ display: "block", marginBottom: "0.3rem", color: "var(--foreground)", fontWeight: 600 }}>
                金利（年利 %）
              </label>
              <input
                type="number"
                className="input-field"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                placeholder="例: 1.5"
                step="0.1"
                min="0"
                style={{ width: "100%" }}
              />
            </div>

            {/* Term */}
            <div>
              <label style={{ display: "block", marginBottom: "0.3rem", color: "var(--foreground)", fontWeight: 600 }}>
                返済期間（年）
              </label>
              <input
                type="number"
                className="input-field"
                value={termYears}
                onChange={(e) => setTermYears(e.target.value)}
                placeholder="例: 35"
                min="1"
                max="50"
                style={{ width: "100%" }}
              />
            </div>

            {/* Bonus Payment */}
            <div>
              <label style={{ display: "block", marginBottom: "0.3rem", color: "var(--foreground)", fontWeight: 600 }}>
                ボーナス払い（1回あたり・円）
              </label>
              <input
                type="number"
                className="input-field"
                value={bonusAmount}
                onChange={(e) => setBonusAmount(e.target.value)}
                placeholder="例: 200000"
                min="0"
                style={{ width: "100%" }}
              />
              <small style={{ color: "var(--muted)" }}>
                年2回（6月・12月）のボーナス月に加算
              </small>
            </div>
          </div>

          {/* Repayment Method Toggle */}
          <div style={{ marginTop: "1rem" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", color: "var(--foreground)", fontWeight: 600 }}>
              返済方式
            </label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                className={method === "equal_payment" ? "btn-primary" : ""}
                onClick={() => setMethod("equal_payment")}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "6px",
                  border: method === "equal_payment" ? "none" : "1px solid var(--muted)",
                  cursor: "pointer",
                  color: method === "equal_payment" ? "#fff" : "var(--foreground)",
                  background: method === "equal_payment" ? undefined : "transparent",
                }}
              >
                元利均等返済
              </button>
              <button
                className={method === "equal_principal" ? "btn-primary" : ""}
                onClick={() => setMethod("equal_principal")}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "6px",
                  border: method === "equal_principal" ? "none" : "1px solid var(--muted)",
                  cursor: "pointer",
                  color: method === "equal_principal" ? "#fff" : "var(--foreground)",
                  background: method === "equal_principal" ? undefined : "transparent",
                }}
              >
                元金均等返済
              </button>
            </div>
            <small style={{ color: "var(--muted)", display: "block", marginTop: "0.3rem" }}>
              {method === "equal_payment"
                ? "毎月の返済額が一定。家計の管理がしやすい方式です。"
                : "毎月の元金返済額が一定。初期の返済額は多いですが、総利息が少なくなります。"}
            </small>
          </div>

          {/* Prepayment */}
          <div style={{ marginTop: "1rem" }}>
            <label style={{ display: "block", marginBottom: "0.3rem", color: "var(--foreground)", fontWeight: 600 }}>
              繰上返済額（円）
            </label>
            <input
              type="number"
              className="input-field"
              value={prepaymentAmount}
              onChange={(e) => setPrepaymentAmount(e.target.value)}
              placeholder="例: 1000000"
              min="0"
              style={{ width: "100%", maxWidth: "400px" }}
            />
            <small style={{ color: "var(--muted)", display: "block" }}>
              一括繰上返済した場合の短縮効果を計算します
            </small>
          </div>

          <button
            className="btn-primary"
            onClick={handleCalculate}
            style={{ marginTop: "1.5rem", padding: "0.75rem 2rem", fontSize: "1.1rem", cursor: "pointer" }}
          >
            計算する
          </button>
        </div>

        {/* Results */}
        {result && (
          <>
            {/* Main Results */}
            <div className="result-card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
              <h2 style={{ color: "var(--foreground)", marginBottom: "1rem", fontSize: "1.3rem" }}>
                計算結果
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
                <div className="tool-card" style={{ padding: "1rem", textAlign: "center" }}>
                  <div style={{ color: "var(--muted)", fontSize: "0.9rem" }}>毎月の返済額</div>
                  <div style={{ color: "var(--foreground)", fontSize: "1.5rem", fontWeight: 700 }}>
                    {formatYen(result.monthlyPayment)}
                  </div>
                  {method === "equal_principal" && (
                    <small style={{ color: "var(--muted)" }}>（初月の返済額）</small>
                  )}
                </div>

                {parseFloat(bonusAmount) > 0 && (
                  <div className="tool-card" style={{ padding: "1rem", textAlign: "center" }}>
                    <div style={{ color: "var(--muted)", fontSize: "0.9rem" }}>ボーナス月の返済額</div>
                    <div style={{ color: "var(--foreground)", fontSize: "1.5rem", fontWeight: 700 }}>
                      {formatYen(result.bonusMonthPayment)}
                    </div>
                    <small style={{ color: "var(--muted)" }}>6月・12月</small>
                  </div>
                )}

                <div className="tool-card" style={{ padding: "1rem", textAlign: "center" }}>
                  <div style={{ color: "var(--muted)", fontSize: "0.9rem" }}>総返済額</div>
                  <div style={{ color: "var(--foreground)", fontSize: "1.5rem", fontWeight: 700 }}>
                    {formatYen(result.totalPayment)}
                  </div>
                  <small style={{ color: "var(--muted)" }}>{formatManYen(result.totalPayment)}</small>
                </div>

                <div className="tool-card" style={{ padding: "1rem", textAlign: "center" }}>
                  <div style={{ color: "var(--muted)", fontSize: "0.9rem" }}>利息総額</div>
                  <div style={{ color: "#e74c3c", fontSize: "1.5rem", fontWeight: 700 }}>
                    {formatYen(result.totalInterest)}
                  </div>
                  <small style={{ color: "var(--muted)" }}>{formatManYen(result.totalInterest)}</small>
                </div>
              </div>
            </div>

            {/* Prepayment Results */}
            {prepaymentResult && (
              <div className="result-card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
                <h2 style={{ color: "var(--foreground)", marginBottom: "1rem", fontSize: "1.3rem" }}>
                  繰上返済シミュレーション結果
                </h2>
                <p style={{ color: "var(--muted)", marginBottom: "1rem" }}>
                  繰上返済額 {formatYen(parseFloat(prepaymentAmount))} を期間短縮型で一括返済した場合
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
                  <div className="tool-card" style={{ padding: "1rem", textAlign: "center" }}>
                    <div style={{ color: "var(--muted)", fontSize: "0.9rem" }}>短縮される期間</div>
                    <div style={{ color: "#27ae60", fontSize: "1.5rem", fontWeight: 700 }}>
                      約{Math.floor(prepaymentResult.yearsSaved)}年{Math.round((prepaymentResult.yearsSaved % 1) * 12)}ヶ月
                    </div>
                  </div>
                  <div className="tool-card" style={{ padding: "1rem", textAlign: "center" }}>
                    <div style={{ color: "var(--muted)", fontSize: "0.9rem" }}>節約できる利息</div>
                    <div style={{ color: "#27ae60", fontSize: "1.5rem", fontWeight: 700 }}>
                      {formatYen(prepaymentResult.interestSaved)}
                    </div>
                  </div>
                  <div className="tool-card" style={{ padding: "1rem", textAlign: "center" }}>
                    <div style={{ color: "var(--muted)", fontSize: "0.9rem" }}>新しい返済期間</div>
                    <div style={{ color: "var(--foreground)", fontSize: "1.5rem", fontWeight: 700 }}>
                      {Math.floor(prepaymentResult.newTermMonths / 12)}年{prepaymentResult.newTermMonths % 12}ヶ月
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Toggle Buttons */}
            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
              <button
                className="btn-primary"
                onClick={() => setShowSchedule(!showSchedule)}
                style={{ padding: "0.5rem 1rem", cursor: "pointer" }}
              >
                {showSchedule ? "返済予定表を閉じる" : "返済予定表を表示"}
              </button>
              <button
                className="btn-primary"
                onClick={() => setShowComparison(!showComparison)}
                style={{ padding: "0.5rem 1rem", cursor: "pointer" }}
              >
                {showComparison ? "金利比較を閉じる" : "金利比較を表示"}
              </button>
              <button
                className="btn-primary"
                onClick={() => setShowQuickRef(!showQuickRef)}
                style={{ padding: "0.5rem 1rem", cursor: "pointer" }}
              >
                {showQuickRef ? "早見表を閉じる" : "借入額別早見表"}
              </button>
            </div>

            {/* Amortization Schedule */}
            {showSchedule && (
              <div className="tool-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", overflowX: "auto" }}>
                <h2 style={{ color: "var(--foreground)", marginBottom: "1rem", fontSize: "1.3rem" }}>
                  返済予定表（年別）
                </h2>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--muted)" }}>
                      <th style={{ padding: "0.5rem", textAlign: "center", color: "var(--foreground)" }}>年</th>
                      <th style={{ padding: "0.5rem", textAlign: "right", color: "var(--foreground)" }}>元金返済額</th>
                      <th style={{ padding: "0.5rem", textAlign: "right", color: "var(--foreground)" }}>利息額</th>
                      <th style={{ padding: "0.5rem", textAlign: "right", color: "var(--foreground)" }}>残高</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.schedule.map((row) => (
                      <tr key={row.year} style={{ borderBottom: "1px solid var(--muted)" }}>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "center", color: "var(--foreground)" }}>{row.year}年目</td>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "right", color: "var(--foreground)" }}>{formatYen(row.principalTotal)}</td>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "right", color: "#e74c3c" }}>{formatYen(row.interestTotal)}</td>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "right", color: "var(--foreground)" }}>{formatYen(row.endBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Rate Comparison */}
            {showComparison && (
              <div className="tool-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", overflowX: "auto" }}>
                <h2 style={{ color: "var(--foreground)", marginBottom: "1rem", fontSize: "1.3rem" }}>
                  金利別比較表
                </h2>
                <p style={{ color: "var(--muted)", marginBottom: "1rem", fontSize: "0.9rem" }}>
                  借入額 {formatManYen(parseFloat(loanAmount) || 30000000)}・返済期間 {termYears || 35}年の場合
                </p>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--muted)" }}>
                      <th style={{ padding: "0.5rem", textAlign: "center", color: "var(--foreground)" }}>金利</th>
                      <th style={{ padding: "0.5rem", textAlign: "right", color: "var(--foreground)" }}>毎月の返済額</th>
                      <th style={{ padding: "0.5rem", textAlign: "right", color: "var(--foreground)" }}>利息総額</th>
                      <th style={{ padding: "0.5rem", textAlign: "right", color: "var(--foreground)" }}>総返済額</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getComparisonData().map((row) => (
                      <tr
                        key={row.rate}
                        style={{
                          borderBottom: "1px solid var(--muted)",
                          background: row.rate === parseFloat(interestRate) ? "rgba(52,152,219,0.1)" : "transparent",
                        }}
                      >
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "center", color: "var(--foreground)", fontWeight: row.rate === parseFloat(interestRate) ? 700 : 400 }}>
                          {row.rate.toFixed(1)}%
                          {row.rate === parseFloat(interestRate) ? " ◀" : ""}
                        </td>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "right", color: "var(--foreground)" }}>{formatYen(row.monthlyPayment)}</td>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "right", color: "#e74c3c" }}>{formatYen(row.totalInterest)}</td>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "right", color: "var(--foreground)" }}>{formatYen(row.totalPayment)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Quick Reference */}
            {showQuickRef && (
              <div className="tool-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", overflowX: "auto" }}>
                <h2 style={{ color: "var(--foreground)", marginBottom: "1rem", fontSize: "1.3rem" }}>
                  借入額別 月々返済額の早見表
                </h2>
                <p style={{ color: "var(--muted)", marginBottom: "1rem", fontSize: "0.9rem" }}>
                  金利 {interestRate || "1.5"}%・返済期間35年・元利均等返済の場合
                </p>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--muted)" }}>
                      <th style={{ padding: "0.5rem", textAlign: "center", color: "var(--foreground)" }}>借入額</th>
                      <th style={{ padding: "0.5rem", textAlign: "right", color: "var(--foreground)" }}>毎月の返済額</th>
                      <th style={{ padding: "0.5rem", textAlign: "right", color: "var(--foreground)" }}>総返済額</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getQuickRefData().map((row) => (
                      <tr key={row.amount} style={{ borderBottom: "1px solid var(--muted)" }}>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "center", color: "var(--foreground)", fontWeight: 600 }}>
                          {formatManYen(row.amount)}
                        </td>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "right", color: "var(--foreground)" }}>
                          {formatYen(row.monthlyPayment)}
                        </td>
                        <td style={{ padding: "0.4rem 0.5rem", textAlign: "right", color: "var(--foreground)" }}>
                          {formatYen(row.totalPayment)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* SEO Content */}
        <div className="tool-card" style={{ padding: "1.5rem", marginTop: "2rem" }}>
          <h2 style={{ color: "var(--foreground)", fontSize: "1.3rem", marginBottom: "1rem" }}>
            住宅ローンとは？ — 基本知識と選び方ガイド
          </h2>

          <h3 style={{ color: "var(--foreground)", fontSize: "1.1rem", marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            住宅ローンの種類
          </h3>
          <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
            住宅ローンは、マイホーム購入のために金融機関から借り入れる長期ローンです。日本では主に銀行ローン、フラット35（住宅金融支援機構）、財形住宅融資の3種類があります。銀行ローンは各金融機関が独自の金利や条件を設定しており、変動金利型と固定金利型の両方を提供しています。フラット35は最長35年間の全期間固定金利で、金利変動リスクを避けたい方に人気があります。住宅ローンを選ぶ際は、金利タイプ、返済期間、繰上返済の手数料、団体信用生命保険（団信）の条件などを総合的に比較することが重要です。
          </p>

          <h3 style={{ color: "var(--foreground)", fontSize: "1.1rem", marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            固定金利と変動金利の違い
          </h3>
          <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
            固定金利型は借入期間中の金利が変わらないため、毎月の返済額が確定し、将来の資金計画が立てやすいのが特徴です。一方、変動金利型は市場金利に連動して通常半年ごとに金利が見直されます。変動金利は一般的に固定金利より低い水準からスタートしますが、金利上昇リスクがあります。日本では2024年時点で変動金利が年0.3%〜0.5%前後、固定金利（フラット35）が年1.5%〜2.0%前後で推移しています。短期プライムレートに連動する変動金利を選ぶ場合、将来の金利上昇に備えて余裕のある返済計画を立てることが大切です。固定期間選択型（2年・5年・10年など）という、一定期間だけ金利を固定するタイプもあり、ライフプランに合わせた選択が可能です。
          </p>

          <h3 style={{ color: "var(--foreground)", fontSize: "1.1rem", marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            フラット35について
          </h3>
          <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
            フラット35は住宅金融支援機構と民間金融機関が提携して提供する全期間固定金利の住宅ローンです。最長35年間金利が変わらないため、返済額が確定して安心できるのが最大のメリットです。フラット35の金利は取扱金融機関によって異なりますが、物件が一定の技術基準を満たす必要があります。フラット35Sでは省エネルギー性や耐震性に優れた住宅を対象に、当初一定期間の金利引き下げが受けられます。自営業者やフリーランスでも利用しやすく、保証料不要、繰上返済手数料無料といった点も魅力です。
          </p>

          <h3 style={{ color: "var(--foreground)", fontSize: "1.1rem", marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            元利均等返済と元金均等返済
          </h3>
          <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
            元利均等返済は毎月の返済額（元金＋利息）が一定になる返済方式です。家計管理がしやすく、日本の住宅ローンでは最も一般的な方式です。一方、元金均等返済は毎月の元金返済額を均等にする方式で、初期の返済額は大きくなりますが、返済が進むにつれて返済額が減少し、総支払利息も元利均等返済より少なくなります。例えば3,000万円を金利1.5%・35年で借りた場合、元利均等返済の総利息は約858万円ですが、元金均等返済では約789万円となり、約69万円の差が生じます。
          </p>

          <h3 style={{ color: "var(--foreground)", fontSize: "1.1rem", marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            ボーナス払いの活用
          </h3>
          <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
            日本の住宅ローンでは、毎月の返済に加えて年2回（通常6月と12月）のボーナス月に増額返済できる「ボーナス払い」を併用できます。ボーナス払いを設定すると毎月の返済額を抑えられますが、ボーナスが減額された場合のリスクも考慮する必要があります。ボーナス払いの割合は借入額の40%〜50%以内に設定するのが一般的です。近年はボーナスの不確実性から、ボーナス払いなしで返済計画を立てる方も増えています。
          </p>

          <h3 style={{ color: "var(--foreground)", fontSize: "1.1rem", marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            繰上返済のメリット
          </h3>
          <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
            繰上返済とは、毎月の返済とは別にまとまった金額を返済することです。期間短縮型と返済額軽減型の2種類があり、期間短縮型は返済期間を短くして利息を大幅に節約でき、返済額軽減型は毎月の返済額を減らして家計の負担を軽くできます。繰上返済は早い時期に行うほど利息軽減効果が大きくなります。多くの金融機関ではインターネットバンキングでの繰上返済手数料を無料にしています。住宅ローン控除（住宅ローン減税）を利用している場合は、控除期間中の繰上返済による控除額の変動も考慮しましょう。住宅ローン控除は借入残高の0.7%（2022年以降の入居）が所得税・住民税から控除される制度で、新築は最大13年間、中古は最大10年間の適用があります。
          </p>

          <h3 style={{ color: "var(--foreground)", fontSize: "1.1rem", marginTop: "1.5rem", marginBottom: "0.5rem" }}>
            住宅ローンの審査基準
          </h3>
          <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
            住宅ローンの審査では、年収に対する返済負担率（返済比率）が重要な基準となります。一般的に年収400万円以上で返済負担率35%以下、400万円未満で30%以下が目安です。返済負担率には住宅ローン以外の借入（カーローン、教育ローンなど）も含まれます。勤続年数は2〜3年以上が一般的な基準ですが、転職直後でも審査に通る場合があります。団体信用生命保険（団信）への加入が必須の場合が多く、健康状態も審査に影響します。住宅ローンの借入額は年収の7〜8倍が目安とされていますが、無理のない返済計画を立てるためには年収の5〜6倍程度に抑えることをおすすめします。
          </p>
        </div>

        {/* Footer */}
        <p style={{ textAlign: "center", color: "var(--muted)", marginTop: "2rem", fontSize: "0.85rem" }}>
          この計算ツールはシミュレーション用です。実際の返済額は金融機関の条件により異なる場合があります。
        </p>
      </div>
    </>
  );
}
