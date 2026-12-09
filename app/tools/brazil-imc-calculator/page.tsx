"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Brazil IMC Calculator - Calculadora de Indice de Massa Corporal",
  description:
    "Free IMC calculator with Brazilian classification. Calculate your BMI (Indice de Massa Corporal) with WHO categories in Portuguese and English. Calculadora IMC online gratis.",
  keywords:
    "calculadora IMC, IMC calculator, indice massa corporal, calcular IMC online, IMC ideal, tabela IMC, BMI calculator Brazil",
};

const IMC_CATEGORIES = [
  {
    labelPt: "Abaixo do peso",
    labelEn: "Underweight",
    range: "< 18.5",
    color: "#3b82f6",
    bgColor: "#3b82f620",
    min: 0,
    max: 18.5,
    risks: "Nutritional deficiency, weakened immune system, osteoporosis, anemia, fertility issues.",
  },
  {
    labelPt: "Peso normal",
    labelEn: "Normal",
    range: "18.5 - 24.9",
    color: "#22c55e",
    bgColor: "#22c55e20",
    min: 18.5,
    max: 25,
    risks: "Lowest overall health risk. Maintain through balanced diet and regular physical activity.",
  },
  {
    labelPt: "Sobrepeso",
    labelEn: "Overweight",
    range: "25 - 29.9",
    color: "#eab308",
    bgColor: "#eab30820",
    min: 25,
    max: 30,
    risks: "Increased risk of hypertension, type 2 diabetes, cardiovascular disease, and sleep apnea.",
  },
  {
    labelPt: "Obesidade Grau I",
    labelEn: "Obesity Class I",
    range: "30 - 34.9",
    color: "#f97316",
    bgColor: "#f9731620",
    min: 30,
    max: 35,
    risks: "High risk of metabolic syndrome, heart disease, stroke, and certain cancers.",
  },
  {
    labelPt: "Obesidade Grau II",
    labelEn: "Obesity Class II",
    range: "35 - 39.9",
    color: "#ef4444",
    bgColor: "#ef444420",
    min: 35,
    max: 40,
    risks: "Very high risk of severe health complications. Medical supervision recommended.",
  },
  {
    labelPt: "Obesidade Grau III / Morbida",
    labelEn: "Obesity Class III / Morbid",
    range: "\u2265 40",
    color: "#dc2626",
    bgColor: "#dc262620",
    min: 40,
    max: 100,
    risks: "Extreme health risk. Immediate medical intervention strongly advised. Risk of premature death significantly elevated.",
  },
];

const HEIGHT_TABLE = [
  150, 155, 160, 165, 170, 175, 180, 185, 190, 195,
];

function getCategory(bmi: number) {
  return (
    IMC_CATEGORIES.find((c) => bmi >= c.min && bmi < c.max) ||
    IMC_CATEGORIES[IMC_CATEGORIES.length - 1]
  );
}

function healthyRange(heightM: number) {
  const low = 18.5 * heightM * heightM;
  const high = 24.9 * heightM * heightM;
  return { low: Math.round(low * 10) / 10, high: Math.round(high * 10) / 10 };
}

function idealWeight(heightM: number) {
  return Math.round(22 * heightM * heightM * 10) / 10;
}

