"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Kfz-Steuer Rechner — Kraftfahrzeugsteuer berechnen",
  description:
    "Kfz-Steuer berechnen für Benzin, Diesel und Elektrofahrzeuge. Kostenloser Auto Steuer Rechner 2026 mit CO2-Komponente und Hubraum-Berechnung.",
  keywords:
    "Kfz-Steuer Rechner, Kfz-Steuer berechnen, Auto Steuer Rechner, Kfz-Steuer 2026, Kraftfahrzeugsteuer berechnen",
};

type Antriebsart = "benzin" | "diesel" | "elektro" | "hybrid";

interface KfzResult {
  hubraumSteuer: number;
  co2Steuer: number;
  jahresSteuer: number;
  monatlich: number;
  isExempt: boolean;
}

function calculateCO2Component(co2: number): number {
  if (co2 <= 95) return 0;
  let tax = 0;
  const above95 = Math.min(co2, 115) - 95;
  if (above95 > 0) tax += above95 * 2.0;

  const above115 = Math.min(co2, 135) - 115;
  if (above115 > 0) tax += above115 * 2.5;

  const above135 = Math.min(co2, 155) - 135;
  if (above135 > 0) tax += above135 * 3.0;

  const above155 = Math.min(co2, 175) - 155;
  if (above155 > 0) tax += above155 * 3.5;

  const above175 = co2 - 175;
  if (above175 > 0) tax += above175 * 4.0;

  return tax;
}

function calculateKfzSteuer(
  antrieb: Antriebsart,
  hubraum: number,
  co2: number
): KfzResult {
  if (antrieb === "elektro") {
    return {
      hubraumSteuer: 0,
      co2Steuer: 0,
      jahresSteuer: 0,
      monatlich: 0,
      isExempt: true,
    };
  }

  const hubraumRate = antrieb === "diesel" ? 9.5 : 2.0;
  const hubraumSteuer = Math.floor(hubraum / 100) * hubraumRate;

  const co2Steuer = calculateCO2Component(co2);

  const jahresSteuer = Math.round((hubraumSteuer + co2Steuer) * 100) / 100;
  const monatlich = Math.round((jahresSteuer / 12) * 100) / 100;

  return {
    hubraumSteuer: Math.round(hubraumSteuer * 100) / 100,
    co2Steuer: Math.round(co2Steuer * 100) / 100,
    jahresSteuer,
    monatlich,
    isExempt: false,
  };
}

