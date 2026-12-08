"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Dog Age Calculator - Dog Years to Human Years",
  description:
    "Calculate your dog's age in human years based on breed size. Modern dog age calculator using updated veterinary science, not the old 7x rule. Includes life stage guide, age chart, and health tips.",
  keywords:
    "dog age calculator, dog years to human years, how old is my dog in human years, dog age chart, puppy age calculator, dog life stage, dog age converter, dog human age equivalent",
};

type DogSize = "small" | "medium" | "large" | "giant";

interface CalculationResult {
  humanAge: number;
  lifeStage: string;
  lifeStageColor: string;
  lifeStageDescription: string;
  healthTips: string[];
}

const SIZE_LABELS: Record<DogSize, string> = {
  small: "Small (under 10kg / 22lbs)",
  medium: "Medium (10-25kg / 22-55lbs)",
  large: "Large (25-45kg / 55-100lbs)",
  giant: "Giant (over 45kg / 100lbs)",
};

const YEARLY_RATE: Record<DogSize, number> = {
  small: 4,
  medium: 5,
  large: 6,
  giant: 7,
};

function calculateHumanAge(years: number, months: number, size: DogSize): number {
  const totalDogYears = years + months / 12;
  if (totalDogYears <= 0) return 0;

  const rate = YEARLY_RATE[size];
  let humanAge = 0;

  if (totalDogYears <= 1) {
    humanAge = totalDogYears * 15;
  } else if (totalDogYears <= 2) {
    humanAge = 15 + (totalDogYears - 1) * 9;
  } else {
    humanAge = 15 + 9 + (totalDogYears - 2) * rate;
  }

  return Math.round(humanAge * 10) / 10;
}

function getLifeStage(dogYears: number, size: DogSize): { stage: string; color: string } {
  if (size === "small" || size === "medium") {
    if (dogYears < 0.5) return { stage: "Puppy", color: "#10b981" };
    if (dogYears < 1) return { stage: "Junior", color: "#22d3ee" };
    if (dogYears < 7) return { stage: "Adult", color: "#3b82f6" };
    if (dogYears < 10) return { stage: "Mature", color: "#f59e0b" };
    if (dogYears < 13) return { stage: "Senior", color: "#f97316" };
    return { stage: "Geriatric", color: "#ef4444" };
  } else if (size === "large") {
    if (dogYears < 0.5) return { stage: "Puppy", color: "#10b981" };
    if (dogYears < 1) return { stage: "Junior", color: "#22d3ee" };
    if (dogYears < 6) return { stage: "Adult", color: "#3b82f6" };
    if (dogYears < 8) return { stage: "Mature", color: "#f59e0b" };
    if (dogYears < 11) return { stage: "Senior", color: "#f97316" };
    return { stage: "Geriatric", color: "#ef4444" };
  } else {
    if (dogYears < 0.5) return { stage: "Puppy", color: "#10b981" };
    if (dogYears < 1) return { stage: "Junior", color: "#22d3ee" };
    if (dogYears < 5) return { stage: "Adult", color: "#3b82f6" };
    if (dogYears < 7) return { stage: "Mature", color: "#f59e0b" };
    if (dogYears < 9) return { stage: "Senior", color: "#f97316" };
    return { stage: "Geriatric", color: "#ef4444" };
  }
}