export default function BrazilIMCCalculatorPage() {
  const [weight, setWeight] = useState<string>("70");
  const [height, setHeight] = useState<string>("170");
  const [heightUnit, setHeightUnit] = useState<"cm" | "m">("cm");
  const [age, setAge] = useState<string>("30");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [result, setResult] = useState<{
    bmi: number;
    category: (typeof IMC_CATEGORIES)[0];
    heightM: number;
  } | null>(null);

  function calculate() {
    const w = parseFloat(weight);
    let h: number;
    if (heightUnit === "cm") {
      h = parseFloat(height) / 100;
    } else {
      h = parseFloat(height);
    }
    const a = parseInt(age);

    if (!w || !h || !a || w <= 0 || h <= 0 || a <= 0) return;

    const bmi = w / (h * h);
    const category = getCategory(bmi);
    setResult({ bmi, category, heightM: h });
  }

  const bmiPosition = result
    ? Math.min(Math.max(((result.bmi - 10) / 40) * 100, 0), 100)
    : 0;

  return (
    <>
      <head>
        <title>{META.title} | {SITE_NAME}</title>
        <meta name="description" content={META.description} />
        <meta name="keywords" content={META.keywords} />
        <link rel="canonical" href={`${SITE_URL}/tools/brazil-imc-calculator`} />
        <meta property="og:title" content={META.title} />
        <meta property="og:description" content={META.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/tools/brazil-imc-calculator`} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={META.title} />
        <meta name="twitter:description" content={META.description} />
      </head>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">
            &larr; All Tools
          </a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">
          Brazil IMC Calculator (Calculadora de Indice de Massa Corporal)
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Calculate your Body Mass Index (IMC) with WHO classification in both Portuguese and English.
          Calcule seu IMC com a classificacao da OMS.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Calculator Form */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Weight */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Weight / Peso (kg)
              </label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field"
                placeholder="Weight in kg"
                min="1"
                max="500"
              />
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Height / Altura
              </label>
              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => setHeightUnit("cm")}
                  className={`px-3 py-1 rounded text-sm ${
                    heightUnit === "cm"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  cm
                </button>
                <button
                  onClick={() => setHeightUnit("m")}
                  className={`px-3 py-1 rounded text-sm ${
                    heightUnit === "m"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  m
                </button>
              </div>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="input-field"
                placeholder={
                  heightUnit === "cm" ? "Height in cm (e.g. 170)" : "Height in m (e.g. 1.70)"
                }
                step={heightUnit === "m" ? "0.01" : "1"}
                min={heightUnit === "m" ? "0.5" : "50"}
                max={heightUnit === "m" ? "2.5" : "250"}
              />
            </div>

            {/* Age */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Age / Idade
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="input-field"
                placeholder="Your age"
                min="2"
                max="120"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Gender / Sexo
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setGender("male")}
                  className={`px-4 py-2 rounded text-sm flex-1 ${
                    gender === "male"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Male / Masculino
                </button>
                <button
                  onClick={() => setGender("female")}
                  className={`px-4 py-2 rounded text-sm flex-1 ${
                    gender === "female"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)]"
                  }`}
                >
                  Female / Feminino
                </button>
              </div>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate IMC / Calcular IMC
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="mb-8">
            {/* Main Result */}
            <div className="result-card text-center mb-6">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                Your IMC / Seu IMC
              </p>
              <p
                className="text-5xl font-extrabold"
                style={{ color: result.category.color }}
              >
                {result.bmi.toFixed(1)}
              </p>
              <p
                className="text-lg font-semibold mt-2"
                style={{ color: result.category.color }}
              >
                {result.category.labelPt} ({result.category.labelEn})
              </p>
              <p className="text-sm mt-2" style={{ color: "var(--muted)" }}>
                Range: {result.category.range}
              </p>
            </div>

            {/* Visual BMI Scale / Gauge */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3">IMC Scale / Escala IMC</h3>
              <div className="flex h-5 rounded-full overflow-hidden mb-2">
                <div className="flex-1" style={{ backgroundColor: "#3b82f6" }} title="Abaixo do peso" />
                <div className="flex-1" style={{ backgroundColor: "#22c55e" }} title="Peso normal" />
                <div className="flex-1" style={{ backgroundColor: "#eab308" }} title="Sobrepeso" />
                <div className="flex-1" style={{ backgroundColor: "#f97316" }} title="Obesidade I" />
                <div className="flex-1" style={{ backgroundColor: "#ef4444" }} title="Obesidade II" />
                <div className="flex-1" style={{ backgroundColor: "#dc2626" }} title="Obesidade III" />
              </div>
              <div className="relative h-5">
                <div
                  className="absolute -top-1 w-4 h-7 rounded-full transform -translate-x-1/2"
                  style={{
                    left: `${bmiPosition}%`,
                    backgroundColor: result.category.color,
                    border: "2px solid var(--foreground)",
                  }}
                />
              </div>
              <div className="flex justify-between text-xs mt-2" style={{ color: "var(--muted)" }}>
                <span>10</span>
                <span>18.5</span>
                <span>25</span>
                <span>30</span>
                <span>35</span>
                <span>40</span>
                <span>50</span>
              </div>
              <div className="flex justify-between text-xs mt-1" style={{ color: "var(--muted)" }}>
                <span>Abaixo</span>
                <span>Normal</span>
                <span>Sobrepeso</span>
                <span>Grau I</span>
                <span>Grau II</span>
                <span>Grau III</span>
              </div>
            </div>

            {/* Healthy Weight Range & Ideal Weight */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="result-card">
                <h3 className="font-bold mb-2">Healthy Weight Range / Faixa de Peso Saudavel</h3>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  For your height of {(result.heightM * 100).toFixed(0)} cm:
                </p>
                <p className="text-2xl font-bold" style={{ color: "#22c55e" }}>
                  {healthyRange(result.heightM).low} kg - {healthyRange(result.heightM).high} kg
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  Based on IMC 18.5 - 24.9
                </p>
              </div>
              <div className="result-card">
                <h3 className="font-bold mb-2">Ideal Weight / Peso Ideal</h3>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  IMC 22 midpoint for {(result.heightM * 100).toFixed(0)} cm:
                </p>
                <p className="text-2xl font-bold" style={{ color: "#22c55e" }}>
                  {idealWeight(result.heightM)} kg
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                  Calculated as: 22 x height(m)^2
                </p>
              </div>
            </div>

            {/* Health Risks */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3">Health Risks / Riscos para a Saude</h3>
              <div
                className="p-4 rounded-lg"
                style={{
                  backgroundColor: result.category.bgColor,
                  border: `2px solid ${result.category.color}`,
                }}
              >
                <p className="font-semibold mb-1" style={{ color: result.category.color }}>
                  {result.category.labelPt} ({result.category.labelEn})
                </p>
                <p className="text-sm" style={{ color: "var(--foreground)" }}>
                  {result.category.risks}
                </p>
              </div>
            </div>

            {/* WHO Classification Table */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3">
                WHO / OMS Classification Table / Tabela de Classificacao
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 pr-4">Classification (PT)</th>
                      <th className="text-left py-2 pr-4">Classification (EN)</th>
                      <th className="text-left py-2 pr-4">IMC Range</th>
                      <th className="text-left py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {IMC_CATEGORIES.map((cat) => (
                      <tr
                        key={cat.labelEn}
                        className="border-b"
                        style={{
                          backgroundColor:
                            result.category.labelEn === cat.labelEn
                              ? cat.bgColor
                              : "transparent",
                        }}
                      >
                        <td className="py-2 pr-4 font-medium">
                          <span
                            className="inline-block w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: cat.color }}
                          />
                          {cat.labelPt}
                        </td>
                        <td className="py-2 pr-4">{cat.labelEn}</td>
                        <td className="py-2 pr-4">{cat.range}</td>
                        <td className="py-2">
                          {result.category.labelEn === cat.labelEn ? (
                            <span
                              className="px-2 py-0.5 rounded text-xs font-bold text-white"
                              style={{ backgroundColor: cat.color }}
                            >
                              YOU / VOCE
                            </span>
                          ) : (
                            <span style={{ color: "var(--muted)" }}>-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Height Comparison Table */}
            <div className="tool-card mb-6">
              <h3 className="font-bold mb-3">
                Healthy Weight by Height / Peso Saudavel por Altura
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 pr-4">Height (cm)</th>
                      <th className="text-left py-2 pr-4">Height (m)</th>
                      <th className="text-left py-2 pr-4">Healthy Range (kg)</th>
                      <th className="text-left py-2">Ideal Weight (kg)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {HEIGHT_TABLE.map((cm) => {
                      const m = cm / 100;
                      const range = healthyRange(m);
                      const iw = idealWeight(m);
                      const isUserHeight =
                        Math.abs(cm - result.heightM * 100) < 3;
                      return (
                        <tr
                          key={cm}
                          className="border-b"
                          style={{
                            backgroundColor: isUserHeight
                              ? "#22c55e15"
                              : "transparent",
                            fontWeight: isUserHeight ? 700 : 400,
                          }}
                        >
                          <td className="py-2 pr-4">{cm} cm</td>
                          <td className="py-2 pr-4">{m.toFixed(2)} m</td>
                          <td className="py-2 pr-4">
                            {range.low} - {range.high} kg
                          </td>
                          <td className="py-2">{iw} kg</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Tips Section */}
        <div className="tool-card mb-8">
          <h2 className="text-xl font-bold mb-4">
            Tips for a Healthy IMC / Dicas para um IMC Saudavel
          </h2>
          <div className="space-y-3 text-sm" style={{ color: "var(--foreground)" }}>
            <div className="p-3 rounded-lg bg-[var(--muted-bg)]">
              <strong>Balanced Diet (Dieta Equilibrada):</strong> Follow a nutrient-rich diet
              including fruits, vegetables, lean proteins, and whole grains. The Brazilian dietary
              guidelines (Guia Alimentar) recommend prioritizing natural and minimally processed foods.
            </div>
            <div className="p-3 rounded-lg bg-[var(--muted-bg)]">
              <strong>Regular Exercise (Exercicio Regular):</strong> Aim for at least 150 minutes
              of moderate physical activity per week, such as walking, swimming, or cycling.
              The WHO and Brazil&apos;s Ministry of Health both recommend this minimum.
            </div>
            <div className="p-3 rounded-lg bg-[var(--muted-bg)]">
              <strong>Monitor Your Weight (Monitore Seu Peso):</strong> Regular weigh-ins help
              track progress. SUS (Sistema Unico de Saude) health posts offer free nutritional
              consultations and BMI monitoring.
            </div>
            <div className="p-3 rounded-lg bg-[var(--muted-bg)]">
              <strong>Stay Hydrated (Mantenha-se Hidratado):</strong> Drink at least 2 liters
              of water daily. Proper hydration supports metabolism and overall health.
            </div>
            <div className="p-3 rounded-lg bg-[var(--muted-bg)]">
              <strong>Seek Professional Help (Busque Ajuda Profissional):</strong> If your
              IMC falls outside the normal range, consult a healthcare professional. Through
              SUS, Brazilians can access free nutritionists and endocrinologists.
            </div>
          </div>

          <div className="mt-4 p-4 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700">
            <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
              <strong>Important Note:</strong> BMI does not account for muscle mass. Athletes
              may have a high BMI despite low body fat. BMI is a screening tool and should
              not replace professional medical assessment.
            </p>
          </div>

          <div className="mt-4 p-4 rounded-lg border border-blue-300 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-700">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
              <strong>SUS Reference (Sistema Unico de Saude):</strong> Brazil&apos;s public
              health system recommends regular BMI monitoring as part of routine health
              checkups. SUS health posts (UBS - Unidades Basicas de Saude) across Brazil
              offer free weight and height measurements, nutritional guidance, and referrals
              to specialists when needed.
            </p>
          </div>
        </div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>What is IMC (Indice de Massa Corporal)?</h2>
          <p>
            IMC stands for Indice de Massa Corporal, the Brazilian Portuguese term for Body
            Mass Index (BMI). It is a widely used metric to assess whether a person has a
            healthy body weight relative to their height. The IMC formula divides weight in
            kilograms by the square of height in meters: <strong>IMC = peso (kg) / altura (m)^2</strong>.
            Developed by Belgian mathematician Adolphe Quetelet in the early 19th century,
            IMC remains one of the most accessible tools for population-level health screening
            worldwide.
          </p>

          <h2>How to Calculate IMC</h2>
          <p>
            Calculating your IMC is straightforward. Measure your weight in kilograms and your
            height in meters (or centimeters, then divide by 100). Divide your weight by your
            height squared. For example, if you weigh 75 kg and are 1.70 m tall, your IMC is
            75 / (1.70 x 1.70) = 75 / 2.89 = 25.95. This would place you in the
            &ldquo;Sobrepeso&rdquo; (Overweight) category according to the WHO classification.
            Our calculator handles both cm and meter inputs automatically, making it easy to
            get your result without manual conversion.
          </p>

          <h2>WHO Classification and Brazilian Standards</h2>
          <p>
            The World Health Organization (WHO), known as OMS (Organizacao Mundial da Saude)
            in Portuguese, defines six primary IMC categories. In Brazil, these are widely
            adopted by healthcare professionals and used in the SUS (Sistema Unico de Saude)
            public health system. The categories are: Abaixo do peso (Underweight, IMC below
            18.5), Peso normal (Normal weight, 18.5-24.9), Sobrepeso (Overweight, 25-29.9),
            Obesidade Grau I (Obesity Class I, 30-34.9), Obesidade Grau II (Obesity Class II,
            35-39.9), and Obesidade Grau III or Obesidade Morbida (Morbid Obesity, IMC 40 or
            above). Each category carries different levels of health risk and requires
            different intervention strategies.
          </p>

          <h2>Obesity in Brazil: A Growing Concern</h2>
          <p>
            Brazil has experienced a significant rise in obesity rates over the past two decades.
            According to data from the Brazilian Ministry of Health, the prevalence of obesity
            among adults has increased from 11.8% in 2006 to over 26% in recent years. The
            VIGITEL survey (Vigilancia de Fatores de Risco e Protecao para Doencas Cronicas
            por Inquerito Telefonico) consistently reports that more than half of Brazilian
            adults are overweight (IMC 25 or above). This trend is linked to urbanization,
            sedentary lifestyles, and increased consumption of ultra-processed foods.
            Childhood obesity has also risen sharply, with roughly one in three Brazilian
            children being overweight according to national health surveys.
          </p>

          <h2>SUS Guidelines and Public Health Response</h2>
          <p>
            Brazil&apos;s SUS (Sistema Unico de Saude) is one of the largest public health
            systems in the world, providing free healthcare to all citizens. SUS guidelines
            recommend regular IMC monitoring as part of routine health assessments at UBS
            (Unidades Basicas de Saude) health posts throughout the country. The Ministry of
            Health&apos;s Guia Alimentar para a Populacao Brasileira (Dietary Guidelines for
            the Brazilian Population) is internationally praised for its focus on fresh,
            natural foods and warning against ultra-processed products. SUS also provides
            free nutritional counseling, referrals to endocrinologists, and in severe cases
            of obesity (IMC above 40 or above 35 with comorbidities), access to bariatric
            surgery through the public system.
          </p>

          <h2>Limitations of IMC / BMI</h2>
          <p>
            While IMC is a useful screening tool, it has significant limitations. It does
            not distinguish between fat mass and lean mass, meaning athletes and highly
            muscular individuals may be classified as overweight or obese despite having
            low body fat percentages. IMC also does not account for fat distribution. Visceral
            fat (gordura visceral) around the abdomen carries greater health risks than
            subcutaneous fat, but IMC cannot differentiate between the two. The waist
            circumference measurement (circunferencia abdominal) is recommended as a
            complementary assessment. For adults, a waist circumference above 94 cm for
            men and 80 cm for women indicates increased cardiometabolic risk. Additionally,
            IMC thresholds may need adjustment for different age groups and ethnic populations.
            It is best used as one component of a comprehensive health assessment rather
            than a standalone diagnostic tool.
          </p>

          <h2>IMC vs. Other Body Composition Metrics</h2>
          <p>
            Beyond IMC, several other metrics provide more detailed body composition analysis.
            Body fat percentage can be measured through skinfold calipers, bioelectrical
            impedance analysis (BIA), or DEXA scans. The waist-to-hip ratio (relacao
            cintura-quadril) is another indicator of health risk, with values above 0.90 for
            men and 0.85 for women indicating increased cardiovascular risk. Despite its
            limitations, IMC remains popular because it requires only height and weight, making
            it the most accessible and cost-effective screening tool available, especially
            in public health settings like Brazil&apos;s SUS network.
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
            name: "Brazil IMC Calculator - Calculadora IMC",
            description: META.description,
            url: `${SITE_URL}/tools/brazil-imc-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            inLanguage: ["en", "pt-BR"],
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
          }),
        }}
      />
    </>
  );
}
