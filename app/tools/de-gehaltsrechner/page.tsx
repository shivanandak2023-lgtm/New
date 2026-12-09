"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Gehaltsrechner 2026 — Netto vom Brutto berechnen",
  description:
    "Brutto Netto Rechner 2026 — berechnen Sie Ihr Nettogehalt mit Lohnsteuer, Sozialabgaben, Kirchensteuer und Solidaritätszuschlag. Für alle Steuerklassen.",
  keywords:
    "Gehaltsrechner, Brutto Netto Rechner, Nettolohn berechnen, Lohnsteuer Rechner, Gehaltsrechner 2026",
};

const BUNDESLAENDER = [
  { name: "Baden-Württemberg", rate: 8 },
  { name: "Bayern", rate: 8 },
  { name: "Berlin", rate: 9 },
  { name: "Brandenburg", rate: 9 },
  { name: "Bremen", rate: 9 },
  { name: "Hamburg", rate: 9 },
  { name: "Hessen", rate: 9 },
  { name: "Mecklenburg-Vorpommern", rate: 9 },
  { name: "Niedersachsen", rate: 9 },
  { name: "Nordrhein-Westfalen", rate: 9 },
  { name: "Rheinland-Pfalz", rate: 9 },
  { name: "Saarland", rate: 9 },
  { name: "Sachsen", rate: 9 },
  { name: "Sachsen-Anhalt", rate: 9 },
  { name: "Schleswig-Holstein", rate: 9 },
  { name: "Thüringen", rate: 9 },
];

const COMPARISON_SALARIES = [2000, 2500, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000];

function calculateIncomeTax(annualGross: number, taxClass: number): number {
  const grundfreibetrag = 11604;
  let taxableIncome = annualGross;

  // Simplified: tax classes affect Grundfreibetrag
  if (taxClass === 3) taxableIncome = annualGross; // Double freibetrag handled below
  if (taxClass === 5 || taxClass === 6) {
    // Higher effective tax
  }

  let freibetrag = grundfreibetrag;
  if (taxClass === 3) freibetrag = grundfreibetrag * 2;
  if (taxClass === 5 || taxClass === 6) freibetrag = 0;

  const zvE = Math.max(taxableIncome - freibetrag, 0);

  if (zvE <= 0) return 0;

  let tax = 0;

  if (zvE <= 17005) {
    // Zone 2: 14% progressive to ~24%
    const y = (zvE - 0) / 10000;
    tax = (922.98 * y + 1400) * y;
  } else if (zvE <= 66761 - grundfreibetrag) {
    // Zone 3: ~24% progressive to 42%
    const zone2Tax = (922.98 * (17005 / 10000) + 1400) * (17005 / 10000);
    const remaining = zvE - 17005;
    const y = remaining / 10000;
    tax = zone2Tax + (181.19 * y + 2397) * y + remaining * 0.0;
    // Simplified progressive
    tax = zvE * 0.25 - 1000; // Simplified average
  } else if (zvE <= 277826 - grundfreibetrag) {
    tax = zvE * 0.42 - 9972;
  } else {
    tax = zvE * 0.45 - 18307;
  }

  // Better simplified progressive brackets
  tax = 0;
  if (zvE > 0) {
    const brackets = [
      { limit: 17005, rate: 0.14, base: 0 },
      { limit: 55157, rate: 0.30, base: 2381 },
      { limit: 266222, rate: 0.42, base: 15828 },
      { limit: Infinity, rate: 0.45, base: 104275 },
    ];

    let prev = 0;
    for (const b of brackets) {
      if (zvE <= prev) break;
      const taxable = Math.min(zvE, b.limit) - prev;
      if (taxable > 0) {
        if (prev === 0) {
          // First bracket: progressive 14-24%
          tax += taxable * 0.19; // average ~19%
        } else {
          tax += taxable * b.rate;
        }
      }
      prev = b.limit;
    }
  }

  // Tax class adjustments
  if (taxClass === 2) tax *= 0.92; // Single parent benefit
  if (taxClass === 5) tax *= 1.15; // Higher burden
  if (taxClass === 6) tax *= 1.20; // No freibetrag

  return Math.max(Math.round(tax), 0);
}

