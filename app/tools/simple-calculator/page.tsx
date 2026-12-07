"use client";

import { useState, useEffect, useCallback } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Simple Calculator - Free Online Basic Calculator",
  description:
    "Free online calculator for basic math operations. Add, subtract, multiply, divide with memory functions, percentage, and calculation history. No download needed.",
  keywords:
    "simple calculator, basic calculator, online calculator, free calculator, math calculator, addition calculator, subtraction calculator, multiplication calculator, division calculator",
};

interface HistoryEntry {
  expression: string;
  result: string;
}

export default function SimpleCalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [previousExpression, setPreviousExpression] = useState("");
  const [operator, setOperator] = useState<string | null>(null);
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const inputDigit = useCallback(
    (digit: string) => {
      if (waitingForOperand) {
        setDisplay(digit);
        setWaitingForOperand(false);
      } else {
        setDisplay(display === "0" ? digit : display + digit);
      }
    },
    [display, waitingForOperand]
  );

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  }, [display, waitingForOperand]);

  const clearAll = useCallback(() => {
    setDisplay("0");
    setPreviousExpression("");
    setOperator(null);
    setPreviousValue(null);
    setWaitingForOperand(false);
  }, []);

  const backspace = useCallback(() => {
    if (waitingForOperand) return;
    if (display.length === 1 || (display.length === 2 && display.startsWith("-"))) {
      setDisplay("0");
    } else {
      setDisplay(display.slice(0, -1));
    }
  }, [display, waitingForOperand]);

  const performCalculation = useCallback(
    (op: string, a: number, b: number): number => {
      switch (op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "×":
          return a * b;
        case "÷":
          return b !== 0 ? a / b : NaN;
        default:
          return b;
      }
    },
    []
  );

  const formatResult = useCallback((num: number): string => {
    if (isNaN(num)) return "Error";
    if (!isFinite(num)) return "Error";
    const str = num.toPrecision(12);
    return parseFloat(str).toString();
  }, []);

  const handleOperator = useCallback(
    (nextOperator: string) => {
      const currentValue = parseFloat(display);

      if (previousValue !== null && operator && !waitingForOperand) {
        const result = performCalculation(operator, previousValue, currentValue);
        const resultStr = formatResult(result);
        setPreviousExpression(`${previousValue} ${operator} ${currentValue} =`);
        setDisplay(resultStr);
        setPreviousValue(result);
      } else {
        setPreviousValue(currentValue);
      }

      setPreviousExpression(`${previousValue !== null && operator && !waitingForOperand ? formatResult(performCalculation(operator, previousValue!, currentValue)) : currentValue} ${nextOperator}`);
      setOperator(nextOperator);
      setWaitingForOperand(true);
    },
    [display, operator, previousValue, waitingForOperand, performCalculation, formatResult]
  );

  const handleEquals = useCallback(() => {
    if (previousValue === null || !operator) return;

    const currentValue = parseFloat(display);
    const result = performCalculation(operator, previousValue, currentValue);
    const resultStr = formatResult(result);
    const expression = `${previousValue} ${operator} ${currentValue}`;

    setPreviousExpression(`${expression} =`);
    setDisplay(resultStr);

    setHistory((prev) => {
      const newEntry: HistoryEntry = { expression, result: resultStr };
      const updated = [newEntry, ...prev];
      return updated.slice(0, 10);
    });

    setPreviousValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  }, [display, operator, previousValue, performCalculation, formatResult]);

  const handlePercent = useCallback(() => {
    const currentValue = parseFloat(display);
    if (previousValue !== null && operator) {
      const percentValue = previousValue * (currentValue / 100);
      setDisplay(formatResult(percentValue));
    } else {
      setDisplay(formatResult(currentValue / 100));
    }
  }, [display, previousValue, operator, formatResult]);

  const handleToggleSign = useCallback(() => {
    const currentValue = parseFloat(display);
    setDisplay(formatResult(-currentValue));
  }, [display, formatResult]);

  const memoryClear = useCallback(() => setMemory(0), []);
  const memoryRecall = useCallback(() => {
    setDisplay(formatResult(memory));
    setWaitingForOperand(true);
  }, [memory, formatResult]);
  const memoryAdd = useCallback(() => {
    setMemory((prev) => prev + parseFloat(display));
  }, [display]);
  const memorySubtract = useCallback(() => {
    setMemory((prev) => prev - parseFloat(display));
  }, [display]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;

      if (key >= "0" && key <= "9") {
        e.preventDefault();
        inputDigit(key);
      } else if (key === ".") {
        e.preventDefault();
        inputDecimal();
      } else if (key === "+") {
        e.preventDefault();
        handleOperator("+");
      } else if (key === "-") {
        e.preventDefault();
        handleOperator("-");
      } else if (key === "*") {
        e.preventDefault();
        handleOperator("×");
      } else if (key === "/") {
        e.preventDefault();
        handleOperator("÷");
      } else if (key === "%" ) {
        e.preventDefault();
        handlePercent();
      } else if (key === "Enter" || key === "=") {
        e.preventDefault();
        handleEquals();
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
  }, [inputDigit, inputDecimal, handleOperator, handlePercent, handleEquals, backspace, clearAll]);

  const btnBase =
    "flex items-center justify-center rounded-xl font-semibold text-lg transition-all duration-150 active:scale-95 select-none cursor-pointer";
  const btnNumber = `${btnBase} bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-[var(--muted-bg)]`;
  const btnOperator = `${btnBase} bg-[var(--primary)] text-white hover:opacity-90`;
  const btnAction = `${btnBase} bg-[var(--muted-bg)] border border-[var(--card-border)] hover:bg-[var(--card-border)]`;
  const btnMemory = `${btnBase} text-sm bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-[var(--muted-bg)] text-[var(--muted)]`;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/simple-calculator`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">
          &larr; All Tools
        </a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Simple Calculator
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Free online calculator for basic math. Use your keyboard or click the buttons below.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="tool-card mb-8">
          <div className="max-w-sm mx-auto">
            {/* Display */}
            <div
              className="rounded-xl p-4 mb-4"
              style={{ backgroundColor: "var(--muted-bg)", border: "1px solid var(--card-border)" }}
            >
              <div className="text-right text-sm min-h-[1.25rem] truncate" style={{ color: "var(--muted)" }}>
                {previousExpression || "\u00A0"}
              </div>
              <div
                className="text-right text-4xl font-bold tracking-tight truncate"
                style={{ color: "var(--foreground)" }}
              >
                {display}
              </div>
            </div>

            {/* Memory buttons */}
            <div className="grid grid-cols-4 gap-2 mb-2">
              <button onClick={memoryClear} className={btnMemory} style={{ minHeight: "40px" }}>
                MC
              </button>
              <button onClick={memoryRecall} className={btnMemory} style={{ minHeight: "40px" }}>
                MR
              </button>
              <button onClick={memoryAdd} className={btnMemory} style={{ minHeight: "40px" }}>
                M+
              </button>
              <button onClick={memorySubtract} className={btnMemory} style={{ minHeight: "40px" }}>
                M-
              </button>
            </div>

            {/* Memory indicator */}
            {memory !== 0 && (
              <div className="text-xs text-right mb-2 pr-1" style={{ color: "var(--muted)" }}>
                M = {formatResult(memory)}
              </div>
            )}

            {/* Calculator buttons */}
            <div className="grid grid-cols-4 gap-2">
              {/* Row 1 */}
              <button onClick={clearAll} className={btnAction} style={{ minHeight: "56px" }}>
                C
              </button>
              <button onClick={handleToggleSign} className={btnAction} style={{ minHeight: "56px" }}>
                +/-
              </button>
              <button onClick={handlePercent} className={btnAction} style={{ minHeight: "56px" }}>
                %
              </button>
              <button onClick={() => handleOperator("÷")} className={btnOperator} style={{ minHeight: "56px" }}>
                ÷
              </button>

              {/* Row 2 */}
              <button onClick={() => inputDigit("7")} className={btnNumber} style={{ minHeight: "56px" }}>
                7
              </button>
              <button onClick={() => inputDigit("8")} className={btnNumber} style={{ minHeight: "56px" }}>
                8
              </button>
              <button onClick={() => inputDigit("9")} className={btnNumber} style={{ minHeight: "56px" }}>
                9
              </button>
              <button onClick={() => handleOperator("×")} className={btnOperator} style={{ minHeight: "56px" }}>
                ×
              </button>

              {/* Row 3 */}
              <button onClick={() => inputDigit("4")} className={btnNumber} style={{ minHeight: "56px" }}>
                4
              </button>
              <button onClick={() => inputDigit("5")} className={btnNumber} style={{ minHeight: "56px" }}>
                5
              </button>
              <button onClick={() => inputDigit("6")} className={btnNumber} style={{ minHeight: "56px" }}>
                6
              </button>
              <button onClick={() => handleOperator("-")} className={btnOperator} style={{ minHeight: "56px" }}>
                -
              </button>

              {/* Row 4 */}
              <button onClick={() => inputDigit("1")} className={btnNumber} style={{ minHeight: "56px" }}>
                1
              </button>
              <button onClick={() => inputDigit("2")} className={btnNumber} style={{ minHeight: "56px" }}>
                2
              </button>
              <button onClick={() => inputDigit("3")} className={btnNumber} style={{ minHeight: "56px" }}>
                3
              </button>
              <button onClick={() => handleOperator("+")} className={btnOperator} style={{ minHeight: "56px" }}>
                +
              </button>

              {/* Row 5 */}
              <button onClick={backspace} className={btnAction} style={{ minHeight: "56px" }}>
                ⌫
              </button>
              <button onClick={() => inputDigit("0")} className={btnNumber} style={{ minHeight: "56px" }}>
                0
              </button>
              <button onClick={inputDecimal} className={btnNumber} style={{ minHeight: "56px" }}>
                .
              </button>
              <button onClick={handleEquals} className={btnOperator} style={{ minHeight: "56px" }}>
                =
              </button>
            </div>

            {/* Keyboard hint */}
            <p className="text-xs text-center mt-4" style={{ color: "var(--muted)" }}>
              Keyboard supported: 0-9, +, -, *, /, %, Enter, Backspace, Escape
            </p>
          </div>
        </div>

        {/* Calculation History */}
        {history.length > 0 && (
          <div className="tool-card mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                Calculation History
              </h2>
              <button
                onClick={() => setHistory([])}
                className="text-sm hover:underline"
                style={{ color: "var(--primary)" }}
              >
                Clear History
              </button>
            </div>
            <div className="space-y-2">
              {history.map((entry, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2 px-3 rounded-lg"
                  style={{ backgroundColor: "var(--muted-bg)" }}
                >
                  <span className="text-sm" style={{ color: "var(--muted)" }}>
                    {entry.expression}
                  </span>
                  <span className="font-semibold" style={{ color: "var(--foreground)" }}>
                    = {entry.result}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Free Online Simple Calculator</h2>
          <p>
            This free online simple calculator lets you perform basic arithmetic operations quickly and accurately
            right in your browser. Whether you need to add up grocery totals, split a restaurant bill, calculate
            discounts during shopping, or verify homework answers, this calculator handles it all with ease. No
            app downloads, no sign-ups, and no ads blocking your view. Just open and start calculating.
          </p>

          <h2>How to Use This Calculator</h2>
          <p>
            Using this basic calculator is straightforward. Click the number buttons or type on your keyboard to
            enter values. Use the operation buttons (+, -, ×, ÷) to choose your math operation, then press the
            equals button (=) or hit Enter to see the result. The display shows both your current input and the
            previous expression so you always know what you are calculating. Press C to clear everything and start
            fresh, or use the backspace button (⌫) to delete the last digit you entered.
          </p>

          <h2>Memory Functions Explained</h2>
          <p>
            The memory functions give you the ability to store and recall numbers during complex multi-step calculations.
            Use <strong>M+</strong> to add the current display value to memory, and <strong>M-</strong> to subtract it.
            Press <strong>MR</strong> to recall the stored value back to the display, and <strong>MC</strong> to clear
            the memory. For example, if you are adding up several subtotals, you can use M+ after each one and then
            press MR at the end to see the grand total. When a value is stored in memory, you will see an indicator
            showing the current memory value below the memory buttons.
          </p>

          <h2>Keyboard Shortcuts</h2>
          <p>
            For faster calculations, this calculator fully supports keyboard input. Use the number keys 0 through 9 to
            enter digits, the period key for decimals, and the standard math operator keys (+, -, *, /) for operations.
            Press Enter or the equals key to calculate the result. Use Backspace to delete the last digit and Escape or
            Delete to clear the entire calculation. The percent key (%) works for percentage calculations as well.
            Keyboard support makes this calculator ideal for quick data entry and accounting tasks.
          </p>

          <h2>Calculation History</h2>
          <p>
            Every calculation you perform is automatically saved in the history section below the calculator. The
            history keeps your last 10 calculations, showing both the expression and the result. This is useful
            when you need to reference previous results, double-check your work, or compare multiple calculations
            side by side. You can clear the history at any time by clicking the &quot;Clear History&quot; button.
          </p>

          <h2>Percentage Calculations</h2>
          <p>
            The percentage button (%) makes it easy to work with percentages in context. When used during an
            operation like addition or subtraction, it calculates the percentage relative to the first number.
            For example, entering 200 + 15% will calculate 15% of 200 (which is 30) and add it, giving you 230.
            When used on its own, it simply divides the number by 100. This is particularly helpful for
            calculating tips, discounts, tax amounts, and interest rates without needing to do the conversion
            manually.
          </p>

          <h2>Why Use an Online Calculator?</h2>
          <p>
            Online calculators offer several advantages over physical calculators and phone apps. They work on
            any device with a web browser, require no installation or storage space, and are always up to date.
            This simple calculator is designed to be fast, responsive, and accessible on both desktop and mobile
            devices. The large, touch-friendly buttons make it easy to use on phones and tablets, while the full
            keyboard support makes it efficient on desktop computers. Whether you are a student checking math
            homework, a professional doing quick estimates, or anyone who needs reliable basic arithmetic, this
            free calculator is always just a browser tab away.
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
            name: "Simple Calculator",
            description: META.description,
            url: `${SITE_URL}/tools/simple-calculator`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
