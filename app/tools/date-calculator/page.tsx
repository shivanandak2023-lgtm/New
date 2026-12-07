"use client";

import { useState, useEffect, useCallback } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Date Calculator - Add Days, Date Difference & Countdown",
  description:
    "Free online date calculator. Calculate days between dates, add or subtract days/weeks/months/years, find business days, and count days from today to any date.",
  keywords:
    "date calculator, days between dates, date difference calculator, add days to date, how many days until, days from now, business days calculator, subtract days from date, date countdown, weeks between dates",
};

type Tab = "between" | "addsubtract" | "fromtoday";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function formatDateLong(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseLocal(s: string): Date {
  return new Date(s + "T00:00:00");
}

function countBusinessDays(start: Date, end: Date): number {
  let s = start < end ? new Date(start) : new Date(end);
  const e = start < end ? new Date(end) : new Date(start);
  let count = 0;
  while (s < e) {
    const dow = s.getDay();
    if (dow !== 0 && dow !== 6) count++;
    s.setDate(s.getDate() + 1);
  }
  return count;
}

function getFullDiff(start: Date, end: Date) {
  const diffMs = Math.abs(end.getTime() - start.getTime());
  const totalDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDaysAfterWeeks = totalDays % 7;
  const businessDays = countBusinessDays(start, end);

  let startDate = start < end ? new Date(start) : new Date(end);
  let endDate = start < end ? new Date(end) : new Date(start);

  let years = endDate.getFullYear() - startDate.getFullYear();
  let months = endDate.getMonth() - startDate.getMonth();
  let days = endDate.getDate() - startDate.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const totalMonths = years * 12 + months;

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    remainingDaysAfterWeeks,
    businessDays,
    totalMonths,
  };
}

function addToDate(base: Date, amount: number, unit: string): Date {
  const result = new Date(base);
  switch (unit) {
    case "days":
      result.setDate(result.getDate() + amount);
      break;
    case "weeks":
      result.setDate(result.getDate() + amount * 7);
      break;
    case "months":
      result.setMonth(result.getMonth() + amount);
      break;
    case "years":
      result.setFullYear(result.getFullYear() + amount);
      break;
  }
  return result;
}

const fmt = (n: number) => new Intl.NumberFormat("en-US").format(n);