const LIFE_STAGE_INFO: Record<string, { description: string; tips: string[] }> = {
  Puppy: {
    description:
      "Your dog is in the puppy stage -- a time of rapid growth and development. Puppies are curious, energetic, and learning about the world around them. This is the most critical period for socialization and training.",
    tips: [
      "Start socialization early -- expose your puppy to different people, animals, and environments.",
      "Begin basic obedience training with positive reinforcement.",
      "Follow your vet's vaccination and deworming schedule closely.",
      "Feed a high-quality puppy food formulated for their expected adult size.",
      "Schedule frequent vet checkups during the first year.",
    ],
  },
  Junior: {
    description:
      "Your dog is in the junior stage -- similar to a human teenager. They are still growing and may test boundaries. Energy levels are high and they are developing their adult personality.",
    tips: [
      "Continue consistent training and reinforce good behaviors.",
      "Provide plenty of exercise appropriate for their developing joints.",
      "Discuss spay/neuter timing with your veterinarian.",
      "Transition gradually from puppy food to adult food as recommended by your vet.",
      "Keep up with dental care -- brush teeth regularly.",
    ],
  },
  Adult: {
    description:
      "Your dog is in their prime adult years. They are physically mature, settled in temperament, and typically at their healthiest. This is the longest life stage for most dogs.",
    tips: [
      "Maintain regular exercise -- at least 30-60 minutes of activity daily.",
      "Feed a balanced adult diet and monitor weight to prevent obesity.",
      "Schedule annual veterinary checkups with bloodwork.",
      "Keep up with dental cleanings and at-home tooth brushing.",
      "Provide mental stimulation with puzzle toys and training games.",
    ],
  },
  Mature: {
    description:
      "Your dog is entering their mature years -- equivalent to middle age in humans. You may notice them slowing down slightly. Some age-related changes may begin to appear.",
    tips: [
      "Switch to twice-yearly veterinary checkups.",
      "Watch for signs of joint stiffness or arthritis -- consider joint supplements.",
      "Adjust exercise intensity if needed, but keep them active.",
      "Monitor for weight gain as metabolism slows.",
      "Consider switching to a senior-formula diet as your vet recommends.",
    ],
  },
  Senior: {
    description:
      "Your dog is a senior. They may sleep more, move more slowly, and show visible signs of aging such as graying fur. Comfort and quality of life become top priorities.",
    tips: [
      "Provide orthopedic bedding for joint comfort.",
      "Keep walks shorter but maintain a regular routine.",
      "Monitor for vision and hearing changes.",
      "Watch for cognitive changes like confusion or disorientation.",
      "Discuss pain management options with your veterinarian.",
    ],
  },
  Geriatric: {
    description:
      "Your dog has reached the geriatric stage -- they are well into their golden years. Extra care, comfort, and close veterinary monitoring are essential to maintaining their quality of life.",
    tips: [
      "Schedule vet visits every 3-4 months for health monitoring.",
      "Use ramps or steps to help them access furniture or vehicles.",
      "Adapt their environment -- non-slip mats, easy-access food and water.",
      "Provide gentle, low-impact exercise like short walks or swimming.",
      "Monitor appetite and hydration closely -- changes may indicate illness.",
    ],
  },
};

function generateAgeChart(): { dogAge: number; small: number; medium: number; large: number; giant: number }[] {
  const chart = [];
  for (let age = 1; age <= 16; age++) {
    chart.push({
      dogAge: age,
      small: calculateHumanAge(age, 0, "small"),
      medium: calculateHumanAge(age, 0, "medium"),
      large: calculateHumanAge(age, 0, "large"),
      giant: calculateHumanAge(age, 0, "giant"),
    });
  }
  return chart;
}

const FUN_FACTS = [
  "The world's oldest dog on record was an Australian Cattle Dog named Bluey who lived to 29 years and 5 months.",
  "Small breed dogs generally live longer than large breed dogs. A Chihuahua can live 15-20 years, while a Great Dane averages 7-10 years.",
  "Dogs age much faster in their first two years than in later years -- a 1-year-old dog is roughly equivalent to a 15-year-old human.",
  "The old 'multiply by 7' rule was debunked decades ago. Dog aging depends heavily on breed size and genetics.",
  "A dog's first year of life is equivalent to about 15 human years, regardless of size.",
  "Giant breed dogs like Great Danes and Saint Bernards age the fastest, reaching 'senior' status around age 5-6.",
  "Mixed-breed dogs often live longer than purebred dogs due to greater genetic diversity.",
  "Dogs enter their senior years at different ages: small dogs around 10-12, medium dogs around 8-10, large dogs around 7-8, and giant dogs around 5-6.",
];

const STAGE_COLORS: Record<string, string> = {
  Puppy: "#10b981",
  Junior: "#22d3ee",
  Adult: "#3b82f6",
  Mature: "#f59e0b",
  Senior: "#f97316",
  Geriatric: "#ef4444",
};

