"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Prozentrechner — Prozent berechnen",
  description:
    "Kostenloser Prozentrechner — berechnen Sie Prozentwert, Prozentsatz, prozentuale Veränderung und Mehrwertsteuer (MwSt 19% und 7%).",
  keywords:
    "Prozentrechner, Prozent berechnen, Prozentsatz berechnen, Prozentwert berechnen, MwSt Rechner",
};

type Mode = "value" | "percentage" | "change" | "mwst";

function fmt(n: number): string {
  return n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function DEProzentrechnerPage() {
  const [mode, setMode] = useState<Mode>("value");

  // Mode 1: X% von Y
  const [percentOf, setPercentOf] = useState("25");
  const [baseValue, setBaseValue] = useState("200");

  // Mode 2: X ist wie viel % von Y
  const [partValue, setPartValue] = useState("50");
  const [wholeValue, setWholeValue] = useState("200");

  // Mode 3: Prozentuale Veränderung
  const [oldValue, setOldValue] = useState("100");
  const [newValue, setNewValue] = useState("125");

  // Mode 4: MwSt
  const [mwstAmount, setMwstAmount] = useState("119");
  const [mwstRate, setMwstRate] = useState<"19" | "7">("19");
  const [mwstDirection, setMwstDirection] = useState<"add" | "remove">("remove");

  const [result, setResult] = useState<string | null>(null);
  const [resultDetails, setResultDetails] = useState<string[]>([]);

  function calculate() {
    let res = "";
    const details: string[] = [];

    switch (mode) {
      case "value": {
        const p = parseFloat(percentOf);
        const b = parseFloat(baseValue);
        if (isNaN(p) || isNaN(b)) return;
        const val = (p / 100) * b;
        res = `${fmt(p)}% von ${fmt(b)} = ${fmt(val)}`;
        details.push(`Formel: Prozentwert = (Prozentsatz / 100) × Grundwert`);
        details.push(`${fmt(p)} / 100 × ${fmt(b)} = ${fmt(val)}`);
        break;
      }
      case "percentage": {
        const part = parseFloat(partValue);
        const whole = parseFloat(wholeValue);
        if (isNaN(part) || isNaN(whole) || whole === 0) return;
        const pct = (part / whole) * 100;
        res = `${fmt(part)} ist ${fmt(pct)}% von ${fmt(whole)}`;
        details.push(`Formel: Prozentsatz = (Anteil / Gesamtwert) × 100`);
        details.push(`(${fmt(part)} / ${fmt(whole)}) × 100 = ${fmt(pct)}%`);
        break;
      }
      case "change": {
        const oldV = parseFloat(oldValue);
        const newV = parseFloat(newValue);
        if (isNaN(oldV) || isNaN(newV) || oldV === 0) return;
        const change = ((newV - oldV) / oldV) * 100;
        const direction = change >= 0 ? "Zunahme" : "Abnahme";
        res = `Prozentuale Veränderung: ${change >= 0 ? "+" : ""}${fmt(change)}% (${direction})`;
        details.push(`Formel: Veränderung = ((Neuer Wert − Alter Wert) / Alter Wert) × 100`);
        details.push(
          `((${fmt(newV)} − ${fmt(oldV)}) / ${fmt(oldV)}) × 100 = ${change >= 0 ? "+" : ""}${fmt(change)}%`
        );
        details.push(`Differenz: ${fmt(newV - oldV)}`);
        break;
      }
      case "mwst": {
        const amount = parseFloat(mwstAmount);
        const rate = parseFloat(mwstRate);
        if (isNaN(amount) || amount <= 0) return;

        if (mwstDirection === "add") {
          const tax = amount * (rate / 100);
          const total = amount + tax;
          res = `Netto: ${fmt(amount)} € + MwSt ${fmt(tax)} € = Brutto: ${fmt(total)} €`;
          details.push(`Nettobetrag: ${fmt(amount)} €`);
          details.push(`MwSt (${rate}%): ${fmt(tax)} €`);
          details.push(`Bruttobetrag: ${fmt(total)} €`);
        } else {
          const net = amount / (1 + rate / 100);
          const tax = amount - net;
          res = `Brutto: ${fmt(amount)} € − MwSt ${fmt(tax)} € = Netto: ${fmt(net)} €`;
          details.push(`Bruttobetrag: ${fmt(amount)} €`);
          details.push(`MwSt (${rate}%): ${fmt(tax)} €`);
          details.push(`Nettobetrag: ${fmt(net)} €`);
        }
        break;
      }
    }

    setResult(res);
    setResultDetails(details);
  }

  const modes: { key: Mode; label: string }[] = [
    { key: "value", label: "Wie viel ist X% von Y?" },
    { key: "percentage", label: "X ist wie viel % von Y?" },
    { key: "change", label: "Prozentuale Veränderung" },
    { key: "mwst", label: "MwSt berechnen" },
  ];

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/de-prozentrechner`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/de-prozentrechner`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; Alle Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Prozentrechner
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Berechnen Sie Prozentwert, Prozentsatz, prozentuale Veränderung und
          Mehrwertsteuer schnell und einfach.
        </p>

        <div className="tool-card mb-8">
          {/* Modus-Auswahl */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6">
            {modes.map((m) => (
              <button
                key={m.key}
                onClick={() => { setMode(m.key); setResult(null); }}
                className={`px-3 py-2 rounded text-sm font-medium ${
                  mode === m.key
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--muted-bg)]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Eingabefelder nach Modus */}
          {mode === "value" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Prozentsatz (%)
                </label>
                <input
                  type="number"
                  value={percentOf}
                  onChange={(e) => setPercentOf(e.target.value)}
                  className="input-field"
                  placeholder="z. B. 25"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Grundwert
                </label>
                <input
                  type="number"
                  value={baseValue}
                  onChange={(e) => setBaseValue(e.target.value)}
                  className="input-field"
                  placeholder="z. B. 200"
                />
              </div>
            </div>
          )}

          {mode === "percentage" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Anteil (Zahl)
                </label>
                <input
                  type="number"
                  value={partValue}
                  onChange={(e) => setPartValue(e.target.value)}
                  className="input-field"
                  placeholder="z. B. 50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Gesamtwert
                </label>
                <input
                  type="number"
                  value={wholeValue}
                  onChange={(e) => setWholeValue(e.target.value)}
                  className="input-field"
                  placeholder="z. B. 200"
                />
              </div>
            </div>
          )}

          {mode === "change" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Alter Wert
                </label>
                <input
                  type="number"
                  value={oldValue}
                  onChange={(e) => setOldValue(e.target.value)}
                  className="input-field"
                  placeholder="z. B. 100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Neuer Wert
                </label>
                <input
                  type="number"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  className="input-field"
                  placeholder="z. B. 125"
                />
              </div>
            </div>
          )}

          {mode === "mwst" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Betrag (€)
                </label>
                <input
                  type="number"
                  value={mwstAmount}
                  onChange={(e) => setMwstAmount(e.target.value)}
                  className="input-field"
                  placeholder="z. B. 119"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  MwSt-Satz
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setMwstRate("19")}
                    className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                      mwstRate === "19"
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[var(--muted-bg)]"
                    }`}
                  >
                    19% (Standard)
                  </button>
                  <button
                    onClick={() => setMwstRate("7")}
                    className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                      mwstRate === "7"
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[var(--muted-bg)]"
                    }`}
                  >
                    7% (Ermäßigt)
                  </button>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                  Richtung
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setMwstDirection("add")}
                    className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                      mwstDirection === "add"
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[var(--muted-bg)]"
                    }`}
                  >
                    MwSt aufschlagen (Netto → Brutto)
                  </button>
                  <button
                    onClick={() => setMwstDirection("remove")}
                    className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                      mwstDirection === "remove"
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[var(--muted-bg)]"
                    }`}
                  >
                    MwSt herausrechnen (Brutto → Netto)
                  </button>
                </div>
              </div>
            </div>
          )}

          <button onClick={calculate} className="btn-primary mt-6">
            Berechnen
          </button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="result-card text-center mb-4">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Ergebnis</p>
              <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                {result}
              </p>
            </div>
            {resultDetails.length > 0 && (
              <div className="tool-card">
                <h3 className="font-bold mb-2" style={{ color: "var(--foreground)" }}>
                  Rechenweg
                </h3>
                {resultDetails.map((d, i) => (
                  <p key={i} className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                    {d}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="seo-content tool-card">
          <h2>Prozentrechner — Alles rund um die Prozentrechnung</h2>
          <p>
            Die Prozentrechnung ist eine der am häufigsten verwendeten mathematischen
            Operationen im Alltag. Ob beim Einkaufen, in der Schule, bei der Steuererklärung
            oder im Beruf — überall begegnen uns Prozentangaben. Unser kostenloser
            Prozentrechner hilft Ihnen, schnell und zuverlässig jeden Prozentwert,
            Prozentsatz oder prozentuale Veränderung zu berechnen.
          </p>

          <h2>Die drei Grundaufgaben der Prozentrechnung</h2>
          <p>
            Bei der Prozentrechnung gibt es drei Grundwerte: den Grundwert (G), den
            Prozentsatz (p) und den Prozentwert (W). Die drei Grundaufgaben lauten:
          </p>
          <ul>
            <li><strong>Prozentwert berechnen:</strong> W = G × p / 100 — z. B. „Was sind 25% von 200?"</li>
            <li><strong>Prozentsatz berechnen:</strong> p = W / G × 100 — z. B. „50 ist wie viel Prozent von 200?"</li>
            <li><strong>Grundwert berechnen:</strong> G = W / p × 100 — z. B. „25% sind 50 — wie groß ist der Grundwert?"</li>
          </ul>

          <h2>Prozentuale Veränderung berechnen</h2>
          <p>
            Die prozentuale Veränderung beschreibt, um wie viel Prozent sich ein Wert im
            Vergleich zu einem Ausgangswert verändert hat. Die Formel lautet: Veränderung =
            ((Neuer Wert − Alter Wert) / Alter Wert) × 100. Eine positive Veränderung
            bedeutet eine Zunahme, eine negative eine Abnahme. Diese Berechnung ist
            besonders nützlich bei Preisvergleichen, Gehaltserhöhungen oder
            Umsatzentwicklungen.
          </p>

          <h2>Mehrwertsteuer (MwSt) in Deutschland</h2>
          <p>
            In Deutschland gibt es zwei Mehrwertsteuersätze: den regulären Satz von 19% und
            den ermäßigten Satz von 7%. Der ermäßigte Satz gilt für Grundnahrungsmittel,
            Bücher, Zeitschriften und bestimmte andere Waren und Dienstleistungen. Um die
            MwSt aus einem Bruttobetrag herauszurechnen, teilt man den Bruttobetrag durch
            1,19 (bei 19%) bzw. 1,07 (bei 7%). Unser Prozentrechner bietet einen speziellen
            MwSt-Modus, der diese Berechnung automatisch durchführt und die Aufteilung in
            Nettobetrag und Steuerbetrag anzeigt.
          </p>

          <h2>Praktische Anwendungen im Alltag</h2>
          <p>
            Prozentrechnung begegnet uns überall: Rabatte im Einzelhandel (z. B. „30%
            Nachlass"), Zinsen bei Sparkonten und Krediten, Steuerberechnungen,
            Trinkgeldberechnung, Notenberechnung in der Schule oder Leistungssteigerungen
            im Sport. Mit unserem Prozentrechner können Sie all diese Berechnungen schnell
            und fehlerfrei durchführen — ganz ohne Taschenrechner oder Formelsammlung.
            Der Rechenweg wird dabei transparent angezeigt, sodass Sie die Berechnung
            jederzeit nachvollziehen können.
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
            name: "Prozentrechner — Prozent berechnen",
            description: META.description,
            url: `${SITE_URL}/tools/de-prozentrechner`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            inLanguage: "de",
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
          }),
        }}
      />
    </>
  );
}