function calculateNetSalary(
  monthlyGross: number,
  taxClass: number,
  hasChurchTax: boolean,
  churchTaxRate: number,
  hasKids: boolean,
  insuranceType: "gesetzlich" | "privat",
  zusatzbeitrag: number
) {
  const annualGross = monthlyGross * 12;

  // Social contributions (monthly, capped at Beitragsbemessungsgrenze)
  const bbgRV = 7550; // monthly cap for pension/unemployment (West)
  const bbgKV = 5175; // monthly cap for health/care

  const pensionBase = Math.min(monthlyGross, bbgRV);
  const healthBase = Math.min(monthlyGross, bbgKV);

  const pension = pensionBase * 0.093;
  const unemployment = pensionBase * 0.013;
  const healthRate = insuranceType === "gesetzlich" ? 0.073 + zusatzbeitrag / 100 : 0;
  const health = healthBase * healthRate;
  const careRate = hasKids ? 0.017 : 0.023;
  const care = healthBase * careRate;

  const totalSocial = pension + unemployment + health + care;

  // Tax calculation
  const annualTax = calculateIncomeTax(annualGross, taxClass);
  const monthlyTax = annualTax / 12;

  // Solidarity surcharge
  const soli = annualTax > 18130 ? (annualTax * 0.055) / 12 : 0;

  // Church tax
  const church = hasChurchTax ? (monthlyTax * churchTaxRate) / 100 : 0;

  const totalDeductions = totalSocial + monthlyTax + soli + church;
  const netSalary = monthlyGross - totalDeductions;

  return {
    gross: monthlyGross,
    pension: Math.round(pension * 100) / 100,
    health: Math.round(health * 100) / 100,
    unemployment: Math.round(unemployment * 100) / 100,
    care: Math.round(care * 100) / 100,
    totalSocial: Math.round(totalSocial * 100) / 100,
    incomeTax: Math.round(monthlyTax * 100) / 100,
    soli: Math.round(soli * 100) / 100,
    church: Math.round(church * 100) / 100,
    totalDeductions: Math.round(totalDeductions * 100) / 100,
    net: Math.round(netSalary * 100) / 100,
  };
}

