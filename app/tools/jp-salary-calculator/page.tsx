"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "給与手取り計算 — 年収から手取りを計算",
  description:
    "年収から手取り額を計算。健康保険・厚生年金・雇用保険・所得税・住民税を自動計算する無料オンラインツール。",
  keywords:
    "手取り計算, 給与計算, 年収 手取り, 給料計算, 所得税 計算",
};

const fmt = (n: number) => `\u00a5${Math.round(n).toLocaleString("ja-JP")}`;

function calculateIncomeTax(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;
  if (taxableIncome <= 1950000) return taxableIncome * 0.05;
  if (taxableIncome <= 3300000) return taxableIncome * 0.10 - 97500;
  if (taxableIncome <= 6950000) return taxableIncome * 0.20 - 427500;
  if (taxableIncome <= 9000000) return taxableIncome * 0.23 - 636000;
  if (taxableIncome <= 18000000) return taxableIncome * 0.33 - 1536000;
  if (taxableIncome <= 40000000) return taxableIncome * 0.40 - 2796000;
  return taxableIncome * 0.45 - 4796000;
}

function getIncomeDeduction(income: number): number {
  if (income <= 1625000) return 550000;
  if (income <= 1800000) return income * 0.4 - 100000;
  if (income <= 3600000) return income * 0.3 + 80000;
  if (income <= 6600000) return income * 0.2 + 440000;
  if (income <= 8500000) return income * 0.1 + 1100000;
  return 1950000;
}

interface SalaryResult {
  annualIncome: number;
  monthlyIncome: number;
  healthInsurance: number;
  employeePension: number;
  employmentInsurance: number;
  totalSocialInsurance: number;
  incomeTax: number;
  residenceTax: number;
  totalDeductions: number;
  takeHomeAnnual: number;
  takeHomeMonthly: number;
  deductionRate: number;
}

