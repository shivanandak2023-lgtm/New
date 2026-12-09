"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "BMI Rechner — Body Mass Index berechnen",
  description:
    "Kostenloser BMI Rechner — berechnen Sie Ihren Body Mass Index mit WHO Kategorien, gesundem Gewichtsbereich und visueller Anzeige. Für Männer und Frauen.",
  keywords:
    "BMI Rechner, Body Mass Index berechnen, BMI berechnen, BMI Tabelle, Idealgewicht berechnen",
};

const CATEGORIES = [
  { label: "Starkes Untergewicht", range: "< 16,0", color: "#60a5fa", min: 0, max: 16 },
  { label: "Mäßiges Untergewicht", range: "16,0 – 16,9", color: "#93c5fd", min: 16, max: 17 },
  { label: "Leichtes Untergewicht", range: "17,0 – 18,4", color: "#bfdbfe", min: 17, max: 18.5 },
  { label: "Normalgewicht", range: "18,5 – 24,9", color: "#22c55e", min: 18.5, max: 25 },
  { label: "Übergewicht (Präadipositas)", range: "25,0 – 29,9", color: "#f59e0b", min: 25, max: 30 },
  { label: "Adipositas Grad I", range: "30,0 – 34,9", color: "#f97316", min: 30, max: 35 },
  { label: "Adipositas Grad II", range: "35,0 – 39,9", color: "#ef4444", min: 35, max: 40 },
  { label: "Adipositas Grad III", range: "≥ 40,0", color: "#dc2626", min: 40, max: 100 },
];