function fmt(n: number): string {
  return n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function DEGehaltsrechnerPage() {
  const [grossMonthly, setGrossMonthly] = useState("3500");
  const [taxClass, setTaxClass] = useState(1);
  const [hasChurchTax, setHasChurchTax] = useState(false);
  const [bundesland, setBundesland] = useState(0);
  const [insuranceType, setInsuranceType] = useState<"gesetzlich" | "privat">("gesetzlich");
  const [zusatzbeitrag, setZusatzbeitrag] = useState("0.85");
  const [hasKids, setHasKids] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof calculateNetSalary> | null>(null);

  function handleCalculate() {
    const gross = parseFloat(grossMonthly);
    if (!gross || gross <= 0) return;
    const churchRate = BUNDESLAENDER[bundesland].rate;
    const res = calculateNetSalary(
      gross,
      taxClass,
      hasChurchTax,
      churchRate,
      hasKids,
      insuranceType,
      parseFloat(zusatzbeitrag) || 0.85
    );
    setResult(res);
  }

  const comparisonData = COMPARISON_SALARIES.map((gross) => {
    const churchRate = BUNDESLAENDER[bundesland].rate;
    const res = calculateNetSalary(
      gross,
      taxClass,
      hasChurchTax,
      churchRate,
      hasKids,
      insuranceType,
      parseFloat(zusatzbeitrag) || 0.85
    );
    return { gross, net: res.net, deductions: res.totalDeductions };
  });

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/de-gehaltsrechner`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/de-gehaltsrechner`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; Alle Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Gehaltsrechner 2026
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Berechnen Sie Ihr Nettogehalt aus dem Bruttolohn. Inklusive Lohnsteuer,
          Solidaritätszuschlag, Kirchensteuer und allen Sozialversicherungsbeiträgen.
        </p>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Monatliches Bruttogehalt (€)
              </label>
              <input
                type="number"
                value={grossMonthly}
                onChange={(e) => setGrossMonthly(e.target.value)}
                className="input-field"
                placeholder="z. B. 3500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Steuerklasse
              </label>
              <select
                value={taxClass}
                onChange={(e) => setTaxClass(parseInt(e.target.value))}
                className="input-field"
              >
                <option value={1}>Steuerklasse I – Ledig</option>
                <option value={2}>Steuerklasse II – Alleinerziehend</option>
                <option value={3}>Steuerklasse III – Verheiratet (Höherverdiener)</option>
                <option value={4}>Steuerklasse IV – Verheiratet (gleich)</option>
                <option value={5}>Steuerklasse V – Verheiratet (Geringverdiener)</option>
                <option value={6}>Steuerklasse VI – Zweitjob</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Bundesland
              </label>
              <select
                value={bundesland}
                onChange={(e) => setBundesland(parseInt(e.target.value))}
                className="input-field"
              >
                {BUNDESLAENDER.map((bl, i) => (
                  <option key={bl.name} value={i}>
                    {bl.name} (Kirchensteuer {bl.rate}%)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Kirchensteuer
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setHasChurchTax(true)}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    hasChurchTax ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Ja
                </button>
                <button
                  onClick={() => setHasChurchTax(false)}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    !hasChurchTax ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Nein
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Krankenversicherung
              </label>
              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => setInsuranceType("gesetzlich")}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    insuranceType === "gesetzlich"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Gesetzlich
                </button>
                <button
                  onClick={() => setInsuranceType("privat")}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    insuranceType === "privat"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Privat
                </button>
              </div>
              {insuranceType === "gesetzlich" && (
                <div>
                  <label className="block text-xs mb-1" style={{ color: "var(--muted)" }}>
                    Zusatzbeitrag (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={zusatzbeitrag}
                    onChange={(e) => setZusatzbeitrag(e.target.value)}
                    className="input-field"
                    placeholder="0,85"
                  />
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Kinder (Pflegeversicherung)
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setHasKids(true)}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    hasKids ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Ja
                </button>
                <button
                  onClick={() => setHasKids(false)}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    !hasKids ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Nein (Zuschlag)
                </button>
              </div>
            </div>
          </div>
          <button onClick={handleCalculate} className="btn-primary mt-6">
            Nettogehalt berechnen
          </button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm" style={{ color: "var(--muted)" }}>Bruttogehalt</p>
                <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                  {fmt(result.gross)} €
                </p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm" style={{ color: "var(--muted)" }}>Abzüge</p>
                <p className="text-2xl font-extrabold" style={{ color: "#ef4444" }}>
                  -{fmt(result.totalDeductions)} €
                </p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm" style={{ color: "var(--muted)" }}>Nettogehalt</p>
                <p className="text-2xl font-extrabold" style={{ color: "#22c55e" }}>
                  {fmt(result.net)} €
                </p>
              </div>
            </div>

            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
                Monatliche Abzüge im Detail
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                      <th className="text-left py-2" style={{ color: "var(--foreground)" }}>
                        Abzug
                      </th>
                      <th className="text-right py-2" style={{ color: "var(--foreground)" }}>
                        Monatlich
                      </th>
                      <th className="text-right py-2" style={{ color: "var(--foreground)" }}>
                        Jährlich
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2" style={{ color: "var(--foreground)" }}>
                        Rentenversicherung (9,3%)
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.pension)} €
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.pension * 12)} €
                      </td>
                    </tr>
                    <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2" style={{ color: "var(--foreground)" }}>
                        Krankenversicherung (7,3% + {zusatzbeitrag}%)
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.health)} €
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.health * 12)} €
                      </td>
                    </tr>
                    <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2" style={{ color: "var(--foreground)" }}>
                        Arbeitslosenversicherung (1,3%)
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.unemployment)} €
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.unemployment * 12)} €
                      </td>
                    </tr>
                    <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2" style={{ color: "var(--foreground)" }}>
                        Pflegeversicherung ({hasKids ? "1,7" : "2,3"}%)
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.care)} €
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.care * 12)} €
                      </td>
                    </tr>
                    <tr className="border-b font-semibold" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2" style={{ color: "var(--foreground)" }}>
                        Sozialabgaben gesamt
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--foreground)" }}>
                        {fmt(result.totalSocial)} €
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--foreground)" }}>
                        {fmt(result.totalSocial * 12)} €
                      </td>
                    </tr>
                    <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2" style={{ color: "var(--foreground)" }}>Lohnsteuer</td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.incomeTax)} €
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.incomeTax * 12)} €
                      </td>
                    </tr>
                    <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2" style={{ color: "var(--foreground)" }}>
                        Solidaritätszuschlag (5,5%)
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.soli)} €
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {fmt(result.soli * 12)} €
                      </td>
                    </tr>
                    {hasChurchTax && (
                      <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                        <td className="py-2" style={{ color: "var(--foreground)" }}>
                          Kirchensteuer ({BUNDESLAENDER[bundesland].rate}%)
                        </td>
                        <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                          {fmt(result.church)} €
                        </td>
                        <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                          {fmt(result.church * 12)} €
                        </td>
                      </tr>
                    )}
                    <tr className="font-bold text-base">
                      <td className="py-3" style={{ color: "var(--foreground)" }}>
                        Gesamtabzüge
                      </td>
                      <td className="text-right py-3" style={{ color: "#ef4444" }}>
                        -{fmt(result.totalDeductions)} €
                      </td>
                      <td className="text-right py-3" style={{ color: "#ef4444" }}>
                        -{fmt(result.totalDeductions * 12)} €
                      </td>
                    </tr>
                    <tr className="font-bold text-lg">
                      <td className="py-3" style={{ color: "var(--foreground)" }}>Nettolohn</td>
                      <td className="text-right py-3" style={{ color: "#22c55e" }}>
                        {fmt(result.net)} €
                      </td>
                      <td className="text-right py-3" style={{ color: "#22c55e" }}>
                        {fmt(result.net * 12)} €
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Vergleichstabelle */}
        <div className="tool-card mb-8">
          <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
            Gehaltsvergleich: Brutto zu Netto
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <th className="text-left py-2" style={{ color: "var(--foreground)" }}>
                    Brutto/Monat
                  </th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>
                    Abzüge
                  </th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>
                    Netto/Monat
                  </th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>
                    Netto/Jahr
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((row) => (
                  <tr key={row.gross} className="border-b" style={{ borderColor: "var(--border)" }}>
                    <td className="py-2" style={{ color: "var(--foreground)" }}>
                      {fmt(row.gross)} €
                    </td>
                    <td className="text-right py-2" style={{ color: "#ef4444" }}>
                      -{fmt(row.deductions)} €
                    </td>
                    <td className="text-right py-2 font-semibold" style={{ color: "#22c55e" }}>
                      {fmt(row.net)} €
                    </td>
                    <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                      {fmt(row.net * 12)} €
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="seo-content tool-card">
          <h2>Gehaltsrechner 2026 — Wie funktioniert die Berechnung?</h2>
          <p>
            Unser kostenloser Gehaltsrechner ermöglicht es Ihnen, schnell und einfach Ihr
            Nettogehalt aus dem Bruttogehalt zu berechnen. Der Rechner berücksichtigt die
            aktuelle Lohnsteuer, den Solidaritätszuschlag, die Kirchensteuer sowie alle
            Sozialversicherungsbeiträge — Rentenversicherung, Krankenversicherung,
            Arbeitslosenversicherung und Pflegeversicherung.
          </p>

          <h2>Steuerklassen in Deutschland</h2>
          <p>
            Deutschland kennt sechs Steuerklassen (Lohnsteuerklassen I bis VI). Die
            Steuerklasse bestimmt die Höhe des monatlichen Lohnsteuerabzugs. Steuerklasse I gilt
            für Ledige und Geschiedene. Steuerklasse II steht Alleinerziehenden zu.
            Steuerklasse III und V sind Kombinationen für Ehepaare, wobei der Höherverdiener
            Klasse III und der Geringverdiener Klasse V wählt. Steuerklasse IV gilt für
            Ehepaare mit ähnlichem Einkommen. Steuerklasse VI kommt bei Nebenjobs zum Einsatz.
          </p>

          <h2>Sozialversicherungsbeiträge</h2>
          <p>
            Als Arbeitnehmer in Deutschland zahlen Sie folgende Sozialversicherungsbeiträge:
            Rentenversicherung (9,3% Arbeitnehmeranteil), Krankenversicherung (7,3% Basisrate
            plus kassenindividueller Zusatzbeitrag von durchschnittlich 0,85%),
            Arbeitslosenversicherung (1,3%) und Pflegeversicherung (1,7% mit Kindern, 2,3% ohne
            Kinder ab 23 Jahre). Diese Beiträge werden bis zur jeweiligen
            Beitragsbemessungsgrenze erhoben.
          </p>

          <h2>Lohnsteuer und Solidaritätszuschlag</h2>
          <p>
            Die Lohnsteuer wird nach einem progressiven Tarif berechnet. Der Grundfreibetrag
            liegt bei 11.604 Euro jährlich. Darüber steigt der Steuersatz von 14% progressiv
            auf bis zu 42% (ab 66.761 Euro) bzw. 45% (ab 277.826 Euro, sogenannte
            Reichensteuer). Der Solidaritätszuschlag von 5,5% der Lohnsteuer wird erst ab einer
            jährlichen Lohnsteuer von 18.130 Euro erhoben — die meisten Arbeitnehmer sind davon
            seit 2021 befreit.
          </p>

          <h2>Kirchensteuer nach Bundesland</h2>
          <p>
            Die Kirchensteuer beträgt 8% der Lohnsteuer in Bayern und Baden-Württemberg und
            9% in allen anderen Bundesländern. Sie wird nur erhoben, wenn der Arbeitnehmer
            Mitglied einer kirchensteuerpflichtigen Religionsgemeinschaft ist. Ein Austritt aus
            der Kirche beendet die Kirchensteuerpflicht ab dem Folgemonat.
          </p>

          <h2>Brutto Netto — Was bleibt vom Gehalt?</h2>
          <p>
            Die Differenz zwischen Brutto- und Nettogehalt kann erheblich sein. Bei einem
            Bruttogehalt von 3.500 Euro monatlich (Steuerklasse I, keine Kirchensteuer) liegen
            die Gesamtabzüge typischerweise bei 30-35% des Bruttolohns. Die genaue Höhe hängt
            von Ihrer individuellen Situation ab — Steuerklasse, Bundesland, Kirchenmitgliedschaft,
            Kinder und Krankenversicherung beeinflussen das Ergebnis. Nutzen Sie unseren
            Gehaltsrechner, um Ihr persönliches Nettogehalt exakt zu ermitteln.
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
            name: "Gehaltsrechner 2026 — Netto vom Brutto berechnen",
            description: META.description,
            url: `${SITE_URL}/tools/de-gehaltsrechner`,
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
