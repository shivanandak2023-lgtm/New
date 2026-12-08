"use client";

import { useState, useEffect, useCallback } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Age Calculator - Calculate Your Exact Age Online",
  description:
    "Calculate your exact age in years, months, days, hours, and minutes. Free online age calculator with birthday countdown, zodiac sign, Chinese zodiac, and fun facts.",
  keywords:
    "age calculator, how old am I, age calculator online, date of birth calculator, exact age calculator, age in days, birthday calculator, zodiac sign calculator, age in hours, next birthday countdown",
};

const ZODIAC_SIGNS = [
  { sign: "Capricorn", start: [1, 1], end: [1, 19], emoji: "\u2651", element: "Earth" },
  { sign: "Aquarius", start: [1, 20], end: [2, 18], emoji: "\u2652", element: "Air" },
  { sign: "Pisces", start: [2, 19], end: [3, 20], emoji: "\u2653", element: "Water" },
  { sign: "Aries", start: [3, 21], end: [4, 19], emoji: "\u2648", element: "Fire" },
  { sign: "Taurus", start: [4, 20], end: [5, 20], emoji: "\u2649", element: "Earth" },
  { sign: "Gemini", start: [5, 21], end: [6, 20], emoji: "\u264A", element: "Air" },
  { sign: "Cancer", start: [6, 21], end: [7, 22], emoji: "\u264B", element: "Water" },
  { sign: "Leo", start: [7, 23], end: [8, 22], emoji: "\u264C", element: "Fire" },
  { sign: "Virgo", start: [8, 23], end: [9, 22], emoji: "\u264D", element: "Earth" },
  { sign: "Libra", start: [9, 23], end: [10, 22], emoji: "\u264E", element: "Air" },
  { sign: "Scorpio", start: [10, 23], end: [11, 21], emoji: "\u264F", element: "Water" },
  { sign: "Sagittarius", start: [11, 22], end: [12, 21], emoji: "\u2650", element: "Fire" },
  { sign: "Capricorn", start: [12, 22], end: [12, 31], emoji: "\u2651", element: "Earth" },
];

const CHINESE_ZODIAC_ANIMALS = [
  { animal: "Monkey", emoji: "\uD83D\uDC12" },
  { animal: "Rooster", emoji: "\uD83D\uDC13" },
  { animal: "Dog", emoji: "\uD83D\uDC15" },
  { animal: "Pig", emoji: "\uD83D\uDC16" },
  { animal: "Rat", emoji: "\uD83D\uDC00" },
  { animal: "Ox", emoji: "\uD83D\uDC02" },
  { animal: "Tiger", emoji: "\uD83D\uDC05" },
  { animal: "Rabbit", emoji: "\uD83D\uDC07" },
  { animal: "Dragon", emoji: "\uD83D\uDC09" },
  { animal: "Snake", emoji: "\uD83D\uDC0D" },
  { animal: "Horse", emoji: "\uD83D\uDC0E" },
  { animal: "Goat", emoji: "\uD83D\uDC10" },
];

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function getZodiacSign(month: number, day: number) {
  for (const z of ZODIAC_SIGNS) {
    const afterStart = month > z.start[0] || (month === z.start[0] && day >= z.start[1]);
    const beforeEnd = month < z.end[0] || (month === z.end[0] && day <= z.end[1]);
    if (afterStart && beforeEnd) return z;
  }
  return ZODIAC_SIGNS[0];
}

function getChineseZodiac(year: number) {
  return CHINESE_ZODIAC_ANIMALS[year % 12];
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function countLeapYears(startYear: number, endYear: number): number {
  let count = 0;
  for (let y = startYear; y <= endYear; y++) {
    if (isLeapYear(y)) count++;
  }
  return count;
}

function formatBigNumber(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(2) + " billion";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + " million";
  return n.toLocaleString();
}

function calcAgeBetween(dateA: Date, dateB: Date) {
  const earlier = dateA < dateB ? dateA : dateB;
  const later = dateA < dateB ? dateB : dateA;

  let years = later.getFullYear() - earlier.getFullYear();
  let months = later.getMonth() - earlier.getMonth();
  let days = later.getDate() - earlier.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(later.getFullYear(), later.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const diffMs = later.getTime() - earlier.getTime();
  const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  return { years, months, days, totalDays };
}

interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
  totalWeeks: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  nextBirthdayDate: string;
  nextBirthdayDayOfWeek: string;
  daysUntilBirthday: number;
  dayOfWeekBorn: string;
  zodiac: { sign: string; emoji: string; element: string };
  chineseZodiac: { animal: string; emoji: string };
  leapYearsLived: number;
  heartbeats: number;
  dogYears: number;
  catYears: number;
}

interface CompareResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  olderLabel: string;
  youngerLabel: string;
}