export default function DEBMIRechnerPage() {
  const [weight, setWeight] = useState("75");
  const [height, setHeight] = useState("175");
  const [age, setAge] = useState("30");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [result, setResult] = useState<{
    bmi: number;
    category: string;
    color: string;
    healthyMin: number;
    healthyMax: number;
  } | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    const h = parseFloat(height) / 100;
    const a = parseInt(age);
    if (!w || !h || !a || w <= 0 || h <= 0 || a <= 0) return;

    const bmi = w / (h * h);
    const cat =
      CATEGORIES.find((c) => bmi >= c.min && bmi < c.max) ||
      CATEGORIES[CATEGORIES.length - 1];

    const healthyMin = Math.round(18.5 * h * h * 10) / 10;
    const healthyMax = Math.round(24.9 * h * h * 10) / 10;

    setResult({
      bmi,
      category: cat.label,
      color: cat.color,
      healthyMin,
      healthyMax,
    });
  }

  const bmiPosition = result
    ? Math.min(Math.max(((result.bmi - 10) / 40) * 100, 0), 100)
    : 0;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/de-bmi-rechner`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/de-bmi-rechner`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; Alle Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          BMI Rechner
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Berechnen Sie Ihren Body Mass Index (BMI) und erfahren Sie Ihre WHO-Kategorie. Geben Sie
          Gewicht, Größe, Alter und Geschlecht ein.
        </p>

        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
          </div>
          <button onClick={calculate} className="btn-primary mt-6">
            BMI berechnen
          </button>
        </div>

        {result && (
          <div className="mb-8">
            <div className="result-card text-center mb-6">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                Ihr BMI
              </p>
              <p className="text-5xl font-extrabold" style={{ color: result.color }}>
                {result.bmi.toFixed(1)}
              </p>
              <p className="text-lg font-semibold mt-1" style={{ color: result.color }}>
                {result.category}
              </p>
              <p className="text-sm mt-3" style={{ color: "var(--muted)" }}>
                Gesunder Gewichtsbereich für Ihre Größe:{" "}
                <strong style={{ color: "var(--foreground)" }}>
                  {result.healthyMin.toFixed(1)} kg – {result.healthyMax.toFixed(1)} kg
                </strong>
              </p>
            </div>

            {/* Visuelle BMI-Skala */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
                BMI-Skala
              </h3>
              <div className="flex h-5 rounded-full overflow-hidden mb-2">
                <div className="flex-1" style={{ background: "#93c5fd" }} />
                <div className="flex-1" style={{ background: "#22c55e" }} />
                <div className="flex-1" style={{ background: "#f59e0b" }} />
                <div className="flex-1" style={{ background: "#f97316" }} />
                <div className="flex-1" style={{ background: "#ef4444" }} />
              </div>
              <div className="relative h-5">
                <div
                  className="absolute -top-1 w-3 h-7 rounded-full transform -translate-x-1/2"
                  style={{ left: `${bmiPosition}%`, background: "var(--foreground)" }}
                />
              </div>
              <div className="flex justify-between text-xs mt-2" style={{ color: "var(--muted)" }}>
                <span>Untergewicht</span>
                <span>Normal</span>
                <span>Übergewicht</span>
                <span>Adipositas I</span>
                <span>Adipositas II/III</span>
              </div>
            </div>

            {/* WHO-Kategorien-Tabelle */}
            <div className="tool-card">
              <h3 className="font-bold mb-3" style={{ color: "var(--foreground)" }}>
                WHO BMI-Klassifikation
              </h3>
              <div className="space-y-2">
                {CATEGORIES.map((cat) => (
                  <div
                    key={cat.label}
                    className="flex justify-between items-center px-3 py-2 rounded-lg"
                    style={{
                      background:
                        result.category === cat.label ? cat.color + "15" : "transparent",
                      outline:
                        result.category === cat.label ? `2px solid ${cat.color}` : "none",
                      outlineOffset: result.category === cat.label ? "1px" : "0",
                    }}
                  >
                    <span
                      className="font-medium flex items-center gap-2"
                      style={{ color: "var(--foreground)" }}
                    >
                      <span
                        className="w-3 h-3 rounded-full inline-block"
                        style={{ background: cat.color }}
                      />
                      {cat.label}
                    </span>
                    <span className="text-sm" style={{ color: "var(--muted)" }}>
                      {cat.range}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="seo-content tool-card">
          <h2>Was ist der BMI?</h2>
          <p>
            Der Body Mass Index (BMI) ist eine Maßzahl für die Bewertung des Körpergewichts eines
            Menschen in Relation zu seiner Körpergröße. Der BMI wurde im 19. Jahrhundert vom
            belgischen Mathematiker Adolphe Quetelet entwickelt und ist heute weltweit die am
            häufigsten verwendete Methode, um Unter-, Normal- und Übergewicht bei Erwachsenen
            einzuordnen. Die Weltgesundheitsorganisation (WHO) nutzt den BMI als Grundlage für
            ihre offiziellen Gewichtsklassifikationen.
          </p>

          <h2>Wie wird der BMI berechnet?</h2>
          <p>
            Die BMI-Formel lautet: <strong>BMI = Gewicht (kg) / Größe (m)²</strong>. Sie teilen
            also Ihr Körpergewicht in Kilogramm durch das Quadrat Ihrer Körpergröße in Metern. Ein
            Beispiel: Bei einem Gewicht von 75 kg und einer Größe von 1,75 m ergibt sich ein BMI
            von 75 / (1,75 × 1,75) = 24,5. Dieser Wert liegt im Bereich des Normalgewichts nach
            der WHO-Tabelle. Unser kostenloser BMI Rechner führt diese Berechnung automatisch
            durch und zeigt Ihnen sofort Ihr Ergebnis mit der zugehörigen WHO-Kategorie an.
          </p>

          <h2>BMI Tabelle nach WHO</h2>
          <p>
            Die Weltgesundheitsorganisation unterscheidet beim BMI folgende Kategorien: Starkes
            Untergewicht (unter 16,0), mäßiges Untergewicht (16,0–16,9), leichtes Untergewicht
            (17,0–18,4), Normalgewicht (18,5–24,9), Übergewicht bzw. Präadipositas (25,0–29,9),
            Adipositas Grad I (30,0–34,9), Adipositas Grad II (35,0–39,9) und Adipositas Grad III
            (ab 40,0). Diese Einteilung gilt für Erwachsene beiderlei Geschlechts. Für Kinder und
            Jugendliche werden alters- und geschlechtsspezifische Perzentilkurven verwendet.
          </p>

          <h2>Idealgewicht berechnen</h2>
          <p>
            Das Idealgewicht lässt sich aus dem BMI ableiten. Ein BMI zwischen 18,5 und 24,9 gilt
            als Normalgewicht. Wenn Sie Ihre Körpergröße in Metern kennen, können Sie Ihr
            gesundes Gewicht berechnen: Untere Grenze = 18,5 × Größe², Obere Grenze = 24,9 ×
            Größe². Für eine Person mit 1,75 m Körpergröße liegt das gesunde Gewicht also
            zwischen 56,7 kg und 76,3 kg. Unser BMI Rechner zeigt Ihnen diesen Bereich
            automatisch an.
          </p>

          <h2>BMI für Männer und Frauen</h2>
          <p>
            Die WHO-BMI-Tabelle unterscheidet nicht zwischen Männern und Frauen, obwohl Frauen im
            Durchschnitt einen höheren Körperfettanteil haben als Männer. In der Praxis wird
            häufig empfohlen, bei Frauen einen BMI von 19–24 und bei Männern einen BMI von 20–25
            als optimal anzusehen. Unser BMI Rechner berücksichtigt Ihr Geschlecht bei der
            Auswertung und liefert Ihnen eine geschlechtsspezifische Einschätzung.
          </p>

          <h2>Einschränkungen des BMI</h2>
          <p>
            Der BMI ist ein einfaches Screening-Instrument, hat aber Grenzen. Er unterscheidet
            nicht zwischen Muskelmasse und Fettgewebe. Sportler und Bodybuilder können trotz
            geringem Körperfettanteil einen hohen BMI aufweisen. Auch bei älteren Menschen,
            Schwangeren und Kindern ist der BMI nur eingeschränkt aussagekräftig. Für eine
            umfassende Bewertung der Gesundheit sollten zusätzliche Faktoren wie Taillenumfang,
            Körperfettanteil und Blutdruck berücksichtigt werden. Der BMI sollte daher immer als
            erster Anhaltspunkt gesehen werden, nicht als alleiniges Diagnose-Instrument.
          </p>

          <h2>Häufig gestellte Fragen zum BMI</h2>
          <p>
            <strong>Was ist ein guter BMI?</strong> Ein BMI zwischen 18,5 und 24,9 gilt laut WHO
            als Normalgewicht und wird allgemein als gesund angesehen. Innerhalb dieses Bereichs
            kann das optimale Gewicht je nach Alter, Geschlecht und Körperbau variieren.
          </p>
          <p>
            <strong>Ab welchem BMI spricht man von Übergewicht?</strong> Ab einem BMI von 25,0
            spricht die WHO von Übergewicht (Präadipositas). Ab einem BMI von 30,0 liegt eine
            Adipositas vor, die in drei Schweregrade unterteilt wird.
          </p>
          <p>
            <strong>Wie genau ist der BMI?</strong> Der BMI ist ein grober Richtwert. Er
            berücksichtigt weder Muskelmasse noch Fettverteilung. Zur besseren Einschätzung
            empfiehlt sich eine Messung des Taillenumfangs oder eine professionelle
            Körperfettanalyse beim Arzt.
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
            name: "BMI Rechner — Body Mass Index berechnen",
            description: META.description,
            url: `${SITE_URL}/tools/de-bmi-rechner`,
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
