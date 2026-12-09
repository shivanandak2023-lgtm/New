"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Kalorienrechner — Täglichen Kalorienbedarf berechnen",
  description:
    "Kostenloser Kalorienrechner — berechnen Sie Ihren täglichen Kalorienbedarf (TDEE), Grundumsatz (BMR) und die optimale Verteilung der Makronährstoffe.",
  keywords:
    "Kalorienrechner, Kalorienbedarf berechnen, TDEE Rechner, Grundumsatz berechnen, wie viele Kalorien brauche ich",
};

const ACTIVITY_LEVELS = [
  { label: "Sitzend (wenig oder keine Bewegung)", factor: 1.2 },
  { label: "Leicht aktiv (1-3 Tage/Woche Sport)", factor: 1.375 },
  { label: "Mäßig aktiv (3-5 Tage/Woche Sport)", factor: 1.55 },
  { label: "Sehr aktiv (6-7 Tage/Woche Sport)", factor: 1.725 },
  { label: "Extrem aktiv (Leistungssport / körperl. Arbeit)", factor: 1.9 },
];

const GOALS = [
  { label: "Abnehmen", offset: -500, description: "ca. 0,5 kg pro Woche verlieren" },
  { label: "Gewicht halten", offset: 0, description: "Kaloriengleichgewicht" },
  { label: "Zunehmen", offset: 500, description: "ca. 0,5 kg pro Woche zunehmen" },
];

function fmt(n: number): string {
  return Math.round(n).toLocaleString("de-DE");
}

