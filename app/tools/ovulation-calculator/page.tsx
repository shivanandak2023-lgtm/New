"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Ovulation Calculator & Fertility Calendar - Track Your Fertile Days",
  description:
    "Free ovulation calculator and fertility calendar. Find your ovulation date, fertile window, and next period. Track 3 future cycles with a color-coded calendar.",
  keywords:
    "ovulation calculator, fertility calculator, when am I ovulating, fertile window calculator, ovulation calendar, when is my next period",
};

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

interface CycleInfo {
  periodStart: Date;
  periodEnd: Date;
  fertileStart: Date;
  ovulationDate: Date;
  fertileEnd: Date;
  nextPeriod: Date;
  nextPeriodEnd: Date;
}

function calcCycle(
  periodStart: Date,
  cycleLength: number,
  periodLength: number
): CycleInfo {
  const ovulationDay = cycleLength - 14;
  const ovulationDate = addDays(periodStart, ovulationDay);
  const nextPeriod = addDays(periodStart, cycleLength);
  return {
    periodStart,
    periodEnd: addDays(periodStart, periodLength - 1),
    fertileStart: addDays(ovulationDate, -5),
    ovulationDate,
    fertileEnd: ovulationDate,
    nextPeriod,
    nextPeriodEnd: addDays(nextPeriod, periodLength - 1),
  };
}

