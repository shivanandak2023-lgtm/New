"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "年次有給休暇計算 — 有給日数を自動計算",
  description:
    "入社日から有給休暇の付与日数を自動計算。正社員・パートタイム対応。労働基準法に基づく年休計算ツール。",
  keywords:
    "有給休暇計算, 年休計算, 有給日数, 有給休暇付与日数, パート有給計算, 年次有給休暇",
};

/* ── Full-time entitlement per Labor Standards Act Art.39 ── */
const FULLTIME_TABLE: { months: number; label: string; days: number }[] = [
  { months: 6, label: "6ヶ月", days: 10 },
  { months: 18, label: "1年6ヶ月", days: 11 },
  { months: 30, label: "2年6ヶ月", days: 12 },
  { months: 42, label: "3年6ヶ月", days: 14 },
  { months: 54, label: "4年6ヶ月", days: 16 },
  { months: 66, label: "5年6ヶ月", days: 18 },
  { months: 78, label: "6年6ヶ月以上", days: 20 },
];

/* ── Part-time proportional leave table ── */
const PARTTIME_TABLE: Record<number, number[]> = {
  4: [7, 8, 9, 10, 12, 13, 15],
  3: [5, 6, 6, 8, 9, 10, 11],
  2: [3, 4, 4, 5, 6, 6, 7],
  1: [1, 2, 2, 2, 3, 3, 3],
};

/* ── Grant period thresholds in months ── */
const GRANT_THRESHOLDS = [6, 18, 30, 42, 54, 66, 78];

function getEntitledDays(
  monthsWorked: number,
  employmentType: "fulltime" | "parttime",
  workDaysPerWeek: number
): number {
  let tierIndex = -1;
  for (let i = GRANT_THRESHOLDS.length - 1; i >= 0; i--) {
    if (monthsWorked >= GRANT_THRESHOLDS[i]) {
      tierIndex = i;
      break;
    }
  }
  if (tierIndex === -1) return 0;
  if (employmentType === "fulltime") return FULLTIME_TABLE[tierIndex].days;
  return PARTTIME_TABLE[workDaysPerWeek]?.[tierIndex] ?? 0;
}

function getGrantDaysAtTier(
  tierIndex: number,
  employmentType: "fulltime" | "parttime",
  workDaysPerWeek: number
): number {
  if (tierIndex < 0 || tierIndex >= GRANT_THRESHOLDS.length) return 0;
  if (employmentType === "fulltime") return FULLTIME_TABLE[tierIndex].days;
  return PARTTIME_TABLE[workDaysPerWeek]?.[tierIndex] ?? 0;
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

function diffMonths(a: Date, b: Date): number {
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) + (b.getDate() >= a.getDate() ? 0 : -1);
}