export default function DogAgeCalculatorPage() {
  const [years, setYears] = useState<string>("1");
  const [months, setMonths] = useState<string>("0");
  const [size, setSize] = useState<DogSize>("medium");
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [showChart, setShowChart] = useState(false);

  function calculate() {
    const y = parseInt(years) || 0;
    const m = parseInt(months) || 0;
    if (y === 0 && m === 0) return;

    const totalDogYears = y + m / 12;
    const humanAge = calculateHumanAge(y, m, size);
    const { stage, color } = getLifeStage(totalDogYears, size);
    const stageInfo = LIFE_STAGE_INFO[stage];

    setResult({
      humanAge,
      lifeStage: stage,
      lifeStageColor: color,
      lifeStageDescription: stageInfo.description,
      healthTips: stageInfo.tips,
    });
  }

  const ageChart = generateAgeChart();
  const gaugePercent = result ? Math.min((result.humanAge / 120) * 100, 100) : 0;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/dog-age-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/dog-age-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Dog Age Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your dog&apos;s age in human years using modern veterinary science. Find out your dog&apos;s life stage and get tailored health tips.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Calculator */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Enter Your Dog&apos;s Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Years
              </label>
              <select
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className="input-field w-full"
              >
                {Array.from({ length: 26 }, (_, i) => i).map((y) => (
                  <option key={y} value={y.toString()}>{y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Months
              </label>
              <select
                value={months}
                onChange={(e) => setMonths(e.target.value)}
                className="input-field w-full"
              >
                {Array.from({ length: 12 }, (_, i) => i).map((m) => (
                  <option key={m} value={m.toString()}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Dog Size
              </label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value as DogSize)}
                className="input-field w-full"
              >
                {(Object.keys(SIZE_LABELS) as DogSize[]).map((s) => (
                  <option key={s} value={s}>{SIZE_LABELS[s]}</option>
                ))}
              </select>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary">
            Calculate Dog Age
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
              Results
            </h2>

            {/* Main Result Card */}
            <div className="result-card text-center p-6 mb-6" style={{ borderColor: result.lifeStageColor, borderWidth: "2px" }}>
              <p className="text-sm font-medium mb-1" style={{ color: "var(--muted)" }}>
                Your {SIZE_LABELS[size].split(" (")[0].toLowerCase()} dog at {years} year{parseInt(years) !== 1 ? "s" : ""}{parseInt(months) > 0 ? ` ${months} month${parseInt(months) !== 1 ? "s" : ""}` : ""} old is approximately
              </p>
              <p className="text-5xl font-extrabold mb-2" style={{ color: result.lifeStageColor }}>
                {result.humanAge}
              </p>
              <p className="text-lg font-semibold mb-3" style={{ color: "var(--foreground)" }}>
                human years old
              </p>
              <span
                className="inline-block text-sm font-bold px-4 py-1.5 rounded-full"
                style={{ background: result.lifeStageColor, color: "#fff" }}
              >
                {result.lifeStage}
              </span>
            </div>

            {/* Visual Age Gauge */}
            <div className="tool-card mb-6">
              <h3 className="text-md font-bold mb-3" style={{ color: "var(--foreground)" }}>
                Age Meter
              </h3>
              <div
                className="w-full rounded-full h-6 overflow-hidden"
                style={{ background: "var(--muted-bg)" }}
              >
                <div
                  className="h-6 rounded-full transition-all duration-700 ease-out flex items-center justify-end pr-2"
                  style={{
                    width: `${Math.max(gaugePercent, 5)}%`,
                    background: "linear-gradient(90deg, #10b981, #3b82f6, #f59e0b, #ef4444)",
                  }}
                >
                  <span className="text-xs font-bold text-white drop-shadow">
                    {result.humanAge} yrs
                  </span>
                </div>
              </div>
              <div className="flex justify-between text-xs mt-1" style={{ color: "var(--muted)" }}>
                <span>0</span>
                <span>30</span>
                <span>60</span>
                <span>90</span>
                <span>120</span>
              </div>
              <div className="flex gap-3 flex-wrap mt-3">
                {["Puppy", "Junior", "Adult", "Mature", "Senior", "Geriatric"].map((stage) => (
                  <span
                    key={stage}
                    className="flex items-center gap-1 text-xs"
                    style={{
                      color: result.lifeStage === stage ? STAGE_COLORS[stage] : "var(--muted)",
                      fontWeight: result.lifeStage === stage ? 700 : 400,
                    }}
                  >
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full"
                      style={{ background: STAGE_COLORS[stage] }}
                    />
                    {stage}
                  </span>
                ))}
              </div>
            </div>

            {/* Life Stage Description */}
            <div className="tool-card mb-6">
              <h3 className="text-md font-bold mb-2" style={{ color: "var(--foreground)" }}>
                Life Stage: {result.lifeStage}
              </h3>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                {result.lifeStageDescription}
              </p>
              <h4 className="text-sm font-bold mb-2" style={{ color: "var(--foreground)" }}>
                Health Tips for the {result.lifeStage} Stage
              </h4>
              <ul className="space-y-2">
                {result.healthTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "var(--muted)" }}>
                    <span className="mt-0.5 flex-shrink-0" style={{ color: result.lifeStageColor }}>&#10003;</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Dog Age Comparison Chart */}
        <div className="tool-card mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
              Dog Age to Human Age Chart
            </h2>
            <button
              onClick={() => setShowChart(!showChart)}
              className="text-sm font-medium px-3 py-1 rounded border border-[var(--card-border)] hover:border-[var(--primary)] transition-colors"
              style={{ color: "var(--primary)" }}
            >
              {showChart ? "Hide Chart" : "Show Chart"}
            </button>
          </div>
          {showChart && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">Dog Age</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Small</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Medium</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Large</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Giant</th>
                  </tr>
                </thead>
                <tbody>
                  {ageChart.map((row) => (
                    <tr key={row.dogAge} className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-semibold">
                        {row.dogAge} year{row.dogAge !== 1 ? "s" : ""}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.small}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.medium}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.large}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.giant}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
                Human equivalent ages based on modern veterinary calculations by breed size
              </p>
            </div>
          )}
        </div>

        {/* Life Stage Guide */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Dog Life Stages Explained
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(LIFE_STAGE_INFO).map(([stage, info]) => (
              <div key={stage} className="result-card">
                <h3 className="font-semibold mb-1 flex items-center gap-2" style={{ color: "var(--foreground)" }}>
                  <span className="inline-block w-3 h-3 rounded-full" style={{ background: STAGE_COLORS[stage] }} />
                  {stage}
                </h3>
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  {info.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Fun Facts */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Fun Facts About Dog Aging
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {FUN_FACTS.map((fact, i) => (
              <div key={i} className="result-card flex items-start gap-3">
                <span className="text-2xl flex-shrink-0" role="img" aria-label="paw">&#128054;</span>
                <p className="text-sm" style={{ color: "var(--muted)" }}>{fact}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>How Does the Dog Age Calculator Work?</h2>
          <p>
            This dog age calculator uses a modern, science-based formula to convert your dog&apos;s age into human equivalent years.
            Unlike the outdated &quot;multiply by 7&quot; rule, our calculator accounts for the fact that dogs mature much faster
            in their first two years of life, and that <strong>breed size</strong> plays a significant role in how quickly a dog ages.
            A one-year-old dog, regardless of size, is roughly equivalent to a 15-year-old human -- far more mature than the
            7-year estimate the old rule would suggest.
          </p>

          <h2>Why the 7-Year Rule Is Wrong</h2>
          <p>
            The idea that one dog year equals seven human years has been around for decades, but veterinary science has long
            recognized it as inaccurate. Dogs do not age at a constant rate throughout their lives. The first year of a dog&apos;s
            life involves an extraordinary amount of physical and cognitive development -- a one-year-old dog is sexually mature
            and physically grown, which is nothing like a seven-year-old child. After the rapid maturation of the first two years,
            dogs age more gradually, and the rate depends heavily on their size. Small dogs tend to live considerably longer than
            large and giant breeds, and their aging slows more after the initial growth period.
          </p>

          <h2>The Modern Dog Age Formula</h2>
          <p>
            The formula used in this calculator is based on guidelines from the American Veterinary Medical Association and updated
            research on canine aging. Here is how it works:
          </p>
          <ul>
            <li><strong>First year:</strong> 15 human years for all sizes. This accounts for the rapid development from puppy to near-adult maturity.</li>
            <li><strong>Second year:</strong> 9 additional human years for all sizes. By age two, most dogs are fully grown and equivalent to roughly a 24-year-old human.</li>
            <li><strong>Each year after that:</strong> The rate depends on breed size -- small dogs add about 4 human years per dog year, medium dogs add 5, large dogs add 6, and giant breeds add 7.</li>
          </ul>

          <h2>How Dog Size Affects Aging</h2>
          <p>
            One of the most fascinating aspects of canine aging is the relationship between body size and lifespan. Smaller dogs
            like Chihuahuas, Toy Poodles, and Dachshunds commonly live 14-18 years, while giant breeds like Great Danes, Irish
            Wolfhounds, and Saint Bernards often live only 7-10 years. Scientists believe this difference relates to the accelerated
            growth rate of larger dogs, which may increase the rate of cellular damage and age-related diseases. Giant breed puppies
            can grow from 1 pound to over 100 pounds in their first year -- an extraordinary metabolic demand that appears to
            contribute to a shorter overall lifespan.
          </p>

          <h2>Understanding Dog Life Stages</h2>
          <p>
            Dogs progress through six recognized life stages: <strong>Puppy, Junior, Adult, Mature, Senior, and Geriatric</strong>.
            Each stage has distinct characteristics and health needs. Puppies require frequent vaccinations and socialization.
            Junior dogs need consistent training and appropriate exercise. Adults are in their prime and benefit from regular
            checkups and preventive care. Mature dogs may start showing early signs of aging and benefit from more frequent
            veterinary visits. Senior dogs often need joint support, dental care, and adjusted nutrition. Geriatric dogs require
            the most attentive care, with frequent vet visits and environmental adaptations for comfort and safety.
          </p>

          <h2>Tips for Helping Your Dog Age Well</h2>
          <p>
            Regardless of your dog&apos;s current life stage, there are steps you can take to promote a long, healthy life.
            Maintain a healthy weight -- obesity is one of the leading preventable causes of reduced lifespan in dogs. Provide
            regular exercise appropriate for their age and breed. Keep up with dental care, as periodontal disease can affect
            overall health. Feed a high-quality diet suited to their life stage. Schedule regular veterinary checkups -- annually
            for adult dogs and twice yearly for seniors. Finally, provide mental stimulation through training, puzzle toys, and
            social interaction. A well-cared-for dog can enjoy many happy, healthy years with their family.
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
            name: "Dog Age Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/dog-age-calculator`,
            applicationCategory: "LifestyleApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
