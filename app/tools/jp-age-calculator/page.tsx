"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "年齢計算 — 生年月日から年齢を計算",
  description:
    "生年月日から年齢を計算。和暦入力・干支・星座・厄年チェック・数え年にも対応した無料オンラインツール。",
  keywords:
    "年齢計算, 年齢早見表, 何歳 計算, 生年月日 年齢, 数え年 計算",
};

const ERAS = [
  { name: "令和", startYear: 2019 },
  { name: "平成", startYear: 1989 },
  { name: "昭和", startYear: 1926 },
  { name: "大正", startYear: 1912 },
];

const ETO_ANIMALS = ["子（ね）🐭", "丑（うし）🐮", "寅（とら）🐯", "卯（う）🐰", "辰（たつ）🐲", "巳（み）🐍", "午（うま）🐴", "未（ひつじ）🐑", "申（さる）🐵", "酉（とり）🐔", "戌（いぬ）🐶", "亥（い）🐗"];

const ZODIAC_SIGNS = [
  { name: "山羊座", start: [1, 1], end: [1, 19] },
  { name: "水瓶座", start: [1, 20], end: [2, 18] },
  { name: "魚座", start: [2, 19], end: [3, 20] },
  { name: "牡羊座", start: [3, 21], end: [4, 19] },
  { name: "牡牛座", start: [4, 20], end: [5, 20] },
  { name: "双子座", start: [5, 21], end: [6, 21] },
  { name: "蟹座", start: [6, 22], end: [7, 22] },
  { name: "獅子座", start: [7, 23], end: [8, 22] },
  { name: "乙女座", start: [8, 23], end: [9, 22] },
  { name: "天秤座", start: [9, 23], end: [10, 23] },
  { name: "蠍座", start: [10, 24], end: [11, 22] },
  { name: "射手座", start: [11, 23], end: [12, 21] },
  { name: "山羊座", start: [12, 22], end: [12, 31] },
];

function getZodiac(month: number, day: number): string {
  for (const sign of ZODIAC_SIGNS) {
    const [sm, sd] = sign.start;
    const [em, ed] = sign.end;
    if (
      (month === sm && day >= sd) ||
      (month === em && day <= ed)
    ) {
      return sign.name;
    }
  }
  return "山羊座";
}

function getEto(year: number): string {
  return ETO_ANIMALS[(year - 4) % 12];
}

interface AgeResult {
  years: number;
  months: number;
  days: number;
  kazoeAge: number;
  totalDays: number;
  totalHours: number;
  eto: string;
  zodiac: string;
  yakudoshi: string[];
  nextBirthdayDays: number;
  westernYear: number;
  eraDisplays: string[];
}

