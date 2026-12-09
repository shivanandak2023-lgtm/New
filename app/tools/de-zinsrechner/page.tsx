"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Zinsrechner — Zinseszins berechnen",
  description:
    "Kostenloser Zinsrechner mit Sparplan und Abgeltungssteuer. Berechnen Sie Endkapital, Zinsertrag und Netto-Rendite mit jährlicher Übersicht.",
  keywords:
    "Zinsrechner, Zinseszins Rechner, Sparrechner, Zinseszins berechnen, Geldanlage Rechner",
};

function fmt(n: number): string {
  return n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

interface YearRow {
  year: number;
  deposits: number;
  interest: number;
  tax: number;
  balance: number;
}

function calculateInterest(
  initial: number,
  monthly: number,
  rate: number,
  years: number,
  applyTax: boolean,
  taxFreeAllowance: number
): { rows: YearRow[]; totalDeposits: number; totalInterest: number; totalTax: number; finalBalance: number } {
  const rows: YearRow[] = [];
  let balance = initial;
  let totalDeposits = initial;
  let totalInterest = 0;
  let totalTax = 0;
  const monthlyRate = rate / 100 / 12;

  for (let y = 1; y <= years; y++) {
    let yearInterest = 0;
    const yearDeposit = monthly * 12;

    for (let m = 0; m < 12; m++) {
      const interest = balance * monthlyRate;
      yearInterest += interest;
      balance += interest + monthly;
    }

    totalDeposits += yearDeposit;

    let yearTax = 0;
    if (applyTax) {
      const taxableInterest = Math.max(yearInterest - taxFreeAllowance, 0);
      yearTax = taxableInterest * 0.26375; // 25% + 5.5% Soli
      balance -= yearTax;
    }

    totalInterest += yearInterest;
    totalTax += yearTax;

    rows.push({
      year: y,
      deposits: totalDeposits,
      interest: yearInterest,
      tax: yearTax,
      balance: Math.round(balance * 100) / 100,
    });
  }

  return {
    rows,
    totalDeposits,
    totalInterest,
    totalTax,
    finalBalance: Math.round(balance * 100) / 100,
  };
}

export default function DEZinsrechnerPage() {
  const [initial, setInitial] = useState("10000");
  const [monthly, setMonthly] = useState("200");
  const [rate, setRate] = useState("5");
  const [years, setYears] = useState("10");
  const [applyTax, setApplyTax] = useState(true);
  const [allowanceType, setAllowanceType] = useState<"single" | "married">("single");
  const [result, setResult] = useState<ReturnType<typeof calculateInterest> | null>(null);

  function handleCalculate() {
    const i = parseFloat(initial) || 0;
    const m = parseFloat(monthly) || 0;
    const r = parseFloat(rate);
    const y = parseInt(years);
    if (r < 0 || y <= 0) return;

    const allowance = allowanceType === "single" ? 1000 : 2000;
    const res = calculateInterest(i, m, r, y, applyTax, allowance);
    setResult(res);
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/de-zinsrechner`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/de-zinsrechner`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; Alle Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Zinsrechner
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Berechnen Sie den Zinseszins auf Ihre Geldanlage mit optionalem Sparplan und
          Berücksichtigung der Abgeltungssteuer.
        </p>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Anfangskapital (€)
              </label>
              <input
                type="number"
                value={initial}
                onChange={(e) => setInitial(e.target.value)}
                className="input-field"
                placeholder="z. B. 10000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Monatliche Sparrate (€)
              </label>
              <input
                type="number"
                value={monthly}
                onChange={(e) => setMonthly(e.target.value)}
                className="input-field"
                placeholder="z. B. 200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Zinssatz (% p.a.)
              </label>
              <input
                type="number"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="input-field"
                placeholder="z. B. 5"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Laufzeit (Jahre)
              </label>
              <input
                type="number"
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className="input-field"
                placeholder="z. B. 10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Abgeltungssteuer (26,375%)
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setApplyTax(true)}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    applyTax ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Ja
                </button>
                <button
                  onClick={() => setApplyTax(false)}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    !applyTax ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Nein
                </button>
              </div>
            </div>
            {applyTax && (
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Sparerpauschbetrag
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setAllowanceType("single")}
                    className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                      allowanceType === "single"
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[var(--muted-bg)]"
                    }`}
                  >
                    Ledig (1.000 €)
                  </button>
                  <button
                    onClick={() => setAllowanceType("married")}
                    className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                      allowanceType === "married"
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[var(--muted-bg)]"
                    }`}
                  >
                    Verheiratet (2.000 €)
                  </button>
                </div>
              </div>
            )}
          </div>
          <button onClick={handleCalculate} className="btn-primary mt-6">
            Zinsen berechnen
          </button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-xs" style={{ color: "var(--muted)" }}>Endkapital</p>
                <p className="text-xl font-extrabold" style={{ color: "#22c55e" }}>
                  {fmt(result.finalBalance)} €
                </p>
              </div>
              <div className="result-card text-center">
                <p className="text-xs" style={{ color: "var(--muted)" }}>Einzahlungen</p>
                <p className="text-xl font-extrabold" style={{ color: "var(--foreground)" }}>
                  {fmt(result.totalDeposits)} €
                </p>
              </div>
              <div className="result-card text-center">
                <p className="text-xs" style={{ color: "var(--muted)" }}>Zinserträge</p>
                <p className="text-xl font-extrabold" style={{ color: "#3b82f6" }}>
                  {fmt(result.totalInterest)} €
                </p>
              </div>
              <div className="result-card text-center">
                <p className="text-xs" style={{ color: "var(--muted)" }}>Steuer</p>
                <p className="text-xl font-extrabold" style={{ color: "#ef4444" }}>
                  {fmt(result.totalTax)} €
                </p>
              </div>
            </div>

            {/* Visuelle Leiste */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
                Zusammensetzung des Endkapitals
              </h3>
              <div className="flex h-6 rounded-full overflow-hidden mb-2">
                <div
                  style={{
                    width: `${(result.totalDeposits / result.finalBalance) * 100}%`,
                    background: "#6b7280",
                  }}
                />
                <div
                  style={{
                    width: `${((result.totalInterest - result.totalTax) / result.finalBalance) * 100}%`,
                    background: "#22c55e",
                  }}
                />
              </div>
              <div className="flex justify-between text-xs" style={{ color: "var(--muted)" }}>
                <span>Einzahlungen: {fmt(result.totalDeposits)} €</span>
                <span>Nettozinsen: {fmt(result.totalInterest - result.totalTax)} €</span>
              </div>
            </div>

            {/* Jahr-für-Jahr-Tabelle */}
            <div className="tool-card">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
                Jährliche Übersicht
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                      <th className="text-left py-2" style={{ color: "var(--foreground)" }}>Jahr</th>
                      <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Einzahlungen</th>
                      <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Zinsen</th>
                      {applyTax && (
                        <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Steuer</th>
                      )}
                      <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Kontostand</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row) => (
                      <tr key={row.year} className="border-b" style={{ borderColor: "var(--border)" }}>
                        <td className="py-2" style={{ color: "var(--foreground)" }}>{row.year}</td>
                        <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                          {fmt(row.deposits)} €
                        </td>
                        <td className="text-right py-2" style={{ color: "#22c55e" }}>
                          +{fmt(row.interest)} €
                        </td>
                        {applyTax && (
                          <td className="text-right py-2" style={{ color: "#ef4444" }}>
                            -{fmt(row.tax)} €
                          </td>
                        )}
                        <td className="text-right py-2 font-semibold" style={{ color: "var(--foreground)" }}>
                          {fmt(row.balance)} €
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="seo-content tool-card">
          <h2>Was ist Zinseszins?</h2>
          <p>
            Zinseszins ist der Effekt, bei dem die erwirtschafteten Zinsen dem Kapital
            hinzugerechnet werden und in der nächsten Periode ebenfalls verzinst werden. Albert
            Einstein soll den Zinseszins als das achte Weltwunder bezeichnet haben — und
            tatsächlich ist der Zinseszinseffekt eines der mächtigsten Werkzeuge beim
            langfristigen Vermögensaufbau. Je länger die Laufzeit und je höher der Zinssatz,
            desto stärker wirkt der Zinseszinseffekt.
          </p>

          <h2>Die Zinseszins-Formel</h2>
          <p>
            Die grundlegende Formel lautet: <strong>Endkapital = Anfangskapital × (1 + Zinssatz)^Laufzeit</strong>.
            Bei monatlicher Einzahlung wird die Berechnung komplexer, da jede Sparrate
            unterschiedlich lange verzinst wird. Unser Zinsrechner berücksichtigt dies und
            berechnet die monatliche Zinseszinsberechnung exakt.
          </p>

          <h2>Abgeltungssteuer in Deutschland</h2>
          <p>
            In Deutschland unterliegen Kapitalerträge der Abgeltungssteuer. Der Steuersatz
            beträgt 25% plus 5,5% Solidaritätszuschlag — zusammen 26,375%. Hinzu kommt
            gegebenenfalls Kirchensteuer. Jeder Steuerpflichtige hat einen Sparerpauschbetrag
            von 1.000 Euro (Ledige) bzw. 2.000 Euro (Verheiratete), unter dem Kapitalerträge
            steuerfrei bleiben. Unser Zinsrechner berechnet die Steuerbelastung automatisch und
            zeigt Ihnen den Netto-Ertrag Ihrer Geldanlage.
          </p>

          <h2>Sparplan und regelmäßiges Sparen</h2>
          <p>
            Ein monatlicher Sparplan ist eine effektive Methode, um langfristig Vermögen
            aufzubauen. Durch regelmäßige Einzahlungen profitieren Sie vom
            Durchschnittskosteneffekt und dem Zinseszinseffekt. Bereits kleine monatliche
            Beträge können über 20 oder 30 Jahre zu einem beachtlichen Vermögen anwachsen.
            Nutzen Sie unseren Sparrechner, um zu sehen, wie sich verschiedene Sparraten
            und Zinssätze auf Ihr Endkapital auswirken.
          </p>

          <h2>Tipps für Ihre Geldanlage</h2>
          <p>
            Beim langfristigen Sparen spielen mehrere Faktoren eine Rolle: der Zinssatz, die
            Laufzeit, die Höhe der Einzahlungen und die steuerliche Behandlung. ETF-Sparpläne
            bieten historisch durchschnittliche Renditen von 7-8% pro Jahr. Tagesgeld- und
            Festgeldkonten bieten niedrigere, aber sichere Zinsen. Vergleichen Sie verschiedene
            Szenarien mit unserem Zinsrechner, um die optimale Strategie für Ihre
            finanzielle Situation zu finden. Denken Sie daran: Zeit ist beim Vermögensaufbau
            der wichtigste Faktor — je früher Sie anfangen zu sparen, desto stärker wirkt
            der Zinseszins zu Ihrem Vorteil.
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
            name: "Zinsrechner — Zinseszins berechnen",
            description: META.description,
            url: `${SITE_URL}/tools/de-zinsrechner`,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            inLanguage: "de",
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
          }),
        }}
      />
    </>
  );
}
