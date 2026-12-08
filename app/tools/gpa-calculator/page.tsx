"use client";

import { useState } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "GPA Calculator - Calculate Your Grade Point Average Online",
  description:
    "Free online GPA calculator using the US 4.0 scale. Calculate semester GPA, cumulative GPA, total credit hours, quality points, and view UK degree classification equivalents.",
  keywords:
    "gpa calculator, grade point average calculator, college gpa calculator, cumulative gpa calculator, gpa calculator online",
};

/* ---------- Grade scale ---------- */

const GRADE_SCALE: Record<string, number> = {
  "A+": 4.0,
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  "C-": 1.7,
  "D+": 1.3,
  D: 1.0,
  "D-": 0.7,
  F: 0.0,
};

const GRADE_OPTIONS = Object.keys(GRADE_SCALE);

/* ---------- Types ---------- */

interface Course {
  id: number;
  name: string;
  grade: string;
  credits: string;
}

interface GPAResult {
  semesterGPA: number;
  totalCredits: number;
  totalQualityPoints: number;
  classification: string;
  classificationColor: string;
  ukEquivalent: string;
}

/* ---------- Helpers ---------- */

let _id = 0;
function nextId() {
  return ++_id;
}

function emptyCourse(): Course {
  return { id: nextId(), name: "", grade: "A", credits: "3" };
}

function getClassification(gpa: number): { label: string; color: string } {
  if (gpa >= 3.5) return { label: "Dean's List (3.5+)", color: "#16a34a" };
  if (gpa >= 2.0) return { label: "Good Standing (2.0 - 3.49)", color: "#2563eb" };
  return { label: "Academic Probation (< 2.0)", color: "#dc2626" };
}

function getUKEquivalent(gpa: number): string {
  if (gpa >= 3.7) return "First Class Honours (1st)";
  if (gpa >= 3.3) return "Upper Second Class (2:1)";
  if (gpa >= 2.7) return "Lower Second Class (2:2)";
  if (gpa >= 2.0) return "Third Class (3rd)";
  return "Below Third Class";
}

function getGPAColor(gpa: number): string {
  if (gpa >= 3.5) return "#16a34a";
  if (gpa >= 3.0) return "#2563eb";
  if (gpa >= 2.0) return "#ca8a04";
  return "#dc2626";
}

/* ---------- Component ---------- */

