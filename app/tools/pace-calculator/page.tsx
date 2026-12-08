"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Pace Calculator - Running Pace, Race Time & Split Calculator",
  description:
    "Free running pace calculator. Calculate pace in min/km and min/mile, predict race times for parkrun 5K, 10K, half marathon, and marathon. Get per-km splits and pacing zones.",
  keywords:
    "pace calculator, running pace calculator, marathon pace calculator, km pace calculator, min per km calculator, race time calculator, parkrun pace, 5K pace calculator, running speed calculator",
};

/* ---- Types ---- */
type CalcMode = "pace" | "time" | "distance";
type UnitSystem = "km" | "miles";

interface RacePrediction {
  name: string;
  distanceKm: number;
  time: string;
  pace: string;
}

interface Split {
  segment: number;
  time: string;
  cumulative: string;
}

/* ---- Distance presets ---- */
const DISTANCE_PRESETS = [
  { label: "1K", km: 1 },
  { label: "5K", km: 5 },
  { label: "10K", km: 10 },
  { label: "Half Marathon", km: 21.0975 },
  { label: "Marathon", km: 42.195 },
];

const RACE_DISTANCES = [
  { name: "1K", km: 1 },
  { name: "Parkrun / 5K", km: 5 },
  { name: "10K", km: 10 },
  { name: "Half Marathon", km: 21.0975 },
  { name: "Marathon", km: 42.195 },
];

/* ---- Pacing Zones ---- */
const PACING_ZONES = [
  { zone: "Easy / Recovery", pctMin: 1.15, pctMax: 1.30, effort: "Conversational pace, can hold a full conversation", hrZone: "60-70% max HR" },
  { zone: "Tempo", pctMin: 1.00, pctMax: 1.10, effort: "Comfortably hard, can speak in short sentences", hrZone: "75-85% max HR" },
  { zone: "Threshold", pctMin: 0.95, pctMax: 1.00, effort: "Challenging, can only manage a few words", hrZone: "85-90% max HR" },
  { zone: "Interval / VO2max", pctMin: 0.85, pctMax: 0.95, effort: "Very hard, cannot hold a conversation", hrZone: "90-95% max HR" },
  { zone: "Sprint / Repetition", pctMin: 0.75, pctMax: 0.85, effort: "All-out effort, unsustainable beyond 1-2 minutes", hrZone: "95-100% max HR" },
];

/* ---- Helpers ---- */
function timeToSeconds(h: number, m: number, s: number): number {
  return h * 3600 + m * 60 + s;
}

function secondsToHMS(totalSec: number): { h: number; m: number; s: number } {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = Math.round(totalSec % 60);
  return { h, m, s };
}