export default function DateCalculatorPage() {
  const [mounted, setMounted] = useState(false);
  const [todayStr, setTodayStr] = useState("");
  const [tab, setTab] = useState<Tab>("between");

  // Tab 1: Days Between Dates
  const [betweenStart, setBetweenStart] = useState("");
  const [betweenEnd, setBetweenEnd] = useState("");
  const [betweenResult, setBetweenResult] = useState<ReturnType<typeof getFullDiff> | null>(null);

  // Tab 2: Add/Subtract Days
  const [addBase, setAddBase] = useState("");
  const [addAmount, setAddAmount] = useState("30");
  const [addUnit, setAddUnit] = useState("days");
  const [addMode, setAddMode] = useState<"add" | "subtract">("add");
  const [addResult, setAddResult] = useState<Date | null>(null);

  // Tab 3: Days From Today
  const [targetDate, setTargetDate] = useState("");
  const [fromTodayResult, setFromTodayResult] = useState<ReturnType<typeof getFullDiff> | null>(null);
  const [isFuture, setIsFuture] = useState(true);

  useEffect(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const str = toDateStr(now);
    setTodayStr(str);
    setBetweenStart(str);
    setBetweenEnd(str);
    setAddBase(str);
    setTargetDate(str);
    setMounted(true);
  }, []);

  const calculateBetween = useCallback(() => {
    if (!betweenStart || !betweenEnd) return;
    const s = parseLocal(betweenStart);
    const e = parseLocal(betweenEnd);
    setBetweenResult(getFullDiff(s, e));
  }, [betweenStart, betweenEnd]);

  const calculateAdd = useCallback(() => {
    if (!addBase || !addAmount) return;
    const base = parseLocal(addBase);
    const amt = parseInt(addAmount) * (addMode === "subtract" ? -1 : 1);
    if (isNaN(amt)) return;
    setAddResult(addToDate(base, amt, addUnit));
  }, [addBase, addAmount, addUnit, addMode]);

  const calculateFromToday = useCallback(() => {
    if (!targetDate || !todayStr) return;
    const today = parseLocal(todayStr);
    const target = parseLocal(targetDate);
    setFromTodayResult(getFullDiff(today, target));
    setIsFuture(target >= today);
  }, [targetDate, todayStr]);

  const applyQuickButton = (amount: number, unit: string) => {
    if (!todayStr) return;
    const today = parseLocal(todayStr);
    const result = addToDate(today, amount, unit);
    setTargetDate(toDateStr(result));
    // Auto-calculate
    const diff = getFullDiff(today, result);
    setFromTodayResult(diff);
    setIsFuture(true);
  };

  const tabs = [
    { key: "between" as Tab, label: "Days Between Dates" },
    { key: "addsubtract" as Tab, label: "Add/Subtract Days" },
    { key: "fromtoday" as Tab, label: "Days From Today" },
  ];

  if (!mounted) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>
        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>Date Calculator</h1>
        <p style={{ color: "var(--muted)" }}>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/date-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/date-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>Date Calculator</h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate the difference between two dates, add or subtract days from a date, or find out how many days from today to any target date.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Tab Selector */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === t.key
                  ? "bg-[var(--primary)] text-white"
                  : "bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--primary)]"
              }`}
              style={tab !== t.key ? { color: "var(--foreground)" } : undefined}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Days Between Dates */}
        {tab === "between" && (
          <>
            <div className="tool-card mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Days Between Two Dates</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Start Date</label>
                  <input
                    type="date"
                    value={betweenStart}
                    onChange={(e) => setBetweenStart(e.target.value)}
                    className="input-field"
                  />
                  {betweenStart && (
                    <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                      {DAY_NAMES[parseLocal(betweenStart).getDay()]}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>End Date</label>
                  <input
                    type="date"
                    value={betweenEnd}
                    onChange={(e) => setBetweenEnd(e.target.value)}
                    className="input-field"
                  />
                  {betweenEnd && (
                    <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                      {DAY_NAMES[parseLocal(betweenEnd).getDay()]}
                    </p>
                  )}
                </div>
              </div>
              <button onClick={calculateBetween} className="btn-primary mt-6">
                Calculate Difference
              </button>
            </div>

            {betweenResult && (
              <div className="mb-8">
                <div className="result-card text-center mb-4">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Date Difference</p>
                  <p className="text-2xl font-bold text-[var(--primary)]">
                    {betweenResult.years > 0 && `${betweenResult.years} year${betweenResult.years !== 1 ? "s" : ""}, `}
                    {(betweenResult.months > 0 || betweenResult.years > 0) && `${betweenResult.months} month${betweenResult.months !== 1 ? "s" : ""}, `}
                    {betweenResult.days} day{betweenResult.days !== 1 ? "s" : ""}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">{fmt(betweenResult.totalDays)}</p>
                  </div>
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Business Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">{fmt(betweenResult.businessDays)}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>Excluding weekends</p>
                  </div>
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Weeks & Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">
                      {fmt(betweenResult.totalWeeks)}w {betweenResult.remainingDaysAfterWeeks}d
                    </p>
                  </div>
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Months & Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">
                      {fmt(betweenResult.totalMonths)}m {betweenResult.days}d
                    </p>
                  </div>
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Years/Months/Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">
                      {betweenResult.years}y {betweenResult.months}m {betweenResult.days}d
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Tab 2: Add/Subtract Days */}
        {tab === "addsubtract" && (
          <>
            <div className="tool-card mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Add or Subtract From a Date</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Start Date</label>
                  <input
                    type="date"
                    value={addBase}
                    onChange={(e) => setAddBase(e.target.value)}
                    className="input-field"
                  />
                  {addBase && (
                    <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                      {DAY_NAMES[parseLocal(addBase).getDay()]}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Operation</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setAddMode("add")}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        addMode === "add"
                          ? "bg-green-600 text-white"
                          : "bg-[var(--card-bg)] border border-[var(--card-border)]"
                      }`}
                      style={addMode !== "add" ? { color: "var(--foreground)" } : undefined}
                    >
                      + Add
                    </button>
                    <button
                      onClick={() => setAddMode("subtract")}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        addMode === "subtract"
                          ? "bg-red-600 text-white"
                          : "bg-[var(--card-bg)] border border-[var(--card-border)]"
                      }`}
                      style={addMode !== "subtract" ? { color: "var(--foreground)" } : undefined}
                    >
                      - Subtract
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Amount</label>
                  <input
                    type="number"
                    min="0"
                    value={addAmount}
                    onChange={(e) => setAddAmount(e.target.value)}
                    className="input-field"
                    placeholder="Enter number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Unit</label>
                  <select
                    value={addUnit}
                    onChange={(e) => setAddUnit(e.target.value)}
                    className="input-field"
                  >
                    <option value="days">Days</option>
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                    <option value="years">Years</option>
                  </select>
                </div>
              </div>

              <button onClick={calculateAdd} className="btn-primary mt-6">
                Calculate Date
              </button>
            </div>

            {addResult && (
              <div className="mb-8">
                <div className="result-card text-center mb-4">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Result Date</p>
                  <p className="text-2xl font-bold text-[var(--primary)]">
                    {formatDateLong(addResult)}
                  </p>
                  <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                    {toDateStr(addResult)}
                  </p>
                </div>

                {addBase && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {(() => {
                      const diff = getFullDiff(parseLocal(addBase), addResult);
                      return (
                        <>
                          <div className="result-card text-center">
                            <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Days</p>
                            <p className="text-xl font-bold text-[var(--primary)]">{fmt(diff.totalDays)}</p>
                          </div>
                          <div className="result-card text-center">
                            <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Business Days</p>
                            <p className="text-xl font-bold text-[var(--primary)]">{fmt(diff.businessDays)}</p>
                            <p className="text-xs" style={{ color: "var(--muted)" }}>Excluding weekends</p>
                          </div>
                          <div className="result-card text-center">
                            <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Weeks & Days</p>
                            <p className="text-xl font-bold text-[var(--primary)]">
                              {fmt(diff.totalWeeks)}w {diff.remainingDaysAfterWeeks}d
                            </p>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Tab 3: Days From Today */}
        {tab === "fromtoday" && (
          <>
            <div className="tool-card mb-8">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Days From Today</h2>
              <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
                Today is {formatDateLong(parseLocal(todayStr))}
              </p>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>Target Date</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="input-field"
                />
                {targetDate && (
                  <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                    {DAY_NAMES[parseLocal(targetDate).getDay()]}
                  </p>
                )}
              </div>

              {/* Quick Buttons */}
              <div className="mb-4">
                <p className="text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Quick Select</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "30 days from now", amount: 30, unit: "days" },
                    { label: "60 days", amount: 60, unit: "days" },
                    { label: "90 days", amount: 90, unit: "days" },
                    { label: "6 months", amount: 6, unit: "months" },
                    { label: "1 year", amount: 1, unit: "years" },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      onClick={() => applyQuickButton(btn.amount, btn.unit)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--primary)] transition-colors"
                      style={{ color: "var(--foreground)" }}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={calculateFromToday} className="btn-primary mt-2">
                Calculate Countdown
              </button>
            </div>

            {fromTodayResult && (
              <div className="mb-8">
                <div className="result-card text-center mb-4">
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                    {isFuture ? "Days Until Target" : "Days Since Target"}
                  </p>
                  <p className="text-3xl font-bold text-[var(--primary)]">
                    {fmt(fromTodayResult.totalDays)} day{fromTodayResult.totalDays !== 1 ? "s" : ""}
                  </p>
                  <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
                    {isFuture ? "remaining" : "ago"} &mdash; {formatDateLong(parseLocal(targetDate))}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Total Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">{fmt(fromTodayResult.totalDays)}</p>
                  </div>
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Business Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">{fmt(fromTodayResult.businessDays)}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>Excluding weekends</p>
                  </div>
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Weeks & Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">
                      {fmt(fromTodayResult.totalWeeks)}w {fromTodayResult.remainingDaysAfterWeeks}d
                    </p>
                  </div>
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Months & Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">
                      {fmt(fromTodayResult.totalMonths)}m {fromTodayResult.days}d
                    </p>
                  </div>
                  <div className="result-card text-center">
                    <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Years/Months/Days</p>
                    <p className="text-xl font-bold text-[var(--primary)]">
                      {fromTodayResult.years}y {fromTodayResult.months}m {fromTodayResult.days}d
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Free Online Date Calculator</h2>
          <p>
            Our date calculator is a comprehensive, free tool designed to handle all your date-related calculations in one place.
            Whether you need to find the exact number of days between two dates, add or subtract a specific number of days, weeks,
            months, or years from a date, or simply figure out how many days remain until an upcoming event, this calculator has
            you covered. It is built for speed, accuracy, and ease of use, running entirely in your browser with zero data sent to
            any server.
          </p>

          <h2>How to Calculate Days Between Two Dates</h2>
          <p>
            The &ldquo;Days Between Dates&rdquo; tab lets you pick any two dates and instantly see the difference expressed in multiple
            formats. You get the total number of calendar days, the count of business days (excluding Saturdays and Sundays), the
            breakdown in weeks and remaining days, months and remaining days, and a full years/months/days breakdown. This is
            particularly useful for project planning, contract duration calculations, and figuring out how long ago a past event
            occurred. The calculator correctly handles varying month lengths (28, 29, 30, and 31 days) and leap years, so you
            always get an accurate result regardless of the date range.
          </p>

          <h2>Add or Subtract Days, Weeks, Months, and Years</h2>
          <p>
            The &ldquo;Add/Subtract Days&rdquo; tab allows you to start from any date and add or subtract a specific number of days,
            weeks, months, or years. This is ideal when you need to calculate a deadline (for example, &ldquo;what date is 90 days
            from my start date?&rdquo;), determine an expiration date, or count backwards from a target date. Simply choose your
            starting date, pick whether you want to add or subtract, enter the amount, select the unit, and click calculate. The
            result shows the exact target date along with the day of the week, total calendar days, business days, and a
            weeks-and-days breakdown between the two dates.
          </p>

          <h2>Days From Today: Countdown to Any Date</h2>
          <p>
            The &ldquo;Days From Today&rdquo; tab is designed for quick countdowns. It tells you exactly how many days remain
            between today and any target date you choose. Quick-select buttons for common intervals (30 days, 60 days, 90 days,
            6 months, and 1 year from now) make it even faster. Whether you are tracking days until a vacation, a wedding,
            a product launch, a contract renewal, or a personal milestone, this tab gives you an instant answer with full
            breakdown details including business days, weeks, months, and a years/months/days summary.
          </p>

          <h2>What Are Business Days?</h2>
          <p>
            Business days, also called working days or weekdays, are Monday through Friday, excluding Saturdays and Sundays.
            Our calculator automatically counts business days for every result it displays. This is essential for professionals
            who need to know actual working days for shipping estimates, legal deadlines, payment terms (such as Net 30 or Net 60),
            project timelines, and HR-related calculations like notice periods and leave balances. Note that this count excludes
            weekends only and does not account for public holidays, which vary by country and region.
          </p>

          <h2>Common Date Calculation Use Cases</h2>
          <ul>
            <li><strong>Project management:</strong> Calculate sprint durations, milestone dates, and delivery deadlines</li>
            <li><strong>Legal and contracts:</strong> Determine notice periods, filing deadlines, and statute of limitations</li>
            <li><strong>Finance:</strong> Count days for interest calculations, invoice payment terms, and maturity dates</li>
            <li><strong>Personal planning:</strong> Track countdowns to birthdays, vacations, graduations, and anniversaries</li>
            <li><strong>HR and payroll:</strong> Calculate probation periods, leave accruals, and retirement dates</li>
            <li><strong>Health:</strong> Track pregnancy weeks, medication schedules, and appointment intervals</li>
          </ul>

          <h3>Leap Year Handling</h3>
          <p>
            A leap year occurs every 4 years, except for years divisible by 100 that are not also divisible by 400. During a
            leap year, February has 29 days instead of 28. This calculator automatically accounts for leap years in every
            calculation, ensuring accurate results even when date ranges span multiple leap years. For example, the period from
            January 1 to December 31 of a leap year is 366 days, not 365.
          </p>

          <h3>Tips for Accurate Date Calculations</h3>
          <ul>
            <li>Always double-check that you have selected the correct start and end dates before calculating</li>
            <li>Remember that &ldquo;days between&rdquo; counts the gap: from Monday to Tuesday is 1 day, not 2</li>
            <li>When adding months, the calculator preserves the day of the month when possible (e.g., January 31 + 1 month = February 28 or 29)</li>
            <li>Business days exclude only weekends; public holidays are not factored in since they vary by location</li>
            <li>Use the quick buttons in the &ldquo;Days From Today&rdquo; tab for fast future date lookups</li>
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
            name: "Date Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/date-calculator`,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