export default function JpAgeCalculatorPage() {
  const [inputMode, setInputMode] = useState<"western" | "era">("western");
  const [birthYear, setBirthYear] = useState<string>("");
  const [birthMonth, setBirthMonth] = useState<string>("1");
  const [birthDay, setBirthDay] = useState<string>("1");
  const [selectedEra, setSelectedEra] = useState<string>("平成");
  const [eraYear, setEraYear] = useState<string>("");
  const [result, setResult] = useState<AgeResult | null>(null);
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
  }, []);

  const calculateAge = () => {
    if (!today) return;

    let year: number;
    if (inputMode === "western") {
      year = parseInt(birthYear);
      if (isNaN(year)) return;
    } else {
      const ey = parseInt(eraYear);
      if (isNaN(ey)) return;
      const era = ERAS.find((e) => e.name === selectedEra);
      if (!era) return;
      year = era.startYear + ey - 1;
    }

    const month = parseInt(birthMonth);
    const day = parseInt(birthDay);
    if (isNaN(month) || isNaN(day) || month < 1 || month > 12 || day < 1 || day > 31) return;

    const birthDate = new Date(year, month - 1, day);
    if (birthDate > today) return;

    // Calculate age
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    let days = today.getDate() - birthDate.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    // Kazoe age
    const kazoeAge = years + (today.getMonth() >= 0 ? 1 : 1); // Always +1 from actual age in kazoe system
    const actualKazoe = years + 1 + (months > 0 || days > 0 ? 0 : 0);

    // Total days
    const diffTime = today.getTime() - birthDate.getTime();
    const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const totalHours = totalDays * 24;

    // Eto
    const eto = getEto(year);

    // Zodiac
    const zodiac = getZodiac(month, day);

    // Yakudoshi
    const yakudoshiAges: { men: number[]; women: number[] } = {
      men: [25, 42, 61],
      women: [19, 33, 37, 61],
    };
    const yakudoshiResults: string[] = [];
    for (const age of yakudoshiAges.men) {
      if (years === age) yakudoshiResults.push(`男性の厄年（${age}歳）に該当します`);
      if (years === age - 1) yakudoshiResults.push(`来年は男性の前厄（${age}歳の前年）です`);
      if (years === age + 1) yakudoshiResults.push(`今年は男性の後厄（${age}歳の翌年）です`);
    }
    for (const age of yakudoshiAges.women) {
      if (years === age) yakudoshiResults.push(`女性の厄年（${age}歳）に該当します`);
      if (years === age - 1) yakudoshiResults.push(`来年は女性の前厄（${age}歳の前年）です`);
      if (years === age + 1) yakudoshiResults.push(`今年は女性の後厄（${age}歳の翌年）です`);
    }

    // Next birthday
    let nextBirthday = new Date(today.getFullYear(), month - 1, day);
    if (nextBirthday <= today) {
      nextBirthday = new Date(today.getFullYear() + 1, month - 1, day);
    }
    const nextBirthdayDays = Math.ceil((nextBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    // Era displays
    const eraDisplays: string[] = [];
    for (const era of ERAS) {
      if (year >= era.startYear) {
        const eYear = year - era.startYear + 1;
        eraDisplays.push(`${era.name}${eYear === 1 ? "元" : eYear}年`);
      }
    }

    setResult({
      years,
      months,
      days,
      kazoeAge: actualKazoe,
      totalDays,
      totalHours,
      eto,
      zodiac,
      yakudoshi: yakudoshiResults,
      nextBirthdayDays,
      westernYear: year,
      eraDisplays,
    });
  };

  // Reference table
  const currentYear = today ? today.getFullYear() : 2026;
  const refYears: { year: number; era: string; age: number }[] = [];
  for (let y = currentYear; y >= currentYear - 80; y -= 5) {
    const eraStr: string[] = [];
    for (const era of ERAS) {
      if (y >= era.startYear) {
        const ey = y - era.startYear + 1;
        eraStr.push(`${era.name}${ey === 1 ? "元" : ey}年`);
        break;
      }
    }
    if (y < 1912) {
      eraStr.push(`明治${y - 1868 + 1}年`);
    }
    refYears.push({ year: y, era: eraStr[0] || "", age: currentYear - y });
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/jp-age-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/jp-age-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; すべてのツール
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          年齢計算
        </h1>
        <p className="mb-6" style={{ color: "var(--muted)" }}>
          生年月日から年齢を計算します。和暦入力・干支・厄年チェック・数え年にも対応。
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Calculator */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            生年月日を入力
          </h2>

          <div className="flex gap-4 mb-4 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="inputMode"
                checked={inputMode === "western"}
                onChange={() => setInputMode("western")}
                className="accent-[var(--primary)]"
              />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>西暦で入力</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="inputMode"
                checked={inputMode === "era"}
                onChange={() => setInputMode("era")}
                className="accent-[var(--primary)]"
              />
              <span className="text-sm" style={{ color: "var(--foreground)" }}>和暦で入力</span>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {inputMode === "western" ? (
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  年（西暦）
                </label>
                <input
                  type="number"
                  value={birthYear}
                  onChange={(e) => setBirthYear(e.target.value)}
                  className="input-field"
                  placeholder="1990"
                />
              </div>
            ) : (
              <>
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
                    placeholder="2"
                    min={1}
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                月
              </label>
              <select value={birthMonth} onChange={(e) => setBirthMonth(e.target.value)} className="input-field">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>{m}月</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                日
              </label>
              <select value={birthDay} onChange={(e) => setBirthDay(e.target.value)} className="input-field">
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>{d}日</option>
                ))}
              </select>
            </div>
          </div>

          <button onClick={calculateAge} className="btn-primary mt-6">
            年齢を計算
          </button>
        </div>

        {/* Results */}
        {result && (
          <>
            <div className="tool-card mb-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                計算結果
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>満年齢</p>
                  <p className="text-3xl font-bold text-[var(--primary)]">
                    {result.years}歳 {result.months}ヶ月 {result.days}日
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>数え年</p>
                  <p className="text-3xl font-bold" style={{ color: "var(--foreground)" }}>
                    {result.kazoeAge}歳
                  </p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    ※ 生まれた時を1歳とする日本の伝統的な数え方
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>生まれてから</p>
                  <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                    {result.totalDays.toLocaleString()}日
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>時間に換算</p>
                  <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                    {result.totalHours.toLocaleString()}時間
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>干支</p>
                  <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                    {result.eto}
                  </p>
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>星座</p>
                  <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                    {result.zodiac}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>生まれ年（和暦）</p>
                  {result.eraDisplays.map((e, i) => (
                    <p key={i} className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                      {e}
                    </p>
                  ))}
                </div>
                <div className="result-card">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>次の誕生日まで</p>
                  <p className="text-lg font-bold text-[var(--primary)]">
                    あと {result.nextBirthdayDays}日
                  </p>
                </div>
              </div>

              {/* Yakudoshi */}
              {result.yakudoshi.length > 0 && (
                <div className="result-card" style={{ borderColor: "#fca5a5", background: "#fef2f2" }}>
                  <p className="font-bold text-red-600 mb-2">⚠️ 厄年情報</p>
                  {result.yakudoshi.map((y, i) => (
                    <p key={i} className="text-sm text-red-700">{y}</p>
                  ))}
                </div>
              )}
              {result.yakudoshi.length === 0 && (
                <div className="result-card">
                  <p className="text-sm" style={{ color: "var(--muted)" }}>
                    ✅ 現在、厄年・前厄・後厄には該当しません
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                    厄年: 男性 25歳・42歳・61歳 / 女性 19歳・33歳・37歳・61歳
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {/* Age Reference Table */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
            年齢早見表
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>西暦</th>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>和暦</th>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>年齢（{currentYear}年時点）</th>
                  <th className="border p-2 text-left" style={{ color: "var(--foreground)" }}>干支</th>
                </tr>
              </thead>
              <tbody>
                {refYears.map((r) => (
                  <tr key={r.year}>
                    <td className="border p-2 font-medium" style={{ color: "var(--foreground)" }}>{r.year}年</td>
                    <td className="border p-2" style={{ color: "var(--foreground)" }}>{r.era}</td>
                    <td className="border p-2" style={{ color: "var(--foreground)" }}>{r.age}歳</td>
                    <td className="border p-2" style={{ color: "var(--foreground)" }}>{getEto(r.year)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>年齢計算ツールについて</h2>
          <p>
            この年齢計算ツールは、生年月日から正確な年齢を計算する無料のオンラインツールです。
            西暦入力はもちろん、和暦（令和・平成・昭和・大正）での入力にも対応しています。
            満年齢に加え、日本の伝統的な数え方である「数え年」も表示します。
            数え年は生まれた時点で1歳とし、その後は毎年元日に1歳加算する方式です。
            神社仏閣での厄除けや七五三など、日本の伝統行事では数え年が用いられることがあります。
          </p>

          <h2>干支（えと）について</h2>
          <p>
            干支は中国から伝わった12種類の動物で構成される周期的な紀年法です。
            子（ね・ねずみ）、丑（うし）、寅（とら）、卯（う・うさぎ）、辰（たつ・りゅう）、
            巳（み・へび）、午（うま）、未（ひつじ）、申（さる）、酉（とり）、戌（いぬ）、
            亥（い・いのしし）の12支で構成されています。自分の干支を知ることは、
            年賀状の作成や日常会話で話題になることがあります。
            このツールでは生年月日から自動的に干支を判定して表示します。
          </p>

          <h2>厄年（やくどし）について</h2>
          <p>
            厄年は、災いが多く降りかかるとされる年齢のことで、日本では古くから信じられている風習です。
            男性の厄年は25歳、42歳（大厄）、61歳、女性の厄年は19歳、33歳（大厄）、37歳、61歳
            とされています。厄年の前年を「前厄」、翌年を「後厄」と呼び、この3年間は特に注意が
            必要とされます。多くの人が厄年には神社仏閣で厄除け・厄払いの祈祷を受けます。
            このツールでは、現在の年齢が厄年・前厄・後厄に該当するかを自動でチェックします。
          </p>

          <h2>和暦の入力方法</h2>
          <p>
            和暦入力モードでは、元号（令和・平成・昭和・大正）を選択し、年・月・日を
            入力するだけで年齢を計算できます。例えば「平成2年3月15日生まれ」であれば、
            元号で「平成」を選び、年に「2」、月に「3」、日に「15」を入力します。
            履歴書や各種書類に記載された和暦の生年月日から、すぐに年齢を知ることができます。
          </p>

          <h2>星座について</h2>
          <p>
            西洋占星術に基づく12星座も表示されます。牡羊座（3/21-4/19）、牡牛座（4/20-5/20）、
            双子座（5/21-6/21）、蟹座（6/22-7/22）、獅子座（7/23-8/22）、乙女座（8/23-9/22）、
            天秤座（9/23-10/23）、蠍座（10/24-11/22）、射手座（11/23-12/21）、
            山羊座（12/22-1/19）、水瓶座（1/20-2/18）、魚座（2/19-3/20）の
            12種類で、生年月日から自動的に判定されます。
          </p>

          <h2>年齢早見表の活用</h2>
          <p>
            ページ下部には年齢早見表を掲載しています。主要な生まれ年について、
            西暦・和暦・現在の年齢・干支を一覧で確認できます。
            同窓会の案内や保険の手続き、年金の受給開始年齢の確認など、
            様々な場面で年齢を素早く確認したい時に便利です。
            特に複数の人の年齢を一度に確認したい場合に、この早見表が役立ちます。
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
            url: `${SITE_URL}/tools/jp-age-calculator`,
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
