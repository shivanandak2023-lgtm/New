"use client";

import { useState, useEffect, useCallback } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Scientific Calculator - Free Online Advanced Calculator",
  description:
    "Free online scientific calculator with trigonometry, logarithms, exponents, roots, factorials, and more. Sin, cos, tan, log, ln, square root, exponent calculator — all in your browser. No download needed.",
  keywords:
    "scientific calculator, scientific calculator online, sin cos tan calculator, logarithm calculator, square root calculator, exponent calculator, online calculator, advanced calculator, trigonometry calculator, factorial calculator",
};

interface HistoryEntry {
  expression: string;
  result: string;
}

function computeFactorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  if (n > 170) return Infinity;
  if (n === 0 || n === 1) return 1;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export default function ScientificCalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [hasResult, setHasResult] = useState(false);
  const [isDeg, setIsDeg] = useState(true);
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const formatResult = useCallback((num: number): string => {
    if (isNaN(num)) return "Error";
    if (!isFinite(num)) return num > 0 ? "Infinity" : "-Infinity";
    const str = num.toPrecision(12);
    return parseFloat(str).toString();
  }, []);

  const appendToDisplay = useCallback(
    (value: string) => {
      if (hasResult) {
        if ("+-×÷^".includes(value)) {
          setExpression(display + value);
          setDisplay(display + value);
          setHasResult(false);
        } else {
          setExpression(value);
          setDisplay(value);
          setHasResult(false);
        }
        return;
      }
      if (display === "0" && value !== "." && !"+-×÷".includes(value)) {
        setDisplay(value);
        setExpression(value);
      } else {
        setDisplay(display + value);
        setExpression(expression + value);
      }
    },
    [display, expression, hasResult]
  );

  const handleFunction = useCallback(
    (fn: string) => {
      if (hasResult) {
        setExpression(fn + "(" + display + ")");
        setDisplay(fn + "(" + display + ")");
        setHasResult(false);
      } else {
        const val = fn + "(";
        if (display === "0") {
          setDisplay(val);
          setExpression(val);
        } else {
          setDisplay(display + val);
          setExpression(expression + val);
        }
      }
    },
    [display, expression, hasResult]
  );

  const handleConstant = useCallback(
    (value: string) => {
      if (hasResult) {
        setDisplay(value);
        setExpression(value);
        setHasResult(false);
        return;
      }
      if (display === "0") {
        setDisplay(value);
        setExpression(value);
      } else {
        setDisplay(display + value);
        setExpression(expression + value);
      }
    },
    [display, expression, hasResult]
  );

  const clearAll = useCallback(() => {
    setDisplay("0");
    setExpression("");
    setHasResult(false);
  }, []);

  const backspace = useCallback(() => {
    if (hasResult) {
      clearAll();
      return;
    }
    if (display.length <= 1) {
      setDisplay("0");
      setExpression("");
    } else {
      const newDisplay = display.slice(0, -1);
      setDisplay(newDisplay);
      setExpression(expression.slice(0, -1));
    }
  }, [display, expression, hasResult, clearAll]);

  const handleToggleSign = useCallback(() => {
    if (display === "0" || display === "Error") return;
    if (hasResult) {
      const negated = display.startsWith("-") ? display.slice(1) : "-" + display;
      setDisplay(negated);
      setExpression(negated);
      return;
    }
    if (display.startsWith("-")) {
      setDisplay(display.slice(1));
      setExpression(expression.slice(1));
    } else {
      setDisplay("-" + display);
      setExpression("-" + expression);
    }
  }, [display, expression, hasResult]);

  const handlePercent = useCallback(() => {
    try {
      const val = parseFloat(display);
      if (isNaN(val)) return;
      const result = val / 100;
      const resultStr = formatResult(result);
      setDisplay(resultStr);
      setExpression(resultStr);
      setHasResult(true);
    } catch {
      setDisplay("Error");
      setHasResult(true);
    }
  }, [display, formatResult]);

  const handleSquare = useCallback(() => {
    const currentExpr = expression || display;
    setExpression(`(${currentExpr})^2`);
    setDisplay(`(${currentExpr})^2`);
    setHasResult(false);
  }, [display, expression]);

  const handleCube = useCallback(() => {
    const currentExpr = expression || display;
    setExpression(`(${currentExpr})^3`);
    setDisplay(`(${currentExpr})^3`);
    setHasResult(false);
  }, [display, expression]);

  const handleTenPower = useCallback(() => {
    const currentExpr = expression || display;
    setExpression(`10^(${currentExpr})`);
    setDisplay(`10^(${currentExpr})`);
    setHasResult(false);
  }, [display, expression]);

  const handleExpPower = useCallback(() => {
    const currentExpr = expression || display;
    setExpression(`exp(${currentExpr})`);
    setDisplay(`e^(${currentExpr})`);
    setHasResult(false);
  }, [display, expression]);

  const handleFactorial = useCallback(() => {
    try {
      const val = parseFloat(display);
      if (isNaN(val)) {
        setDisplay("Error");
        setHasResult(true);
        return;
      }
      const result = computeFactorial(val);
      const resultStr = formatResult(result);
      const originalExpr = expression || display;
      setHistory((prev) =>
        [{ expression: originalExpr + "!", result: resultStr }, ...prev].slice(0, 10)
      );
      setDisplay(resultStr);
      setExpression(resultStr);
      setHasResult(true);
    } catch {
      setDisplay("Error");
      setHasResult(true);
    }
  }, [display, expression, formatResult]);

  const memoryClear = useCallback(() => setMemory(0), []);
  const memoryRecall = useCallback(() => {
    const memStr = formatResult(memory);
    setDisplay(memStr);
    setExpression(memStr);
    setHasResult(true);
  }, [memory, formatResult]);
  const memoryAdd = useCallback(() => {
    const val = parseFloat(display);
    if (!isNaN(val)) setMemory((prev) => prev + val);
  }, [display]);
  const memorySubtract = useCallback(() => {
    const val = parseFloat(display);
    if (!isNaN(val)) setMemory((prev) => prev - val);
  }, [display]);

  const evaluate = useCallback(() => {
    try {
      let expr = expression || display;
      if (expr === "0" || expr === "" || expr === "Error") return;

      const originalExpr = expr;

      // Replace display symbols
      expr = expr.replace(/×/g, "*").replace(/÷/g, "/");
      expr = expr.replace(/π/g, `(${Math.PI})`);
      // Replace 'e' as constant (not part of exp, eval, etc.)
      expr = expr.replace(/(?<![a-zA-Z])e(?![a-zA-Z(])/g, `(${Math.E})`);
      expr = expr.replace(/\^/g, "**");

      // Handle absolute value: abs(...)
      expr = expr.replace(/abs\(([^)]+)\)/g, "Math.abs($1)");

      // Handle trig and inverse trig
      if (isDeg) {
        expr = expr.replace(/asin\(([^)]+)\)/g, `(Math.asin($1)*180/${Math.PI})`);
        expr = expr.replace(/acos\(([^)]+)\)/g, `(Math.acos($1)*180/${Math.PI})`);
        expr = expr.replace(/atan\(([^)]+)\)/g, `(Math.atan($1)*180/${Math.PI})`);
        expr = expr.replace(/sin\(([^)]+)\)/g, `Math.sin(($1)*${Math.PI}/180)`);
        expr = expr.replace(/cos\(([^)]+)\)/g, `Math.cos(($1)*${Math.PI}/180)`);
        expr = expr.replace(/tan\(([^)]+)\)/g, `Math.tan(($1)*${Math.PI}/180)`);
      } else {
        expr = expr.replace(/asin\(([^)]+)\)/g, "Math.asin($1)");
        expr = expr.replace(/acos\(([^)]+)\)/g, "Math.acos($1)");
        expr = expr.replace(/atan\(([^)]+)\)/g, "Math.atan($1)");
        expr = expr.replace(/sin\(([^)]+)\)/g, "Math.sin($1)");
        expr = expr.replace(/cos\(([^)]+)\)/g, "Math.cos($1)");
        expr = expr.replace(/tan\(([^)]+)\)/g, "Math.tan($1)");
      }

      // Logarithmic & exponential
      expr = expr.replace(/log\(([^)]+)\)/g, "Math.log10($1)");
      expr = expr.replace(/ln\(([^)]+)\)/g, "Math.log($1)");
      expr = expr.replace(/exp\(([^)]+)\)/g, "Math.exp($1)");

      // Roots
      expr = expr.replace(/sqrt\(([^)]+)\)/g, "Math.sqrt($1)");
      expr = expr.replace(/cbrt\(([^)]+)\)/g, "Math.cbrt($1)");

      // Safety check: strip known safe tokens and reject anything with remaining letters
      const safeExpr = expr.replace(
        /Math\.(sin|cos|tan|asin|acos|atan|log10|log|sqrt|cbrt|exp|abs|PI|E|pow)/g,
        ""
      );
      if (/[a-zA-Z_$]/.test(safeExpr.replace(/\s/g, ""))) {
        setDisplay("Error");
        setHasResult(true);
        return;
      }

      // eslint-disable-next-line no-eval
      const result = eval(expr);

      if (typeof result !== "number" || !isFinite(result)) {
        setDisplay("Error");
        setHasResult(true);
        return;
      }

      const resultStr = Number.isInteger(result)
        ? result.toString()
        : parseFloat(result.toFixed(10)).toString();

      setHistory((prev) =>
        [{ expression: originalExpr, result: resultStr }, ...prev].slice(0, 10)
      );
      setDisplay(resultStr);
      setExpression(resultStr);
      setHasResult(true);
    } catch {
      setDisplay("Error");
      setHasResult(true);
    }
  }, [display, expression, isDeg]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

      if (key >= "0" && key <= "9") {
        e.preventDefault();
        appendToDisplay(key);
      } else if (key === ".") {
        e.preventDefault();
        appendToDisplay(".");
      } else if (key === "+") {
        e.preventDefault();
        appendToDisplay("+");
      } else if (key === "-") {
        e.preventDefault();
        appendToDisplay("-");
      } else if (key === "*") {
        e.preventDefault();
        appendToDisplay("×");
      } else if (key === "/") {
        e.preventDefault();
        appendToDisplay("÷");
      } else if (key === "^") {
        e.preventDefault();
        appendToDisplay("^");
      } else if (key === "(") {
        e.preventDefault();
        appendToDisplay("(");
      } else if (key === ")") {
        e.preventDefault();
        appendToDisplay(")");
      } else if (key === "%") {
        e.preventDefault();
        handlePercent();
      } else if (key === "!") {
        e.preventDefault();
        handleFactorial();
      } else if (key === "Enter" || key === "=") {
        e.preventDefault();
        evaluate();
      } else if (key === "Backspace") {
        e.preventDefault();
        backspace();
      } else if (key === "Escape" || key === "Delete") {
        e.preventDefault();
        clearAll();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [appendToDisplay, handlePercent, handleFactorial, evaluate, backspace, clearAll]);

  const btnBase =
    "flex items-center justify-center rounded-xl font-semibold transition-all duration-150 active:scale-95 select-none cursor-pointer";
  const btnNumber = `${btnBase} bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-[var(--muted-bg)] text-base`;
  const btnOperator = `${btnBase} bg-[var(--primary)] text-white hover:opacity-90 text-base`;
  const btnScientific = `${btnBase} bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 text-sm`;
  const btnAction = `${btnBase} bg-[var(--muted-bg)] border border-[var(--card-border)] hover:bg-[var(--card-border)] text-base`;
  const btnMemory = `${btnBase} text-xs bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-[var(--muted-bg)]`;
  const btnConstant = `${btnBase} bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 text-sm`;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/scientific-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/scientific-calculator`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-5xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; All Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Scientific Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Free online scientific calculator with trigonometric, logarithmic, exponential, and power functions. Supports Deg/Rad mode, memory, factorial, absolute value, and calculation history.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Calculator */}
          <div className="lg:col-span-2 tool-card">
            {/* Display */}
            <div
              className="rounded-xl p-4 mb-4"
              style={{ backgroundColor: "var(--muted-bg)", border: "1px solid var(--card-border)" }}
            >
              <div className="text-right text-sm min-h-[1.25rem] break-all" style={{ color: "var(--muted)" }}>
                {expression || "\u00A0"}
              </div>
              <div
                className="text-right text-3xl font-bold font-mono break-all min-h-[2.75rem] tracking-tight"
                style={{ color: "var(--foreground)" }}
              >
                {display}
              </div>
            </div>

            {/* Deg/Rad toggle + Memory indicator */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex gap-2">
                <button
                  onClick={() => setIsDeg(true)}
                  className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${
                    isDeg
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)] border border-[var(--card-border)]"
                  }`}
                >
                  DEG
                </button>
                <button
                  onClick={() => setIsDeg(false)}
                  className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${
                    !isDeg
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--muted-bg)] border border-[var(--card-border)]"
                  }`}
                >
                  RAD
                </button>
              </div>
              {memory !== 0 && (
                <span className="text-xs px-2 py-1 rounded" style={{ color: "var(--muted)", backgroundColor: "var(--muted-bg)" }}>
                  M = {formatResult(memory)}
                </span>
              )}
            </div>

            {/* Memory buttons */}
            <div className="grid grid-cols-4 gap-2 mb-3">
              <button onClick={memoryClear} className={btnMemory} style={{ minHeight: "36px", color: "var(--muted)" }}>
                MC
              </button>
              <button onClick={memoryRecall} className={btnMemory} style={{ minHeight: "36px", color: "var(--muted)" }}>
                MR
              </button>
              <button onClick={memoryAdd} className={btnMemory} style={{ minHeight: "36px", color: "var(--muted)" }}>
                M+
              </button>
              <button onClick={memorySubtract} className={btnMemory} style={{ minHeight: "36px", color: "var(--muted)" }}>
                M-
              </button>
            </div>

            {/* Scientific function buttons */}
            <div className="grid grid-cols-5 gap-2 mb-3">
              {/* Row 1: Trig functions */}
              <button onClick={() => handleFunction("sin")} className={btnScientific} style={{ minHeight: "44px" }}>
                sin
              </button>
              <button onClick={() => handleFunction("cos")} className={btnScientific} style={{ minHeight: "44px" }}>
                cos
              </button>
              <button onClick={() => handleFunction("tan")} className={btnScientific} style={{ minHeight: "44px" }}>
                tan
              </button>
              <button onClick={() => handleFunction("log")} className={btnScientific} style={{ minHeight: "44px" }}>
                log
              </button>
              <button onClick={() => handleFunction("ln")} className={btnScientific} style={{ minHeight: "44px" }}>
                ln
              </button>

              {/* Row 2: Inverse trig, exp */}
              <button onClick={() => handleFunction("asin")} className={btnScientific} style={{ minHeight: "44px" }}>
                asin
              </button>
              <button onClick={() => handleFunction("acos")} className={btnScientific} style={{ minHeight: "44px" }}>
                acos
              </button>
              <button onClick={() => handleFunction("atan")} className={btnScientific} style={{ minHeight: "44px" }}>
                atan
              </button>
              <button onClick={handleExpPower} className={btnScientific} style={{ minHeight: "44px" }}>
                e<sup>x</sup>
              </button>
              <button onClick={handleTenPower} className={btnScientific} style={{ minHeight: "44px" }}>
                10<sup>x</sup>
              </button>

              {/* Row 3: Powers, roots */}
              <button onClick={handleSquare} className={btnScientific} style={{ minHeight: "44px" }}>
                x<sup>2</sup>
              </button>
              <button onClick={handleCube} className={btnScientific} style={{ minHeight: "44px" }}>
                x<sup>3</sup>
              </button>
              <button onClick={() => appendToDisplay("^")} className={btnScientific} style={{ minHeight: "44px" }}>
                x<sup>y</sup>
              </button>
              <button onClick={() => handleFunction("sqrt")} className={btnScientific} style={{ minHeight: "44px" }}>
                &radic;
              </button>
              <button onClick={() => handleFunction("cbrt")} className={btnScientific} style={{ minHeight: "44px" }}>
                &sup3;&radic;
              </button>
            </div>

            {/* Main calculator grid */}
            <div className="grid grid-cols-5 gap-2">
              {/* Row 1: Constants, parens, factorial, abs */}
              <button onClick={() => handleConstant("π")} className={btnConstant} style={{ minHeight: "52px" }}>
                &pi;
              </button>
              <button onClick={() => handleConstant("e")} className={btnConstant} style={{ minHeight: "52px" }}>
                e
              </button>
              <button onClick={() => appendToDisplay("(")} className={btnAction} style={{ minHeight: "52px" }}>
                (
              </button>
              <button onClick={() => appendToDisplay(")")} className={btnAction} style={{ minHeight: "52px" }}>
                )
              </button>
              <button onClick={handleFactorial} className={btnScientific} style={{ minHeight: "52px" }}>
                n!
              </button>

              {/* Row 2: |x|, C, backspace, +/-, ÷ */}
              <button onClick={() => handleFunction("abs")} className={btnScientific} style={{ minHeight: "52px" }}>
                |x|
              </button>
              <button onClick={clearAll} className={`${btnAction} text-red-600 font-bold`} style={{ minHeight: "52px" }}>
                C
              </button>
              <button onClick={backspace} className={`${btnAction} text-red-600`} style={{ minHeight: "52px" }}>
                &#9003;
              </button>
              <button onClick={handlePercent} className={btnAction} style={{ minHeight: "52px" }}>
                %
              </button>
              <button onClick={() => appendToDisplay("÷")} className={btnOperator} style={{ minHeight: "52px" }}>
                &divide;
              </button>

              {/* Row 3: 7, 8, 9, ×, +/- */}
              <button onClick={() => appendToDisplay("7")} className={btnNumber} style={{ minHeight: "52px" }}>
                7
              </button>
              <button onClick={() => appendToDisplay("8")} className={btnNumber} style={{ minHeight: "52px" }}>
                8
              </button>
              <button onClick={() => appendToDisplay("9")} className={btnNumber} style={{ minHeight: "52px" }}>
                9
              </button>
              <button onClick={() => appendToDisplay("×")} className={btnOperator} style={{ minHeight: "52px" }}>
                &times;
              </button>
              <button onClick={handleToggleSign} className={btnAction} style={{ minHeight: "52px" }}>
                +/-
              </button>

              {/* Row 4: 4, 5, 6, - */}
              <button onClick={() => appendToDisplay("4")} className={btnNumber} style={{ minHeight: "52px" }}>
                4
              </button>
              <button onClick={() => appendToDisplay("5")} className={btnNumber} style={{ minHeight: "52px" }}>
                5
              </button>
              <button onClick={() => appendToDisplay("6")} className={btnNumber} style={{ minHeight: "52px" }}>
                6
              </button>
              <button onClick={() => appendToDisplay("-")} className={btnOperator} style={{ minHeight: "52px", gridColumn: "span 2" }}>
                &minus;
              </button>

              {/* Row 5: 1, 2, 3, + */}
              <button onClick={() => appendToDisplay("1")} className={btnNumber} style={{ minHeight: "52px" }}>
                1
              </button>
              <button onClick={() => appendToDisplay("2")} className={btnNumber} style={{ minHeight: "52px" }}>
                2
              </button>
              <button onClick={() => appendToDisplay("3")} className={btnNumber} style={{ minHeight: "52px" }}>
                3
              </button>
              <button onClick={() => appendToDisplay("+")} className={btnOperator} style={{ minHeight: "52px", gridColumn: "span 2" }}>
                +
              </button>

              {/* Row 6: 0, ., = */}
              <button onClick={() => appendToDisplay("0")} className={btnNumber} style={{ minHeight: "52px", gridColumn: "span 2" }}>
                0
              </button>
              <button onClick={() => appendToDisplay(".")} className={btnNumber} style={{ minHeight: "52px" }}>
                .
              </button>
              <button
                onClick={evaluate}
                className="btn-primary flex items-center justify-center rounded-xl font-bold text-lg transition-all duration-150 active:scale-95 select-none cursor-pointer"
                style={{ minHeight: "52px", gridColumn: "span 2" }}
              >
                =
              </button>
            </div>

            {/* Keyboard hint */}
            <p className="text-xs text-center mt-4" style={{ color: "var(--muted)" }}>
              Keyboard supported: 0-9, +, -, *, /, ^, (, ), !, %, Enter, Backspace, Escape
            </p>
          </div>

          {/* History sidebar */}
          <div className="tool-card">
            <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
              History
            </h2>
            {history.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--muted)" }}>
                No calculations yet. Results will appear here.
              </p>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {history.map((entry, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg cursor-pointer transition-colors hover:bg-blue-50"
                    style={{ backgroundColor: "var(--muted-bg)" }}
                    onClick={() => {
                      setDisplay(entry.result);
                      setExpression(entry.result);
                      setHasResult(true);
                    }}
                    title="Click to reuse this result"
                  >
                    <p className="text-xs break-all" style={{ color: "var(--muted)" }}>
                      {entry.expression}
                    </p>
                    <p className="font-semibold break-all" style={{ color: "var(--primary)" }}>
                      = {entry.result}
                    </p>
                  </div>
                ))}
              </div>
            )}
            {history.length > 0 && (
              <button
                onClick={() => setHistory([])}
                className="mt-3 text-sm hover:underline"
                style={{ color: "var(--primary)" }}
              >
                Clear History
              </button>
            )}
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Free Online Scientific Calculator</h2>
          <p>
            This free online scientific calculator provides all the mathematical functions you need for school, university,
            or professional work. Unlike a basic calculator that only handles addition, subtraction, multiplication, and
            division, a scientific calculator supports advanced operations including trigonometric functions, logarithms,
            exponents, roots, factorial computations, absolute values, and mathematical constants. Whether you are studying
            algebra, trigonometry, precalculus, physics, or engineering, this tool handles everything from simple arithmetic
            to complex multi-step expressions with parentheses and operator precedence. It runs entirely in your browser
            with no downloads, no sign-ups, and no ads blocking your calculations.
          </p>

          <h2>Trigonometric Functions: Sin, Cos, Tan and Inverses</h2>
          <p>
            Trigonometric functions are fundamental in mathematics, physics, and engineering. This calculator supports all
            six primary trig operations: sine (sin), cosine (cos), tangent (tan), and their inverse functions arcsine (asin),
            arccosine (acos), and arctangent (atan). The inverse trig functions are essential when you know a ratio and need
            to find the corresponding angle. For example, if sin(x) = 0.5, then asin(0.5) returns 30 degrees in DEG mode
            or approximately 0.5236 radians in RAD mode. Toggle between Deg and Rad mode depending on whether your problem
            uses degrees or radians. In DEG mode, the calculator automatically converts your input to radians before
            computing and converts inverse trig results back to degrees. This makes it effortless to work in whichever
            unit system your textbook or instructor requires.
          </p>

          <h2>Logarithmic and Exponential Functions</h2>
          <p>
            Logarithms are used extensively in science, finance, information theory, and acoustics. This calculator provides
            both the common logarithm (log, base 10) and the natural logarithm (ln, base e). The common logarithm answers
            the question &quot;10 raised to what power equals this number?&quot; while the natural logarithm uses Euler&apos;s
            number e (approximately 2.71828) as the base. Additionally, the e to the x button computes e raised to the
            power of your input, which is the inverse of ln. The 10 to the x button raises 10 to any power you specify.
            These functions are invaluable for solving exponential growth and decay problems, computing decibel levels,
            working with pH scales in chemistry, and analyzing compound interest in finance. For instance, to find how
            long an investment takes to double at 7 percent annual interest, you can compute ln(2) divided by ln(1.07).
          </p>

          <h2>Powers, Roots, and Factorial</h2>
          <p>
            Exponentiation and root extraction are core operations in algebra and beyond. This calculator offers x squared
            (x&sup2;), x cubed (x&sup3;), and a general power function (x to the y) for raising any number to any exponent.
            For roots, you can use the square root (&radic;) and cube root (&sup3;&radic;) buttons, or use fractional
            exponents via the x to the y function. For example, the 4th root of 16 is 16 raised to the power 0.25. The
            factorial function (n!) computes the product of all positive integers up to n, which is essential for
            combinatorics, probability, and statistical calculations. For example, 5 factorial equals 120. The calculator
            handles factorials up to 170, beyond which the result exceeds the range of standard floating-point numbers.
            The absolute value function (|x|) returns the non-negative magnitude of any number, which is useful when
            working with distances, error margins, and many algebraic operations.
          </p>

          <h2>Memory Functions and Calculation History</h2>
          <p>
            For multi-step problems, the memory functions let you store intermediate results without writing them down.
            Press <strong>M+</strong> to add the current display value to memory, <strong>M-</strong> to subtract from
            memory, <strong>MR</strong> to recall the stored value, and <strong>MC</strong> to clear memory. A small
            indicator shows the current memory value whenever it is non-zero. Beyond memory, the calculator automatically
            records your last 10 calculations in the history panel on the right. Click any history entry to load that
            result back into the calculator, making it easy to chain calculations together. You can clear the history
            at any time by clicking the clear button.
          </p>

          <h2>Keyboard Shortcuts and Tips</h2>
          <p>
            This scientific calculator fully supports keyboard input for fast, efficient calculations. Use number keys
            0 through 9 for digits, the period key for decimals, and standard operator keys (+, -, *, /) for arithmetic.
            Use the caret key (^) for exponentiation, parentheses for grouping, and the exclamation mark (!) for factorial.
            Press Enter or equals to evaluate, Backspace to delete the last character, and Escape to clear everything.
            The percent key (%) divides the current value by 100. For best results, use parentheses to group complex
            sub-expressions and always verify you are in the correct angle mode (DEG or RAD) before using trigonometric
            functions. The expression display above the main result always shows your full input, so you can review
            exactly what you typed before pressing equals.
          </p>

          <h2>When to Use a Scientific Calculator</h2>
          <p>
            A scientific calculator is indispensable for students and professionals in STEM fields. High school and college
            students use it for algebra, geometry, trigonometry, precalculus, calculus, statistics, and physics homework.
            Engineers rely on trigonometric and logarithmic functions for signal processing, structural analysis, and
            electrical circuit design. Scientists use exponential and logarithmic functions for modeling growth, decay,
            and chemical equilibria. Financial analysts compute compound interest, present values, and logarithmic returns.
            Even everyday tasks like converting between angle units, computing square roots for distance formulas, or
            evaluating factorial-based probability problems benefit from a scientific calculator. This free online version
            gives you all these capabilities without needing to carry a physical device or install any software. It works
            on any device with a web browser, from desktop computers to smartphones and tablets.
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
            name: "Scientific Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/scientific-calculator`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
