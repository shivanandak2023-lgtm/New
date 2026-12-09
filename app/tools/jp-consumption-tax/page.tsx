"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "消費税計算機 — 税込・税抜価格を計算",
  description:
    "消費税の税込・税抜価格を簡単計算。標準税率10%と軽減税率8%対応。複数品目の一括計算も可能な無料オンラインツール。",
  keywords:
    "消費税計算, 税込計算, 税抜計算, 消費税8%, 消費税10%, 内税計算",
};

interface BulkItem {
  id: number;
  name: string;
  price: string;
  rate: number;
}

const fmt = (n: number) => `\u00a5${n.toLocaleString("ja-JP")}`;

export default function JpConsumptionTaxPage() {
  const [amount, setAmount] = useState<string>("1000");
  const [taxRate, setTaxRate] = useState<number>(10);
  const [mode, setMode] = useState<"exclusive" | "inclusive">("exclusive");
  const [bulkItems, setBulkItems] = useState<BulkItem[]>([
    { id: 1, name: "", price: "", rate: 10 },
  ]);
  const [nextId, setNextId] = useState(2);

  const calculate = (amt: number, rate: number, calcMode: string) => {
    if (calcMode === "exclusive") {
      const priceWithoutTax = amt;
      const taxAmount = Math.floor(amt * rate / 100);
      const priceWithTax = priceWithoutTax + taxAmount;
      return { priceWithoutTax, taxAmount, priceWithTax };
    } else {
      const priceWithTax = amt;
      const priceWithoutTax = Math.ceil(amt / (1 + rate / 100));
      const taxAmount = priceWithTax - priceWithoutTax;
      return { priceWithoutTax, taxAmount, priceWithTax };
    }
  };

  const mainResult = (() => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return null;
    return calculate(amt, taxRate, mode);
  })();

  const bulkResult = (() => {
    let total8 = 0;
    let total10 = 0;
    let totalTax = 0;
    let totalWithTax = 0;

    const items = bulkItems
      .filter((item) => item.price && parseFloat(item.price) > 0)
      .map((item) => {
        const price = parseFloat(item.price);
        const tax = Math.floor(price * item.rate / 100);
        const withTax = price + tax;
        if (item.rate === 8) total8 += price;
        else total10 += price;
        totalTax += tax;
        totalWithTax += withTax;
        return { ...item, priceNum: price, tax, withTax };
      });

    if (items.length === 0) return null;
    return { items, total8, total10, totalTax, totalWithTax, totalWithoutTax: total8 + total10 };
  })();

  const addBulkItem = () => {
    setBulkItems([...bulkItems, { id: nextId, name: "", price: "", rate: 10 }]);
    setNextId(nextId + 1);
  };

  const removeBulkItem = (id: number) => {
    if (bulkItems.length <= 1) return;
    setBulkItems(bulkItems.filter((item) => item.id !== id));
  };

  const updateBulkItem = (id: number, field: string, value: string | number) => {
    setBulkItems(
      bulkItems.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const quickRef = [100, 500, 1000, 3000, 5000, 10000, 30000, 50000, 100000];

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/jp-consumption-tax`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/jp-consumption-tax`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; すべてのツール
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          消費税計算機
        </h1>
        <p className="mb-6" style={{ color: "var(--muted)" }}>
          税込・税抜価格を簡単に計算。標準税率10%と軽減税率8%に対応しています。
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Single Item Calculator */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            消費税計算
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                金額（円）
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="input-field"
                placeholder="金額を入力"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                消費税率
              </label>
              <select
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="input-field"
              >
                <option value={10}>標準税率（10%）</option>
                <option value={8}>軽減税率（8%）</option>
              </select>
              {taxRate === 8 && (
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  食品・非アルコール飲料に適用されます
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
              計算モード
            </label>
            <div className="flex gap-4 flex-wrap">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  checked={mode === "exclusive"}
                  onChange={() => setMode("exclusive")}
                  className="accent-[var(--primary)]"
                />
                <span className="text-sm" style={{ color: "var(--foreground)" }}>税抜 → 税込</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="mode"
                  checked={mode === "inclusive"}
                  onChange={() => setMode("inclusive")}
                  className="accent-[var(--primary)]"
                />
                <span className="text-sm" style={{ color: "var(--foreground)" }}>税込 → 税抜</span>
              </label>
            </div>
          </div>

          {mainResult && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>税抜価格</p>
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {fmt(mainResult.priceWithoutTax)}
                </p>
              </div>
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>消費税額</p>
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {fmt(mainResult.taxAmount)}
                </p>
              </div>
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>税込価格</p>
                <p className="text-xl font-bold text-[var(--primary)]">
                  {fmt(mainResult.priceWithTax)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bulk Calculator */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            複数品目一括計算
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            複数の商品をまとめて計算できます。8%と10%の混在にも対応。
          </p>

          {bulkItems.map((item, index) => (
            <div key={item.id} className="grid grid-cols-12 gap-2 mb-2 items-end">
              <div className="col-span-4">
                {index === 0 && (
                  <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>
                    品名
                  </label>
                )}
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateBulkItem(item.id, "name", e.target.value)}
                  className="input-field"
                  placeholder="品名"
                />
              </div>
              <div className="col-span-3">
                {index === 0 && (
                  <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>
                    税抜価格
                  </label>
                )}
                <input
                  type="number"
                  value={item.price}
                  onChange={(e) => updateBulkItem(item.id, "price", e.target.value)}
                  className="input-field"
                  placeholder="価格"
                />
              </div>
              <div className="col-span-3">
                {index === 0 && (
                  <label className="block text-xs font-medium mb-1" style={{ color: "var(--foreground)" }}>
                    税率
                  </label>
                )}
                <select
                  value={item.rate}
                  onChange={(e) => updateBulkItem(item.id, "rate", Number(e.target.value))}
                  className="input-field"
                >
                  <option value={10}>10%</option>
                  <option value={8}>8%</option>
                </select>
              </div>
              <div className="col-span-2">
                {index === 0 && <label className="block text-xs mb-1">&nbsp;</label>}
                <button
                  onClick={() => removeBulkItem(item.id)}
                  className="w-full px-2 py-2 text-sm border rounded hover:bg-red-50 text-red-500"
                  disabled={bulkItems.length <= 1}
                >
                  削除
                </button>
              </div>
            </div>
          ))}

          <button onClick={addBulkItem} className="btn-primary mt-4">
            + 品目を追加
          </button>

          {bulkResult && (
            <div className="mt-6 border-t pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>税抜合計</p>
                  <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                    {fmt(bulkResult.totalWithoutTax)}
                  </p>
                  {bulkResult.total8 > 0 && (
                    <p className="text-xs" style={{ color: "var(--muted)" }}>
                      8%対象: {fmt(bulkResult.total8)}
                    </p>
                  )}
                  {bulkResult.total10 > 0 && (
                    <p className="text-xs" style={{ color: "var(--muted)" }}>
                      10%対象: {fmt(bulkResult.total10)}
                    </p>
                  )}
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>消費税額合計</p>
                  <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                    {fmt(bulkResult.totalTax)}
                  </p>
                </div>
              </div>
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>税込合計</p>
                <p className="text-2xl font-bold text-[var(--primary)]">
                  {fmt(bulkResult.totalWithTax)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Quick Reference Table */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            消費税早見表
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>税抜価格</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>消費税（10%）</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>税込（10%）</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>消費税（8%）</th>
                  <th className="border p-2 text-right" style={{ color: "var(--foreground)" }}>税込（8%）</th>
                </tr>
              </thead>
              <tbody>
                {quickRef.map((price) => (
                  <tr key={price}>
                    <td className="border p-2 font-medium" style={{ color: "var(--foreground)" }}>{fmt(price)}</td>
                    <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>{fmt(Math.floor(price * 0.1))}</td>
                    <td className="border p-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmt(price + Math.floor(price * 0.1))}</td>
                    <td className="border p-2 text-right" style={{ color: "var(--foreground)" }}>{fmt(Math.floor(price * 0.08))}</td>
                    <td className="border p-2 text-right font-medium" style={{ color: "var(--foreground)" }}>{fmt(price + Math.floor(price * 0.08))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reduced Tax Rate Explanation */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            軽減税率（8%）の対象品目
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-bold mb-2" style={{ color: "var(--foreground)" }}>
                8%が適用されるもの
              </h3>
              <ul className="space-y-1 text-sm" style={{ color: "var(--foreground)" }}>
                <li>✅ 飲食料品（食品表示法に規定される食品）</li>
                <li>✅ テイクアウト・宅配の食事</li>
                <li>✅ 非アルコール飲料</li>
                <li>✅ 週2回以上発行の新聞（定期購読）</li>
                <li>✅ コンビニ・スーパーのお弁当（持ち帰り）</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-2" style={{ color: "var(--foreground)" }}>
                10%が適用されるもの
              </h3>
              <ul className="space-y-1 text-sm" style={{ color: "var(--foreground)" }}>
                <li>❌ 外食（レストラン・フードコート等で食事）</li>
                <li>❌ アルコール飲料（酒類）</li>
                <li>❌ 医薬品・医薬部外品</li>
                <li>❌ ケータリング・出張料理</li>
                <li>❌ 一般的な商品・サービス</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>消費税計算機について</h2>
          <p>
            この消費税計算機は、日本の消費税（標準税率10%および軽減税率8%）に対応した
            無料のオンライン計算ツールです。税抜価格から税込価格を計算する「税抜→税込」モード、
            税込価格から税抜価格を逆算する「税込→税抜」モードの2つの計算方式に対応しています。
            買い物やビジネスでの消費税計算に幅広くご利用いただけます。
          </p>

          <h2>消費税の仕組み</h2>
          <p>
            日本の消費税は、商品の販売やサービスの提供に対して課される間接税です。
            2019年10月1日の消費税率引き上げにより、標準税率は10%となりました。
            同時に、低所得者対策として食品や飲料（酒類を除く）および新聞の定期購読に
            対して軽減税率8%が導入されました。消費税は最終消費者が負担しますが、
            事業者が商品やサービスの価格に上乗せして徴収し、国に納付する仕組みです。
          </p>

          <h2>税込表示義務について</h2>
          <p>
            2021年4月1日より、消費者向けの価格表示は「総額表示」（税込価格の表示）が
            義務化されています。これにより、消費者は実際に支払う金額を一目で確認できるように
            なりました。ただし、事業者間取引（BtoB）では税抜価格での表示も認められています。
            この計算機を使えば、税抜価格と税込価格の変換が瞬時に行えるため、
            価格設定や見積書の作成に便利です。
          </p>

          <h2>軽減税率制度の詳細</h2>
          <p>
            軽減税率（8%）は、「飲食料品」と「新聞」に適用されます。
            飲食料品とは、食品表示法に規定される食品のことで、人の飲用または食用に供するものを指します。
            ただし、酒類は標準税率10%が適用されます。また、外食（レストランやフードコートでの食事）
            やケータリングサービスも10%の対象です。同じ商品でも、テイクアウトすれば8%、
            店内で食べれば10%と、利用形態によって税率が異なる場合があります。
          </p>

          <h2>ビジネスでの消費税計算</h2>
          <p>
            事業者にとって正確な消費税計算は経理処理の基本です。
            インボイス制度（適格請求書等保存方式）の導入により、請求書には消費税額を
            正確に記載する必要があります。この計算機の複数品目一括計算機能を使えば、
            8%と10%の税率が混在する取引でも、それぞれの税率ごとの合計額と
            消費税額を正確に算出できます。経理担当者の業務効率化にお役立てください。
          </p>

          <h2>消費税の計算方法</h2>
          <p>
            税抜価格から税込価格を求める場合は「税抜価格 × 1.10（または1.08）」で計算します。
            逆に、税込価格から税抜価格を求める場合は「税込価格 ÷ 1.10（または1.08）」で計算します。
            消費税額だけを求める場合は「税抜価格 × 0.10（または0.08）」です。
            この計算機では端数処理も自動的に行い、正確な金額を表示します。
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
            url: `${SITE_URL}/tools/jp-consumption-tax`,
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