export default function DEKalorienrechnerPage() {
  const [age, setAge] = useState("30");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [weight, setWeight] = useState("75");
  const [height, setHeight] = useState("175");
  const [activityLevel, setActivityLevel] = useState(2);
  const [goal, setGoal] = useState(1);
  const [result, setResult] = useState<{
    bmr: number;
    tdee: number;
    target: number;
    protein: number;
    carbs: number;
    fat: number;
  } | null>(null);

  function calculate() {
    const a = parseInt(age);
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (!a || !w || !h || a <= 0 || w <= 0 || h <= 0) return;

    // Mifflin-St Jeor Formel
    let bmr: number;
    if (gender === "male") {
      bmr = 10 * w + 6.25 * h - 5 * a + 5;
    } else {
      bmr = 10 * w + 6.25 * h - 5 * a - 161;
    }

    const tdee = bmr * ACTIVITY_LEVELS[activityLevel].factor;
    const target = tdee + GOALS[goal].offset;

    // Makronährstoffe (ausgewogen)
    const proteinCals = target * 0.3;
    const carbsCals = target * 0.4;
    const fatCals = target * 0.3;

    const protein = proteinCals / 4; // 4 kcal pro g
    const carbs = carbsCals / 4;
    const fat = fatCals / 9; // 9 kcal pro g

    setResult({
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      target: Math.round(target),
      protein: Math.round(protein),
      carbs: Math.round(carbs),
      fat: Math.round(fat),
    });
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/de-kalorienrechner`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/de-kalorienrechner`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; Alle Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Kalorienrechner
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Berechnen Sie Ihren täglichen Kalorienbedarf basierend auf Alter, Geschlecht, Gewicht,
          Größe und Aktivitätsniveau. Inklusive Grundumsatz (BMR) und Makronährstoff-Verteilung.
        </p>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Alter
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="input-field"
                placeholder="z. B. 30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Geschlecht
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setGender("male")}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    gender === "male"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Männlich
                </button>
                <button
                  onClick={() => setGender("female")}
                  className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                    gender === "female"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Weiblich
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Gewicht (kg)
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field"
                placeholder="z. B. 75"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Größe (cm)
              </label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="input-field"
                placeholder="z. B. 175"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Aktivitätsniveau
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(parseInt(e.target.value))}
                className="input-field"
              >
                {ACTIVITY_LEVELS.map((level, i) => (
                  <option key={i} value={i}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                Ziel
              </label>
              <div className="grid grid-cols-3 gap-2">
                {GOALS.map((g, i) => (
                  <button
                    key={i}
                    onClick={() => setGoal(i)}
                    className={`px-3 py-3 rounded text-sm font-medium text-center ${
                      goal === i
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[var(--muted-bg)]"
                    }`}
                  >
                    <div>{g.label}</div>
                    <div className="text-xs mt-1 opacity-75">{g.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button onClick={calculate} className="btn-primary mt-6">
            Kalorienbedarf berechnen
          </button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm" style={{ color: "var(--muted)" }}>Grundumsatz (BMR)</p>
                <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                  {fmt(result.bmr)} kcal
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>Kalorien in Ruhe</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm" style={{ color: "var(--muted)" }}>Gesamtumsatz (TDEE)</p>
                <p className="text-2xl font-extrabold" style={{ color: "#3b82f6" }}>
                  {fmt(result.tdee)} kcal
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>inkl. Aktivität</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  Empfohlene Kalorien ({GOALS[goal].label})
                </p>
                <p className="text-2xl font-extrabold" style={{ color: "#22c55e" }}>
                  {fmt(result.target)} kcal
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>pro Tag</p>
              </div>
            </div>

            {/* Makronährstoffe */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-4" style={{ color: "var(--foreground)" }}>
                Empfohlene Makronährstoff-Verteilung
              </h3>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <div
                    className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white font-bold text-lg"
                    style={{ background: "#ef4444" }}
                  >
                    30%
                  </div>
                  <p className="font-semibold mt-2" style={{ color: "var(--foreground)" }}>
                    Eiweiß
                  </p>
                  <p className="text-lg font-bold" style={{ color: "#ef4444" }}>
                    {result.protein} g
                  </p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {fmt(result.protein * 4)} kcal
                  </p>
                </div>
                <div className="text-center">
                  <div
                    className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white font-bold text-lg"
                    style={{ background: "#f59e0b" }}
                  >
                    40%
                  </div>
                  <p className="font-semibold mt-2" style={{ color: "var(--foreground)" }}>
                    Kohlenhydrate
                  </p>
                  <p className="text-lg font-bold" style={{ color: "#f59e0b" }}>
                    {result.carbs} g
                  </p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {fmt(result.carbs * 4)} kcal
                  </p>
                </div>
                <div className="text-center">
                  <div
                    className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white font-bold text-lg"
                    style={{ background: "#22c55e" }}
                  >
                    30%
                  </div>
                  <p className="font-semibold mt-2" style={{ color: "var(--foreground)" }}>
                    Fett
                  </p>
                  <p className="text-lg font-bold" style={{ color: "#22c55e" }}>
                    {result.fat} g
                  </p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {fmt(result.fat * 9)} kcal
                  </p>
                </div>
              </div>

              {/* Balken */}
              <div className="flex h-4 rounded-full overflow-hidden">
                <div style={{ width: "30%", background: "#ef4444" }} />
                <div style={{ width: "40%", background: "#f59e0b" }} />
                <div style={{ width: "30%", background: "#22c55e" }} />
              </div>
              <div className="flex justify-between text-xs mt-1" style={{ color: "var(--muted)" }}>
                <span>Eiweiß</span>
                <span>Kohlenhydrate</span>
                <span>Fett</span>
              </div>
            </div>

            {/* Aktivitätsniveaus Vergleich */}
            <div className="tool-card">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
                Kalorienbedarf nach Aktivitätsniveau
              </h3>
              <div className="space-y-2">
                {ACTIVITY_LEVELS.map((level, i) => {
                  const bmr = result.bmr;
                  const tdee = Math.round(bmr * level.factor);
                  return (
                    <div
                      key={i}
                      className="flex justify-between items-center px-3 py-2 rounded-lg"
                      style={{
                        background: activityLevel === i ? "var(--primary)" + "15" : "transparent",
                        outline: activityLevel === i ? "2px solid var(--primary)" : "none",
                      }}
                    >
                      <span className="text-sm" style={{ color: "var(--foreground)" }}>
                        {level.label}
                      </span>
                      <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
                        {fmt(tdee)} kcal
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="seo-content tool-card">
          <h2>Kalorienrechner — Wie viele Kalorien brauche ich?</h2>
          <p>
            Die Frage „Wie viele Kalorien brauche ich pro Tag?" ist eine der häufigsten
            Fragen im Bereich Ernährung und Fitness. Der tägliche Kalorienbedarf hängt von
            verschiedenen Faktoren ab: Alter, Geschlecht, Körpergewicht, Körpergröße und
            vor allem dem Aktivitätsniveau. Unser kostenloser Kalorienrechner berechnet
            Ihren individuellen Bedarf schnell und zuverlässig anhand der wissenschaftlich
            anerkannten Mifflin-St-Jeor-Formel.
          </p>

          <h2>Grundumsatz (BMR) — Was ist das?</h2>
          <p>
            Der Grundumsatz (Basal Metabolic Rate, BMR) beschreibt die Energiemenge, die
            Ihr Körper in völliger Ruhe benötigt, um die grundlegenden Lebensfunktionen
            aufrechtzuerhalten — Atmung, Herzschlag, Gehirnfunktion und
            Körpertemperaturregulation. Der Grundumsatz macht typischerweise 60-75% des
            gesamten täglichen Energieverbrauchs aus. Die Mifflin-St-Jeor-Formel gilt als
            die genaueste Methode zur Berechnung des Grundumsatzes.
          </p>

          <h2>Gesamtumsatz (TDEE) berechnen</h2>
          <p>
            Der Gesamtumsatz (Total Daily Energy Expenditure, TDEE) ist die
            Gesamtkalorienmenge, die Sie an einem Tag verbrauchen. Er setzt sich zusammen
            aus dem Grundumsatz, der Thermogenese durch Nahrungsaufnahme und dem
            Aktivitätsumsatz. Der TDEE wird berechnet, indem der Grundumsatz mit einem
            Aktivitätsfaktor multipliziert wird. Bei sitzender Tätigkeit liegt der Faktor
            bei 1,2, bei extremer Aktivität bei 1,9. Unser Kalorienrechner berechnet
            Ihren TDEE automatisch basierend auf Ihrem Aktivitätsniveau.
          </p>

          <h2>Kalorien zum Abnehmen und Zunehmen</h2>
          <p>
            Um Gewicht zu verlieren, müssen Sie weniger Kalorien zu sich nehmen als Sie
            verbrauchen (Kaloriendefizit). Ein Defizit von 500 Kalorien pro Tag entspricht
            einem Gewichtsverlust von etwa 0,5 kg pro Woche. Um zuzunehmen, benötigen Sie
            einen Kalorienüberschuss. Wichtig: Ein zu großes Kaloriendefizit (unter 1.200
            kcal bei Frauen, unter 1.500 kcal bei Männern) kann gesundheitsschädlich sein
            und den Stoffwechsel verlangsamen. Sprechen Sie bei größeren
            Ernährungsumstellungen mit einem Arzt oder Ernährungsberater.
          </p>

          <h2>Makronährstoffe — Eiweiß, Kohlenhydrate und Fett</h2>
          <p>
            Neben der Gesamtkalorienmenge ist auch die Verteilung der Makronährstoffe
            wichtig. Eine ausgewogene Verteilung sieht typischerweise so aus: 30% Eiweiß,
            40% Kohlenhydrate und 30% Fett. Eiweiß liefert 4 kcal pro Gramm und ist
            wichtig für Muskelaufbau und Sättigung. Kohlenhydrate liefern ebenfalls 4 kcal
            pro Gramm und sind die Hauptenergiequelle. Fett liefert 9 kcal pro Gramm und
            ist essenziell für Hormonproduktion und Nährstoffaufnahme. Unser
            Kalorienrechner berechnet die optimale Makronährstoff-Verteilung automatisch
            für Ihr persönliches Kalorienziel.
          </p>

          <h2>Tipps für eine erfolgreiche Ernährungsumstellung</h2>
          <p>
            Setzen Sie sich realistische Ziele und vermeiden Sie extreme Diäten. Trinken
            Sie ausreichend Wasser (mindestens 2 Liter pro Tag). Essen Sie regelmäßig und
            vermeiden Sie lange Fastenperioden. Achten Sie auf eine ausreichende
            Eiweißzufuhr, um den Muskelerhalt zu unterstützen. Bewegen Sie sich
            regelmäßig — schon ein täglicher Spaziergang von 30 Minuten macht einen
            Unterschied. Nutzen Sie unseren Kalorienrechner regelmäßig, um Ihren Bedarf
            an Ihre aktuelle Situation anzupassen.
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
            name: "Kalorienrechner — Täglichen Kalorienbedarf berechnen",
            description: META.description,
            url: `${SITE_URL}/tools/de-kalorienrechner`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            inLanguage: "de",
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
          }),
        }}
      />
    </>
  );
}
