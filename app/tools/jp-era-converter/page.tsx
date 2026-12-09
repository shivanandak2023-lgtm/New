"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "和暦西暦変換ツール — 令和・平成・昭和・大正",
  description:
    "和暦と西暦を簡単に相互変換。令和・平成・昭和・大正・明治に対応。年齢計算や早見表も搭載した無料オンラインツール。",
  keywords:
    "和暦変換, 西暦和暦変換, 令和何年, 平成何年, 昭和何年, 和暦西暦早見表",
};

interface Era {
  name: string;
  startYear: number;
  endYear: number;
}

const ERAS: Era[] = [
  { name: "令和", startYear: 2019, endYear: 9999 },
  { name: "平成", startYear: 1989, endYear: 2019 },
  { name: "昭和", startYear: 1926, endYear: 1989 },
  { name: "大正", startYear: 1912, endYear: 1926 },
  { name: "明治", startYear: 1868, endYear: 1912 },
];

function westernToEra(westernYear: number): { era: string; year: number }[] {
  const results: { era: string; year: number }[] = [];
  for (const era of ERAS) {
    if (westernYear >= era.startYear && westernYear <= era.endYear) {
      const eraYear = westernYear - era.startYear + 1;
      results.push({ era: era.name, year: eraYear });
    }
  }
  return results;
}

function eraToWestern(eraName: string, eraYear: number): number | null {
  const era = ERAS.find((e) => e.name === eraName);
  if (!era) return null;
  const western = era.startYear + eraYear - 1;
  if (western > era.endYear) return null;
  return western;
}

