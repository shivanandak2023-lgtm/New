"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Concrete Calculator - Cubic Metres, Bags & Cost Estimator",
  description:
    "Free concrete calculator to estimate volume in cubic metres or cubic yards, number of bags (20kg, 25kg, 40kg), and cost for slabs, columns, walls, stairs, and footings. Calculate how much concrete you need for your project.",
  keywords:
    "concrete calculator, how much concrete do I need, concrete volume calculator, concrete slab calculator, concrete cost calculator, cubic metres concrete, concrete bag calculator, concrete footing calculator",
};

type ShapeType = "slab" | "column" | "wall" | "stairs" | "footing";
type UnitSystem = "metric" | "imperial";

interface Section {
  id: number;
  shape: ShapeType;
  name: string;
  length: string;
  width: string;
  thickness: string;
  diameter: string;
  height: string;
  quantity: string;
  numSteps: string;
  stepRise: string;
  stepRun: string;
  stepWidth: string;
  depth: string;
  volume: number;
}

function createSection(id: number): Section {
  return {
    id,
    shape: "slab",
    name: `Section ${id}`,
    length: "",
    width: "",
    thickness: "",
    diameter: "",
    height: "",
    quantity: "1",
    numSteps: "",
    stepRise: "",
    stepRun: "",
    stepWidth: "",
    depth: "",
    volume: 0,
  };
}

const SHAPE_LABELS: Record<ShapeType, string> = {
  slab: "Slab / Square",
  column: "Column / Cylinder",
  wall: "Wall",
  stairs: "Stairs",
  footing: "Footing",
};