export default function GPACalculatorPage() {
  const [courses, setCourses] = useState<Course[]>([
    emptyCourse(),
    emptyCourse(),
    emptyCourse(),
    emptyCourse(),
  ]);

  const [result, setResult] = useState<GPAResult | null>(null);

  /* cumulative fields */
  const [prevGPA, setPrevGPA] = useState("");
  const [prevCredits, setPrevCredits] = useState("");
  const [cumulativeResult, setCumulativeResult] = useState<{
    gpa: number;
    totalCredits: number;
    classification: string;
    classificationColor: string;
    ukEquivalent: string;
  } | null>(null);

  /* ---- Course handlers ---- */

  function updateCourse(id: number, field: keyof Course, value: string) {
    setCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  }

  function addCourse() {
    setCourses((prev) => [...prev, emptyCourse()]);
  }

  function removeCourse(id: number) {
    if (courses.length <= 1) return;
    setCourses((prev) => prev.filter((c) => c.id !== id));
  }

  /* ---- Calculate ---- */

  function calculate() {
    let totalCredits = 0;
    let totalQualityPoints = 0;

    for (const c of courses) {
      const cr = parseFloat(c.credits);
      if (isNaN(cr) || cr <= 0) continue;
      const gp = GRADE_SCALE[c.grade];
      if (gp === undefined) continue;
      totalCredits += cr;
      totalQualityPoints += cr * gp;
    }

    if (totalCredits === 0) return;

    const semesterGPA = totalQualityPoints / totalCredits;
    const cls = getClassification(semesterGPA);

    setResult({
      semesterGPA,
      totalCredits,
      totalQualityPoints,
      classification: cls.label,
      classificationColor: cls.color,
      ukEquivalent: getUKEquivalent(semesterGPA),
    });

    /* cumulative */
    const pGPA = parseFloat(prevGPA);
    const pCr = parseFloat(prevCredits);
    if (!isNaN(pGPA) && !isNaN(pCr) && pCr > 0 && pGPA >= 0) {
      const combinedCredits = pCr + totalCredits;
      const combinedGPA = (pGPA * pCr + totalQualityPoints) / combinedCredits;
      const cumCls = getClassification(combinedGPA);
      setCumulativeResult({
        gpa: combinedGPA,
        totalCredits: combinedCredits,
        classification: cumCls.label,
        classificationColor: cumCls.color,
        ukEquivalent: getUKEquivalent(combinedGPA),
      });
    } else {
      setCumulativeResult(null);
    }
  }

  function reset() {
    setCourses([emptyCourse(), emptyCourse(), emptyCourse(), emptyCourse()]);
    setResult(null);
    setCumulativeResult(null);
    setPrevGPA("");
    setPrevCredits("");
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/gpa-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/gpa-calculator`} />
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
          GPA Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Calculate your semester GPA, cumulative GPA, and view your academic
          standing. Uses the standard US 4.0 grading scale with UK degree
          classification equivalents.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ---- Course entry ---- */}
        <div className="tool-card mb-8">
          <h2
            className="font-bold text-lg mb-4"
            style={{ color: "var(--foreground)" }}
          >
            Enter Your Courses
          </h2>

          {/* header row */}
          <div
            className="hidden sm:grid sm:grid-cols-[1fr_120px_120px_40px] gap-3 mb-2 text-sm font-medium"
            style={{ color: "var(--muted)" }}
          >
            <span>Course Name (optional)</span>
            <span>Grade</span>
            <span>Credit Hours</span>
            <span />
          </div>

          {courses.map((course) => (
            <div
              key={course.id}
              className="grid grid-cols-1 sm:grid-cols-[1fr_120px_120px_40px] gap-3 mb-3 items-end"
            >
              <input
                type="text"
                value={course.name}
                onChange={(e) =>
                  updateCourse(course.id, "name", e.target.value)
                }
                className="input-field"
                placeholder="Course name (optional)"
              />
              <select
                value={course.grade}
                onChange={(e) =>
                  updateCourse(course.id, "grade", e.target.value)
                }
                className="input-field"
              >
                {GRADE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g} ({GRADE_SCALE[g].toFixed(1)})
                  </option>
                ))}
              </select>
              <select
                value={course.credits}
                onChange={(e) =>
                  updateCourse(course.id, "credits", e.target.value)
                }
                className="input-field"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={String(n)}>
                    {n}
                  </option>
                ))}
              </select>
              <button
                onClick={() => removeCourse(course.id)}
                className="text-red-500 hover:text-red-700 text-xl font-bold pb-1 cursor-pointer"
                title="Remove course"
              >
                &times;
              </button>
            </div>
          ))}

          <div className="flex flex-wrap gap-3 mt-4">
            <button onClick={addCourse} className="btn-primary text-sm">
              + Add Course
            </button>
            <button onClick={calculate} className="btn-primary">
              Calculate GPA
            </button>
            <button
              onClick={reset}
              className="btn-primary text-sm"
              style={{
                background: "var(--muted-bg)",
                color: "var(--foreground)",
              }}
            >
              Reset
            </button>
          </div>

          {/* ---- Semester result ---- */}
          {result && (
            <div className="result-card mt-6">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                Semester GPA
              </p>
              <p
                className="text-4xl font-bold"
                style={{ color: getGPAColor(result.semesterGPA) }}
              >
                {result.semesterGPA.toFixed(2)}
                <span
                  className="text-base font-normal ml-2"
                  style={{ color: "var(--muted)" }}
                >
                  / 4.0
                </span>
              </p>

              <div
                className="flex flex-wrap gap-6 mt-3 text-sm"
                style={{ color: "var(--muted)" }}
              >
                <span>
                  Total Credit Hours:{" "}
                  <strong style={{ color: "var(--foreground)" }}>
                    {result.totalCredits}
                  </strong>
                </span>
                <span>
                  Total Quality Points:{" "}
                  <strong style={{ color: "var(--foreground)" }}>
                    {result.totalQualityPoints.toFixed(2)}
                  </strong>
                </span>
              </div>

              {/* Classification */}
              <div className="mt-4 flex flex-wrap gap-4">
                <div
                  className="px-4 py-2 rounded-lg text-sm font-semibold"
                  style={{
                    backgroundColor: result.classificationColor + "15",
                    color: result.classificationColor,
                    border: `1px solid ${result.classificationColor}30`,
                  }}
                >
                  {result.classification}
                </div>
                <div
                  className="px-4 py-2 rounded-lg text-sm font-semibold"
                  style={{
                    backgroundColor: getGPAColor(result.semesterGPA) + "15",
                    color: getGPAColor(result.semesterGPA),
                    border: `1px solid ${getGPAColor(result.semesterGPA)}30`,
                  }}
                >
                  UK Equivalent: {result.ukEquivalent}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ---- Cumulative GPA ---- */}
        <div className="tool-card mb-8">
          <h2
            className="font-bold text-lg mb-4"
            style={{ color: "var(--foreground)" }}
          >
            Cumulative GPA (Optional)
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>
            Enter your previous GPA and credit hours to combine with this
            semester and calculate your cumulative GPA.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                className="block text-sm font-medium mb-1"
                style={{ color: "var(--foreground)" }}
              >
                Previous GPA
              </label>
              <input
                type="number"
                className="input-field w-full"
                placeholder="e.g. 3.50"
                min="0"
                max="4"
                step="0.01"
                value={prevGPA}
                onChange={(e) => setPrevGPA(e.target.value)}
              />
            </div>
            <div>
              <label
                className="block text-sm font-medium mb-1"
                style={{ color: "var(--foreground)" }}
              >
                Previous Credit Hours
              </label>
              <input
                type="number"
                className="input-field w-full"
                placeholder="e.g. 60"
                min="0"
                value={prevCredits}
                onChange={(e) => setPrevCredits(e.target.value)}
              />
            </div>
          </div>

          {cumulativeResult && (
            <div className="result-card mt-6">
              <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>
                Cumulative GPA
              </p>
              <p
                className="text-4xl font-bold"
                style={{ color: getGPAColor(cumulativeResult.gpa) }}
              >
                {cumulativeResult.gpa.toFixed(2)}
                <span
                  className="text-base font-normal ml-2"
                  style={{ color: "var(--muted)" }}
                >
                  / 4.0
                </span>
              </p>
              <p className="text-sm mt-2" style={{ color: "var(--muted)" }}>
                Combined Credit Hours:{" "}
                <strong style={{ color: "var(--foreground)" }}>
                  {cumulativeResult.totalCredits}
                </strong>
              </p>
              <div className="mt-4 flex flex-wrap gap-4">
                <div
                  className="px-4 py-2 rounded-lg text-sm font-semibold"
                  style={{
                    backgroundColor: cumulativeResult.classificationColor + "15",
                    color: cumulativeResult.classificationColor,
                    border: `1px solid ${cumulativeResult.classificationColor}30`,
                  }}
                >
                  {cumulativeResult.classification}
                </div>
                <div
                  className="px-4 py-2 rounded-lg text-sm font-semibold"
                  style={{
                    backgroundColor: getGPAColor(cumulativeResult.gpa) + "15",
                    color: getGPAColor(cumulativeResult.gpa),
                    border: `1px solid ${getGPAColor(cumulativeResult.gpa)}30`,
                  }}
                >
                  UK Equivalent: {cumulativeResult.ukEquivalent}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ---- GPA Classification Reference ---- */}
        <div className="tool-card mb-8">
          <h2
            className="font-bold text-lg mb-4"
            style={{ color: "var(--foreground)" }}
          >
            GPA Classification Reference
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--muted-bg)]">
                  <th className="border border-[var(--card-border)] px-3 py-2 text-left">
                    US Classification
                  </th>
                  <th className="border border-[var(--card-border)] px-3 py-2 text-left">
                    GPA Range
                  </th>
                  <th className="border border-[var(--card-border)] px-3 py-2 text-left">
                    UK Equivalent
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    us: "Dean's List",
                    range: "3.7 - 4.0",
                    uk: "First Class Honours (1st)",
                  },
                  {
                    us: "Dean's List",
                    range: "3.5 - 3.69",
                    uk: "Upper Second Class (2:1)",
                  },
                  {
                    us: "Good Standing",
                    range: "3.3 - 3.49",
                    uk: "Upper Second Class (2:1)",
                  },
                  {
                    us: "Good Standing",
                    range: "2.7 - 3.29",
                    uk: "Lower Second Class (2:2)",
                  },
                  {
                    us: "Good Standing",
                    range: "2.0 - 2.69",
                    uk: "Third Class (3rd)",
                  },
                  {
                    us: "Academic Probation",
                    range: "Below 2.0",
                    uk: "Below Third Class",
                  },
                ].map((row, i) => (
                  <tr key={i}>
                    <td
                      className="border border-[var(--card-border)] px-3 py-2 font-medium"
                      style={{ color: "var(--foreground)" }}
                    >
                      {row.us}
                    </td>
                    <td
                      className="border border-[var(--card-border)] px-3 py-2"
                      style={{ color: "var(--foreground)" }}
                    >
                      {row.range}
                    </td>
                    <td
                      className="border border-[var(--card-border)] px-3 py-2"
                      style={{ color: "var(--muted)" }}
                    >
                      {row.uk}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ---- Grade Point Scale Reference ---- */}
        <div className="tool-card mb-8">
          <h2
            className="font-bold text-lg mb-4"
            style={{ color: "var(--foreground)" }}
          >
            US 4.0 Grading Scale
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--muted-bg)]">
                  <th className="border border-[var(--card-border)] px-3 py-2 text-left">
                    Grade
                  </th>
                  <th className="border border-[var(--card-border)] px-3 py-2 text-left">
                    Grade Points
                  </th>
                </tr>
              </thead>
              <tbody>
                {GRADE_OPTIONS.map((g) => (
                  <tr key={g}>
                    <td
                      className="border border-[var(--card-border)] px-3 py-2 font-medium"
                      style={{ color: "var(--foreground)" }}
                    >
                      {g}
                    </td>
                    <td
                      className="border border-[var(--card-border)] px-3 py-2"
                      style={{ color: "var(--foreground)" }}
                    >
                      {GRADE_SCALE[g].toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* ---- SEO Content ---- */}
        <div className="seo-content tool-card">
          <h2>How to Calculate Your GPA</h2>
          <p>
            GPA, or Grade Point Average, is a standardized measure of academic
            achievement used by colleges and universities across the United States
            and around the world. The most widely adopted system is the US 4.0
            grading scale, where each letter grade from A+ down to F corresponds
            to a specific numerical value. Our free online GPA calculator makes it
            easy to compute your semester GPA, cumulative GPA, and academic
            standing in just a few clicks. Simply enter your courses, select the
            letter grade you received in each, choose the number of credit hours,
            and the calculator handles the rest.
          </p>

          <h2>GPA Formula and Quality Points</h2>
          <p>
            The GPA formula is straightforward: multiply each course grade point
            by its credit hours to get quality points, then divide total quality
            points by total credit hours. For example, if you earn an A (4.0) in
            a 3-credit course and a B+ (3.3) in a 4-credit course, your quality
            points are (4.0 x 3) + (3.3 x 4) = 12.0 + 13.2 = 25.2. With 7
            total credit hours, your semester GPA would be 25.2 / 7 = 3.60. This
            grade point average calculator automates this process for any number
            of courses, saving you time and reducing calculation errors.
          </p>

          <h2>Semester GPA vs. Cumulative GPA</h2>
          <p>
            Your semester GPA reflects your academic performance in a single term,
            while your cumulative GPA is the weighted average of all grades earned
            throughout your college career. Cumulative GPA is what appears on your
            transcript and is used by graduate schools, employers, and scholarship
            committees. This college GPA calculator includes a cumulative GPA
            section where you can enter your previous GPA and credit hours to
            combine with the current semester, giving you an updated overall GPA.
          </p>

          <h2>GPA Classifications and Academic Standing</h2>
          <p>
            Most universities recognize three tiers of academic standing based on
            GPA. A GPA of 3.5 or above typically qualifies for the Dean's List, a
            prestigious academic honor recognizing top-performing students. A GPA
            between 2.0 and 3.49 is considered Good Standing, meaning the student
            is meeting the minimum academic requirements to continue their
            studies. A GPA below 2.0 may place a student on Academic Probation, a
            warning status that requires improvement to avoid suspension or
            dismissal. These thresholds vary by institution, so always consult
            your school's official policies.
          </p>

          <h2>UK Degree Classification Equivalents</h2>
          <p>
            For students applying to UK universities or employers, understanding
            how the US 4.0 GPA scale maps to the UK degree classification system
            is essential. Generally, a GPA of 3.7 and above is considered
            equivalent to a First Class Honours degree, while 3.3 to 3.69 maps
            to an Upper Second Class (2:1). A GPA of 2.7 to 3.29 corresponds to
            a Lower Second Class (2:2), and 2.0 to 2.69 is roughly equivalent to
            a Third Class degree. These conversions are approximate and may vary
            by institution.
          </p>

          <h2>Tips to Improve Your GPA</h2>
          <ul>
            <li>
              Focus on high-credit courses since they carry more weight in your
              GPA calculation. Earning an A in a 4-credit course has a bigger
              impact than an A in a 1-credit course.
            </li>
            <li>
              Consider retaking courses where you received low grades if your
              school offers grade replacement, which substitutes the new grade
              in your cumulative GPA.
            </li>
            <li>
              Use this GPA calculator online at the start of each semester to set
              grade targets for each course and track your progress throughout
              the term.
            </li>
            <li>
              Take advantage of tutoring, office hours, and study groups to build
              stronger understanding of challenging material before exams.
            </li>
          </ul>

          <h2>Who Uses a GPA Calculator?</h2>
          <p>
            College students, high school students preparing for university
            applications, parents tracking academic progress, and academic
            advisors all benefit from a reliable cumulative GPA calculator.
            Graduate school applicants use it to ensure they meet minimum GPA
            requirements, while scholarship applicants check whether they qualify
            for merit-based aid. Whether you are calculating your first semester
            GPA or tracking your cumulative average across four years of
            coursework, this free tool provides accurate, instant results.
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
            name: "GPA Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/gpa-calculator`,
            applicationCategory: "EducationalApplication",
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