function formatHMS(totalSec: number): string {
  const { h, m, s } = secondsToHMS(totalSec);
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatPace(secPerUnit: number): string {
  const m = Math.floor(secPerUnit / 60);
  const s = Math.round(secPerUnit % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function kmToMiles(km: number): number {
  return km * 0.621371;
}

function milesToKm(miles: number): number {
  return miles / 0.621371;
}

/** Riegel formula: T2 = T1 * (D2/D1)^1.06 */
function riegelPredict(t1Sec: number, d1Km: number, d2Km: number): number {
  return t1Sec * Math.pow(d2Km / d1Km, 1.06);
}

export default function PaceCalculatorPage() {
  const [mode, setMode] = useState<CalcMode>("pace");
  const [unit, setUnit] = useState<UnitSystem>("km");

  // Distance inputs
  const [selectedPreset, setSelectedPreset] = useState<string>("5K");
  const [customDistance, setCustomDistance] = useState<string>("");

  // Time inputs
  const [hours, setHours] = useState<string>("0");
  const [minutes, setMinutes] = useState<string>("25");
  const [seconds, setSeconds] = useState<string>("0");

  // Pace inputs (min/unit)
  const [paceMin, setPaceMin] = useState<string>("5");
  const [paceSec, setPaceSec] = useState<string>("0");

  // Split options
  const [negativeSplit, setNegativeSplit] = useState<boolean>(false);

  // Get the actual distance in km
  const distanceKm = useMemo(() => {
    if (selectedPreset === "Custom") {
      const val = parseFloat(customDistance);
      if (!val || val <= 0) return 0;
      return unit === "miles" ? milesToKm(val) : val;
    }
    const preset = DISTANCE_PRESETS.find((p) => p.label === selectedPreset);
    return preset ? preset.km : 0;
  }, [selectedPreset, customDistance, unit]);

  // Calculate results
  const results = useMemo(() => {
    if (distanceKm <= 0 && mode !== "distance") return null;

    const h = parseInt(hours) || 0;
    const m = parseInt(minutes) || 0;
    const s = parseInt(seconds) || 0;
    const pMin = parseInt(paceMin) || 0;
    const pSec = parseInt(paceSec) || 0;

    if (mode === "pace") {
      // Find Pace: given distance + time
      const totalSec = timeToSeconds(h, m, s);
      if (totalSec <= 0) return null;

      const paceSecPerKm = totalSec / distanceKm;
      const paceSecPerMile = totalSec / kmToMiles(distanceKm);
      const speedKmh = (distanceKm / totalSec) * 3600;
      const speedMph = (kmToMiles(distanceKm) / totalSec) * 3600;

      return {
        pacePerKm: paceSecPerKm,
        pacePerMile: paceSecPerMile,
        speedKmh,
        speedMph,
        totalTimeSec: totalSec,
        distanceKm,
      };
    }

    if (mode === "time") {
      // Find Time: given distance + pace
      const paceSecPerUnit = pMin * 60 + pSec;
      if (paceSecPerUnit <= 0) return null;

      const distInUnit = unit === "miles" ? kmToMiles(distanceKm) : distanceKm;
      const totalSec = paceSecPerUnit * distInUnit;
      const paceSecPerKm = unit === "miles" ? paceSecPerUnit / 0.621371 : paceSecPerUnit;
      const paceSecPerMile = unit === "miles" ? paceSecPerUnit : paceSecPerUnit * 0.621371;
      const speedKmh = (distanceKm / totalSec) * 3600;
      const speedMph = (kmToMiles(distanceKm) / totalSec) * 3600;

      return {
        pacePerKm: paceSecPerKm,
        pacePerMile: paceSecPerMile,
        speedKmh,
        speedMph,
        totalTimeSec: totalSec,
        distanceKm,
      };
    }

    if (mode === "distance") {
      // Find Distance: given time + pace
      const totalSec = timeToSeconds(h, m, s);
      const paceSecPerUnit = pMin * 60 + pSec;
      if (totalSec <= 0 || paceSecPerUnit <= 0) return null;

      const distInUnit = totalSec / paceSecPerUnit;
      const distKm = unit === "miles" ? milesToKm(distInUnit) : distInUnit;
      const paceSecPerKm = unit === "miles" ? paceSecPerUnit / 0.621371 : paceSecPerUnit;
      const paceSecPerMile = unit === "miles" ? paceSecPerUnit : paceSecPerUnit * 0.621371;
      const speedKmh = (distKm / totalSec) * 3600;
      const speedMph = (kmToMiles(distKm) / totalSec) * 3600;

      return {
        pacePerKm: paceSecPerKm,
        pacePerMile: paceSecPerMile,
        speedKmh,
        speedMph,
        totalTimeSec: totalSec,
        distanceKm: distKm,
      };
    }

    return null;
  }, [mode, distanceKm, hours, minutes, seconds, paceMin, paceSec, unit]);

  // Race predictions using Riegel formula
  const predictions = useMemo((): RacePrediction[] => {
    if (!results || results.distanceKm <= 0 || results.totalTimeSec <= 0) return [];

    return RACE_DISTANCES.filter((r) => r.km !== results.distanceKm).map((race) => {
      const predictedSec = riegelPredict(results.totalTimeSec, results.distanceKm, race.km);
      const paceSecPerKm = predictedSec / race.km;
      return {
        name: race.name,
        distanceKm: race.km,
        time: formatHMS(predictedSec),
        pace: formatPace(paceSecPerKm) + " /km",
      };
    });
  }, [results]);

  // Splits table
  const splits = useMemo((): Split[] => {
    if (!results || results.distanceKm <= 0) return [];

    const splitUnit = unit === "miles" ? kmToMiles(results.distanceKm) : results.distanceKm;
    const numSplits = Math.ceil(splitUnit);
    const totalSec = results.totalTimeSec;
    const avgSplitSec = totalSec / splitUnit;

    const splitArray: Split[] = [];
    let cumulative = 0;

    for (let i = 1; i <= numSplits; i++) {
      const isLast = i === numSplits;
      const fraction = isLast ? splitUnit - (numSplits - 1) : 1;
      let splitSec: number;

      if (negativeSplit && numSplits > 1) {
        // Negative split: start 3% slower, end 3% faster, linear progression
        const progress = (i - 1) / (numSplits - 1);
        const factor = 1.03 - 0.06 * progress;
        splitSec = avgSplitSec * factor * fraction;
      } else {
        splitSec = avgSplitSec * fraction;
      }

      cumulative += splitSec;
      splitArray.push({
        segment: i,
        time: formatPace(splitSec),
        cumulative: formatHMS(cumulative),
      });
    }

    return splitArray;
  }, [results, unit, negativeSplit]);

  // Pacing zones based on current pace
  const pacingZones = useMemo(() => {
    if (!results) return [];
    const basePace = results.pacePerKm;
    return PACING_ZONES.map((z) => ({
      ...z,
      paceRange: `${formatPace(basePace * z.pctMin)} - ${formatPace(basePace * z.pctMax)} /km`,
      paceRangeMile: `${formatPace(results.pacePerMile * z.pctMin)} - ${formatPace(results.pacePerMile * z.pctMax)} /mi`,
    }));
  }, [results]);

  const TAB_STYLES = (active: boolean) =>
    `flex-1 px-4 py-3 rounded-lg font-semibold text-sm border transition-all ${
      active
        ? "bg-[var(--primary)] text-white border-[var(--primary)]"
        : "bg-transparent border-[var(--card-border)] hover:border-[var(--primary)]"
    }`;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/pace-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/pace-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Pace Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your running pace, finish time, or distance. Get race predictions for parkrun 5K, 10K, half marathon, and marathon with per-km or per-mile splits.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Mode Tabs */}
        <div className="tool-card mb-8">
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            {([
              { id: "pace" as CalcMode, label: "Find Pace" },
              { id: "time" as CalcMode, label: "Find Time" },
              { id: "distance" as CalcMode, label: "Find Distance" },
            ]).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setMode(tab.id)}
                className={TAB_STYLES(mode === tab.id)}
                style={mode !== tab.id ? { color: "var(--foreground)" } : undefined}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Unit Toggle */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Units:</span>
            <button
              onClick={() => setUnit("km")}
              className={`px-3 py-1.5 rounded text-sm font-semibold border transition-all ${
                unit === "km"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                  : "bg-transparent border-[var(--card-border)]"
              }`}
              style={unit !== "km" ? { color: "var(--foreground)" } : undefined}
            >
              Kilometres
            </button>
            <button
              onClick={() => setUnit("miles")}
              className={`px-3 py-1.5 rounded text-sm font-semibold border transition-all ${
                unit === "miles"
                  ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                  : "bg-transparent border-[var(--card-border)]"
              }`}
              style={unit !== "miles" ? { color: "var(--foreground)" } : undefined}
            >
              Miles
            </button>
          </div>

          {/* Distance input (not shown for "Find Distance" mode) */}
          {mode !== "distance" && (
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>Distance</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {DISTANCE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => { setSelectedPreset(p.label); setCustomDistance(""); }}
                    className={`px-3 py-1.5 rounded text-sm font-medium border transition-all ${
                      selectedPreset === p.label
                        ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                        : "bg-transparent border-[var(--card-border)]"
                    }`}
                    style={selectedPreset !== p.label ? { color: "var(--foreground)" } : undefined}
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  onClick={() => setSelectedPreset("Custom")}
                  className={`px-3 py-1.5 rounded text-sm font-medium border transition-all ${
                    selectedPreset === "Custom"
                      ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                      : "bg-transparent border-[var(--card-border)]"
                  }`}
                  style={selectedPreset !== "Custom" ? { color: "var(--foreground)" } : undefined}
                >
                  Custom
                </button>
              </div>
              {selectedPreset === "Custom" && (
                <input
                  type="number"
                  value={customDistance}
                  onChange={(e) => setCustomDistance(e.target.value)}
                  placeholder={`Distance in ${unit}`}
                  className="input-field"
                  style={{ maxWidth: "200px" }}
                  min="0"
                  step="0.01"
                />
              )}
            </div>
          )}

          {/* Time input (shown for "Find Pace" and "Find Distance" modes) */}
          {(mode === "pace" || mode === "distance") && (
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                {mode === "pace" ? "Finish Time" : "Time"}
              </label>
              <div className="flex items-center gap-2">
                <div>
                  <label className="block text-xs mb-1" style={{ color: "var(--muted)" }}>Hours</label>
                  <input
                    type="number"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="input-field"
                    style={{ width: "70px" }}
                    min="0"
                    max="24"
                  />
                </div>
                <span className="mt-5 font-bold" style={{ color: "var(--muted)" }}>:</span>
                <div>
                  <label className="block text-xs mb-1" style={{ color: "var(--muted)" }}>Min</label>
                  <input
                    type="number"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="input-field"
                    style={{ width: "70px" }}
                    min="0"
                    max="59"
                  />
                </div>
                <span className="mt-5 font-bold" style={{ color: "var(--muted)" }}>:</span>
                <div>
                  <label className="block text-xs mb-1" style={{ color: "var(--muted)" }}>Sec</label>
                  <input
                    type="number"
                    value={seconds}
                    onChange={(e) => setSeconds(e.target.value)}
                    className="input-field"
                    style={{ width: "70px" }}
                    min="0"
                    max="59"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Pace input (shown for "Find Time" and "Find Distance" modes) */}
          {(mode === "time" || mode === "distance") && (
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                Pace (min per {unit === "miles" ? "mile" : "km"})
              </label>
              <div className="flex items-center gap-2">
                <div>
                  <label className="block text-xs mb-1" style={{ color: "var(--muted)" }}>Min</label>
                  <input
                    type="number"
                    value={paceMin}
                    onChange={(e) => setPaceMin(e.target.value)}
                    className="input-field"
                    style={{ width: "70px" }}
                    min="0"
                    max="30"
                  />
                </div>
                <span className="mt-5 font-bold" style={{ color: "var(--muted)" }}>:</span>
                <div>
                  <label className="block text-xs mb-1" style={{ color: "var(--muted)" }}>Sec</label>
                  <input
                    type="number"
                    value={paceSec}
                    onChange={(e) => setPaceSec(e.target.value)}
                    className="input-field"
                    style={{ width: "70px" }}
                    min="0"
                    max="59"
                  />
                </div>
                <span className="mt-5 text-sm" style={{ color: "var(--muted)" }}>/{unit === "miles" ? "mile" : "km"}</span>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {results && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4" style={{ color: "var(--foreground)" }}>Results</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {mode === "distance" && (
                <>
                  <div className="result-card text-center p-4">
                    <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                      {results.distanceKm.toFixed(2)}
                    </p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>km</p>
                  </div>
                  <div className="result-card text-center p-4">
                    <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                      {kmToMiles(results.distanceKm).toFixed(2)}
                    </p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>miles</p>
                  </div>
                </>
              )}
              {mode === "time" && (
                <div className="result-card text-center p-4 col-span-2 md:col-span-1">
                  <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                    {formatHMS(results.totalTimeSec)}
                  </p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>Finish Time</p>
                </div>
              )}
              <div className="result-card text-center p-4">
                <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                  {formatPace(results.pacePerKm)}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>min/km</p>
              </div>
              <div className="result-card text-center p-4">
                <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                  {formatPace(results.pacePerMile)}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>min/mile</p>
              </div>
              <div className="result-card text-center p-4">
                <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                  {results.speedKmh.toFixed(1)}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>km/h</p>
              </div>
              <div className="result-card text-center p-4">
                <p className="text-2xl font-extrabold" style={{ color: "var(--foreground)" }}>
                  {results.speedMph.toFixed(1)}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>mph</p>
              </div>
            </div>
          </div>
        )}

        {/* Race Predictions */}
        {predictions.length > 0 && (
          <div className="tool-card mb-8">
            <h2 className="text-lg font-bold mb-2" style={{ color: "var(--foreground)" }}>
              Race Predictions (Riegel Formula)
            </h2>
            <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
              Based on your {selectedPreset !== "Custom" ? selectedPreset : `${results?.distanceKm.toFixed(2)} km`} time
              of {results ? formatHMS(results.totalTimeSec) : ""}, here are predicted race times using the Riegel formula
              (T2 = T1 &times; (D2/D1)^1.06).
            </p>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-[var(--muted-bg)]">
                  <th className="border border-[var(--card-border)] px-3 py-2 text-left">Race</th>
                  <th className="border border-[var(--card-border)] px-3 py-2 text-right">Predicted Time</th>
                  <th className="border border-[var(--card-border)] px-3 py-2 text-right">Pace</th>
                </tr>
              </thead>
              <tbody>
                {predictions.map((p) => (
                  <tr key={p.name} className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-medium">{p.name}</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{p.time}</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right">{p.pace}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs mt-2" style={{ color: "var(--muted)" }}>
              The Riegel formula is widely used by coaches and running apps to estimate equivalent race performances.
            </p>
          </div>
        )}

        {/* Splits Table */}
        {splits.length > 0 && splits.length <= 100 && (
          <div className="tool-card mb-8">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <h2 className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                Splits ({unit === "miles" ? "per mile" : "per km"})
              </h2>
              <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--foreground)" }}>
                <input
                  type="checkbox"
                  checked={negativeSplit}
                  onChange={(e) => setNegativeSplit(e.target.checked)}
                  className="rounded"
                />
                Negative Split
              </label>
            </div>
            {negativeSplit && (
              <p className="text-xs mb-3" style={{ color: "var(--muted)" }}>
                Negative split: start 3% slower than average and finish 3% faster, with a gradual progression.
              </p>
            )}
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full text-sm border-collapse">
                <thead className="sticky top-0">
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">
                      {unit === "miles" ? "Mile" : "KM"}
                    </th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Split Time</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Cumulative</th>
                  </tr>
                </thead>
                <tbody>
                  {splits.map((s) => (
                    <tr key={s.segment} className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">{s.segment}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-mono">{s.time}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-mono">{s.cumulative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pacing Zones */}
        {results && (
          <div className="tool-card mb-8">
            <h2 className="text-lg font-bold mb-2" style={{ color: "var(--foreground)" }}>
              Training Pacing Zones
            </h2>
            <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
              Based on your current race pace, here are recommended training zones.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[var(--muted-bg)]">
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left">Zone</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Pace /km</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">Pace /mile</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-left hidden md:table-cell">Effort</th>
                    <th className="border border-[var(--card-border)] px-3 py-2 text-right">HR Zone</th>
                  </tr>
                </thead>
                <tbody>
                  {pacingZones.map((z) => (
                    <tr key={z.zone} className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-medium">{z.zone}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-mono">{z.paceRange}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-mono">{z.paceRangeMile}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-sm hidden md:table-cell" style={{ color: "var(--muted)" }}>{z.effort}</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right">{z.hrZone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Common Race Pace Reference */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
            Common Race Pace Reference
          </h2>
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[var(--muted-bg)]">
                <th className="border border-[var(--card-border)] px-3 py-2 text-left">Pace /km</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-right">Parkrun 5K</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-right">10K</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-right">Half Marathon</th>
                <th className="border border-[var(--card-border)] px-3 py-2 text-right">Marathon</th>
              </tr>
            </thead>
            <tbody>
              {[
                { pace: "4:00", fiveK: "20:00", tenK: "40:00", half: "1:24:23", full: "2:48:46" },
                { pace: "4:30", fiveK: "22:30", tenK: "45:00", half: "1:34:56", full: "3:09:52" },
                { pace: "5:00", fiveK: "25:00", tenK: "50:00", half: "1:45:29", full: "3:30:58" },
                { pace: "5:30", fiveK: "27:30", tenK: "55:00", half: "1:56:02", full: "3:52:04" },
                { pace: "6:00", fiveK: "30:00", tenK: "1:00:00", half: "2:06:35", full: "4:13:10" },
                { pace: "6:30", fiveK: "32:30", tenK: "1:05:00", half: "2:17:08", full: "4:34:16" },
                { pace: "7:00", fiveK: "35:00", tenK: "1:10:00", half: "2:27:41", full: "4:55:22" },
                { pace: "7:30", fiveK: "37:30", tenK: "1:15:00", half: "2:38:14", full: "5:16:28" },
                { pace: "8:00", fiveK: "40:00", tenK: "1:20:00", half: "2:48:47", full: "5:37:33" },
              ].map((row) => (
                <tr key={row.pace} className="hover:bg-[var(--muted-bg)]">
                  <td className="border border-[var(--card-border)] px-3 py-2 font-semibold">{row.pace}</td>
                  <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.fiveK}</td>
                  <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.tenK}</td>
                  <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.half}</td>
                  <td className="border border-[var(--card-border)] px-3 py-2 text-right">{row.full}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>How Does the Running Pace Calculator Work?</h2>
          <p>
            This free running pace calculator helps you work out your pace per kilometre or per mile, estimate your finish time
            for any distance, and predict race times from 5K to marathon. Whether you are training for your first
            <strong> parkrun</strong>, aiming for a 10K personal best, or preparing for a marathon, understanding your pace is
            essential for effective training and race-day strategy.
          </p>

          <h2>Three Calculation Modes</h2>
          <p>
            The calculator operates in three modes. <strong>Find Pace</strong> takes your distance and finish time and returns
            your average pace per km and per mile, along with your speed in km/h and mph. <strong>Find Time</strong> lets you
            enter a distance and your target pace to see the total finish time -- useful for setting race goals.
            <strong> Find Distance</strong> tells you how far you would run in a given time at a specific pace, which is handy
            for planning time-based training sessions.
          </p>

          <h2>Parkrun and the 5K Distance</h2>
          <p>
            Parkrun is one of the most popular running events in the world, with millions of participants completing free, timed
            5K runs every Saturday morning in parks across the UK, Australia, and over 20 other countries. If you are new to
            running, parkrun is the perfect place to start. The <strong>Couch to 5K</strong> (C25K) programme is a widely
            recommended training plan that takes complete beginners from zero running to completing a 5K in just nine weeks.
            A common beginner goal is to finish parkrun in under 30 minutes, which requires a pace of 6:00 per km (or about
            9:39 per mile). More experienced runners target sub-25 (5:00/km), sub-20 (4:00/km), or even sub-18 for competitive
            club runners.
          </p>

          <h2>Race Predictions with the Riegel Formula</h2>
          <p>
            The race prediction feature uses the <strong>Riegel formula</strong>, developed by researcher Peter Riegel in 1977
            and still considered one of the most reliable race time prediction models. The formula is T2 = T1 &times; (D2/D1)^1.06,
            where T1 is your known time for distance D1, and T2 is your predicted time for distance D2. The 1.06 exponent
            accounts for the natural slowdown that occurs over longer distances due to fatigue. For example, if you can run a
            parkrun 5K in 25 minutes, the Riegel formula predicts a 10K time of approximately 52:04, a half marathon of around
            1:54:29, and a marathon of around 3:58:28. These predictions assume equivalent fitness and training for each distance.
          </p>

          <h2>Understanding Splits and Negative Splitting</h2>
          <p>
            The splits table breaks your target time into individual kilometre or mile segments. An <strong>even split</strong>
            strategy means running every segment at the same pace, while a <strong>negative split</strong> strategy means running
            the second half of your race faster than the first. Many elite marathon runners and coaches favour negative splitting
            because starting conservatively helps preserve glycogen stores and reduces the risk of hitting the wall in later
            kilometres. The negative split option in this calculator starts 3% slower than average pace and progressively speeds
            up to finish 3% faster.
          </p>

          <h2>Training Pacing Zones Explained</h2>
          <p>
            Effective running training involves varying your effort levels across different types of sessions. Your
            <strong> easy or recovery pace</strong> should feel conversational -- you should be able to chat comfortably
            with a running partner. Most of your weekly mileage (around 80%) should be at this easy effort. <strong>Tempo
            runs</strong> are comfortably hard efforts sustained for 20-40 minutes, building your lactate threshold.
            <strong> Threshold pace</strong> is your critical speed that you could sustain for about an hour in a race.
            <strong> Interval sessions</strong> at VO2max pace involve short, intense repetitions with recovery jogs, improving
            your aerobic capacity. <strong>Sprint or repetition work</strong> develops raw speed and running economy through
            very short, all-out efforts.
          </p>

          <h2>Marathon Training Pace Guide</h2>
          <p>
            For marathon runners, the most common beginner goal is to finish under 4 hours, which requires an average pace of
            approximately 5:41 per km (9:09 per mile). The sub-3:30 marathon (4:58/km) is a popular intermediate target, while
            the sub-3:00 marathon (4:16/km) is considered an advanced achievement that qualifies for many prestigious events
            including the Boston Marathon. During long training runs, it is recommended to run 30-60 seconds per km slower than
            your goal marathon pace to build endurance without excessive fatigue. The key to marathon success is consistency in
            training, proper pacing strategy, and adequate nutrition during the race -- most experts recommend consuming 30-60
            grams of carbohydrates per hour during a marathon.
          </p>

          <h2>Converting Between Pace and Speed</h2>
          <p>
            Pace (minutes per km or mile) and speed (km/h or mph) are inversely related. To convert pace in minutes per km to
            speed in km/h, divide 60 by the pace. For example, a 5:00/km pace equals 12.0 km/h. To convert between min/km and
            min/mile, multiply or divide by 1.60934. A 5:00/km pace is equivalent to approximately 8:03 per mile. This calculator
            automatically displays all four metrics so you can reference whichever format your GPS watch, treadmill, or training
            plan uses.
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
            name: "Pace Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/pace-calculator`,
            applicationCategory: "HealthApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
