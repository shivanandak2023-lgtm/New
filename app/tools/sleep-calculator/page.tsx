"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Sleep Calculator - Sleep Cycle & Bedtime Calculator",
  description:
    "Free sleep calculator to find the best time to go to sleep and wake up. Calculate optimal sleep and wake times based on 90-minute sleep cycles for better rest.",
  keywords:
    "sleep calculator, sleep cycle calculator, what time should I wake up, what time should I go to sleep, sleep schedule calculator, bedtime calculator, sleep cycles, optimal sleep time",
};

const FALL_ASLEEP_MINUTES = 15;
const CYCLE_MINUTES = 90;

interface SleepOption {
  time: Date;
  cycles: number;
  hours: number;
  quality: "green" | "yellow" | "red";
}

function formatTime12(date: Date): string {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${hours}:${minutes.toString().padStart(2, "0")} ${ampm}`;
}

function getQuality(cycles: number): "green" | "yellow" | "red" {
  if (cycles >= 5) return "green";
  if (cycles === 4) return "yellow";
  return "red";
}

function getQualityLabel(quality: "green" | "yellow" | "red"): string {
  if (quality === "green") return "Optimal";
  if (quality === "yellow") return "Okay";
  return "Not recommended";
}

function getQualityStyles(quality: "green" | "yellow" | "red") {
  if (quality === "green")
    return { background: "#f0fdf4", borderColor: "#86efac", color: "#166534" };
  if (quality === "yellow")
    return { background: "#fefce8", borderColor: "#fde047", color: "#854d0e" };
  return { background: "#fef2f2", borderColor: "#fca5a5", color: "#991b1b" };
}

export default function SleepCalculatorPage() {
  const [mode, setMode] = useState<"wake" | "sleep">("wake");
  const [hour, setHour] = useState<string>("");
  const [minute, setMinute] = useState<string>("");
  const [ampm, setAmpm] = useState<string>("AM");
  const [results, setResults] = useState<SleepOption[] | null>(null);

  // Initialize time with useEffect to avoid hydration mismatch
  useEffect(() => {
    const now = new Date();
    let h = now.getHours();
    const ap = h >= 12 ? "PM" : "AM";
    h = h % 12;
    if (h === 0) h = 12;
    setHour(h.toString());
    setMinute(now.getMinutes().toString().padStart(2, "0"));
    setAmpm(ap);
  }, []);

  function calculate() {
    const h = parseInt(hour);
    const m = parseInt(minute);
    if (isNaN(h) || isNaN(m) || h < 1 || h > 12 || m < 0 || m > 59) return;

    let hours24 = h;
    if (ampm === "AM" && hours24 === 12) hours24 = 0;
    if (ampm === "PM" && hours24 !== 12) hours24 += 12;

    const baseDate = new Date();
    baseDate.setHours(hours24, m, 0, 0);

    const options: SleepOption[] = [];

    if (mode === "wake") {
      // User wants to wake up at this time -- calculate when to go to sleep
      for (let cycles = 6; cycles >= 3; cycles--) {
        const sleepTime = new Date(baseDate.getTime());
        sleepTime.setMinutes(
          sleepTime.getMinutes() - cycles * CYCLE_MINUTES - FALL_ASLEEP_MINUTES
        );
        options.push({
          time: sleepTime,
          cycles,
          hours: (cycles * CYCLE_MINUTES) / 60,
          quality: getQuality(cycles),
        });
      }
    } else {
      // User wants to go to sleep at this time -- calculate when to wake up
      for (let cycles = 3; cycles <= 6; cycles++) {
        const wakeTime = new Date(baseDate.getTime());
        wakeTime.setMinutes(
          wakeTime.getMinutes() + FALL_ASLEEP_MINUTES + cycles * CYCLE_MINUTES
        );
        options.push({
          time: wakeTime,
          cycles,
          hours: (cycles * CYCLE_MINUTES) / 60,
          quality: getQuality(cycles),
        });
      }
    }

    setResults(options);
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/sleep-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/sleep-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>Sleep Calculator</h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Find the best time to go to sleep or wake up based on 90-minute sleep cycles. Get the optimal rest your body needs.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Mode Selector */}
        <div className="tool-card mb-8">
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <button
              onClick={() => { setMode("wake"); setResults(null); }}
              className={`flex-1 px-4 py-3 rounded-lg font-semibold text-sm border transition-all ${
                mode === "wake"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                  : "bg-transparent border-[var(--card-border)] hover:border-[var(--primary)]"
              }`}
              style={mode !== "wake" ? { color: "var(--foreground)" } : undefined}
            >
              I want to wake up at...
            </button>
            <button
              onClick={() => { setMode("sleep"); setResults(null); }}
              className={`flex-1 px-4 py-3 rounded-lg font-semibold text-sm border transition-all ${
                mode === "sleep"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                  : "bg-transparent border-[var(--card-border)] hover:border-[var(--primary)]"
              }`}
              style={mode !== "sleep" ? { color: "var(--foreground)" } : undefined}
            >
              I want to go to sleep at...
            </button>
          </div>

          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            {mode === "wake"
              ? "Enter the time you need to wake up, and we'll calculate the best bedtimes for you."
              : "Enter the time you plan to go to sleep, and we'll calculate the best wake-up times for you."}
          </p>

          {/* Time Picker */}
          <div className="flex items-end gap-3 flex-wrap">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Hour</label>
              <select
                value={hour}
                onChange={(e) => setHour(e.target.value)}
                className="input-field"
                style={{ minWidth: "80px" }}
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                  <option key={h} value={h.toString()}>{h}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Minute</label>
              <select
                value={minute}
                onChange={(e) => setMinute(e.target.value)}
                className="input-field"
                style={{ minWidth: "80px" }}
              >
                {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                  <option key={m} value={m.toString().padStart(2, "0")}>
                    {m.toString().padStart(2, "0")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>AM/PM</label>
              <select
                value={ampm}
                onChange={(e) => setAmpm(e.target.value)}
                className="input-field"
                style={{ minWidth: "80px" }}
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
            <div>
              <button onClick={calculate} className="btn-primary">
                Calculate
              </button>
            </div>
          </div>

          <p className="text-xs mt-3" style={{ color: "var(--muted)" }}>
            * Calculations include ~15 minutes to fall asleep
          </p>
        </div>

        {/* Results */}
        {results && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
              {mode === "wake" ? "Go to sleep at one of these times:" : "Set your alarm for one of these times:"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {results.map((option, i) => {
                const styles = getQualityStyles(option.quality);
                return (
                  <div
                    key={i}
                    className="result-card text-center p-5"
                    style={{
                      background: styles.background,
                      borderColor: styles.borderColor,
                      borderWidth: "2px",
                    }}
                  >
                    <p className="text-3xl font-extrabold mb-1" style={{ color: styles.color }}>
                      {formatTime12(option.time)}
                    </p>
                    <p className="text-sm font-semibold mb-1" style={{ color: styles.color }}>
                      {option.cycles} cycles &middot; {option.hours} hours of sleep
                    </p>
                    <span
                      className="inline-block text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: styles.color,
                        color: "#fff",
                      }}
                    >
                      {getQualityLabel(option.quality)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Sleep Duration Recommendations */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Recommended Sleep Duration by Age
          </h2>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[var(--muted-bg)]">
                <th className="border border-[var(--card-border)] px-3 py-2 text-left">Age Group</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-right">Recommended Hours</th>
              </tr>
            </thead>
            <tbody>
              {[
                { group: "Newborns (0-3 months)", hours: "14-17 hours" },
                { group: "Infants (4-11 months)", hours: "12-15 hours" },
                { group: "Toddlers (1-2 years)", hours: "11-14 hours" },
                { group: "Preschoolers (3-5 years)", hours: "10-13 hours" },
                { group: "School-age (6-13 years)", hours: "9-11 hours" },
                { group: "Teenagers (14-17 years)", hours: "8-10 hours" },
                { group: "Young Adults (18-25 years)", hours: "7-9 hours" },
                { group: "Adults (26-64 years)", hours: "7-9 hours" },
                { group: "Older Adults (65+ years)", hours: "7-8 hours" },
              ].map((row) => (
                <tr key={row.group} className="hover:bg-[var(--muted-bg)]">
                  <td className="border border-[var(--card-border)] px-3 py-2">{row.group}</td>
                  <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{row.hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
            Source: National Sleep Foundation recommendations
          </p>
        </div>

        {/* Sleep Hygiene Tips */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Tips for Better Sleep Hygiene
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: "Stick to a Schedule",
                desc: "Go to bed and wake up at the same time every day, even on weekends. Consistency reinforces your body's sleep-wake cycle.",
              },
              {
                title: "Create a Restful Environment",
                desc: "Keep your bedroom cool (60-67 F / 15-19 C), dark, and quiet. Consider blackout curtains, earplugs, or a white noise machine.",
              },
              {
                title: "Limit Screen Time",
                desc: "Avoid phones, tablets, and computers at least 30-60 minutes before bed. Blue light suppresses melatonin production.",
              },
              {
                title: "Watch What You Eat & Drink",
                desc: "Avoid large meals, caffeine, and alcohol close to bedtime. Caffeine can stay in your system for 6-8 hours.",
              },
              {
                title: "Exercise Regularly",
                desc: "Regular physical activity can help you fall asleep faster and enjoy deeper sleep, but avoid vigorous exercise close to bedtime.",
              },
              {
                title: "Manage Stress & Worries",
                desc: "Try relaxation techniques like deep breathing, meditation, or journaling before bed to calm your mind.",
              },
            ].map((tip) => (
              <div key={tip.title} className="result-card">
                <h3 className="font-semibold mb-1" style={{ color: "var(--foreground)" }}>{tip.title}</h3>
                <p className="text-sm" style={{ color: "var(--muted)" }}>{tip.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>How Does the Sleep Calculator Work?</h2>
          <p>
            This sleep calculator helps you find the ideal times to fall asleep and wake up by working with your body's natural
            <strong> sleep cycles</strong>. Each sleep cycle lasts approximately 90 minutes and consists of multiple stages, including
            light sleep, deep sleep, and REM (rapid eye movement) sleep. Waking up at the end of a complete cycle -- rather than
            in the middle of one -- helps you feel more refreshed and alert, even if you have slept fewer total hours.
          </p>

          <h2>Understanding Sleep Cycles</h2>
          <p>
            A typical night of sleep includes 4 to 6 complete sleep cycles. Each cycle progresses through four stages:
          </p>
          <ul>
            <li><strong>Stage 1 (N1) -- Light Sleep:</strong> The transition between wakefulness and sleep, lasting 1-5 minutes. Your muscles relax and brain activity begins to slow.</li>
            <li><strong>Stage 2 (N2) -- Light Sleep:</strong> Heart rate and body temperature drop. This stage accounts for about 50% of total sleep time and is important for memory consolidation.</li>
            <li><strong>Stage 3 (N3) -- Deep Sleep:</strong> Also known as slow-wave sleep, this is the most restorative stage. Growth hormone is released, tissues are repaired, and the immune system is strengthened.</li>
            <li><strong>REM Sleep:</strong> The brain becomes highly active, and most vivid dreaming occurs. REM sleep is critical for learning, memory processing, and emotional regulation. REM periods get longer as the night progresses.</li>
          </ul>

          <h2>Why 90-Minute Cycles Matter</h2>
          <p>
            When you wake up during deep sleep (Stage 3) or in the middle of a REM period, you are likely to experience
            <strong> sleep inertia</strong> -- that groggy, disoriented feeling that can last for 30 minutes or more. By timing your alarm
            to coincide with the end of a complete 90-minute cycle, you wake during lighter sleep stages and feel significantly more rested.
            This is why someone who sleeps 7.5 hours (5 cycles) often feels better than someone who sleeps 8 hours but wakes mid-cycle.
          </p>

          <h2>The 15-Minute Fall-Asleep Buffer</h2>
          <p>
            The average healthy adult takes about 10-20 minutes to fall asleep. This calculator uses a 15-minute average as the
            fall-asleep buffer when computing your ideal bedtime or wake-up time. If you tend to fall asleep faster or slower than
            average, you can mentally adjust the suggested times by a few minutes.
          </p>

          <h2>Circadian Rhythm and Sleep Quality</h2>
          <p>
            Your <strong>circadian rhythm</strong> is the internal 24-hour clock that regulates your sleep-wake cycle. It is influenced
            primarily by light exposure, but also by meal times, physical activity, and social cues. When your sleep schedule is aligned
            with your circadian rhythm, you fall asleep more easily, sleep more deeply, and wake up feeling more energized.
            Disruptions to this rhythm -- such as jet lag, shift work, or irregular sleep schedules -- can lead to poor sleep quality,
            daytime fatigue, and long-term health issues.
          </p>

          <h2>How Many Hours of Sleep Do You Need?</h2>
          <p>
            The National Sleep Foundation recommends that adults aged 18-64 get <strong>7-9 hours of sleep</strong> per night.
            Teenagers need 8-10 hours, school-age children need 9-11 hours, and older adults (65+) may function well on 7-8 hours.
            Individual needs vary based on genetics, lifestyle, and overall health. Consistently getting less than 6 hours of sleep
            is associated with increased risk of obesity, heart disease, diabetes, and cognitive decline.
          </p>

          <h2>Tips for Optimizing Your Sleep Schedule</h2>
          <p>
            Use this sleep calculator to establish a consistent bedtime and wake-up time. Pair it with good sleep hygiene habits:
            maintain a cool, dark sleeping environment (60-67 degrees Fahrenheit is ideal), avoid caffeine at least 6 hours before bed,
            limit blue light exposure from screens in the hour before sleep, and create a relaxing pre-sleep routine. Regular physical
            activity during the day also promotes better sleep at night, though vigorous exercise should be completed at least
            3 hours before bedtime.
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
            name: "Sleep Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/sleep-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