export default function ConcreteCalculatorPage() {
  const [sections, setSections] = useState<Section[]>([createSection(1)]);
  const [units, setUnits] = useState<UnitSystem>("metric");
  const [bagSize, setBagSize] = useState<"20" | "25" | "40">("25");
  const [costPerUnit, setCostPerUnit] = useState<string>("150");
  const [includeWaste, setIncludeWaste] = useState(true);
  const [calculated, setCalculated] = useState(false);
  const [activeTab, setActiveTab] = useState<ShapeType>("slab");
  const [nextId, setNextId] = useState(2);

  const isMetric = units === "metric";
  const bigUnit = isMetric ? "m" : "ft";
  const smallUnit = isMetric ? "cm" : "in";
  const volUnit = isMetric ? "m\u00B3" : "yd\u00B3";
  const costLabel = isMetric ? "cubic metre" : "cubic yard";

  // Convert a "small unit" value to the big unit (cm->m or in->ft)
  function smallToBig(val: number): number {
    return isMetric ? val / 100 : val / 12;
  }

  function calcSectionVolume(s: Section): number {
    switch (s.shape) {
      case "slab": {
        const l = parseFloat(s.length) || 0;
        const w = parseFloat(s.width) || 0;
        const t = smallToBig(parseFloat(s.thickness) || 0);
        return l * w * t;
      }
      case "column": {
        const d = parseFloat(s.diameter) || 0;
        const h = parseFloat(s.height) || 0;
        const qty = parseInt(s.quantity) || 1;
        return Math.PI * Math.pow(d / 2, 2) * h * qty;
      }
      case "wall": {
        const l = parseFloat(s.length) || 0;
        const h = parseFloat(s.height) || 0;
        const t = smallToBig(parseFloat(s.thickness) || 0);
        return l * h * t;
      }
      case "stairs": {
        const n = parseInt(s.numSteps) || 0;
        const rise = smallToBig(parseFloat(s.stepRise) || 0);
        const run = smallToBig(parseFloat(s.stepRun) || 0);
        const w = parseFloat(s.stepWidth) || 0;
        let total = 0;
        for (let i = 1; i <= n; i++) {
          total += i * rise * run * w;
        }
        return total;
      }
      case "footing": {
        const l = parseFloat(s.length) || 0;
        const w = parseFloat(s.width) || 0;
        const d = parseFloat(s.depth) || 0;
        return l * w * d;
      }
      default:
        return 0;
    }
  }

  function calculate() {
    const updated = sections.map((s) => ({
      ...s,
      volume: calcSectionVolume(s),
    }));
    setSections(updated);
    setCalculated(true);
  }

  function updateSection(id: number, field: string, value: string) {
    setSections(
      sections.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  }

  function changeShapeForSection(id: number, shape: ShapeType) {
    setSections(
      sections.map((s) => (s.id === id ? { ...s, shape } : s))
    );
    setActiveTab(shape);
  }

  function addSection() {
    const newSec = createSection(nextId);
    newSec.shape = activeTab;
    setSections([...sections, newSec]);
    setNextId(nextId + 1);
  }

  function removeSection(id: number) {
    if (sections.length > 1) {
      setSections(sections.filter((s) => s.id !== id));
    }
  }

  // Totals
  const rawVolume = sections.reduce((sum, s) => sum + s.volume, 0);
  const wasteMultiplier = includeWaste ? 1.1 : 1.0;
  const totalVolume = rawVolume * wasteMultiplier;

  // Convert to display volume: metric = cubic metres, imperial = cubic yards
  const displayVolume = isMetric ? totalVolume : totalVolume / 27;
  const rawDisplayVolume = isMetric ? rawVolume : rawVolume / 27;

  // Bag calculations
  // Coverage per bag in cubic metres: 20kg ~0.009, 25kg ~0.012, 40kg ~0.019
  // Coverage per bag in cubic feet: 20kg ~0.30, 25kg ~0.42, 40kg ~0.60
  function getBagCoverage(): number {
    if (isMetric) {
      if (bagSize === "20") return 0.009;
      if (bagSize === "25") return 0.012;
      return 0.019;
    } else {
      if (bagSize === "20") return 0.30;
      if (bagSize === "25") return 0.42;
      return 0.60;
    }
  }

  const bagCoverage = getBagCoverage();
  const volumeForBags = isMetric ? totalVolume : rawVolume * wasteMultiplier;
  const bagsNeeded = Math.ceil(volumeForBags / bagCoverage);

  // Weight estimate: concrete density ~2,400 kg/m3 or ~150 lbs/ft3
  const weightKg = (isMetric ? totalVolume : totalVolume * 27 * 0.0283168) * 2400;
  const weightDisplay = isMetric
    ? `${(weightKg / 1000).toFixed(2)} tonnes`
    : `${(rawVolume * wasteMultiplier * 150 / 2000).toFixed(2)} tons`;

  // Cost
  const cost = displayVolume * (parseFloat(costPerUnit) || 0);

  const fmtCurrency = (n: number, currency: string = "USD") =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(n);

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/concrete-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/concrete-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Concrete Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate how much concrete you need for slabs, columns, walls, stairs, and footings. Get volume in {isMetric ? "cubic metres" : "cubic yards"}, bag counts, weight estimates, and project cost.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Unit Toggle */}
        <div className="tool-card mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Units:</span>
              <button
                onClick={() => setUnits("metric")}
                className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                  isMetric ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"
                }`}
              >
                Metric (m, cm)
              </button>
              <button
                onClick={() => setUnits("imperial")}
                className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                  !isMetric ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"
                }`}
              >
                Imperial (ft, in)
              </button>
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeWaste}
                  onChange={(e) => setIncludeWaste(e.target.checked)}
                  className="w-4 h-4 accent-[var(--primary)]"
                />
                <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>Add 10% for waste</span>
              </label>
            </div>
          </div>
        </div>

        {/* Shape Tabs */}
        <div className="flex flex-wrap gap-2 mb-4">
          {(Object.keys(SHAPE_LABELS) as ShapeType[]).map((shape) => (
            <button
              key={shape}
              onClick={() => setActiveTab(shape)}
              className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                activeTab === shape ? "bg-[var(--primary)] text-white" : "bg-[var(--muted-bg)]"
              }`}
            >
              {SHAPE_LABELS[shape]}
            </button>
          ))}
        </div>

        {/* Sections */}
        {sections.map((section) => (
          <div key={section.id} className="tool-card mb-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={section.name}
                  onChange={(e) => updateSection(section.id, "name", e.target.value)}
                  className="input-field w-40 text-sm font-semibold"
                />
                <select
                  value={section.shape}
                  onChange={(e) => changeShapeForSection(section.id, e.target.value as ShapeType)}
                  className="input-field w-44 text-sm"
                >
                  {(Object.keys(SHAPE_LABELS) as ShapeType[]).map((s) => (
                    <option key={s} value={s}>{SHAPE_LABELS[s]}</option>
                  ))}
                </select>
              </div>
              {sections.length > 1 && (
                <button onClick={() => removeSection(section.id)} className="text-red-500 text-sm hover:underline">
                  Remove
                </button>
              )}
            </div>

            {/* Slab / Square */}
            {section.shape === "slab" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Length ({bigUnit})</label>
                  <input type="number" value={section.length} onChange={(e) => updateSection(section.id, "length", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 3" : "e.g. 10"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Width ({bigUnit})</label>
                  <input type="number" value={section.width} onChange={(e) => updateSection(section.id, "width", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 3" : "e.g. 10"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Thickness / Depth ({smallUnit})</label>
                  <input type="number" value={section.thickness} onChange={(e) => updateSection(section.id, "thickness", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 10" : "e.g. 4"} />
                </div>
              </div>
            )}

            {/* Column / Cylinder */}
            {section.shape === "column" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Diameter ({bigUnit})</label>
                  <input type="number" value={section.diameter} onChange={(e) => updateSection(section.id, "diameter", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 0.3" : "e.g. 1"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Height ({bigUnit})</label>
                  <input type="number" value={section.height} onChange={(e) => updateSection(section.id, "height", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 3" : "e.g. 10"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Quantity</label>
                  <input type="number" value={section.quantity} onChange={(e) => updateSection(section.id, "quantity", e.target.value)} className="input-field" placeholder="e.g. 4" />
                </div>
              </div>
            )}

            {/* Wall */}
            {section.shape === "wall" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Length ({bigUnit})</label>
                  <input type="number" value={section.length} onChange={(e) => updateSection(section.id, "length", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 5" : "e.g. 16"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Height ({bigUnit})</label>
                  <input type="number" value={section.height} onChange={(e) => updateSection(section.id, "height", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 2.4" : "e.g. 8"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Thickness ({smallUnit})</label>
                  <input type="number" value={section.thickness} onChange={(e) => updateSection(section.id, "thickness", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 20" : "e.g. 8"} />
                </div>
              </div>
            )}

            {/* Stairs */}
            {section.shape === "stairs" && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Number of Steps</label>
                  <input type="number" value={section.numSteps} onChange={(e) => updateSection(section.id, "numSteps", e.target.value)} className="input-field" placeholder="e.g. 10" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Rise per Step ({smallUnit})</label>
                  <input type="number" value={section.stepRise} onChange={(e) => updateSection(section.id, "stepRise", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 18" : "e.g. 7"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Run per Step ({smallUnit})</label>
                  <input type="number" value={section.stepRun} onChange={(e) => updateSection(section.id, "stepRun", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 28" : "e.g. 11"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Width ({bigUnit})</label>
                  <input type="number" value={section.stepWidth} onChange={(e) => updateSection(section.id, "stepWidth", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 1" : "e.g. 3"} />
                </div>
              </div>
            )}

            {/* Footing */}
            {section.shape === "footing" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Length ({bigUnit})</label>
                  <input type="number" value={section.length} onChange={(e) => updateSection(section.id, "length", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 6" : "e.g. 20"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Width ({bigUnit})</label>
                  <input type="number" value={section.width} onChange={(e) => updateSection(section.id, "width", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 0.6" : "e.g. 2"} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Depth ({bigUnit})</label>
                  <input type="number" value={section.depth} onChange={(e) => updateSection(section.id, "depth", e.target.value)} className="input-field" placeholder={isMetric ? "e.g. 0.3" : "e.g. 1"} />
                </div>
              </div>
            )}

            {calculated && section.volume > 0 && (
              <p className="mt-3 text-sm font-semibold text-[var(--primary)]">
                {section.name}: {isMetric ? section.volume.toFixed(3) : section.volume.toFixed(2)} {isMetric ? "m\u00B3" : "ft\u00B3"} ({isMetric ? section.volume.toFixed(3) : (section.volume / 27).toFixed(3)} {volUnit})
              </p>
            )}
          </div>
        ))}

        <div className="flex gap-4 mb-6">
          <button onClick={addSection} className="text-sm text-[var(--primary)] hover:underline font-medium">
            + Add Another Section
          </button>
        </div>

        {/* Cost & Bag Options */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium mb-1">Price per {costLabel}</label>
              <input
                type="number"
                value={costPerUnit}
                onChange={(e) => setCostPerUnit(e.target.value)}
                className="input-field"
                placeholder={isMetric ? "e.g. 150" : "e.g. 150"}
              />
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                {isMetric
                  ? "Average ready-mix: $100\u2013$200 per m\u00B3"
                  : "Average ready-mix: $120\u2013$200 per yard"}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Bag Size</label>
              <select
                value={bagSize}
                onChange={(e) => setBagSize(e.target.value as "20" | "25" | "40")}
                className="input-field"
              >
                <option value="20">20 kg ({isMetric ? "~0.009 m\u00B3" : "~0.30 ft\u00B3"} per bag)</option>
                <option value="25">25 kg ({isMetric ? "~0.012 m\u00B3" : "~0.42 ft\u00B3"} per bag)</option>
                <option value="40">40 kg ({isMetric ? "~0.019 m\u00B3" : "~0.60 ft\u00B3"} per bag)</option>
              </select>
            </div>
          </div>

          <button onClick={calculate} className="btn-primary mt-6">
            Calculate Concrete
          </button>
        </div>

        {/* Results */}
        {calculated && rawVolume > 0 && (
          <div className="mb-8">
            {includeWaste && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-6 text-sm" style={{ color: "var(--foreground)" }}>
                <strong>Waste included:</strong> 10% has been added to your raw volume of {rawDisplayVolume.toFixed(3)} {volUnit} to account for spillage, over-excavation, and uneven surfaces.
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Volume</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{displayVolume.toFixed(3)}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>{volUnit}</p>
              </div>
              <div className="result-card text-center" style={{ background: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Bags Needed</p>
                <p className="text-2xl font-bold text-green-700">{bagsNeeded}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>{bagSize} kg bags</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Estimated Weight</p>
                <p className="text-2xl font-bold" style={{ color: "var(--foreground)" }}>{weightDisplay}</p>
              </div>
              <div className="result-card text-center">
                <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Estimated Cost</p>
                <p className="text-2xl font-bold text-[var(--primary)]">{fmtCurrency(cost)}</p>
              </div>
            </div>

            {/* Detailed Cost Table */}
            <div className="tool-card mb-6">
              <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Cost Estimate</h2>
              <table className="w-full text-sm border-collapse">
                <tbody>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Total Volume</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{displayVolume.toFixed(3)} {volUnit}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Price per {costLabel}</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{fmtCurrency(parseFloat(costPerUnit) || 0)}</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">
                      {bagSize} kg Bags ({bagsNeeded} bags)
                    </td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{bagsNeeded} bags</td>
                  </tr>
                  <tr className="hover:bg-[var(--muted-bg)]">
                    <td className="border border-[var(--card-border)] px-3 py-2">Estimated Weight</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">{weightDisplay}</td>
                  </tr>
                  {includeWaste && (
                    <tr className="hover:bg-[var(--muted-bg)]">
                      <td className="border border-[var(--card-border)] px-3 py-2">Waste Allowance</td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-semibold">+10%</td>
                    </tr>
                  )}
                  <tr className="bg-blue-50">
                    <td className="border border-[var(--card-border)] px-3 py-2 font-bold">Ready-Mix Estimated Cost</td>
                    <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold text-[var(--primary)]">{fmtCurrency(cost)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section Breakdown (multi-section) */}
            {sections.length > 1 && (
              <div className="tool-card mb-6">
                <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Section Breakdown</h2>
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-[var(--muted-bg)]">
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Section</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-left">Type</th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">
                        {isMetric ? "m\u00B3" : "ft\u00B3"}
                      </th>
                      <th className="border border-[var(--card-border)] px-3 py-2 text-right">{volUnit}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sections.map((s) => (
                      <tr key={s.id} className="hover:bg-[var(--muted-bg)]">
                        <td className="border border-[var(--card-border)] px-3 py-2">{s.name}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2">{SHAPE_LABELS[s.shape]}</td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">
                          {isMetric ? s.volume.toFixed(3) : s.volume.toFixed(2)}
                        </td>
                        <td className="border border-[var(--card-border)] px-3 py-2 text-right">
                          {isMetric ? s.volume.toFixed(3) : (s.volume / 27).toFixed(3)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-blue-50">
                      <td className="border border-[var(--card-border)] px-3 py-2 font-bold" colSpan={2}>
                        Combined Total {includeWaste ? "(+10% waste)" : ""}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold">
                        {isMetric ? totalVolume.toFixed(3) : (rawVolume * wasteMultiplier).toFixed(2)}
                      </td>
                      <td className="border border-[var(--card-border)] px-3 py-2 text-right font-bold">
                        {displayVolume.toFixed(3)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content - 400+ words */}
        <div className="seo-content tool-card">
          <h2>How Much Concrete Do I Need?</h2>
          <p>
            Figuring out how much concrete you need is the most important step in any construction project. Whether
            you are pouring a patio slab, setting fence-post footings, building a retaining wall, or constructing a
            set of garden stairs, ordering the right amount saves money and prevents delays. Our free concrete
            calculator helps homeowners, contractors, and DIY enthusiasts estimate the exact volume of concrete
            required, the number of pre-mixed bags to buy, the approximate weight of the pour, and the total
            estimated cost — all in seconds.
          </p>

          <h2>Concrete Volume Formulas</h2>
          <p>
            The calculator supports five common shapes. Each uses a simple geometric formula to determine volume:
          </p>
          <ul>
            <li><strong>Slab / Square:</strong> Length x Width x Thickness. The standard formula for driveways, patios, sidewalks, and garage floors.</li>
            <li><strong>Column / Cylinder:</strong> &pi; x (Diameter / 2)&sup2; x Height x Quantity. Used for round columns, piers, sono-tubes, and cylindrical footings.</li>
            <li><strong>Wall:</strong> Length x Height x Thickness. Ideal for foundation walls, retaining walls, and boundary walls.</li>
            <li><strong>Stairs:</strong> A cumulative calculation where each step adds the volume of a triangular cross-section times the stair width, accounting for the increasing mass beneath each tread.</li>
            <li><strong>Footing:</strong> Length x Width x Depth. Footings sit below grade and support walls, posts, or columns.</li>
          </ul>

          <h2>Metric and Imperial Unit Support</h2>
          <p>
            Toggle between metric (metres and centimetres) and imperial (feet and inches) depending on your location
            and preference. When working in metric, volumes are displayed in cubic metres. In imperial mode, volumes
            appear in cubic yards, the standard ordering unit in the United States and Canada.
            One cubic yard equals 27 cubic feet, while one cubic metre equals 1,000 litres.
          </p>

          <h2>Concrete Bag Sizes Explained</h2>
          <p>
            Pre-mixed concrete bags are sold in several standard weights. A 20 kg bag yields roughly 0.009 cubic
            metres (about 0.30 cubic feet) of mixed concrete. A 25 kg bag covers approximately 0.012 cubic metres
            (0.42 cubic feet), and a 40 kg bag yields around 0.019 cubic metres (0.60 cubic feet). For small
            projects such as setting a few fence posts, bags are convenient. For anything larger than about half a
            cubic metre or one cubic yard, ordering ready-mix concrete from a local batch plant is usually more
            economical and much faster.
          </p>

          <h2>Why Add 10% for Waste?</h2>
          <p>
            Concrete work is inherently imprecise. Forms may bow, the ground beneath the pour is rarely perfectly
            flat, and some material always sticks to the mixer, wheelbarrow, or chute. Industry best practice is
            to order at least 10 percent more concrete than the calculated volume. Running short mid-pour can
            create cold joints that weaken the structure, so a small surplus is far better than a shortfall. Our
            calculator includes a convenient toggle to add or remove this 10 percent buffer.
          </p>

          <h3>Concrete Cost Guide</h3>
          <p>
            Ready-mix concrete typically costs between $100 and $200 per cubic metre or $120 and $200 per cubic
            yard, depending on the mix design, your location, and delivery distance. Short-load fees may apply for
            orders under four or five cubic metres (yards). Pre-mixed bags from hardware stores cost between $5
            and $10 each. Enter your local price per cubic metre or cubic yard into the cost field for a tailored
            estimate.
          </p>

          <h3>Tips for a Successful Concrete Pour</h3>
          <ul>
            <li>Always order 10% extra to cover waste, uneven ground, and form deflection</li>
            <li>Standard slab thickness is 10 cm (4 inches) for patios and 13-15 cm (5-6 inches) for driveways</li>
            <li>Footings should extend below the frost line in cold climates</li>
            <li>Concrete reaches working strength in 24-48 hours but takes 28 days to fully cure</li>
            <li>Keep fresh concrete moist for at least 7 days to prevent cracking</li>
            <li>Use reinforcement mesh or rebar in slabs larger than 3 metres (10 feet) in any direction</li>
            <li>Check local building codes for minimum footing sizes and reinforcement requirements</li>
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
            name: "Concrete Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/concrete-calculator`,
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