export default function JpSalaryCalculatorPage() {
  const [inputMode, setInputMode] = useState<"annual" | "monthly">("annual");
  const [income, setIncome] = useState<string>("5000000");
  const [dependents, setDependents] = useState<string>("0");
  const [includeBonus, setIncludeBonus] = useState(false);
  const [bonusMonths, setBonusMonths] = useState<string>("2");
  const [result, setResult] = useState<SalaryResult | null>(null);

  const calculate = () => {
    const incomeVal = parseFloat(income);
    if (!incomeVal || incomeVal <= 0) return;
    const deps = parseInt(dependents) || 0;

    let annualIncome: number;
    if (inputMode === "annual") {
      annualIncome = incomeVal;
    } else {
      const months = includeBonus ? 12 + parseFloat(bonusMonths) : 12;
      annualIncome = incomeVal * months;
    }

    const monthlyIncome = annualIncome / 12;

    // Social Insurance (calculated on monthly salary)
    const healthInsurance = annualIncome * 0.05;
    const employeePension = annualIncome * 0.0915;
    const employmentInsurance = annualIncome * 0.006;
    const totalSocialInsurance = healthInsurance + employeePension + employmentInsurance;

    // Income tax calculation
    const incomeDeduction = getIncomeDeduction(annualIncome);
    const basicDeduction = 480000;
    const dependentDeduction = deps * 380000;
    const taxableIncome = Math.max(
      0,
      annualIncome - totalSocialInsurance - incomeDeduction - basicDeduction - dependentDeduction
    );
    const incomeTax = calculateIncomeTax(taxableIncome);
    const incomeTaxWithReconstruction = incomeTax * 1.021; // Reconstruction special tax

    // Residence tax (approximately 10% of taxable income)
    const residenceTaxableIncome = Math.max(
      0,
      annualIncome - totalSocialInsurance - incomeDeduction - 430000 - dependentDeduction
    );
    const residenceTax = residenceTaxableIncome * 0.10 + 5000; // Uniform per-capita levy

    const totalDeductions = totalSocialInsurance + incomeTaxWithReconstruction + residenceTax;
    const takeHomeAnnual = annualIncome - totalDeductions;
    const takeHomeMonthly = takeHomeAnnual / 12;
    const deductionRate = (totalDeductions / annualIncome) * 100;

    setResult({
      annualIncome,
      monthlyIncome,
      healthInsurance,
      employeePension,
      employmentInsurance,
      totalSocialInsurance,
      incomeTax: incomeTaxWithReconstruction,
      residenceTax,
      totalDeductions,
      takeHomeAnnual,
      takeHomeMonthly,
      deductionRate: Math.round(deductionRate * 10) / 10,
    });
  };

  const comparisonSalaries = [3000000, 4000000, 5000000, 6000000, 7000000, 8000000, 9000000, 10000000];

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/jp-salary-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/jp-salary-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; すべてのツール
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          給与手取り計算
        </h1>
        <p className="mb-6" style={{ color: "var(--muted)" }}>
          年収または月収から手取り額を計算します。社会保険料・所得税・住民税を自動計算。
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Calculator */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            給与情報を入力
          </h2>

          <div className="flex gap-4 mb-4 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="inputMode"
                checked={inputMode === "annual"}
                onChange={() => setInputMode("annual")}
                className="accent-[var(--primary)]"
              />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>年収で入力</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="inputMode"
                checked={inputMode === "monthly"}
                onChange={() => setInputMode("monthly")}
                className="accent-[var(--primary)]"
              />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>月収で入力</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                {inputMode === "annual" ? "年収（円）" : "月収（円）"}
              </label>
              <input
                type="number"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="input-field"
                placeholder={inputMode === "annual" ? "例: 5000000" : "例: 350000"}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                扶養人数
              </label>
              <select
                value={dependents}
                onChange={(e) => setDependents(e.target.value)}
                className="input-field"
              >
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n}人</option>
                ))}
              </select>
            </div>
          </div>

          {inputMode === "monthly" && (
            <div className="mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBonus}
                  onChange={(e) => setIncludeBonus(e.target.checked)}
                  className="accent-[var(--primary)]"
                />
                <span className="text-sm" style={{ color: "var(--foreground)" }}>ボーナスを含める</span>
              </label>
              {includeBonus && (
                <div className="mt-2">
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                    ボーナス（月収の何ヶ月分）
                  </label>
                  <input
                    type="number"
                    value={bonusMonths}
                    onChange={(e) => setBonusMonths(e.target.value)}
                    className="input-field w-32"
                    placeholder="2"
                    step="0.5"
                    min="0"
                  />
                </div>
              )}
            </div>
          )}

          <button onClick={calculate} className="btn-primary mt-6">
            手取りを計算
          </button>
        </div>

        {/* Results */}
        {result && (
          <>
            <div className="tool-card mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                計算結果
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>年収（額面）</p>
                  <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                    {fmt(result.annualIncome)}
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>手取り年収</p>
                  <p className="text-xl font-bold text-[var(--primary)]">
                    {fmt(result.takeHomeAnnual)}
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>手取り月収</p>
                  <p className="text-xl font-bold text-[var(--primary)]">
                    {fmt(result.takeHomeMonthly)}
                  </p>
                </div>
              </div>

              {/* Deduction Breakdown */}
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
                控除内訳
              </h3>
              <div className="space-y-2 mb-6">
                <div className="flex justify-between p-3 rounded border" style={{ color: "var(--foreground)" }}>
                  <span className="text-sm">健康保険（約5%）</span>
                  <span className="font-medium">{fmt(result.healthInsurance)}</span>
                </div>
                <div className="flex justify-between p-3 rounded border" style={{ color: "var(--foreground)" }}>
                  <span className="text-sm">厚生年金（約9.15%）</span>
                  <span className="font-medium">{fmt(result.employeePension)}</span>
                </div>
                <div className="flex justify-between p-3 rounded border" style={{ color: "var(--foreground)" }}>
                  <span className="text-sm">雇用保険（0.6%）</span>
                  <span className="font-medium">{fmt(result.employmentInsurance)}</span>
                </div>
                <div className="flex justify-between p-3 rounded border font-bold" style={{ color: "var(--foreground)" }}>
                  <span className="text-sm">社会保険料 小計</span>
                  <span>{fmt(result.totalSocialInsurance)}</span>
                </div>
                <div className="flex justify-between p-3 rounded border" style={{ color: "var(--foreground)" }}>
                  <span className="text-sm">所得税（復興特別所得税含む）</span>
                  <span className="font-medium">{fmt(result.incomeTax)}</span>
                </div>
                <div className="flex justify-between p-3 rounded border" style={{ color: "var(--foreground)" }}>
                  <span className="text-sm">住民税（約10%）</span>
                  <span className="font-medium">{fmt(result.residenceTax)}</span>
                </div>
                <div className="flex justify-between p-3 rounded border-2 border-red-300 font-bold" style={{ color: "var(--foreground)" }}>
                  <span>控除合計</span>
                  <span className="text-red-600">{fmt(result.totalDeductions)}</span>
                </div>
              </div>

              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  控除率（天引き率）
                </p>
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {result.deductionRate}%
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>
                  額面の約{(100 - result.deductionRate).toFixed(1)}%が手取りとなります
                </p>
              </div>
            </div>
          </>
        )}

        {/* Income Tax Brackets */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            所得税の税率表
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>課税所得</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>税率</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>控除額</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border p-2" style={{ color: "var(--foreground)" }}>195万円以下</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>5%</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>0円</td>
                </tr>
                <tr>
                  <td className="border p-2" style={{ color: "var(--foreground)" }}>195万〜330万円</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>10%</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>97,500円</td>
                </tr>
                <tr>
                  <td className="border p-2" style={{ color: "var(--foreground)" }}>330万〜695万円</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>20%</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>427,500円</td>
                </tr>
                <tr>
                  <td className="border p-2" style={{ color: "var(--foreground)" }}>695万〜900万円</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>23%</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>636,000円</td>
                </tr>
                <tr>
                  <td className="border p-2" style={{ color: "var(--foreground)" }}>900万〜1,800万円</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>33%</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>1,536,000円</td>
                </tr>
                <tr>
                  <td className="border p-2" style={{ color: "var(--foreground)" }}>1,800万〜4,000万円</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>40%</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>2,796,000円</td>
                </tr>
                <tr>
                  <td className="border p-2" style={{ color: "var(--foreground)" }}>4,000万円超</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>45%</td>
                  <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>4,796,000円</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
            ※ 上記に加え、復興特別所得税（所得税額の2.1%）が課されます
          </p>
        </div>

        {/* Comparison Table */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            年収別の手取り額一覧
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            ※ 扶養なし・ボーナスなしの概算値です
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>年収</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>社会保険料</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>所得税</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>住民税</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>手取り年収</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>手取り月収</th>
                </tr>
              </thead>
              <tbody>
                {comparisonSalaries.map((salary) => {
                  const hi = salary * 0.05;
                  const ep = salary * 0.0915;
                  const ei = salary * 0.006;
                  const totalSI = hi + ep + ei;
                  const incDed = getIncomeDeduction(salary);
                  const taxable = Math.max(0, salary - totalSI - incDed - 480000);
                  const tax = calculateIncomeTax(taxable) * 1.021;
                  const resTaxable = Math.max(0, salary - totalSI - incDed - 430000);
                  const resTax = resTaxable * 0.10 + 5000;
                  const takeHome = salary - totalSI - tax - resTax;
                  return (
                    <tr key={salary}>
                      <td className="border p-2 font-medium" style={{ color: "var(--foreground)" }}>
                        {(salary / 10000).toFixed(0)}万円
                      </td>
                      <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmt(totalSI)}
                      </td>
                      <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmt(tax)}
                      </td>
                      <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmt(resTax)}
                      </td>
                      <td className="border p-2 text-right font-medium text-[var(--primary)]">
                        {fmt(takeHome)}
                      </td>
                      <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>
                        {fmt(takeHome / 12)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>給与手取り計算ツールについて</h2>
          <p>
            この給与手取り計算ツールは、年収（額面給与）から手取り額を計算する無料のオンラインツールです。
            健康保険料、厚生年金保険料、雇用保険料の社会保険料に加え、所得税（復興特別所得税を含む）
            と住民税を自動計算し、実際に受け取れる手取り額を算出します。
            年収入力と月収入力の両方に対応しており、ボーナスの有無も考慮できます。
          </p>

          <h2>社会保険料の内訳</h2>
          <p>
            日本の会社員が負担する主な社会保険料は3種類あります。
            健康保険料は標準報酬月額の約10%ですが、労使折半のため従業員負担は約5%です。
            厚生年金保険料は標準報酬月額の18.3%で、こちらも労使折半のため従業員負担は約9.15%です。
            雇用保険料は2024年度の一般事業で0.6%です。
            これら3つの社会保険料を合計すると、給与の約14.75%が社会保険料として天引きされます。
          </p>

          <h2>所得税の計算方法</h2>
          <p>
            所得税は、給与収入から給与所得控除、基礎控除（48万円）、社会保険料控除、
            扶養控除などを差し引いた「課税所得」に対して課されます。
            税率は累進課税方式で、課税所得に応じて5%から45%の7段階に分かれています。
            さらに、2037年まで復興特別所得税として所得税額の2.1%が上乗せされます。
            扶養家族がいる場合は、扶養控除（1人あたり38万円）が適用され、
            課税所得が減少するため、所得税が軽減されます。
          </p>

          <h2>住民税について</h2>
          <p>
            住民税は、前年の所得に基づいて計算され、翌年6月から翌々年5月にかけて
            毎月の給与から天引き（特別徴収）されます。税率は所得割が一律10%
            （道府県民税4% + 市町村民税6%）で、均等割として年間約5,000円が加算されます。
            住民税の計算方法は所得税と似ていますが、基礎控除額が43万円と所得税より低い点や、
            人的控除額が若干異なる点に注意が必要です。
          </p>

          <h2>年収と手取りの目安</h2>
          <p>
            一般的に、年収に対する手取りの割合は概ね以下の通りです。
            年収300万円の場合は約78%（手取り約234万円）、年収500万円の場合は約77%（手取り約385万円）、
            年収700万円の場合は約74%（手取り約518万円）、年収1,000万円の場合は約71%
            （手取り約710万円）が目安です。年収が高くなるほど累進課税の影響で控除率が上がり、
            手取り割合は低下していきます。
          </p>

          <h2>ボーナスの手取り計算</h2>
          <p>
            ボーナス（賞与）にも社会保険料と所得税が課されます。
            健康保険料と厚生年金保険料は月額給与と同じ料率が適用されます。
            所得税は「賞与に対する源泉徴収税額の算出率の表」に基づいて計算されます。
            なお、住民税はボーナスから天引きされません。
            このツールでは月収入力時にボーナスの月数を指定することで、
            ボーナスを含めた年収での手取り計算が可能です。
          </p>

          <h2>手取りを増やすためのポイント</h2>
          <p>
            手取り額を増やすためには、各種控除を活用することが重要です。
            ふるさと納税は住民税の控除を受けながら返礼品を受け取れる制度です。
            iDeCo（個人型確定拠出年金）は掛金が全額所得控除の対象となります。
            生命保険料控除や地震保険料控除、医療費控除なども活用できます。
            また、住宅ローン控除（住宅借入金等特別控除）は所得税から直接控除されるため、
            大きな節税効果があります。これらの控除を上手に活用することで、
            実質的な手取り額を増やすことが可能です。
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
            name: META.title,
            description: META.description,
            url: `${SITE_URL}/tools/jp-salary-calculator`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            inLanguage: "ja",
            offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
          }),
        }}
      />
    </>
  );
}