export default function OvulationCalculatorPage() {
  const [lastPeriod, setLastPeriod] = useState("");
  const [cycleLength, setCycleLength] = useState("28");
  const [periodLength, setPeriodLength] = useState("5");
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    setToday(now);
  }, []);

  const cycleDays = Math.min(45, Math.max(21, parseInt(cycleLength) || 28));
  const periodDays = Math.min(7, Math.max(3, parseInt(periodLength) || 5));
  const hasInput = lastPeriod.length > 0;
  const periodDate = hasInput ? new Date(lastPeriod + "T00:00:00") : null;

  const cycles: CycleInfo[] = [];
  if (periodDate && !isNaN(periodDate.getTime())) {
    for (let i = 0; i < 3; i++) {
      const start = addDays(periodDate, cycleDays * i);
      cycles.push(calcCycle(start, cycleDays, periodDays));
    }
  }

  // Build calendar months
  const calendarMonths: {
    label: string;
    days: { date: Date; type: string }[];
  }[] = [];
  if (cycles.length > 0 && periodDate) {
    const startMonth = new Date(
      periodDate.getFullYear(),
      periodDate.getMonth(),
      1
    );
    for (let m = 0; m < 3; m++) {
      const monthStart = new Date(
        startMonth.getFullYear(),
        startMonth.getMonth() + m,
        1
      );
      const monthEnd = new Date(
        startMonth.getFullYear(),
        startMonth.getMonth() + m + 1,
        0
      );
      const days: { date: Date; type: string }[] = [];

      // Pad start of month to align with day of week
      const startDay = monthStart.getDay();
      for (let p = 0; p < startDay; p++) {
        days.push({ date: addDays(monthStart, p - startDay), type: "pad" });
      }

      for (let d = 1; d <= monthEnd.getDate(); d++) {
        const date = new Date(
          monthStart.getFullYear(),
          monthStart.getMonth(),
          d
        );
        const ds = toDateString(date);
        let type = "safe";

        for (const c of cycles) {
          if (ds === toDateString(c.ovulationDate)) {
            type = "ovulation";
            break;
          }
          if (
            ds >= toDateString(c.fertileStart) &&
            ds <= toDateString(c.fertileEnd)
          ) {
            type = "fertile";
            break;
          }
          if (
            ds >= toDateString(c.periodStart) &&
            ds <= toDateString(c.periodEnd)
          ) {
            type = "period";
            break;
          }
          // Next period prediction (light red)
          if (
            ds >= toDateString(c.nextPeriod) &&
            ds <= toDateString(c.nextPeriodEnd)
          ) {
            type = "nextperiod";
            break;
          }
        }
        days.push({ date, type });
      }

      calendarMonths.push({
        label: monthStart.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        }),
        days,
      });
    }
  }

  const dayColors: Record<string, string> = {
    ovulation: "bg-emerald-600 text-white font-bold ring-2 ring-emerald-400",
    fertile: "bg-green-100 text-green-800",
    period: "bg-red-200 text-red-800",
    nextperiod: "bg-red-100 text-red-500",
    safe: "bg-gray-100 text-gray-500",
    pad: "text-gray-300",
  };

  // Compute safe and unsafe day counts for current cycle
  let safeDays = 0;
  let unsafeDays = 0;
  if (cycles.length > 0) {
    const c = cycles[0];
    const fertileStartStr = toDateString(c.fertileStart);
    const fertileEndStr = toDateString(c.fertileEnd);
    for (let d = 0; d < cycleDays; d++) {
      const day = addDays(c.periodStart, d);
      const ds = toDateString(day);
      if (ds >= fertileStartStr && ds <= fertileEndStr) {
        unsafeDays++;
      } else {
        safeDays++;
      }
    }
  }

  return (
    <>
      <title>
        {META.title} | {SITE_NAME}
      </title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link
        rel="canonical"
        href={`${SITE_URL}/tools/ovulation-calculator`}
      />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`/tools/ovulation-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a
          href="/"
          className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block"
        >
          &larr; All Tools
        </a>

        <h1
          className="text-3xl font-extrabold mb-2"
          style={{ color: "var(--foreground)" }}
        >
          Ovulation Calculator &amp; Fertility Calendar
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Find your most fertile days and estimated ovulation date. Enter your
          last period date, cycle length, and period length to see a color-coded
          fertility calendar for the next 3 cycles.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ---- INPUTS ---- */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label
                className="block text-sm font-medium mb-1"
                style={{ color: "var(--foreground)" }}
              >
                First Day of Last Period
              </label>
              <input
                type="date"
                value={lastPeriod}
                onChange={(e) => setLastPeriod(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label
                className="block text-sm font-medium mb-1"
                style={{ color: "var(--foreground)" }}
              >
                Average Cycle Length (days)
              </label>
              <input
                type="number"
                value={cycleLength}
                onChange={(e) => setCycleLength(e.target.value)}
                className="input-field"
                min="21"
                max="45"
                placeholder="28"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Typical range: 21&ndash;45 days (default 28)
              </p>
            </div>
            <div>
              <label
                className="block text-sm font-medium mb-1"
                style={{ color: "var(--foreground)" }}
              >
                Average Period Length (days)
              </label>
              <input
                type="number"
                value={periodLength}
                onChange={(e) => setPeriodLength(e.target.value)}
                className="input-field"
                min="3"
                max="7"
                placeholder="5"
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Typical range: 3&ndash;7 days (default 5)
              </p>
            </div>
          </div>
        </div>

        {/* ---- RESULTS ---- */}
        {cycles.length > 0 && (
          <div className="mb-8">
            {/* Key dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div
                className="result-card text-center"
                style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}
              >
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Estimated Ovulation
                </p>
                <p className="text-xl font-bold text-green-700">
                  {formatDate(cycles[0].ovulationDate)}
                </p>
              </div>
              <div
                className="result-card text-center"
                style={{ background: "#fefce8", borderColor: "#fef08a" }}
              >
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Fertile Window
                </p>
                <p className="text-lg font-bold text-amber-700">
                  {formatDate(cycles[0].fertileStart)} &ndash;{" "}
                  {formatDate(cycles[0].fertileEnd)}
                </p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Next Period
                </p>
                <p className="text-xl font-bold text-[var(--primary)]">
                  {formatDate(cycles[0].nextPeriod)}
                </p>
              </div>
              <div
                className="result-card text-center"
                style={{ background: "#f0f9ff", borderColor: "#bae6fd" }}
              >
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                  Safe / Unsafe Days
                </p>
                <p className="text-lg font-bold">
                  <span className="text-gray-600">{safeDays} safe</span>
                  {" / "}
                  <span className="text-red-600">{unsafeDays} unsafe</span>
                </p>
              </div>
            </div>

            {/* Current cycle status */}
            {today && (
              <div className="tool-card mb-6">
                <h2
                  className="text-lg font-bold mb-3"
                  style={{ color: "var(--foreground)" }}
                >
                  Current Status
                </h2>
                {(() => {
                  const todayStr = toDateString(today);
                  const c = cycles[0];
                  const inPeriod =
                    todayStr >= toDateString(c.periodStart) &&
                    todayStr <= toDateString(c.periodEnd);
                  const inFertile =
                    todayStr >= toDateString(c.fertileStart) &&
                    todayStr <= toDateString(c.fertileEnd);
                  const isOvulation =
                    todayStr === toDateString(c.ovulationDate);
                  const daysToOvulation = Math.round(
                    (c.ovulationDate.getTime() - today.getTime()) /
                      (1000 * 60 * 60 * 24)
                  );
                  const daysToPeriod = Math.round(
                    (c.nextPeriod.getTime() - today.getTime()) /
                      (1000 * 60 * 60 * 24)
                  );

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="text-center p-3 rounded-lg bg-gray-50">
                        <p
                          className="text-xs mb-1"
                          style={{ color: "var(--muted)" }}
                        >
                          Today&apos;s Phase
                        </p>
                        <p className="font-bold text-sm">
                          {isOvulation
                            ? "Ovulation Day"
                            : inFertile
                            ? "Fertile Window"
                            : inPeriod
                            ? "Menstruation"
                            : "Non-Fertile Phase"}
                        </p>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-gray-50">
                        <p
                          className="text-xs mb-1"
                          style={{ color: "var(--muted)" }}
                        >
                          Days to Ovulation
                        </p>
                        <p className="font-bold text-sm">
                          {daysToOvulation > 0
                            ? `${daysToOvulation} days`
                            : daysToOvulation === 0
                            ? "Today"
                            : "Already passed"}
                        </p>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-gray-50">
                        <p
                          className="text-xs mb-1"
                          style={{ color: "var(--muted)" }}
                        >
                          Days to Next Period
                        </p>
                        <p className="font-bold text-sm">
                          {daysToPeriod > 0
                            ? `${daysToPeriod} days`
                            : daysToPeriod === 0
                            ? "Today"
                            : "Already started"}
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* 3 Cycles Table */}
            <div className="tool-card mb-6">
              <h2
                className="text-lg font-bold mb-4"
                style={{ color: "var(--foreground)" }}
              >
                Next 3 Cycles Predicted
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">
                        Cycle
                      </th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">
                        Period
                      </th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">
                        Fertile Window
                      </th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">
                        Ovulation
                      </th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-center">
                        Next Period
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {cycles.map((c, i) => (
                      <tr key={i} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2 font-medium">
                          Cycle {i + 1}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center text-red-600">
                          {formatDate(c.periodStart)} &ndash;{" "}
                          {formatDate(c.periodEnd)}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center text-green-600">
                          {formatDate(c.fertileStart)} &ndash;{" "}
                          {formatDate(c.fertileEnd)}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center font-bold text-green-700">
                          {formatDate(c.ovulationDate)}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-center text-red-400">
                          {formatDate(c.nextPeriod)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Fertility Calendar */}
            <div className="tool-card mb-6">
              <h2
                className="text-lg font-bold mb-4"
                style={{ color: "var(--foreground)" }}
              >
                Fertility Calendar
              </h2>
              <div className="flex flex-wrap gap-3 mb-4 text-xs">
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 rounded bg-red-200 border border-red-300"></span>{" "}
                  Period
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 rounded bg-green-100 border border-green-300"></span>{" "}
                  Fertile
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 rounded bg-emerald-600"></span>{" "}
                  Ovulation
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 rounded bg-red-100 border border-red-200"></span>{" "}
                  Next Period (predicted)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-4 rounded bg-gray-100 border border-gray-300"></span>{" "}
                  Safe Days
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {calendarMonths.map((month) => (
                  <div key={month.label}>
                    <h3
                      className="text-sm font-bold mb-2 text-center"
                      style={{ color: "var(--foreground)" }}
                    >
                      {month.label}
                    </h3>
                    <div className="grid grid-cols-7 gap-1 text-xs text-center">
                      {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                        <div
                          key={d}
                          className="font-medium py-1"
                          style={{ color: "var(--muted)" }}
                        >
                          {d}
                        </div>
                      ))}
                      {month.days.map((d, i) => (
                        <div
                          key={i}
                          className={`py-1 rounded ${
                            dayColors[d.type] || ""
                          } ${d.type === "pad" ? "invisible" : ""}`}
                          title={
                            d.type === "ovulation"
                              ? "Ovulation Day"
                              : d.type === "fertile"
                              ? "Fertile Window"
                              : d.type === "period"
                              ? "Period"
                              : d.type === "nextperiod"
                              ? "Predicted Next Period"
                              : "Safe Day"
                          }
                        >
                          {d.type === "ovulation" ? (
                            <span>
                              {d.date.getDate()}
                              <span className="block text-[8px] leading-none">
                                &#9733;
                              </span>
                            </span>
                          ) : (
                            d.date.getDate()
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="tool-card">
                <h2
                  className="text-lg font-bold mb-3"
                  style={{ color: "var(--foreground)" }}
                >
                  Tips for Conception
                </h2>
                <ul
                  className="list-disc list-inside space-y-2 text-sm"
                  style={{ color: "var(--foreground)" }}
                >
                  <li>
                    Have intercourse during your fertile window, especially the
                    2-3 days before ovulation and on ovulation day.
                  </li>
                  <li>
                    Track basal body temperature (BBT) each morning before
                    getting out of bed to confirm ovulation patterns.
                  </li>
                  <li>
                    Monitor cervical mucus changes — clear, stretchy, egg-white
                    consistency indicates peak fertility.
                  </li>
                  <li>
                    Consider using ovulation predictor kits (OPKs) which detect
                    the LH surge 24-36 hours before ovulation.
                  </li>
                  <li>
                    Maintain a healthy weight, reduce stress, avoid smoking and
                    excessive alcohol, and take folic acid supplements.
                  </li>
                  <li>
                    Both partners should stay hydrated and maintain a balanced
                    diet rich in folate, zinc, and antioxidants.
                  </li>
                </ul>
              </div>
              <div className="tool-card">
                <h2
                  className="text-lg font-bold mb-3"
                  style={{ color: "var(--foreground)" }}
                >
                  Tips for Avoiding Pregnancy
                </h2>
                <ul
                  className="list-disc list-inside space-y-2 text-sm"
                  style={{ color: "var(--foreground)" }}
                >
                  <li>
                    Avoid unprotected intercourse during your fertile window (5
                    days before ovulation through ovulation day).
                  </li>
                  <li>
                    Use reliable contraception such as condoms, hormonal birth
                    control, or an IUD rather than relying on calendar methods
                    alone.
                  </li>
                  <li>
                    Calendar-based methods (rhythm method) have a typical-use
                    failure rate of about 12-24% per year.
                  </li>
                  <li>
                    Sperm can survive in the reproductive tract for up to 5 days,
                    so the unsafe window is wider than many assume.
                  </li>
                  <li>
                    Irregular cycles make calendar methods less reliable. Consult
                    your healthcare provider for the best option.
                  </li>
                  <li>
                    Emergency contraception is available if unprotected
                    intercourse occurs during the fertile window.
                  </li>
                </ul>
              </div>
            </div>

            {/* Disclaimer */}
            <div
              className="result-card mb-6"
              style={{
                background: "#fefce8",
                borderColor: "#fde68a",
              }}
            >
              <p className="text-sm font-medium text-amber-800">
                Disclaimer: This calculator provides estimates only. Consult
                your doctor for medical advice.
              </p>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ---- SEO CONTENT ---- */}
        <div className="seo-content tool-card">
          <h2>Ovulation Calculator: Track Your Most Fertile Days</h2>
          <p style={{ color: "var(--foreground)" }}>
            Understanding your ovulation cycle is essential whether you are
            trying to conceive or simply want to understand your body better.
            Ovulation typically occurs about 14 days before your next period
            starts. This ovulation calculator uses your last menstrual period
            date and average cycle length to estimate when you are most likely to
            ovulate, giving you a clear picture of your fertile window each
            month. By knowing your ovulation date, you can time intercourse
            strategically for conception or take precautions to avoid pregnancy
            during your most fertile days.
          </p>

          <h2>How Does Ovulation Work?</h2>
          <p style={{ color: "var(--foreground)" }}>
            Ovulation is the release of a mature egg from one of your ovaries.
            The egg travels down the fallopian tube where it can be fertilized by
            sperm. The egg survives for about 12 to 24 hours after release, while
            sperm can survive in the female reproductive tract for up to five
            days. This means your fertile window extends from about five days
            before ovulation through the day of ovulation itself — a total of
            approximately six days per cycle. The process is controlled by
            hormones including follicle-stimulating hormone (FSH) and
            luteinizing hormone (LH). The LH surge, which happens 24-36 hours
            before ovulation, is what ovulation predictor kits detect.
          </p>

          <h2>Understanding Your Fertile Window</h2>
          <p style={{ color: "var(--foreground)" }}>
            Your fertile window is the span of days during which intercourse can
            lead to pregnancy. The most fertile days are the two to three days
            leading up to and including ovulation day. For a typical 28-day
            cycle, ovulation occurs around day 14, making days 9 through 14 the
            fertile window. Cycles shorter or longer than 28 days shift this
            window accordingly. If your cycle is 32 days, ovulation likely occurs
            around day 18 instead. The days outside of the fertile window are
            considered safer, though no calendar method provides absolute
            certainty about fertility.
          </p>

          <h2>Signs of Ovulation</h2>
          <p style={{ color: "var(--foreground)" }}>
            Many women experience physical signs that indicate ovulation is
            approaching or occurring. These include changes in cervical mucus
            (becoming clear, stretchy, and similar to egg whites), a slight rise
            in basal body temperature (BBT) after ovulation (typically 0.5-1
            degree Fahrenheit), mild pelvic pain or cramping on one side (called
            mittelschmerz), breast tenderness, increased libido, and light
            spotting. Some women also notice heightened senses of smell or taste.
            Tracking these signs alongside this fertility calculator can help you
            pinpoint your most fertile days more accurately.
          </p>

          <h2>Cycle Length Variations and Irregular Periods</h2>
          <p style={{ color: "var(--foreground)" }}>
            A normal menstrual cycle ranges from 21 to 35 days. Shorter cycles
            mean ovulation occurs earlier, while longer cycles mean it occurs
            later. Stress, travel, illness, weight changes, and exercise can all
            affect your cycle length from month to month. For the most accurate
            results with this ovulation calendar, track your cycle length for
            several months and use the average. If your cycle is consistently
            irregular (varying by more than 7-9 days from cycle to cycle),
            consider consulting a healthcare provider for personalized fertility
            guidance. Conditions such as polycystic ovary syndrome (PCOS),
            thyroid disorders, and perimenopause can cause irregular ovulation.
          </p>

          <h3>When to Take a Pregnancy Test</h3>
          <p style={{ color: "var(--foreground)" }}>
            If you are trying to conceive, the best time to take a pregnancy test
            is after a missed period — typically about 14 days after ovulation.
            Testing too early may produce a false negative because the hormone
            hCG (human chorionic gonadotropin) may not yet be at detectable
            levels. For the most accurate result, use a first-morning urine
            sample and wait until at least one day after your expected period
            date.
          </p>

          <h3>The Luteal Phase Explained</h3>
          <p style={{ color: "var(--foreground)" }}>
            The luteal phase is the second half of your menstrual cycle, spanning
            from ovulation to the start of your next period. It is typically 14
            days long (which is why this calculator subtracts 14 from your cycle
            length). During this phase, the corpus luteum produces progesterone
            to prepare the uterine lining for potential implantation. If
            fertilization does not occur, progesterone levels drop and
            menstruation begins. A luteal phase shorter than 10 days may make it
            harder to sustain a pregnancy and could warrant medical evaluation.
          </p>

          <h3>Disclaimer</h3>
          <p style={{ color: "var(--muted)" }}>
            This calculator provides estimates only. Consult your doctor for
            medical advice. Individual cycles vary, and this tool should not be
            used as a form of birth control. For medical advice regarding
            fertility, contraception, or reproductive health, please consult
            your healthcare provider.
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
            name: "Ovulation Calculator & Fertility Calendar",
            description: META.description,
            url: `${SITE_URL}/tools/ovulation-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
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