function formatDate(d: Date): string {
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

interface GrantRecord {
  date: Date;
  tierIndex: number;
  granted: number;
  expired: number;
  balance: number;
  isCurrent: boolean;
  isFuture: boolean;
}

export default function JpPaidLeaveCalculatorPage() {
  const [hireDate, setHireDate] = useState("");
  const [employmentType, setEmploymentType] = useState<"fulltime" | "parttime">("fulltime");
  const [workDaysPerWeek, setWorkDaysPerWeek] = useState(4);
  const [usedDays, setUsedDays] = useState("");
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    setHireDate(`${y - 1}-${m}-${d}`);
  }, []);

  if (!today) return null;

  /* ── Calculation ── */
  const hireDateObj = hireDate ? new Date(hireDate + "T00:00:00") : null;
  const monthsWorked = hireDateObj ? diffMonths(hireDateObj, today) : 0;

  // Build grant history
  const grantHistory: GrantRecord[] = [];
  if (hireDateObj && monthsWorked >= 0) {
    for (let i = 0; i < GRANT_THRESHOLDS.length; i++) {
      const grantDate = addMonths(hireDateObj, GRANT_THRESHOLDS[i]);
      const expiryDate = addMonths(grantDate, 24); // 2-year expiration
      const granted = getGrantDaysAtTier(i, employmentType, workDaysPerWeek);
      const isFuture = grantDate > today;
      const isExpired = expiryDate <= today;
      grantHistory.push({
        date: grantDate,
        tierIndex: i,
        granted,
        expired: isExpired ? granted : 0,
        balance: isExpired ? 0 : granted,
        isCurrent: !isFuture && !isExpired,
        isFuture,
      });
    }
  }

  // Current entitled days (sum of non-expired, non-future grants)
  const currentBalance = grantHistory.reduce(
    (sum, g) => sum + (g.isCurrent ? g.balance : 0),
    0
  );

  // Current entitlement at this tier
  const currentEntitledDays = hireDateObj ? getEntitledDays(monthsWorked, employmentType, workDaysPerWeek) : 0;

  // Next grant
  const nextGrant = grantHistory.find((g) => g.isFuture);

  // Mandatory 5-day usage check
  const mandatoryUsageApplies = currentEntitledDays >= 10;

  // Usage rate
  const usedDaysNum = parseFloat(usedDays) || 0;
  const usageRate = currentEntitledDays > 0 ? Math.min(100, (usedDaysNum / currentEntitledDays) * 100) : 0;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/jp-paid-leave-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/jp-paid-leave-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; すべてのツール
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          年次有給休暇計算
        </h1>
        <p className="mb-6" style={{ color: "var(--muted)" }}>
          入社日から有給休暇の付与日数を自動計算します。正社員・パートタイム対応。労働基準法39条に基づく計算。
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── Calculator ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            有給休暇を計算
          </h2>

          {/* Employment type toggle */}
          <div className="flex gap-4 mb-4 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="employmentType"
                checked={employmentType === "fulltime"}
                onChange={() => setEmploymentType("fulltime")}
                className="accent-[var(--primary)]"
              />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>正社員（フルタイム）</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="employmentType"
                checked={employmentType === "parttime"}
                onChange={() => setEmploymentType("parttime")}
                className="accent-[var(--primary)]"
              />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>パートタイム</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                入社日
              </label>
              <input
                type="date"
                value={hireDate}
                onChange={(e) => setHireDate(e.target.value)}
                className="input-field"
              />
            </div>

            {employmentType === "parttime" && (
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  週の所定労働日数
                </label>
                <select
                  value={workDaysPerWeek}
                  onChange={(e) => setWorkDaysPerWeek(parseInt(e.target.value))}
                  className="input-field"
                >
                  <option value={4}>4日/週</option>
                  <option value={3}>3日/週</option>
                  <option value={2}>2日/週</option>
                  <option value={1}>1日/週</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* ── Results ── */}
        {hireDateObj && monthsWorked >= 0 && (
          <>
            <div className="tool-card mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                計算結果
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>勤続期間</p>
                  <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                    {Math.floor(monthsWorked / 12)}年{monthsWorked % 12}ヶ月
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>現在の有給日数（最新付与分）</p>
                  <p className="text-xl font-bold text-[var(--primary)]">
                    {currentEntitledDays}日
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>繰越含む残日数（最大）</p>
                  <p className="text-xl font-bold text-[var(--primary)]">
                    {currentBalance}日
                  </p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    ※未消化の場合の最大値
                  </p>
                </div>
              </div>

              {/* Next grant */}
              {nextGrant && (
                <div className="result-card mb-4">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>次回付与日</p>
                  <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                    {formatDate(nextGrant.date)}
                  </p>
                  <p className="text-sm" style={{ color: "var(--muted)" }}>
                    付与日数: <span className="font-bold text-[var(--primary)]">{nextGrant.granted}日</span>
                  </p>
                </div>
              )}

              {/* Mandatory 5-day usage */}
              <div className="p-4 rounded border mb-4" style={{ backgroundColor: mandatoryUsageApplies ? "rgba(239,68,68,0.06)" : "rgba(34,197,94,0.06)" }}>
                <p className="font-bold text-sm mb-1" style={{ color: "var(--foreground)" }}>
                  年5日の取得義務（2019年4月施行）
                </p>
                {mandatoryUsageApplies ? (
                  <p className="text-sm" style={{ color: "var(--foreground)" }}>
                    有給付与日数が10日以上のため、<span className="font-bold text-red-600">年5日以上の取得が義務</span>付けられています。
                    使用者は、付与日から1年以内に5日の有給休暇を取得させなければなりません。
                    違反した場合、労働者1人につき30万円以下の罰金が科される可能性があります。
                  </p>
                ) : (
                  <p className="text-sm" style={{ color: "var(--foreground)" }}>
                    現在の付与日数が10日未満のため、年5日の取得義務は適用されません。
                  </p>
                )}
              </div>

              {/* Expiration note */}
              <div className="p-4 rounded border mb-4" style={{ backgroundColor: "rgba(234,179,8,0.06)" }}>
                <p className="font-bold text-sm mb-1" style={{ color: "var(--foreground)" }}>
                  時効（有効期限）
                </p>
                <p className="text-sm" style={{ color: "var(--foreground)" }}>
                  有給休暇の請求権は、付与日から<span className="font-bold">2年間</span>で時効により消滅します（労働基準法第115条）。
                  未消化の有給休暇は翌年度に繰り越せますが、2年を超えると失効します。
                </p>
              </div>
            </div>

            {/* ── Grant history / Running balance ── */}
            <div className="tool-card mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                有給休暇の付与履歴と残日数推移
              </h2>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                ※全て未消化の場合の理論値です。実際の残日数は使用分を差し引いてください。
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr>
                      <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>付与日</th>
                      <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>勤続年数</th>
                      <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>付与日数</th>
                      <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>有効期限</th>
                      <th className="border p-2 text-center" style={{ color: "var(--foreground)" }}>状態</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grantHistory.map((g, i) => (
                      <tr key={i} style={{ opacity: g.expired > 0 ? 0.5 : 1 }}>
                        <td className="border p-2" style={{ color: "var(--foreground)" }}>
                          {formatDate(g.date)}
                        </td>
                        <td className="border p-2" style={{ color: "var(--foreground)" }}>
                          {FULLTIME_TABLE[i].label}
                        </td>
                        <td className="border p-2 text-right font-medium" style={{ color: "var(--foreground)" }}>
                          {g.granted}日
                        </td>
                        <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>
                          {formatDate(addMonths(g.date, 24))}
                        </td>
                        <td className="border p-2 text-center">
                          {g.isFuture ? (
                            <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">予定</span>
                          ) : g.expired > 0 ? (
                            <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-500">時効消滅</span>
                          ) : (
                            <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700">有効</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ── Usage rate calculator ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            有給取得率の計算
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            今年度に取得した有給日数を入力すると、取得率を計算します。
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                今年度の付与日数
              </label>
              <input
                type="number"
                value={currentEntitledDays}
                readOnly
                className="input-field bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                取得済み日数
              </label>
              <input
                type="number"
                value={usedDays}
                onChange={(e) => setUsedDays(e.target.value)}
                className="input-field"
                placeholder="例: 5"
                min="0"
                step="0.5"
              />
            </div>
          </div>
          {usedDaysNum > 0 && currentEntitledDays > 0 && (
            <div className="result-card">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>有給取得率</p>
              <p className="text-2xl font-bold text-[var(--primary)]">
                {usageRate.toFixed(1)}%
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                {usedDaysNum}日 / {currentEntitledDays}日
                {mandatoryUsageApplies && usedDaysNum < 5 && (
                  <span className="text-red-600 font-bold ml-2">
                    （注意: あと{(5 - usedDaysNum).toFixed(1)}日の取得が必要です）
                  </span>
                )}
              </p>
            </div>
          )}
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── Full-time entitlement table ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            有給付与日数一覧表（正社員・フルタイム）
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            労働基準法第39条に基づく、正社員（週5日以上勤務）の年次有給休暇付与日数
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>勤続年数</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>付与日数</th>
                </tr>
              </thead>
              <tbody>
                {FULLTIME_TABLE.map((row) => (
                  <tr key={row.months}>
                    <td className="border p-2" style={{ color: "var(--foreground)" }}>{row.label}</td>
                    <td className="border p-2 text-right font-bold text-[var(--primary)]">{row.days}日</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Part-time entitlement table ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            有給付与日数一覧表（パートタイム・比例付与）
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            週の所定労働日数が4日以下かつ年間所定労働日数が216日以下のパートタイム労働者の付与日数
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>週の労働日数</th>
                  {FULLTIME_TABLE.map((row) => (
                    <th key={row.months} className="border p-2 text-right" style={{ color: "var(--foreground)" }}>
                      {row.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[4, 3, 2, 1].map((days) => (
                  <tr key={days}>
                    <td className="border p-2 font-medium" style={{ color: "var(--foreground)" }}>{days}日/週</td>
                    {PARTTIME_TABLE[days].map((val, i) => (
                      <td key={i} className="border p-2 text-right font-bold text-[var(--primary)]">{val}日</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Important notes ── */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            有給休暇に関する重要なポイント
          </h2>

          <div className="space-y-4">
            <div className="p-4 rounded border">
              <h3 className="font-bold text-sm mb-2" style={{ color: "var(--foreground)" }}>
                年5日の取得義務（2019年4月施行）
              </h3>
              <p className="text-sm" style={{ color: "var(--foreground)" }}>
                2019年4月の労働基準法改正により、年10日以上の有給休暇が付与される全ての労働者に対して、
                使用者は付与日から1年以内に5日の有給休暇を確実に取得させることが義務付けられました。
                これは正社員だけでなく、管理監督者やパートタイム労働者にも適用されます。
                違反した場合は、労働者1人につき30万円以下の罰金が科されます。
              </p>
            </div>

            <div className="p-4 rounded border">
              <h3 className="font-bold text-sm mb-2" style={{ color: "var(--foreground)" }}>
                計画的付与（計画年休）
              </h3>
              <p className="text-sm" style={{ color: "var(--foreground)" }}>
                労使協定を締結することで、有給休暇のうち5日を超える部分について、
                会社が計画的に取得日を指定することができます。
                例えば、お盆や年末年始の一斉休業、ブリッジホリデー、個人別の付与方式などがあります。
                ただし、労働者が自由に使える5日間は必ず確保する必要があります。
              </p>
            </div>

            <div className="p-4 rounded border">
              <h3 className="font-bold text-sm mb-2" style={{ color: "var(--foreground)" }}>
                時間単位年休
              </h3>
              <p className="text-sm" style={{ color: "var(--foreground)" }}>
                労使協定を締結することで、年5日の範囲内で有給休暇を時間単位で取得できます。
                例えば、通院や子どもの学校行事など、1日休む必要がない場合に便利です。
                1時間単位で取得でき、1日の所定労働時間が8時間の場合、
                有給1日分は8時間の時間単位年休に相当します。
              </p>
            </div>

            <div className="p-4 rounded border">
              <h3 className="font-bold text-sm mb-2" style={{ color: "var(--foreground)" }}>
                半日単位の有給休暇
              </h3>
              <p className="text-sm" style={{ color: "var(--foreground)" }}>
                法律上の義務ではありませんが、労働者が希望し使用者が同意した場合、
                半日単位での有給休暇取得が可能です。午前半休・午後半休として利用されることが一般的です。
                なお、年5日の取得義務における取得日数には、半日単位の有給休暇は0.5日として算定されます。
              </p>
            </div>
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ── SEO content (400+ words in Japanese) ── */}
        <div className="seo-content tool-card">
          <h2>年次有給休暇とは</h2>
          <p>
            年次有給休暇（年休・有給）とは、労働基準法第39条に定められた労働者の権利です。
            一定期間継続して勤務し、全労働日の8割以上出勤した労働者に対して、
            賃金が支払われる休暇日を付与する制度です。
            正社員だけでなく、パートタイムやアルバイトなどの非正規雇用の労働者にも
            適用される重要な労働者の権利です。
          </p>

          <h2>付与条件（8割出勤要件）</h2>
          <p>
            有給休暇が付与されるためには、2つの条件を満たす必要があります。
            第一に、雇入れの日から6ヶ月間継続勤務していること。
            第二に、その期間の全労働日の8割以上出勤していること。
            この「8割出勤」の計算において、業務上の傷病による休業期間、
            育児休業期間、介護休業期間、産前産後休業期間は
            出勤したものとみなされます。また、有給休暇を取得した日も出勤日に含まれます。
          </p>

          <h2>労働基準法第39条の概要</h2>
          <p>
            労働基準法第39条は、年次有給休暇について詳細に規定しています。
            使用者は、雇入れの日から起算して6ヶ月間継続勤務し全労働日の8割以上出勤した労働者に対して、
            継続しまたは分割した10労働日の有給休暇を与えなければなりません。
            その後は1年ごとに付与日数が増加し、勤続6年6ヶ月以上で最大20日となります。
            この法定付与日数は最低基準であり、会社が法定を上回る日数を付与することは自由です。
            多くの大企業では、法定以上の有給休暇日数を就業規則で定めています。
          </p>

          <h2>パートタイム労働者の有給休暇（比例付与）</h2>
          <p>
            週の所定労働日数が4日以下かつ週の所定労働時間が30時間未満のパートタイム労働者には、
            所定労働日数に応じた比例付与が行われます。
            例えば、週3日勤務のパートタイム労働者の場合、入社6ヶ月後に5日、
            1年6ヶ月後に6日と段階的に増加していきます。
            週5日以上勤務するパートタイム労働者や、週の所定労働時間が30時間以上の場合は、
            正社員と同じ付与日数が適用されます。
          </p>

          <h2>2019年の法改正（年5日の取得義務化）</h2>
          <p>
            2019年4月1日に施行された改正労働基準法により、
            年10日以上の有給休暇が付与される労働者に対して、
            使用者は付与日から1年以内に5日の有給休暇を確実に取得させることが義務化されました。
            この改正は、日本の有給休暇取得率の低さ（当時約50%）を改善するために導入されました。
            使用者は「年次有給休暇管理簿」を作成し、3年間保存する義務も課されています。
            違反した場合は、対象となる労働者1人につき30万円以下の罰金が科される可能性があります。
          </p>

          <h2>有給休暇の時効と繰越</h2>
          <p>
            有給休暇の請求権は、労働基準法第115条に基づき、付与された日から2年間で時効により消滅します。
            つまり、当年度に使い切れなかった有給休暇は翌年度に繰り越すことができますが、
            2年を超えると失効します。例えば、今年度に10日付与され5日しか使用しなかった場合、
            残り5日は翌年度に繰り越されます。翌年度に新たに11日が付与されると、
            繰越分5日と合わせて最大16日の有給休暇が利用可能となります。
            計画的に取得していくことが重要です。
          </p>

          <h2>有給休暇取得時の賃金</h2>
          <p>
            有給休暇を取得した日の賃金については、次の3つの方法から会社が就業規則等で定めます。
            (1) 通常の賃金（所定労働時間働いた場合に支払われる賃金）、
            (2) 平均賃金（過去3ヶ月の賃金総額を総日数で割った金額）、
            (3) 健康保険法の標準報酬日額に相当する金額（労使協定が必要）。
            多くの企業では(1)の通常賃金が採用されています。
            どの方法を採用するかは就業規則で確認しましょう。
          </p>

          <h2>このツールの使い方</h2>
          <p>
            このツールは、入社日と雇用形態を入力するだけで、
            労働基準法に基づく年次有給休暇の付与日数を自動計算します。
            正社員の方は入社日を入力するだけで計算できます。
            パートタイムの方は、週の所定労働日数も選択してください。
            計算結果には、現在の有給日数、次回の付与日と日数、
            繰越を含む残日数の最大値、年5日の取得義務の該当有無が表示されます。
            また、有給取得率の計算や、付与日数の一覧表も確認できます。
            ただし、会社独自の制度（法定以上の付与日数や入社時付与など）がある場合は、
            就業規則や人事担当者にご確認ください。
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
            url: `${SITE_URL}/tools/jp-paid-leave-calculator`,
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
