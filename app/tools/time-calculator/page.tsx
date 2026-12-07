"use client";

import { useState, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Time Calculator - Add, Subtract & Calculate Time Duration",
  description:
    "Free online time calculator to add or subtract hours, minutes, and seconds. Calculate time duration between two times, and track work hours with a timesheet calculator.",
  keywords:
    "time calculator, hours calculator, time duration calculator, add time, subtract time, hours and minutes calculator, timesheet calculator, work hours tracker",
};

type Tab = "add-subtract" | "duration" | "timesheet";

interface TimesheetEntry {
  id: number;
  startTime: string;
  endTime: string;
}

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

function to24(hours: number, minutes: number, period: "AM" | "PM"): { h: number; m: number } {
  let h = hours;
  if (period === "AM" && h === 12) h = 0;
  if (period === "PM" && h !== 12) h += 12;
  return { h, m: minutes };
}

function to12(h24: number, m: number): { hours: number; minutes: number; period: "AM" | "PM" } {
  const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  let hours = h24 % 12;
  if (hours === 0) hours = 12;
  return { hours, minutes: m, period };
}

function formatDuration(totalSeconds: number): {
  hours: number;
  minutes: number;
  seconds: number;
  decimalHours: string;
  totalMinutes: number;
  formatted: string;
} {
  const absSeconds = Math.abs(totalSeconds);
  const hours = Math.floor(absSeconds / 3600);
  const minutes = Math.floor((absSeconds % 3600) / 60);
  const seconds = absSeconds % 60;
  const decimalHours = (absSeconds / 3600).toFixed(2);
  const totalMinutes = Math.floor(absSeconds / 60);
  const sign = totalSeconds < 0 ? "-" : "";
  const formatted = `${sign}${hours}:${pad(minutes)}:${pad(seconds)}`;
  return { hours, minutes, seconds, decimalHours, totalMinutes, formatted };
}