function fmt(n: number): string {
  return n.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const POPULAR_CARS = [
  { name: "VW Golf 1.5 TSI", antrieb: "benzin" as Antriebsart, hubraum: 1498, co2: 130 },
  { name: "BMW 320i", antrieb: "benzin" as Antriebsart, hubraum: 1998, co2: 148 },
  { name: "Mercedes C 200", antrieb: "benzin" as Antriebsart, hubraum: 1496, co2: 143 },
  { name: "Tesla Model 3", antrieb: "elektro" as Antriebsart, hubraum: 0, co2: 0 },
  { name: "Audi A4 40 TFSI", antrieb: "benzin" as Antriebsart, hubraum: 1984, co2: 150 },
];

const COMPARISON_HUBRAUM = 1498;
const COMPARISON_CO2 = 130;

export default function DEKfzSteuerPage() {
  const [antrieb, setAntrieb] = useState<Antriebsart>("benzin");
  const [hubraum, setHubraum] = useState("1498");
  const [co2, setCo2] = useState("130");
  const [erstzulassung, setErstzulassung] = useState("2024-01");
  const [result, setResult] = useState<KfzResult | null>(null);

  function handleCalculate() {
    const h = parseInt(hubraum);
    const c = parseInt(co2);
    if (antrieb === "elektro") {
      setResult(calculateKfzSteuer("elektro", 0, 0));
      return;
    }
    if (!h || h <= 0) return;
    if (isNaN(c) || c < 0) return;
    setResult(calculateKfzSteuer(antrieb, h, c));
  }

  const comparisonBenzin = calculateKfzSteuer("benzin", COMPARISON_HUBRAUM, COMPARISON_CO2);
  const comparisonDiesel = calculateKfzSteuer("diesel", COMPARISON_HUBRAUM, COMPARISON_CO2);
  const comparisonElektro = calculateKfzSteuer("elektro", 0, 0);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/de-kfz-steuer`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; Alle Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Kfz-Steuer Rechner 2026
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Berechnen Sie Ihre Kraftfahrzeugsteuer (Kfz-Steuer) schnell und einfach.
          Geben Sie Antriebsart, Hubraum und CO2-Aussto&szlig; ein und erfahren Sie sofort
          Ihre j&auml;hrliche und monatliche Steuerbelastung.
        </p>

        {/* Calculator Form */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Erstzulassung
              </label>
              <input
                type="month"
                value={erstzulassung}
                onChange={(e) => setErstzulassung(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Antriebsart
              </label>
              <select
                value={antrieb}
                onChange={(e) => setAntrieb(e.target.value as Antriebsart)}
                className="input-field"
              >
                <option value="benzin">Benzin</option>
                <option value="diesel">Diesel</option>
                <option value="elektro">Elektro</option>
                <option value="hybrid">Hybrid (Benzin)</option>
              </select>
            </div>
            {antrieb !== "elektro" && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                    Hubraum (ccm)
                  </label>
                  <input
                    type="number"
                    value={hubraum}
                    onChange={(e) => setHubraum(e.target.value)}
                    className="input-field"
                    placeholder="z. B. 1498"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                    CO2-Aussto&szlig; (g/km)
                  </label>
                  <input
                    type="number"
                    value={co2}
                    onChange={(e) => setCo2(e.target.value)}
                    className="input-field"
                    placeholder="z. B. 130"
                    min="0"
                  />
                </div>
              </>
            )}
          </div>

          <button onClick={handleCalculate} className="btn-primary mt-6 w-full md:w-auto">
            Kfz-Steuer berechnen
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="tool-card mb-8">
            {result.isExempt ? (
              <div className="result-card text-center">
                <h2 className="text-xl font-bold mb-2" style={{ color: "var(--foreground)" }}>
                  Steuerfrei!
                </h2>
                <p className="text-lg" style={{ color: "#22c55e" }}>
                  Elektrofahrzeuge sind bis zum 31.12.2030 von der Kfz-Steuer befreit.
                </p>
                <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
                  Die Steuerbefreiung gilt f&uuml;r reine Elektrofahrzeuge mit Erstzulassung bis 31.12.2025.
                  Danach gelten reduzierte S&auml;tze.
                </p>
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
                  Ergebnis: Ihre Kfz-Steuer
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div className="result-card text-center">
                    <div className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                      J&auml;hrliche Kfz-Steuer
                    </div>
                    <div className="text-3xl font-bold" style={{ color: "var(--primary)" }}>
                      {fmt(result.jahresSteuer)} &euro;
                    </div>
                  </div>
                  <div className="result-card text-center">
                    <div className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                      Monatliche Belastung
                    </div>
                    <div className="text-3xl font-bold" style={{ color: "var(--foreground)" }}>
                      {fmt(result.monatlich)} &euro;
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                        <th className="text-left py-2" style={{ color: "var(--foreground)" }}>
                          Steuerkomponente
                        </th>
                        <th className="text-right py-2" style={{ color: "var(--foreground)" }}>
                          Betrag / Jahr
                        </th>
                        <th className="text-right py-2" style={{ color: "var(--foreground)" }}>
                          Betrag / Monat
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                        <td className="py-2" style={{ color: "var(--foreground)" }}>
                          Hubraum-Steuer ({antrieb === "diesel" ? "Diesel: 9,50 €" : "Benzin: 2,00 €"} je
                          angefangene 100 ccm)
                        </td>
                        <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                          {fmt(result.hubraumSteuer)} &euro;
                        </td>
                        <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                          {fmt(result.hubraumSteuer / 12)} &euro;
                        </td>
                      </tr>
                      <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                        <td className="py-2" style={{ color: "var(--foreground)" }}>
                          CO2-Komponente (ab 95 g/km, gestaffelt)
                        </td>
                        <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                          {fmt(result.co2Steuer)} &euro;
                        </td>
                        <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                          {fmt(result.co2Steuer / 12)} &euro;
                        </td>
                      </tr>
                      <tr className="font-bold text-base">
                        <td className="py-3" style={{ color: "var(--foreground)" }}>
                          Kfz-Steuer gesamt
                        </td>
                        <td className="text-right py-3" style={{ color: "var(--primary)" }}>
                          {fmt(result.jahresSteuer)} &euro;
                        </td>
                        <td className="text-right py-3" style={{ color: "var(--primary)" }}>
                          {fmt(result.monatlich)} &euro;
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CO2 Staffelung */}
        <div className="tool-card mb-8">
          <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
            CO2-Staffelung der Kfz-Steuer
          </h3>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            Die CO2-Komponente wird ab 95 g/km in Stufen berechnet. Je h&ouml;her der
            CO2-Aussto&szlig;, desto h&ouml;her der Steuersatz pro g/km.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <th className="text-left py-2" style={{ color: "var(--foreground)" }}>
                    CO2-Bereich (g/km)
                  </th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>
                    Steuersatz pro g/km
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2" style={{ color: "var(--foreground)" }}>0 &ndash; 95</td>
                  <td className="text-right py-2" style={{ color: "#22c55e" }}>Freibetrag (0,00 &euro;)</td>
                </tr>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2" style={{ color: "var(--foreground)" }}>96 &ndash; 115</td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>2,00 &euro;</td>
                </tr>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2" style={{ color: "var(--foreground)" }}>116 &ndash; 135</td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>2,50 &euro;</td>
                </tr>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2" style={{ color: "var(--foreground)" }}>136 &ndash; 155</td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>3,00 &euro;</td>
                </tr>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2" style={{ color: "var(--foreground)" }}>156 &ndash; 175</td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>3,50 &euro;</td>
                </tr>
                <tr>
                  <td className="py-2" style={{ color: "var(--foreground)" }}>ab 176</td>
                  <td className="text-right py-2" style={{ color: "#ef4444" }}>4,00 &euro;</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Beliebte Fahrzeuge */}
        <div className="tool-card mb-8">
          <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
            Kfz-Steuer f&uuml;r beliebte Fahrzeuge
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <th className="text-left py-2" style={{ color: "var(--foreground)" }}>Fahrzeug</th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Antrieb</th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Hubraum</th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>CO2</th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Steuer/Jahr</th>
                </tr>
              </thead>
              <tbody>
                {POPULAR_CARS.map((car) => {
                  const r = calculateKfzSteuer(car.antrieb, car.hubraum, car.co2);
                  return (
                    <tr key={car.name} className="border-b" style={{ borderColor: "var(--border)" }}>
                      <td className="py-2 font-medium" style={{ color: "var(--foreground)" }}>
                        {car.name}
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {car.antrieb === "elektro"
                          ? "Elektro"
                          : car.antrieb === "diesel"
                          ? "Diesel"
                          : "Benzin"}
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {car.hubraum > 0 ? `${car.hubraum} ccm` : "—"}
                      </td>
                      <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                        {car.co2 > 0 ? `${car.co2} g/km` : "—"}
                      </td>
                      <td className="text-right py-2 font-semibold" style={{ color: r.isExempt ? "#22c55e" : "var(--primary)" }}>
                        {r.isExempt ? "0,00 € (befreit)" : `${fmt(r.jahresSteuer)} €`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Vergleich: Benzin vs Diesel vs Elektro */}
        <div className="tool-card mb-8">
          <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
            Vergleich: Benzin vs. Diesel vs. Elektro
          </h3>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            Beispiel: {COMPARISON_HUBRAUM} ccm Hubraum, {COMPARISON_CO2} g/km CO2
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <th className="text-left py-2" style={{ color: "var(--foreground)" }}>Antriebsart</th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Hubraum-Steuer</th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>CO2-Steuer</th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Gesamt/Jahr</th>
                  <th className="text-right py-2" style={{ color: "var(--foreground)" }}>Gesamt/Monat</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2 font-medium" style={{ color: "var(--foreground)" }}>Benzin</td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                    {fmt(comparisonBenzin.hubraumSteuer)} &euro;
                  </td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                    {fmt(comparisonBenzin.co2Steuer)} &euro;
                  </td>
                  <td className="text-right py-2 font-semibold" style={{ color: "var(--primary)" }}>
                    {fmt(comparisonBenzin.jahresSteuer)} &euro;
                  </td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                    {fmt(comparisonBenzin.monatlich)} &euro;
                  </td>
                </tr>
                <tr className="border-b" style={{ borderColor: "var(--border)" }}>
                  <td className="py-2 font-medium" style={{ color: "var(--foreground)" }}>Diesel</td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                    {fmt(comparisonDiesel.hubraumSteuer)} &euro;
                  </td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                    {fmt(comparisonDiesel.co2Steuer)} &euro;
                  </td>
                  <td className="text-right py-2 font-semibold" style={{ color: "#ef4444" }}>
                    {fmt(comparisonDiesel.jahresSteuer)} &euro;
                  </td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                    {fmt(comparisonDiesel.monatlich)} &euro;
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-medium" style={{ color: "var(--foreground)" }}>Elektro</td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                    {fmt(comparisonElektro.hubraumSteuer)} &euro;
                  </td>
                  <td className="text-right py-2" style={{ color: "var(--muted)" }}>
                    {fmt(comparisonElektro.co2Steuer)} &euro;
                  </td>
                  <td className="text-right py-2 font-semibold" style={{ color: "#22c55e" }}>
                    0,00 &euro; (befreit)
                  </td>
                  <td className="text-right py-2" style={{ color: "#22c55e" }}>
                    0,00 &euro;
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Kfz-Steuer Rechner 2026 — So wird die Kraftfahrzeugsteuer berechnet</h2>
          <p>
            Die Kraftfahrzeugsteuer (Kfz-Steuer) ist eine j&auml;hrliche Steuer, die jeder
            Fahrzeughalter in Deutschland zahlen muss. Die H&ouml;he der Kfz-Steuer h&auml;ngt
            von mehreren Faktoren ab: der Antriebsart (Benzin, Diesel oder Elektro), dem Hubraum
            des Motors in Kubikzentimetern (ccm) sowie dem CO2-Aussto&szlig; in Gramm pro Kilometer
            (g/km). Unser kostenloser Kfz-Steuer Rechner berechnet Ihre Steuer in Sekundenschnelle.
          </p>

          <h2>Hubraum-Komponente der Kfz-Steuer</h2>
          <p>
            Die Hubraum-Komponente bildet die Grundlage der Kfz-Steuer. F&uuml;r Benzinfahrzeuge
            werden 2,00 Euro je angefangene 100 ccm Hubraum berechnet. Dieselfahrzeuge werden mit
            9,50 Euro je angefangene 100 ccm deutlich h&ouml;her besteuert. Dieser Unterschied
            spiegelt den h&ouml;heren Energiegehalt von Dieselkraftstoff wider und kompensiert die
            niedrigere Energiesteuer auf Diesel. Bei einem Benziner mit 1.498 ccm Hubraum betr&auml;gt
            die Hubraum-Steuer 28,00 Euro (14 &times; 2,00 Euro). Ein vergleichbarer Diesel zahlt
            133,00 Euro (14 &times; 9,50 Euro).
          </p>

          <h2>CO2-Komponente — gestaffelte Besteuerung</h2>
          <p>
            Seit 2021 wird die CO2-Komponente der Kfz-Steuer gestaffelt berechnet. Bis zu einem
            Freibetrag von 95 g/km f&auml;llt keine CO2-Steuer an. Dar&uuml;ber hinaus steigt der
            Steuersatz stufenweise: Von 96 bis 115 g/km werden 2,00 Euro pro g/km berechnet, von
            116 bis 135 g/km sind es 2,50 Euro, von 136 bis 155 g/km werden 3,00 Euro f&auml;llig,
            von 156 bis 175 g/km betr&auml;gt der Satz 3,50 Euro und ab 176 g/km werden 4,00 Euro
            pro g/km erhoben. Diese progressive Staffelung soll den Umstieg auf emissionsarme
            Fahrzeuge f&ouml;rdern.
          </p>

          <h2>Steuerbefreiung f&uuml;r Elektrofahrzeuge</h2>
          <p>
            Reine Elektrofahrzeuge (BEV) sind von der Kfz-Steuer befreit. Die Steuerbefreiung
            gilt f&uuml;r Fahrzeuge mit Erstzulassung bis zum 31. Dezember 2025 und l&auml;uft
            maximal bis zum 31. Dezember 2030. Danach k&ouml;nnten reduzierte Steuers&auml;tze
            gelten. Plug-in-Hybride profitieren nicht von der vollst&auml;ndigen Befreiung,
            sondern werden wie Benzin- oder Dieselfahrzeuge nach Hubraum und CO2-Aussto&szlig;
            besteuert — allerdings oft mit niedrigerem CO2-Wert.
          </p>

          <h2>Wer muss Kfz-Steuer zahlen?</h2>
          <p>
            Die Kfz-Steuer wird vom Zoll (Hauptzollamt) erhoben und ist vom Fahrzeughalter zu
            zahlen. Die Steuer wird bei der Zulassung des Fahrzeugs festgesetzt und per
            SEPA-Lastschrift j&auml;hrlich eingezogen. Bei An- und Abmeldung w&auml;hrend des
            Jahres wird die Steuer tagesgenau berechnet. Seit 2009 gilt f&uuml;r Neuzulassungen
            die CO2-basierte Besteuerung. Die Kfz-Steuer ist eine wichtige Komponente der
            laufenden Fahrzeugkosten und sollte bei der Kaufentscheidung ber&uuml;cksichtigt werden.
          </p>

          <h2>Tipps zur Reduzierung der Kfz-Steuer</h2>
          <p>
            Um die Kfz-Steuer m&ouml;glichst niedrig zu halten, empfiehlt es sich, ein Fahrzeug
            mit geringem Hubraum und niedrigem CO2-Aussto&szlig; zu w&auml;hlen. Benziner sind
            beim Hubraum deutlich g&uuml;nstiger als Diesel. Elektrofahrzeuge bieten derzeit die
            gr&ouml;&szlig;te Ersparnis mit einer vollst&auml;ndigen Steuerbefreiung. Auch
            Erdgas- und Hybridfahrzeuge k&ouml;nnen durch niedrigere CO2-Werte die Steuerlast
            senken. Vergleichen Sie verschiedene Modelle mit unserem Kfz-Steuer Rechner, um die
            wirtschaftlichste Option f&uuml;r Ihre Bed&uuml;rfnisse zu finden. Die j&auml;hrliche
            Steuerbelastung kann bei der Entscheidung zwischen Benzin und Diesel ein wichtiger
            Faktor sein, da Diesel trotz g&uuml;nstigerem Kraftstoffverbrauch eine deutlich h&ouml;here
            Kfz-Steuer mit sich bringt.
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
            name: "Kfz-Steuer Rechner 2026 — Kraftfahrzeugsteuer berechnen",
            description: META.description,
            url: `${SITE_URL}/tools/de-kfz-steuer`,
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
