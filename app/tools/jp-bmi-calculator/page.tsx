"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "BMI計算 — 肥満度をチェック",
  description:
    "BMIと適正体重・美容体重・シンデレラ体重を計算。日本肥満学会（JASSO）の基準で肥満度を判定する無料オンラインツール。",
  keywords:
    "BMI計算, BMI 計算方法, 肥満度チェック, 適正体重計算, 標準体重 計算",
};

interface BmiResult {
  bmi: number;
  category: string;
  categoryColor: string;
  idealWeight: number;
  beautyWeight: number;
  cinderellaWeight: number;
  weightDiff: number;
}

function classifyBmi(bmi: number): { category: string; color: string } {
  if (bmi < 18.5) return { category: "低体重（やせ）", color: "#3b82f6" };
  if (bmi < 25) return { category: "普通体重", color: "#22c55e" };
  if (bmi < 30) return { category: "肥満（1度）", color: "#f59e0b" };
  if (bmi < 35) return { category: "肥満（2度）", color: "#f97316" };
  if (bmi < 40) return { category: "肥満（3度）", color: "#ef4444" };
  return { category: "肥満（4度）", color: "#dc2626" };
}

export default function JpBmiCalculatorPage() {
  const [weight, setWeight] = useState<string>("");
  const [height, setHeight] = useState<string>("");
  const [result, setResult] = useState<BmiResult | null>(null);

  const calculateBmi = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (!w || !h || w <= 0 || h <= 0) return;

    const heightM = h / 100;
    const bmi = w / (heightM * heightM);
    const { category, color } = classifyBmi(bmi);
    const idealWeight = heightM * heightM * 22;
    const beautyWeight = heightM * heightM * 20;
    const cinderellaWeight = heightM * heightM * 18;

    setResult({
      bmi: Math.round(bmi * 100) / 100,
      category,
      categoryColor: color,
      idealWeight: Math.round(idealWeight * 10) / 10,
      beautyWeight: Math.round(beautyWeight * 10) / 10,
      cinderellaWeight: Math.round(cinderellaWeight * 10) / 10,
      weightDiff: Math.round((w - idealWeight) * 10) / 10,
    });
  };

  const gaugePercent = result ? Math.min(Math.max((result.bmi / 50) * 100, 0), 100) : 0;

  const comparisonHeights = [150, 155, 160, 165, 170, 175, 180, 185];

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/jp-bmi-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/jp-bmi-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; すべてのツール
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          BMI計算
        </h1>
        <p className="mb-6" style={{ color: "var(--muted)" }}>
          体重と身長からBMI（ボディマス指数）を計算し、日本肥満学会の基準で肥満度を判定します。
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Calculator */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            BMIを計算する
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            計算式: BMI = 体重(kg) &divide; 身長(m)&sup2;
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                体重（kg）
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field"
                placeholder="例: 65"
                step="0.1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                身長（cm）
              </label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="input-field"
                placeholder="例: 170"
                step="0.1"
              />
            </div>
          </div>

          <button onClick={calculateBmi} className="btn-primary mt-6">
            計算する
          </button>
        </div>

        {/* Results */}
        {result && (
          <>
            <div className="tool-card mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                計算結果
              </h2>

              {/* BMI Gauge */}
              <div className="mb-6">
                <div className="relative h-8 rounded-full overflow-hidden" style={{ background: "linear-gradient(to right, #3b82f6, #22c55e, #f59e0b, #f97316, #ef4444, #dc2626)" }}>
                  <div
                    className="absolute top-0 w-1 h-full bg-white border-2 border-gray-800 rounded"
                    style={{ left: `${gaugePercent}%`, transform: "translateX(-50%)" }}
                  />
                </div>
                <div className="flex justify-between text-xs mt-1" style={{ color: "var(--muted)" }}>
                  <span>低体重</span>
                  <span>普通</span>
                  <span>肥満1度</span>
                  <span>肥満2度</span>
                  <span>肥満3度</span>
                  <span>肥満4度</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>あなたのBMI</p>
                  <p className="text-3xl font-bold" style={{ color: result.categoryColor }}>
                    {result.bmi}
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>判定</p>
                  <p className="text-2xl font-bold" style={{ color: result.categoryColor }}>
                    {result.category}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>適正体重（BMI 22）</p>
                  <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                    {result.idealWeight} kg
                  </p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {result.weightDiff > 0 ? `+${result.weightDiff}kg` : `${result.weightDiff}kg`}
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>美容体重（BMI 20）</p>
                  <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                    {result.beautyWeight} kg
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>シンデレラ体重（BMI 18）</p>
                  <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                    {result.cinderellaWeight} kg
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* JASSO Classification */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            日本肥満学会（JASSO）のBMI判定基準
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>BMI範囲</th>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>判定</th>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>WHO基準との違い</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="border p-2" style={{ color: "var(--foreground)" }}>18.5未満</td><td className="border p-2 text-blue-500 font-medium">低体重（やせ）</td><td className="border p-2" style={{ color: "var(--muted)" }}>同じ</td></tr>
                <tr><td className="border p-2" style={{ color: "var(--foreground)" }}>18.5〜24.9</td><td className="border p-2 text-green-500 font-medium">普通体重</td><td className="border p-2" style={{ color: "var(--muted)" }}>同じ</td></tr>
                <tr><td className="border p-2" style={{ color: "var(--foreground)" }}>25.0〜29.9</td><td className="border p-2 text-amber-500 font-medium">肥満（1度）</td><td className="border p-2" style={{ color: "var(--muted)" }}>WHOでは「過体重」</td></tr>
                <tr><td className="border p-2" style={{ color: "var(--foreground)" }}>30.0〜34.9</td><td className="border p-2 text-orange-500 font-medium">肥満（2度）</td><td className="border p-2" style={{ color: "var(--muted)" }}>WHOでは「肥満1度」</td></tr>
                <tr><td className="border p-2" style={{ color: "var(--foreground)" }}>35.0〜39.9</td><td className="border p-2 text-red-500 font-medium">肥満（3度）</td><td className="border p-2" style={{ color: "var(--muted)" }}>WHOでは「肥満2度」</td></tr>
                <tr><td className="border p-2" style={{ color: "var(--foreground)" }}>40.0以上</td><td className="border p-2 text-red-700 font-medium">肥満（4度）</td><td className="border p-2" style={{ color: "var(--muted)" }}>WHOでは「肥満3度」</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
            ※ 日本ではBMI 25以上を肥満と判定します（WHOはBMI 30以上）。これはアジア人の体質に合わせた基準です。
          </p>
        </div>

        {/* Comparison Table */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            身長別の各体重一覧表
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>身長</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>適正体重</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>美容体重</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>シンデレラ体重</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>肥満ライン</th>
                </tr>
              </thead>
              <tbody>
                {comparisonHeights.map((h) => {
                  const hm = h / 100;
                  return (
                    <tr key={h}>
                      <td className="border p-2 font-medium" style={{ color: "var(--foreground)" }}>{h} cm</td>
                      <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>{(hm * hm * 22).toFixed(1)} kg</td>
                      <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>{(hm * hm * 20).toFixed(1)} kg</td>
                      <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>{(hm * hm * 18).toFixed(1)} kg</td>
                      <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>{(hm * hm * 25).toFixed(1)} kg</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Health Tips */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            健康的な体重管理のコツ
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="result-card">
              <p className="font-bold mb-1" style={{ color: "var(--foreground)" }}>🥗 バランスの良い食事</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                主食・主菜・副菜を揃えた食事を心がけましょう。野菜を先に食べると血糖値の急上昇を防げます。
              </p>
            </div>
            <div className="result-card">
              <p className="font-bold mb-1" style={{ color: "var(--foreground)" }}>🏃 適度な運動</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                週に150分以上の有酸素運動が推奨されています。ウォーキングやジョギングから始めましょう。
              </p>
            </div>
            <div className="result-card">
              <p className="font-bold mb-1" style={{ color: "var(--foreground)" }}>😴 十分な睡眠</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                睡眠不足は食欲を増進するホルモンを分泌させます。7〜8時間の睡眠を目指しましょう。
              </p>
            </div>
            <div className="result-card">
              <p className="font-bold mb-1" style={{ color: "var(--foreground)" }}>💧 水分補給</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                1日に約1.5〜2リットルの水分摂取を心がけましょう。食前の水分摂取は食べ過ぎ防止にも効果的です。
              </p>
            </div>
          </div>
        </div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>BMI計算ツールについて</h2>
          <p>
            BMI（Body Mass Index、ボディマス指数）は、体重と身長から算出される体格指数で、
            肥満や低体重の判定に国際的に用いられています。計算式は「体重(kg) &divide; 身長(m)の2乗」
            です。このツールでは、日本肥満学会（JASSO）の基準に基づいた判定を行います。
            日本の基準はWHO（世界保健機関）の基準とは異なり、BMI 25以上を肥満と判定します。
            これはアジア人が欧米人と比較して、同じBMIでも内臓脂肪が蓄積しやすく、
            生活習慣病のリスクが高まるためです。
          </p>

          <h2>適正体重・美容体重・シンデレラ体重とは</h2>
          <p>
            適正体重はBMI 22を基準とした体重で、統計的に最も病気になりにくい体重とされています。
            美容体重はBMI 20を基準とした体重で、見た目がスリムに見える体重の目安です。
            シンデレラ体重はBMI 18を基準とした体重で、モデルのような細さの目安ですが、
            健康面でのリスクが伴うため注意が必要です。BMI 18.5未満は「低体重」に分類され、
            栄養不足や骨粗しょう症、免疫力低下などのリスクがあります。
          </p>

          <h2>日本の肥満基準が厳しい理由</h2>
          <p>
            WHOの国際基準ではBMI 30以上を「肥満」としていますが、日本ではBMI 25以上で「肥満」
            と判定されます。これは、日本を含むアジア諸国の研究により、BMI 25以上で糖尿病、
            高血圧、脂質異常症などの生活習慣病のリスクが有意に上昇することが明らかになったためです。
            日本人は欧米人と比較してインスリン分泌能力が低く、軽度の肥満でも糖尿病を
            発症しやすい傾向があります。そのため、より厳しい基準で早期の予防・対策を促しています。
          </p>

          <h2>BMIの限界と注意点</h2>
          <p>
            BMIは簡便な指標ですが、体脂肪率を直接測定するものではありません。
            筋肉量が多いアスリートはBMIが高くなりがちですが、必ずしも肥満ではありません。
            逆に、BMIが正常範囲でも内臓脂肪が多い「隠れ肥満」の可能性もあります。
            より正確な体組成の評価には、体脂肪率の測定やウエスト周囲径の計測を
            併用することが推奨されています。メタボリックシンドロームの判定基準では、
            ウエスト周囲径（男性85cm以上、女性90cm以上）も重要な指標となっています。
          </p>

          <h2>健康的な体重管理のために</h2>
          <p>
            適正体重を維持するためには、バランスの良い食事と適度な運動が基本です。
            厚生労働省は「健康日本21」の中で、1日の歩数目標として男性9,000歩、
            女性8,500歩を推奨しています。急激なダイエットは筋肉量の低下やリバウンドを
            招くため、月に1〜2kg程度の緩やかな減量が推奨されています。
            定期的な健康診断を受け、BMIだけでなく血圧、血糖値、コレステロール値なども
            総合的にチェックすることが大切です。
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
            url: `${SITE_URL}/tools/jp-bmi-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            inLanguage: "ja",
            offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
          }),
        }}
      />
    </>
  );
}