export default function TimeCalculatorPage() {
  const [activeTab, setActiveTab] = useState<Tab>("add-subtract");
  const [use24h, setUse24h] = useState(true);

  // --- Tab 1: Add/Subtract Time ---
  const [startHour, setStartHour] = useState("09");
  const [startMinute, setStartMinute] = useState("00");
  const [startSecond, setStartSecond] = useState("00");
  const [startPeriod, setStartPeriod] = useState<"AM" | "PM">("AM");
  const [operation, setOperation] = useState<"add" | "subtract">("add");
  const [addHours, setAddHours] = useState("1");
  const [addMinutes, setAddMinutes] = useState("30");
  const [addSeconds, setAddSeconds] = useState("0");
  const [addResult, setAddResult] = useState<{
    time: string;
    crossesMidnight: boolean;
    dayOffset: number;
  } | null>(null);

  // --- Tab 2: Duration ---
  const [fromHour, setFromHour] = useState("09");
  const [fromMinute, setFromMinute] = useState("00");
  const [fromSecond, setFromSecond] = useState("00");
  const [fromPeriod, setFromPeriod] = useState<"AM" | "PM">("AM");
  const [toHour, setToHour] = useState("17");
  const [toMinute, setToMinute] = useState("30");
  const [toSecond, setToSecond] = useState("00");
  const [toPeriod, setToPeriod] = useState<"AM" | "PM">("PM");
  const [durationResult, setDurationResult] = useState<ReturnType<typeof formatDuration> | null>(null);

  // --- Tab 3: Timesheet ---
  const [timesheetEntries, setTimesheetEntries] = useState<TimesheetEntry[]>([
    { id: 1, startTime: "09:00", endTime: "12:30" },
    { id: 2, startTime: "13:00", endTime: "17:00" },
  ]);
  const [nextId, setNextId] = useState(3);
  const [timesheetResult, setTimesheetResult] = useState<{
    totalSeconds: number;
    entries: { id: number; duration: string; seconds: number }[];
  } | null>(null);

  // Current time via useEffect (no direct new Date() in body)
  const [currentTime, setCurrentTime] = useState<string>("");
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // --- Helpers for getting hours/minutes in the right format ---
  function getStartTotalSeconds(): number {
    let h = parseInt(startHour) || 0;
    let m = parseInt(startMinute) || 0;
    let s = parseInt(startSecond) || 0;
    if (!use24h) {
      const converted = to24(h, m, startPeriod);
      h = converted.h;
      m = converted.m;
    }
    return h * 3600 + m * 60 + s;
  }

  function getFromTotalSeconds(): number {
    let h = parseInt(fromHour) || 0;
    let m = parseInt(fromMinute) || 0;
    let s = parseInt(fromSecond) || 0;
    if (!use24h) {
      const converted = to24(h, m, fromPeriod);
      h = converted.h;
      m = converted.m;
    }
    return h * 3600 + m * 60 + s;
  }

  function getToTotalSeconds(): number {
    let h = parseInt(toHour) || 0;
    let m = parseInt(toMinute) || 0;
    let s = parseInt(toSecond) || 0;
    if (!use24h) {
      const converted = to24(h, m, toPeriod);
      h = converted.h;
      m = converted.m;
    }
    return h * 3600 + m * 60 + s;
  }

  function formatTimeOutput(totalSeconds: number): { time: string; crossesMidnight: boolean; dayOffset: number } {
    const DAY = 86400;
    let dayOffset = 0;
    let s = totalSeconds;

    if (s < 0) {
      dayOffset = -Math.ceil(Math.abs(s) / DAY);
      s = ((s % DAY) + DAY) % DAY;
    } else if (s >= DAY) {
      dayOffset = Math.floor(s / DAY);
      s = s % DAY;
    }

    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;

    let time: string;
    if (use24h) {
      time = `${pad(h)}:${pad(m)}:${pad(sec)}`;
    } else {
      const t12 = to12(h, m);
      time = `${t12.hours}:${pad(t12.minutes)}:${pad(sec)} ${t12.period}`;
    }

    return { time, crossesMidnight: dayOffset !== 0, dayOffset };
  }

  // --- Tab 1: Calculate ---
  function calculateAddSubtract() {
    const startSec = getStartTotalSeconds();
    const deltaH = parseInt(addHours) || 0;
    const deltaM = parseInt(addMinutes) || 0;
    const deltaS = parseInt(addSeconds) || 0;
    const deltaSec = deltaH * 3600 + deltaM * 60 + deltaS;

    const resultSec = operation === "add" ? startSec + deltaSec : startSec - deltaSec;
    setAddResult(formatTimeOutput(resultSec));
  }

  function handleQuickAdd(minutes: number) {
    const current = parseInt(addMinutes) || 0;
    const currentH = parseInt(addHours) || 0;
    const totalMins = currentH * 60 + current + minutes;
    setAddHours(Math.floor(totalMins / 60).toString());
    setAddMinutes((totalMins % 60).toString());
  }

  // --- Tab 2: Calculate ---
  function calculateDuration() {
    const fromSec = getFromTotalSeconds();
    let toSec = getToTotalSeconds();

    // If "to" is earlier than "from", assume it's the next day
    if (toSec < fromSec) {
      toSec += 86400;
    }

    const diff = toSec - fromSec;
    setDurationResult(formatDuration(diff));
  }

  // --- Tab 3: Calculate ---
  function addTimesheetEntry() {
    setTimesheetEntries([...timesheetEntries, { id: nextId, startTime: "", endTime: "" }]);
    setNextId(nextId + 1);
  }

  function removeTimesheetEntry(id: number) {
    if (timesheetEntries.length <= 1) return;
    setTimesheetEntries(timesheetEntries.filter((e) => e.id !== id));
  }

  function updateTimesheetEntry(id: number, field: "startTime" | "endTime", value: string) {
    setTimesheetEntries(
      timesheetEntries.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  }

  function calculateTimesheet() {
    const results = timesheetEntries.map((entry) => {
      if (!entry.startTime || !entry.endTime) {
        return { id: entry.id, duration: "0:00:00", seconds: 0 };
      }
      const [sh, sm] = entry.startTime.split(":").map(Number);
      const [eh, em] = entry.endTime.split(":").map(Number);
      let startSec = sh * 3600 + sm * 60;
      let endSec = eh * 3600 + em * 60;
      if (endSec < startSec) endSec += 86400; // overnight
      const diff = endSec - startSec;
      const dur = formatDuration(diff);
      return { id: entry.id, duration: dur.formatted, seconds: diff };
    });

    const totalSeconds = results.reduce((sum, r) => sum + r.seconds, 0);
    setTimesheetResult({ totalSeconds, entries: results });
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "add-subtract", label: "Add/Subtract Time" },
    { key: "duration", label: "Time Duration" },
    { key: "timesheet", label: "Time Sheet / Hours Calculator" },
  ];

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/time-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/time-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; All Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Time Calculator
        </h1>
        <p className="mb-2" style={{ color: "var(--muted)" }}>
          Add or subtract hours and minutes, calculate duration between two times, or track work hours with the timesheet calculator.
        </p>
        {currentTime && (
          <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>
            Current time: <span className="font-mono font-semibold" style={{ color: "var(--foreground)" }}>{currentTime}</span>
          </p>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Format Toggle */}
        <div className="tool-card mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Time Format:</span>
            <div className="flex gap-2">
              <button
                onClick={() => setUse24h(true)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  use24h
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--muted-bg)] hover:bg-[var(--card-border)]"
                }`}
              >
                24-Hour
              </button>
              <button
                onClick={() => setUse24h(false)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  !use24h
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--muted-bg)] hover:bg-[var(--card-border)]"
                }`}
              >
                12-Hour (AM/PM)
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[var(--card-border)] mb-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-[var(--primary)] text-[var(--primary)]"
                  : "border-transparent hover:border-[var(--card-border)]"
              }`}
              style={activeTab !== tab.key ? { color: "var(--muted)" } : undefined}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ===== Tab 1: Add/Subtract Time ===== */}
        {activeTab === "add-subtract" && (
          <div className="tool-card mb-8">
            <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
              Add or Subtract Time
            </h2>

            {/* Start Time */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                Start Time
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="number"
                  value={startHour}
                  onChange={(e) => setStartHour(e.target.value)}
                  className="input-field w-20 text-center"
                  min={use24h ? 0 : 1}
                  max={use24h ? 23 : 12}
                  placeholder="HH"
                />
                <span className="text-xl font-bold" style={{ color: "var(--foreground)" }}>:</span>
                <input
                  type="number"
                  value={startMinute}
                  onChange={(e) => setStartMinute(e.target.value)}
                  className="input-field w-20 text-center"
                  min={0}
                  max={59}
                  placeholder="MM"
                />
                <span className="text-xl font-bold" style={{ color: "var(--foreground)" }}>:</span>
                <input
                  type="number"
                  value={startSecond}
                  onChange={(e) => setStartSecond(e.target.value)}
                  className="input-field w-20 text-center"
                  min={0}
                  max={59}
                  placeholder="SS"
                />
                {!use24h && (
                  <select
                    value={startPeriod}
                    onChange={(e) => setStartPeriod(e.target.value as "AM" | "PM")}
                    className="input-field w-24"
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                )}
              </div>
            </div>

            {/* Operation */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                Operation
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setOperation("add")}
                  className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                    operation === "add"
                      ? "bg-green-600 text-white"
                      : "bg-[var(--muted-bg)] hover:bg-[var(--card-border)]"
                  }`}
                >
                  + Add
                </button>
                <button
                  onClick={() => setOperation("subtract")}
                  className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                    operation === "subtract"
                      ? "bg-red-600 text-white"
                      : "bg-[var(--muted-bg)] hover:bg-[var(--card-border)]"
                  }`}
                >
                  - Subtract
                </button>
              </div>
            </div>

            {/* Delta Time */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                {operation === "add" ? "Add" : "Subtract"} Time
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex flex-col items-center">
                  <input
                    type="number"
                    value={addHours}
                    onChange={(e) => setAddHours(e.target.value)}
                    className="input-field w-20 text-center"
                    min={0}
                    placeholder="0"
                  />
                  <span className="text-xs mt-1" style={{ color: "var(--muted)" }}>Hours</span>
                </div>
                <div className="flex flex-col items-center">
                  <input
                    type="number"
                    value={addMinutes}
                    onChange={(e) => setAddMinutes(e.target.value)}
                    className="input-field w-20 text-center"
                    min={0}
                    max={59}
                    placeholder="0"
                  />
                  <span className="text-xs mt-1" style={{ color: "var(--muted)" }}>Minutes</span>
                </div>
                <div className="flex flex-col items-center">
                  <input
                    type="number"
                    value={addSeconds}
                    onChange={(e) => setAddSeconds(e.target.value)}
                    className="input-field w-20 text-center"
                    min={0}
                    max={59}
                    placeholder="0"
                  />
                  <span className="text-xs mt-1" style={{ color: "var(--muted)" }}>Seconds</span>
                </div>
              </div>
            </div>

            {/* Quick Add Buttons */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--muted)" }}>
                Quick Add
              </label>
              <div className="flex gap-2 flex-wrap">
                {[
                  { label: "+15 min", value: 15 },
                  { label: "+30 min", value: 30 },
                  { label: "+1 hr", value: 60 },
                  { label: "+2 hr", value: 120 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    onClick={() => handleQuickAdd(btn.value)}
                    className="px-3 py-1.5 text-sm rounded-lg bg-[var(--muted-bg)] hover:bg-[var(--card-border)] transition-colors font-medium"
                    style={{ color: "var(--foreground)" }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={calculateAddSubtract} className="btn-primary">
              Calculate
            </button>

            {addResult && (
              <div className="result-card mt-6">
                <h3 className="text-sm font-medium mb-3" style={{ color: "var(--muted)" }}>
                  Result
                </h3>
                <p className="text-3xl font-bold text-[var(--primary)] mb-2">
                  {addResult.time}
                </p>
                {addResult.crossesMidnight && (
                  <p className="text-sm font-medium text-orange-600">
                    {addResult.dayOffset > 0
                      ? `+${addResult.dayOffset} day${addResult.dayOffset > 1 ? "s" : ""} (crosses midnight)`
                      : `${addResult.dayOffset} day${addResult.dayOffset < -1 ? "s" : ""} (crosses midnight, previous day)`}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* ===== Tab 2: Time Duration ===== */}
        {activeTab === "duration" && (
          <div className="tool-card mb-8">
            <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>
              Time Duration Calculator
            </h2>

            {/* From Time */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                From Time
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="number"
                  value={fromHour}
                  onChange={(e) => setFromHour(e.target.value)}
                  className="input-field w-20 text-center"
                  min={use24h ? 0 : 1}
                  max={use24h ? 23 : 12}
                  placeholder="HH"
                />
                <span className="text-xl font-bold" style={{ color: "var(--foreground)" }}>:</span>
                <input
                  type="number"
                  value={fromMinute}
                  onChange={(e) => setFromMinute(e.target.value)}
                  className="input-field w-20 text-center"
                  min={0}
                  max={59}
                  placeholder="MM"
                />
                <span className="text-xl font-bold" style={{ color: "var(--foreground)" }}>:</span>
                <input
                  type="number"
                  value={fromSecond}
                  onChange={(e) => setFromSecond(e.target.value)}
                  className="input-field w-20 text-center"
                  min={0}
                  max={59}
                  placeholder="SS"
                />
                {!use24h && (
                  <select
                    value={fromPeriod}
                    onChange={(e) => setFromPeriod(e.target.value as "AM" | "PM")}
                    className="input-field w-24"
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                )}
              </div>
            </div>

            {/* To Time */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                To Time
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="number"
                  value={toHour}
                  onChange={(e) => setToHour(e.target.value)}
                  className="input-field w-20 text-center"
                  min={use24h ? 0 : 1}
                  max={use24h ? 23 : 12}
                  placeholder="HH"
                />
                <span className="text-xl font-bold" style={{ color: "var(--foreground)" }}>:</span>
                <input
                  type="number"
                  value={toMinute}
                  onChange={(e) => setToMinute(e.target.value)}
                  className="input-field w-20 text-center"
                  min={0}
                  max={59}
                  placeholder="MM"
                />
                <span className="text-xl font-bold" style={{ color: "var(--foreground)" }}>:</span>
                <input
                  type="number"
                  value={toSecond}
                  onChange={(e) => setToSecond(e.target.value)}
                  className="input-field w-20 text-center"
                  min={0}
                  max={59}
                  placeholder="SS"
                />
                {!use24h && (
                  <select
                    value={toPeriod}
                    onChange={(e) => setToPeriod(e.target.value as "AM" | "PM")}
                    className="input-field w-24"
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                )}
              </div>
            </div>

            <button onClick={calculateDuration} className="btn-primary">
              Calculate Duration
            </button>

            {durationResult && (
              <div className="result-card mt-6">
                <h3 className="text-sm font-medium mb-3" style={{ color: "var(--muted)" }}>
                  Duration
                </h3>
                <p className="text-3xl font-bold text-[var(--primary)] mb-4">
                  {durationResult.formatted}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="text-center p-3 rounded-lg bg-[var(--muted-bg)]">
                    <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Decimal Hours</p>
                    <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                      {durationResult.decimalHours} hrs
                    </p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-[var(--muted-bg)]">
                    <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Hours : Minutes</p>
                    <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                      {durationResult.hours}h {durationResult.minutes}m
                    </p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-[var(--muted-bg)]">
                    <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Total Minutes</p>
                    <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                      {durationResult.totalMinutes} min
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== Tab 3: Time Sheet / Hours Calculator ===== */}
        {activeTab === "timesheet" && (
          <div className="tool-card mb-8">
            <h2 className="text-xl font-bold mb-2" style={{ color: "var(--foreground)" }}>
              Time Sheet / Hours Calculator
            </h2>
            <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
              Add multiple time entries to calculate total hours worked. Great for freelancers and employees tracking daily work hours.
            </p>

            <div className="space-y-3 mb-6">
              {timesheetEntries.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 flex-wrap p-3 rounded-lg bg-[var(--muted-bg)]"
                >
                  <span className="text-sm font-medium w-8" style={{ color: "var(--muted)" }}>
                    #{idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="text-xs" style={{ color: "var(--muted)" }}>Start:</label>
                    <input
                      type="time"
                      value={entry.startTime}
                      onChange={(e) => updateTimesheetEntry(entry.id, "startTime", e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs" style={{ color: "var(--muted)" }}>End:</label>
                    <input
                      type="time"
                      value={entry.endTime}
                      onChange={(e) => updateTimesheetEntry(entry.id, "endTime", e.target.value)}
                      className="input-field"
                    />
                  </div>
                  {timesheetResult && (
                    <span className="text-sm font-semibold text-[var(--primary)]">
                      {timesheetResult.entries.find((r) => r.id === entry.id)?.duration || "0:00:00"}
                    </span>
                  )}
                  {timesheetEntries.length > 1 && (
                    <button
                      onClick={() => removeTimesheetEntry(entry.id)}
                      className="ml-auto text-red-500 hover:text-red-700 text-sm font-bold"
                      title="Remove entry"
                    >
                      X
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3 flex-wrap mb-6">
              <button onClick={addTimesheetEntry} className="px-4 py-2 rounded-lg text-sm font-medium bg-[var(--muted-bg)] hover:bg-[var(--card-border)] transition-colors" style={{ color: "var(--foreground)" }}>
                + Add Entry
              </button>
              <button onClick={calculateTimesheet} className="btn-primary">
                Calculate Total Hours
              </button>
            </div>

            {timesheetResult && (
              <div className="result-card">
                <h3 className="text-sm font-medium mb-3" style={{ color: "var(--muted)" }}>
                  Total Hours Worked
                </h3>
                <p className="text-3xl font-bold text-[var(--primary)] mb-4">
                  {formatDuration(timesheetResult.totalSeconds).formatted}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="text-center p-3 rounded-lg bg-[var(--muted-bg)]">
                    <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Decimal Hours</p>
                    <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                      {formatDuration(timesheetResult.totalSeconds).decimalHours} hrs
                    </p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-[var(--muted-bg)]">
                    <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Hours : Minutes</p>
                    <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                      {formatDuration(timesheetResult.totalSeconds).hours}h{" "}
                      {formatDuration(timesheetResult.totalSeconds).minutes}m
                    </p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-[var(--muted-bg)]">
                    <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>Total Minutes</p>
                    <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                      {formatDuration(timesheetResult.totalSeconds).totalMinutes} min
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Free Online Time Calculator</h2>
          <p>
            Our free time calculator is a versatile tool designed to help you perform a wide range of time-related
            calculations quickly and accurately. Whether you need to add hours and minutes to a starting time, find the
            duration between two points in time, or track your work hours on a timesheet, this calculator has you covered.
            It supports both 12-hour (AM/PM) and 24-hour time formats, making it useful for people around the world
            regardless of which convention they prefer.
          </p>

          <h2>How to Add or Subtract Time</h2>
          <p>
            Adding and subtracting time is one of the most common time calculations people need to perform. For example,
            you might want to know what time it will be 3 hours and 45 minutes from now, or what time it was 2 hours ago.
            Our add/subtract time feature lets you enter any starting time, choose whether to add or subtract, and specify
            the number of hours, minutes, and seconds. The calculator will show you the resulting time and clearly indicate
            if the result crosses midnight into the next or previous day. This is particularly useful for shift workers,
            travelers planning across time zones, and anyone who needs to schedule events relative to a specific time.
          </p>

          <h3>Quick Add Buttons for Common Intervals</h3>
          <p>
            To speed up your calculations, we provide quick add buttons for the most commonly used time intervals:
            15 minutes, 30 minutes, 1 hour, and 2 hours. These are perfect for calculating meeting end times, cooking
            durations, parking meter expirations, medication schedules, and similar everyday tasks where you need to quickly
            add a standard increment to the current time.
          </p>

          <h2>How to Calculate Time Duration</h2>
          <p>
            The time duration calculator finds the exact difference between any two times. Enter a start time and an end
            time, and the calculator will display the duration in hours, minutes, and seconds. If the end time is earlier
            than the start time, the calculator assumes the period spans midnight and calculates accordingly. Results are
            displayed in three convenient formats: decimal hours (useful for billing and payroll), hours and minutes (the
            most human-readable format), and total minutes (useful for quick comparisons and simple arithmetic). This tool
            is invaluable for calculating how long a meeting lasted, the duration of a flight or commute, or any scenario
            where you need to know the elapsed time between two events.
          </p>

          <h2>Timesheet and Work Hours Calculator</h2>
          <p>
            The timesheet feature is designed for freelancers, contractors, and employees who need to log their work hours.
            Add multiple time entries with start and end times, and the calculator will compute the duration of each entry
            as well as the total hours worked. This is perfect for daily time tracking, weekly hour summaries, invoice
            preparation, and verifying payroll calculations. You can add as many entries as needed and remove any entry that
            is no longer relevant. The total is displayed in decimal hours (commonly used in billing), hours and minutes,
            and total minutes so you can use whichever format your employer, client, or invoicing software requires.
          </p>

          <h3>Time Calculation Tips</h3>
          <ul>
            <li><strong>Decimal hours</strong> are commonly used for billing and payroll. For example, 7 hours 30 minutes = 7.50 decimal hours.</li>
            <li><strong>24-hour format</strong> eliminates AM/PM confusion and is standard in many countries, the military, and healthcare.</li>
            <li><strong>Overnight shifts</strong> that cross midnight are handled automatically by both the duration and timesheet calculators.</li>
            <li><strong>Break time</strong> should be tracked separately. Enter your work periods before and after breaks as separate timesheet entries.</li>
            <li><strong>Rounding rules</strong> vary by employer. Some round to the nearest 15 minutes, others to 6-minute increments (tenths of an hour).</li>
          </ul>

          <h3>Common Time Conversions</h3>
          <ul>
            <li>1 hour = 60 minutes = 3,600 seconds</li>
            <li>1.5 hours = 1 hour 30 minutes = 90 minutes</li>
            <li>0.25 hours = 15 minutes</li>
            <li>0.75 hours = 45 minutes</li>
            <li>8.5 hours = 8 hours 30 minutes = 510 minutes</li>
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
            name: "Time Calculator - Add, Subtract & Duration",
            description: META.description,
            url: `${SITE_URL}/tools/time-calculator`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