export default function JpEraConverterPage() {
  const [mode, setMode] = useState<"toEra" | "toWestern">("toEra");
  const [westernYear, setWesternYear] = useState<string>("2026");
  const [selectedEra, setSelectedEra] = useState<string>("令和");
  const [eraYear, setEraYear] = useState<string>("8");
  const [birthYear, setBirthYear] = useState<string>("");
  const [birthEra, setBirthEra] = useState<string>("平成");
  const [birthEraYear, setBirthEraYear] = useState<string>("");
  const [currentYear, setCurrentYear] = useState<number>(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const conversionResult =
    mode === "toEra"
      ? (() => {
          const y = parseInt(westernYear);
          if (isNaN(y) || y < 1868) return null;
          return { western: y, eras: westernToEra(y) };
        })()
      : (() => {
          const ey = parseInt(eraYear);
          if (isNaN(ey) || ey < 1) return null;
          const western = eraToWestern(selectedEra, ey);
          if (!western) return null;
          return { western, eras: westernToEra(western) };
        })();

  const ageResult = (() => {
    if (birthYear) {
      const by = parseInt(birthYear);
      if (isNaN(by) || by < 1868) return null;
      return currentYear - by;
    }
    if (birthEraYear) {
      const bey = parseInt(birthEraYear);
      if (isNaN(bey) || bey < 1) return null;
      const western = eraToWestern(birthEra, bey);
      if (!western) return null;
      return currentYear - western;
    }
    return null;
  })();

  const currentEras = westernToEra(currentYear);

  const referenceYears: number[] = [];
  for (let y = 1960; y <= currentYear; y++) {
    referenceYears.push(y);
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/jp-era-converter`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/jp-era-converter`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; すべてのツール
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          和暦西暦変換ツール
        </h1>
        <p className="mb-6" style={{ color: "var(--muted)" }}>
          和暦（令和・平成・昭和・大正・明治）と西暦を簡単に相互変換できます。
        </p>

        {/* Current Year Display */}
        <div className="result-card mb-6">
          <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
            今年は{currentEras.map((e) => `${e.era}${e.year}年`).join("・")}（{currentYear}年）です
          </p>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Conversion Tool */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            和暦西暦変換
          </h2>

          <div className="flex gap-4 mb-6 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="convMode"
                checked={mode === "toEra"}
                onChange={() => setMode("toEra")}
                className="accent-[var(--primary)]"
              />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>西暦 → 和暦</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="convMode"
                checked={mode === "toWestern"}
                onChange={() => setMode("toWestern")}
                className="accent-[var(--primary)]"
              />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>和暦 → 西暦</span>
            </label>
          </div>

          {mode === "toEra" ? (
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                西暦年
              </label>
              <input
                type="number"
                value={westernYear}
                onChange={(e) => setWesternYear(e.target.value)}
                className="input-field"
                placeholder="例: 2026"
                min={1868}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  元号
                </label>
                <select
                  value={selectedEra}
                  onChange={(e) => setSelectedEra(e.target.value)}
                  className="input-field"
                >
                  {ERAS.map((era) => (
                    <option key={era.name} value={era.name}>
                      {era.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  年
                </label>
                <input
                  type="number"
                  value={eraYear}
                  onChange={(e) => setEraYear(e.target.value)}
                  className="input-field"
                  placeholder="例: 8"
                  min={1}
                />
              </div>
            </div>
          )}

          {conversionResult && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="result-card">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  西暦
                </p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>
                  {conversionResult.western}年
                </p>
              </div>
              {conversionResult.eras.map((e) => (
                <div className="result-card" key={e.era}>
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                    {e.era}
                  </p>
                  <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>
                    {e.era}
                    {e.year === 1 ? "元" : e.year}年
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Age Calculator */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            年齢計算（生まれ年から）
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                西暦で入力
              </label>
              <input
                type="number"
                value={birthYear}
                onChange={(e) => {
                  setBirthYear(e.target.value);
                  setBirthEraYear("");
                }}
                className="input-field"
                placeholder="例: 1990"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                和暦で入力
              </label>
              <div className="flex gap-2">
                <select
                  value={birthEra}
                  onChange={(e) => setBirthEra(e.target.value)}
                  className="input-field"
                >
                  {ERAS.map((era) => (
                    <option key={era.name} value={era.name}>
                      {era.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={birthEraYear}
                  onChange={(e) => {
                    setBirthEraYear(e.target.value);
                    setBirthYear("");
                  }}
                  className="input-field"
                  placeholder="年"
                  min={1}
                />
              </div>
            </div>
          </div>
          {ageResult !== null && ageResult >= 0 && (
            <div className="result-card mt-4">
              <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                現在の年齢: {ageResult}歳（{currentYear}年時点）
              </p>
            </div>
          )}
        </div>

        {/* Common Uses */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            よく使われる場面
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="result-card">
              <p className="text-lg font-bold mb-1" style={{ color: "var(--foreground)" }}>📋 履歴書</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                学歴・職歴欄で和暦が必要になります。入学年や卒業年の変換に便利です。
              </p>
            </div>
            <div className="result-card">
              <p className="text-lg font-bold mb-1" style={{ color: "var(--foreground)" }}>📄 届出書類</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                役所への届出や申請書類には和暦の記入が求められることが多くあります。
              </p>
            </div>
            <div className="result-card">
              <p className="text-lg font-bold mb-1" style={{ color: "var(--foreground)" }}>🪪 免許証</p>
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                運転免許証の有効期限や交付日は和暦で記載されています。
              </p>
            </div>
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Reference Table */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            和暦西暦早見表（1960年〜{currentYear}年）
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>西暦</th>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>令和</th>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>平成</th>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>昭和</th>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>大正</th>
                </tr>
              </thead>
              <tbody>
                {referenceYears.map((y) => {
                  const eras = westernToEra(y);
                  const findEra = (name: string) => {
                    const e = eras.find((e) => e.era === name);
                    return e ? `${e.era}${e.year === 1 ? "元" : e.year}年` : "—";
                  };
                  return (
                    <tr key={y} className={y === currentYear ? "bg-blue-50 dark:bg-blue-900/20" : ""}>
                      <td className="border p-2 font-medium" style={{ color: "var(--foreground)" }}>{y}年</td>
                      <td className="border p-2" style={{ color: "var(--foreground)" }}>{findEra("令和")}</td>
                      <td className="border p-2" style={{ color: "var(--foreground)" }}>{findEra("平成")}</td>
                      <td className="border p-2" style={{ color: "var(--foreground)" }}>{findEra("昭和")}</td>
                      <td className="border p-2" style={{ color: "var(--foreground)" }}>{findEra("大正")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>和暦西暦変換ツールとは</h2>
          <p>
            和暦西暦変換ツールは、日本独自の元号（和暦）と西暦を相互に変換できる無料のオンラインツールです。
            令和、平成、昭和、大正、明治の5つの元号に対応しており、西暦から和暦への変換はもちろん、
            和暦から西暦への変換も瞬時に行えます。日常生活やビジネスシーンで必要となる年号の変換を
            簡単かつ正確に行うことができます。
          </p>

          <h2>対応する元号と期間</h2>
          <p>
            このツールは、明治（1868年〜1912年）、大正（1912年〜1926年）、昭和（1926年〜1989年）、
            平成（1989年〜2019年）、令和（2019年〜現在）の5つの近代元号に対応しています。
            それぞれの元号の開始年と終了年を正確に反映しており、元号が変わる年には両方の元号で
            表示されます。例えば、2019年は「平成31年」と「令和元年」の両方で表示されます。
          </p>

          <h2>和暦の使用場面</h2>
          <p>
            日本では公的な書類や日常生活の多くの場面で和暦が使用されています。
            履歴書（レジュメ）の学歴・職歴欄には和暦での記載が一般的です。
            市区町村への届出書類（婚姻届、出生届、転入届など）でも和暦が必要とされます。
            運転免許証の有効期限や交付日、パスポートの発行日なども和暦で記載されています。
            また、銀行口座の開設や保険の申込書類、不動産の契約書類でも和暦が使われることがあります。
          </p>

          <h2>年齢計算機能</h2>
          <p>
            このツールには年齢計算機能も搭載されています。生まれ年を西暦または和暦で入力すると、
            現在の年齢を自動的に計算して表示します。「昭和60年生まれは今何歳？」「平成5年生まれは
            何歳？」といった疑問に即座に答えることができます。就職活動や保険の手続き、
            各種申請書類の記入時に便利な機能です。
          </p>

          <h2>和暦西暦早見表の活用</h2>
          <p>
            ページ下部には1960年から現在までの和暦西暦早見表を掲載しています。
            この早見表では、各西暦年に対応する令和、平成、昭和、大正の年数を一覧で確認できます。
            複数の年号を一度に確認したい場合や、特定の期間の年号対応を調べたい場合に便利です。
            現在の年はハイライト表示されるため、すぐに見つけることができます。
          </p>

          <h2>令和の計算方法</h2>
          <p>
            令和の年数は、西暦から2018を引くことで簡単に求められます。例えば、
            2026年の場合は2026 - 2018 = 8で「令和8年」となります。逆に、令和の年数に
            2018を足すと西暦になります。令和8年であれば 8 + 2018 = 2026年です。
            同様に、平成は西暦から1988を引き、昭和は西暦から1925を引くことで求められます。
            このツールを使えば、こうした計算を自動的に行えます。
          </p>

          <h2>ビジネスでの和暦利用</h2>
          <p>
            日本のビジネスシーンでは、請求書、契約書、見積書などの公式文書に和暦が
            使用されることがあります。特に官公庁との取引や公的機関への提出書類では
            和暦が必須となるケースが多くあります。このツールを活用することで、
            ビジネス文書の作成時に正確な和暦表記を素早く確認できます。
            また、外国人のビジネスパーソンが日本の取引先とやり取りする際にも、
            和暦と西暦の変換ツールは欠かせない存在です。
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
            url: `${SITE_URL}/tools/jp-era-converter`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            inLanguage: "ja",
            offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
          }),
        }}
      />
    </>
  );
}