export default function AgeCalculatorPage() {
  const [mounted, setMounted] = useState(false);
  const [dob, setDob] = useState<string>("");
  const [today, setToday] = useState<string>("");
  const [result, setResult] = useState<AgeResult | null>(null);

  // Compare two dates state
  const [compareDate1, setCompareDate1] = useState<string>("");
  const [compareDate2, setCompareDate2] = useState<string>("");
  const [compareResult, setCompareResult] = useState<CompareResult | null>(null);

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    setToday(`${y}-${m}-${d}`);
    setMounted(true);
  }, []);

  const calculate = useCallback(() => {
    if (!dob || !today) return;

    const birth = new Date(dob + "T00:00:00");
    const target = new Date(today + "T00:00:00");

    if (isNaN(birth.getTime()) || birth >= target) return;

    // Exact age in years, months, days
    let years = target.getFullYear() - birth.getFullYear();
    let months = target.getMonth() - birth.getMonth();
    let days = target.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(target.getFullYear(), target.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const diffMs = target.getTime() - birth.getTime();
    const totalDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const totalMonths = years * 12 + months;

    // Next birthday
    let nextBirthday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBirthday <= target) {
      nextBirthday = new Date(target.getFullYear() + 1, birth.getMonth(), birth.getDate());
    }
    const daysUntilBirthday = Math.ceil(
      (nextBirthday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
    );
    const nextBirthdayDayOfWeek = DAYS_OF_WEEK[nextBirthday.getDay()];
    const nextBirthdayDate = nextBirthday.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Day of the week born
    const dayOfWeekBorn = DAYS_OF_WEEK[birth.getDay()];

    // Zodiac sign
    const zodiac = getZodiacSign(birth.getMonth() + 1, birth.getDate());

    // Chinese zodiac
    const chineseZodiac = getChineseZodiac(birth.getFullYear());

    // Leap years lived
    const leapYearsLived = countLeapYears(birth.getFullYear(), target.getFullYear());

    // Heartbeats (avg 72 bpm)
    const heartbeats = Math.floor(totalMinutes * 72);

    // Dog years: first year = 15, second year = 9, each year after = 5
    let dogYears = 0;
    if (years >= 1) dogYears += 15;
    if (years >= 2) dogYears += 9;
    if (years > 2) dogYears += (years - 2) * 5;

    // Cat years: first year = 15, second year = 10, each year after = 4
    let catYears = 0;
    if (years >= 1) catYears += 15;
    if (years >= 2) catYears += 10;
    if (years > 2) catYears += (years - 2) * 4;

    setResult({
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      totalDays,
      totalHours,
      totalMinutes,
      nextBirthdayDate,
      nextBirthdayDayOfWeek,
      daysUntilBirthday,
      dayOfWeekBorn,
      zodiac,
      chineseZodiac,
      leapYearsLived,
      heartbeats,
      dogYears,
      catYears,
    });
  }, [dob, today]);

  const calculateCompare = useCallback(() => {
    if (!compareDate1 || !compareDate2) return;

    const d1 = new Date(compareDate1 + "T00:00:00");
    const d2 = new Date(compareDate2 + "T00:00:00");

    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return;
    if (d1.getTime() === d2.getTime()) {
      setCompareResult({
        years: 0,
        months: 0,
        days: 0,
        totalDays: 0,
        olderLabel: "Person 1",
        youngerLabel: "Person 2",
      });
      return;
    }

    const diff = calcAgeBetween(d1, d2);
    const olderLabel = d1 < d2 ? "Person 1" : "Person 2";
    const youngerLabel = d1 < d2 ? "Person 2" : "Person 1";

    setCompareResult({
      ...diff,
      olderLabel,
      youngerLabel,
    });
  }, [compareDate1, compareDate2]);

  if (!mounted) {
    return (
      <>
        <title>{META.title} | {SITE_NAME}</title>
        <meta name="description" content={META.description} />
        <meta name="keywords" content={META.keywords} />
        <link rel="canonical" href={`${SITE_URL}/tools/age-calculator`} />
        <meta property="og:title" content={META.title} />
        <meta property="og:description" content={META.description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/tools/age-calculator`} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={META.title} />
        <meta name="twitter:description" content={META.description} />

        <div className="max-w-4xl mx-auto px-4 py-8">
          <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
            &larr; All Tools
          </a>
          <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
            Age Calculator
          </h1>
          <p className="mb-8" style={{ color: "var(--muted)" }}>
            Calculate your exact age in years, months, days, hours, and minutes. Find your zodiac sign,
            birthday countdown, and fun facts about your life.
          </p>
          <div className="tool-card mb-8 animate-pulse">
            <div className="h-10 bg-gray-200 rounded mb-4 w-1/2"></div>
            <div className="h-10 bg-gray-200 rounded mb-4 w-1/2"></div>
            <div className="h-10 bg-gray-200 rounded w-40"></div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/age-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/age-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; All Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Age Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your exact age in years, months, days, hours, and minutes. Find your zodiac sign,
          birthday countdown, and fun facts about your life.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Input Section */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Date of Birth
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="input-field"
                max={today || undefined}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Calculate Age as of
              </label>
              <input
                type="date"
                value={today}
                onChange={(e) => setToday(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
          <button onClick={calculate} className="btn-primary mt-6 w-full md:w-auto">
            Calculate Age
          </button>
        </div>

        {/* Results */}
        {result && (
          <>
            {/* Primary Age Display */}
            <div className="result-card text-center mb-6">
              <p className="text-sm mb-2" style={{ color: "var(--muted)" }}>Your Exact Age</p>
              <p className="text-3xl font-extrabold text-[var(--primary)]">
                {result.years} years, {result.months} months, {result.days} days
              </p>
            </div>

            {/* Age in Different Units */}
            <h2 className="text-xl font-bold mb-3" style={{ color: "var(--foreground)" }}>
              Age in Different Units
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
              {[
                { label: "Total Months", value: result.totalMonths.toLocaleString() },
                { label: "Total Weeks", value: result.totalWeeks.toLocaleString() },
                { label: "Total Days", value: result.totalDays.toLocaleString() },
                { label: "Total Hours", value: result.totalHours.toLocaleString() },
                { label: "Total Minutes", value: result.totalMinutes.toLocaleString() },
                { label: "Born On", value: result.dayOfWeekBorn },
              ].map((item) => (
                <div key={item.label} className="tool-card text-center py-4">
                  <p className="text-2xl font-bold text-[var(--primary)] font-mono">{item.value}</p>
                  <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{item.label}</p>
                </div>
              ))}
            </div>

            {/* Next Birthday Countdown */}
            <div className="result-card text-center mb-6" style={{ background: "#fef3c7", borderColor: "#fde68a" }}>
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Next Birthday Countdown</p>
              <p className="text-2xl font-extrabold text-amber-700">
                {result.daysUntilBirthday} day{result.daysUntilBirthday !== 1 ? "s" : ""} to go!
              </p>
              <p className="text-sm text-amber-600 mt-1">
                {result.nextBirthdayDate} ({result.nextBirthdayDayOfWeek})
              </p>
            </div>

            {/* Zodiac & Chinese Zodiac */}
            <h2 className="text-xl font-bold mb-3" style={{ color: "var(--foreground)" }}>
              Zodiac Signs
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
              <div className="tool-card text-center py-5">
                <p className="text-3xl mb-1">{result.zodiac.emoji}</p>
                <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                  {result.zodiac.sign}
                </p>
                <p className="text-sm" style={{ color: "var(--muted)" }}>
                  Western Zodiac &middot; {result.zodiac.element} Sign
                </p>
              </div>
              <div className="tool-card text-center py-5">
                <p className="text-3xl mb-1">{result.chineseZodiac.emoji}</p>
                <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                  Year of the {result.chineseZodiac.animal}
                </p>
                <p className="text-sm" style={{ color: "var(--muted)" }}>Chinese Zodiac Animal</p>
              </div>
            </div>

            {/* Fun Facts */}
            <h2 className="text-xl font-bold mb-3" style={{ color: "var(--foreground)" }}>
              Fun Facts About Your Life
            </h2>
            <div className="tool-card mb-6">
              <ul className="space-y-3 text-sm" style={{ color: "var(--foreground)" }}>
                <li className="flex items-start gap-2">
                  <span className="text-lg">&#x1F49C;</span>
                  <span>
                    Your heart has beaten approximately{" "}
                    <strong className="text-[var(--primary)]">{formatBigNumber(result.heartbeats)} times</strong>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-lg">&#x1F30D;</span>
                  <span>
                    You have lived through{" "}
                    <strong className="text-[var(--primary)]">{result.leapYearsLived} leap year{result.leapYearsLived !== 1 ? "s" : ""}</strong>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-lg">&#x1F634;</span>
                  <span>
                    You have slept approximately{" "}
                    <strong className="text-[var(--primary)]">{Math.floor(result.totalDays * 8).toLocaleString()} hours</strong>{" "}
                    (based on 8 hours/night)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-lg">&#x1F32C;&#xFE0F;</span>
                  <span>
                    You have taken about{" "}
                    <strong className="text-[var(--primary)]">{formatBigNumber(Math.floor(result.totalMinutes * 16))} breaths</strong>{" "}
                    (avg 16 per minute)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-lg">&#x1F315;</span>
                  <span>
                    You have experienced roughly{" "}
                    <strong className="text-[var(--primary)]">{Math.floor(result.totalDays / 29.53).toLocaleString()} full moons</strong>
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-lg">{result.zodiac.emoji}</span>
                  <span>
                    Your zodiac sign is{" "}
                    <strong className="text-[var(--primary)]">{result.zodiac.sign}</strong> ({result.zodiac.element} element)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-lg">{result.chineseZodiac.emoji}</span>
                  <span>
                    Your birth year was the{" "}
                    <strong className="text-[var(--primary)]">Year of the {result.chineseZodiac.animal}</strong> in the Chinese zodiac
                  </span>
                </li>
              </ul>
            </div>

            {/* Age Comparison (Dog/Cat years) */}
            <h2 className="text-xl font-bold mb-3" style={{ color: "var(--foreground)" }}>
              Age Comparison
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
              <div className="tool-card text-center py-5">
                <p className="text-2xl mb-1">&#x1F436;</p>
                <p className="text-sm" style={{ color: "var(--muted)" }}>In Dog Years</p>
                <p className="text-2xl font-bold text-[var(--primary)]">
                  ~{result.dogYears} years old
                </p>
              </div>
              <div className="tool-card text-center py-5">
                <p className="text-2xl mb-1">&#x1F431;</p>
                <p className="text-sm" style={{ color: "var(--muted)" }}>In Cat Years</p>
                <p className="text-2xl font-bold text-[var(--primary)]">
                  ~{result.catYears} years old
                </p>
              </div>
            </div>
          </>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Compare Two Dates Section */}
        <h2 className="text-xl font-bold mb-3" style={{ color: "var(--foreground)" }}>
          Compare Two Dates
        </h2>
        <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
          Calculate the age difference between two people by entering their dates of birth.
        </p>
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Person 1 - Date of Birth
              </label>
              <input
                type="date"
                value={compareDate1}
                onChange={(e) => setCompareDate1(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>
                Person 2 - Date of Birth
              </label>
              <input
                type="date"
                value={compareDate2}
                onChange={(e) => setCompareDate2(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
          <button onClick={calculateCompare} className="btn-primary mt-6 w-full md:w-auto">
            Compare Ages
          </button>
        </div>

        {compareResult && (
          <div className="result-card text-center mb-8">
            {compareResult.totalDays === 0 ? (
              <p className="text-lg font-bold text-[var(--primary)]">
                Both people were born on the same date!
              </p>
            ) : (
              <>
                <p className="text-sm mb-2" style={{ color: "var(--muted)" }}>Age Difference</p>
                <p className="text-2xl font-extrabold text-[var(--primary)]">
                  {compareResult.years} year{compareResult.years !== 1 ? "s" : ""},{" "}
                  {compareResult.months} month{compareResult.months !== 1 ? "s" : ""},{" "}
                  {compareResult.days} day{compareResult.days !== 1 ? "s" : ""}
                </p>
                <p className="text-sm mt-2" style={{ color: "var(--muted)" }}>
                  ({compareResult.totalDays.toLocaleString()} days total)
                </p>
                <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                  {compareResult.olderLabel} is older than {compareResult.youngerLabel}
                </p>
              </>
            )}
          </div>
        )}

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>How Does the Age Calculator Work?</h2>
          <p>
            Our free online Age Calculator determines the exact difference between your date of birth and
            the current date (or any date you choose). It precisely accounts for varying month lengths
            and leap years to give you an accurate breakdown in years, months, and days. Simply enter
            your date of birth using the date picker and click &ldquo;Calculate Age&rdquo; to see your results
            instantly. The calculator also lets you change the target date, so you can find out how old
            you were or will be on any specific date in the past or future.
          </p>

          <h2>Understanding Your Age in Different Units</h2>
          <p>
            While we commonly think of age in years, there are many other ways to measure the time you
            have been alive. This calculator breaks your age down into total months, total weeks, total
            days, total hours, and total minutes. These larger numbers can offer a fascinating perspective
            on the passage of time. For example, the average person who is 30 years old has lived roughly
            10,957 days, 262,968 hours, and over 15.7 million minutes. Seeing your age expressed in these
            units can be a powerful reminder of how much time has already passed and how to make every
            moment count.
          </p>

          <h2>Your Birthday and Zodiac Signs</h2>
          <p>
            The Age Calculator also reveals the day of the week you were born on. Were you a Monday child
            or born on a sunny Sunday? Beyond your birth day, the tool identifies your Western zodiac
            sign, which is determined by the position of the sun on your birthday. Each of the twelve
            zodiac signs belongs to one of four elements: Fire (Aries, Leo, Sagittarius), Earth (Taurus,
            Virgo, Capricorn), Air (Gemini, Libra, Aquarius), and Water (Cancer, Scorpio, Pisces). Your
            Chinese zodiac animal, based on a twelve-year cycle tied to the lunar calendar, is also
            displayed. Each animal carries its own set of personality traits and cultural significance.
          </p>

          <h2>Next Birthday Countdown</h2>
          <p>
            Wondering how many days until your next birthday? The countdown feature shows you the exact
            number of days remaining, along with the full date and day of the week your next birthday
            falls on. This is perfect for planning birthday parties, requesting time off work, or simply
            building excitement as the big day approaches. Whether you are curious about when your next
            milestone birthday arrives or want to compare birthday countdowns with friends, this feature
            provides instant, accurate results.
          </p>

          <h2>Fun Facts and Age Comparisons</h2>
          <p>
            To make your age even more interesting, the calculator estimates the number of heartbeats you
            have experienced (based on an average resting heart rate of 72 beats per minute), the number
            of leap years you have lived through, approximate total hours of sleep, and the number of
            full moons you have witnessed. Additionally, the tool converts your age into dog years and
            cat years using widely recognized conversion formulas. In dog years, the first year equals
            about 15 human years, the second equals 9, and each additional year equals roughly 5. For
            cats, the first year equals 15, the second equals 10, and each year after that adds about 4
            cat years. These fun metrics add a layer of entertainment and can be great conversation
            starters or social media content.
          </p>

          <h2>Compare Two Birthdays</h2>
          <p>
            The age difference comparison feature lets you enter two dates of birth and instantly see the
            exact difference in years, months, and days between two people. This is useful for parents
            comparing siblings, couples curious about their age gap, or anyone who wants to know the
            precise difference between two birthdays. The tool tells you who is older, by how much, and
            the total number of days between the two dates.
          </p>

          <h2>Common Uses for the Age Calculator</h2>
          <ul>
            <li>Determine your exact age for official documents, visa applications, or legal purposes</li>
            <li>Calculate your age on a specific date in the past or future for eligibility checks</li>
            <li>Find out how many days until your next birthday for event planning</li>
            <li>Discover your zodiac sign and Chinese zodiac animal for personality insights</li>
            <li>Share fun facts about your age on social media or with friends and family</li>
            <li>Check age eligibility for exams, retirement benefits, or insurance policies</li>
            <li>Compare the age difference between two people such as siblings, partners, or friends</li>
            <li>Calculate how old someone would be on a future date for milestone planning</li>
          </ul>
        </div>
      </div>

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Age Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/age-calculator`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
