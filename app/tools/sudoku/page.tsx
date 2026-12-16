"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Sudoku - Play Free Online Puzzles",
  description:
    "Play Sudoku online for free. Choose Easy, Medium, or Hard difficulty. Features hints, pencil notes, timer, undo, and error checking. No download needed.",
  keywords:
    "sudoku, sudoku online, play sudoku, sudoku free, sudoku puzzle, daily sudoku",
};

type Difficulty = "easy" | "medium" | "hard";
type Cell = {
  value: number; // 0 = empty
  given: boolean;
  notes: Set<number>;
};
type Board = Cell[][];
type HistoryEntry = {
  row: number;
  col: number;
  prevValue: number;
  prevNotes: Set<number>;
};

// --- Puzzle generation helpers (pure functions, no side effects) ---

function shuffleArray<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isValidPlacement(grid: number[][], row: number, col: number, num: number): boolean {
  for (let i = 0; i < 9; i++) {
    if (grid[row][i] === num) return false;
    if (grid[i][col] === num) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (grid[r][c] === num) return false;
    }
  }
  return true;
}

function fillDiagonalBoxes(grid: number[][], rng: () => number): void {
  for (let box = 0; box < 3; box++) {
    const startRow = box * 3;
    const startCol = box * 3;
    const nums = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);
    let idx = 0;
    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) {
        grid[r][c] = nums[idx++];
      }
    }
  }
}

function solveSudoku(grid: number[][], rng?: () => number): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        const nums = rng ? shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9], rng) : [1, 2, 3, 4, 5, 6, 7, 8, 9];
        for (const num of nums) {
          if (isValidPlacement(grid, r, c, num)) {
            grid[r][c] = num;
            if (solveSudoku(grid, rng)) return true;
            grid[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function countSolutions(grid: number[][], limit: number = 2): number {
  let count = 0;
  function solve(): boolean {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValidPlacement(grid, r, c, num)) {
              grid[r][c] = num;
              if (solve()) return true;
              grid[r][c] = 0;
            }
          }
          return false;
        }
      }
    }
    count++;
    return count >= limit;
  }
  solve();
  return count;
}

function generatePuzzle(difficulty: Difficulty, rng: () => number): { puzzle: number[][]; solution: number[][] } {
  const grid: number[][] = Array.from({ length: 9 }, () => Array(9).fill(0));
  fillDiagonalBoxes(grid, rng);
  solveSudoku(grid, rng);

  const solution = grid.map((row) => [...row]);
  const puzzle = grid.map((row) => [...row]);

  const givens: Record<Difficulty, [number, number]> = {
    easy: [40, 45],
    medium: [30, 35],
    hard: [25, 28],
  };
  const [minGiven, maxGiven] = givens[difficulty];
  const targetGiven = minGiven + Math.floor(rng() * (maxGiven - minGiven + 1));
  const cellsToRemove = 81 - targetGiven;

  const positions = shuffleArray(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9] as [number, number]),
    rng
  );

  let removed = 0;
  for (const [r, c] of positions) {
    if (removed >= cellsToRemove) break;
    const backup = puzzle[r][c];
    puzzle[r][c] = 0;

    const testGrid = puzzle.map((row) => [...row]);
    if (countSolutions(testGrid) === 1) {
      removed++;
    } else {
      puzzle[r][c] = backup;
    }
  }

  return { puzzle, solution };
}

function createBoard(puzzle: number[][]): Board {
  return puzzle.map((row) =>
    row.map((val) => ({
      value: val,
      given: val !== 0,
      notes: new Set<number>(),
    }))
  );
}

function getConflicts(board: Board): Set<string> {
  const conflicts = new Set<string>();

  for (let r = 0; r < 9; r++) {
    const seen: Map<number, number[]> = new Map();
    for (let c = 0; c < 9; c++) {
      const v = board[r][c].value;
      if (v === 0) continue;
      if (!seen.has(v)) seen.set(v, []);
      seen.get(v)!.push(c);
    }
    seen.forEach((cols) => {
      if (cols.length > 1) cols.forEach((c) => conflicts.add(`${r}-${c}`));
    });
  }

  for (let c = 0; c < 9; c++) {
    const seen: Map<number, number[]> = new Map();
    for (let r = 0; r < 9; r++) {
      const v = board[r][c].value;
      if (v === 0) continue;
      if (!seen.has(v)) seen.set(v, []);
      seen.get(v)!.push(r);
    }
    seen.forEach((rows) => {
      if (rows.length > 1) rows.forEach((r) => conflicts.add(`${r}-${c}`));
    });
  }

  for (let boxR = 0; boxR < 3; boxR++) {
    for (let boxC = 0; boxC < 3; boxC++) {
      const seen: Map<number, [number, number][]> = new Map();
      for (let r = boxR * 3; r < boxR * 3 + 3; r++) {
        for (let c = boxC * 3; c < boxC * 3 + 3; c++) {
          const v = board[r][c].value;
          if (v === 0) continue;
          if (!seen.has(v)) seen.set(v, []);
          seen.get(v)!.push([r, c]);
        }
      }
      seen.forEach((cells) => {
        if (cells.length > 1) cells.forEach(([r, c]) => conflicts.add(`${r}-${c}`));
      });
    }
  }

  return conflicts;
}

function isBoardComplete(board: Board): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c].value === 0) return false;
    }
  }
  return true;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

// --- Seeded RNG ---
function createRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0x100000000;
  };
}

export default function SudokuPage() {
  const [board, setBoard] = useState<Board | null>(null);
  const [solution, setSolution] = useState<number[][] | null>(null);
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [notesMode, setNotesMode] = useState(false);
  const [autoCheck, setAutoCheck] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startNewGame = useCallback(
    (diff: Difficulty) => {
      const seed = Date.now();
      const rng = createRng(seed);
      const { puzzle, solution: sol } = generatePuzzle(diff, rng);
      setBoard(createBoard(puzzle));
      setSolution(sol);
      setSelectedCell(null);
      setDifficulty(diff);
      setNotesMode(false);
      setTimer(0);
      setIsRunning(true);
      setWon(false);
      setHistory([]);
    },
    []
  );

  // Start initial game on mount
  useEffect(() => {
    startNewGame("easy");
  }, [startNewGame]);

  // Timer
  useEffect(() => {
    if (isRunning && !won) {
      timerRef.current = setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, won]);

  // Check win
  useEffect(() => {
    if (!board || won) return;
    if (isBoardComplete(board)) {
      const conflicts = getConflicts(board);
      if (conflicts.size === 0) {
        setWon(true);
        setIsRunning(false);
      }
    }
  }, [board, won]);

  const handleCellClick = (r: number, c: number) => {
    if (won) return;
    setSelectedCell([r, c]);
  };

  const handleNumberInput = useCallback(
    (num: number) => {
      if (!board || !selectedCell || won) return;
      const [r, c] = selectedCell;
      if (board[r][c].given) return;

      const prevValue = board[r][c].value;
      const prevNotes = new Set(board[r][c].notes);

      const newBoard = board.map((row) =>
        row.map((cell) => ({ ...cell, notes: new Set(cell.notes) }))
      );

      if (notesMode) {
        if (newBoard[r][c].notes.has(num)) {
          newBoard[r][c].notes.delete(num);
        } else {
          newBoard[r][c].notes.add(num);
        }
        newBoard[r][c].value = 0;
      } else {
        newBoard[r][c].value = num;
        newBoard[r][c].notes = new Set();
      }

      setHistory((h) => [...h, { row: r, col: c, prevValue, prevNotes }]);
      setBoard(newBoard);
    },
    [board, selectedCell, won, notesMode]
  );

  const handleErase = useCallback(() => {
    if (!board || !selectedCell || won) return;
    const [r, c] = selectedCell;
    if (board[r][c].given) return;

    const prevValue = board[r][c].value;
    const prevNotes = new Set(board[r][c].notes);

    const newBoard = board.map((row) =>
      row.map((cell) => ({ ...cell, notes: new Set(cell.notes) }))
    );
    newBoard[r][c].value = 0;
    newBoard[r][c].notes = new Set();

    setHistory((h) => [...h, { row: r, col: c, prevValue, prevNotes }]);
    setBoard(newBoard);
  }, [board, selectedCell, won]);

  const handleUndo = useCallback(() => {
    if (!board || history.length === 0 || won) return;
    const last = history[history.length - 1];
    const newBoard = board.map((row) =>
      row.map((cell) => ({ ...cell, notes: new Set(cell.notes) }))
    );
    newBoard[last.row][last.col].value = last.prevValue;
    newBoard[last.row][last.col].notes = new Set(last.prevNotes);
    setBoard(newBoard);
    setHistory((h) => h.slice(0, -1));
  }, [board, history, won]);

  const handleHint = useCallback(() => {
    if (!board || !solution || won) return;
    // Find an empty or incorrect non-given cell
    const emptyCells: [number, number][] = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (!board[r][c].given && board[r][c].value !== solution[r][c]) {
          emptyCells.push([r, c]);
        }
      }
    }
    if (emptyCells.length === 0) return;
    const idx = Math.floor(Math.random() * emptyCells.length);
    const [r, c] = emptyCells[idx];

    const prevValue = board[r][c].value;
    const prevNotes = new Set(board[r][c].notes);

    const newBoard = board.map((row) =>
      row.map((cell) => ({ ...cell, notes: new Set(cell.notes) }))
    );
    newBoard[r][c].value = solution[r][c];
    newBoard[r][c].notes = new Set();

    setHistory((h) => [...h, { row: r, col: c, prevValue, prevNotes }]);
    setBoard(newBoard);
    setSelectedCell([r, c]);
  }, [board, solution, won]);

  // Keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!board || !selectedCell || won) return;
      const num = parseInt(e.key);
      if (num >= 1 && num <= 9) {
        handleNumberInput(num);
        return;
      }
      if (e.key === "Backspace" || e.key === "Delete") {
        handleErase();
        return;
      }
      if (e.key === "z" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleUndo();
        return;
      }
      const [r, c] = selectedCell;
      if (e.key === "ArrowUp" && r > 0) setSelectedCell([r - 1, c]);
      if (e.key === "ArrowDown" && r < 8) setSelectedCell([r + 1, c]);
      if (e.key === "ArrowLeft" && c > 0) setSelectedCell([r, c - 1]);
      if (e.key === "ArrowRight" && c < 8) setSelectedCell([r, c + 1]);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [board, selectedCell, won, handleNumberInput, handleErase, handleUndo]);

  if (!board) return null;

  const conflicts = autoCheck ? getConflicts(board) : new Set<string>();
  const selectedValue = selectedCell ? board[selectedCell[0]][selectedCell[1]].value : 0;

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${SITE_URL}/tools/sudoku`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />
      <meta name="twitter:description" content={META.description} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <a href="/" className="text-sm text-[var(--primary)] hover:underline">&larr; All Tools</a>
        </div>

        <h1 className="text-3xl font-extrabold mb-2">Sudoku</h1>
        <p className="text-[var(--muted)] mb-6">
          Play free Sudoku online. Choose Easy, Medium, or Hard difficulty. Use hints, pencil notes, and the timer to challenge yourself.
        </p>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* Controls header */}
        <div className="tool-card mb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-lg font-mono font-bold">{formatTime(timer)}</span>
              {won && <span className="text-green-600 font-bold text-sm">Solved!</span>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={difficulty}
                onChange={(e) => startNewGame(e.target.value as Difficulty)}
                className="px-3 py-1.5 border border-[var(--card-border)] rounded-lg bg-[var(--card)] text-sm"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <button
                onClick={() => startNewGame(difficulty)}
                className="btn-primary text-sm px-3 py-1.5"
              >
                New Game
              </button>
            </div>
          </div>
        </div>

        {/* Win message */}
        {won && (
          <div className="tool-card mb-4 bg-green-50 border-green-200">
            <div className="text-center">
              <p className="text-xl font-bold text-green-700 mb-1">Congratulations!</p>
              <p className="text-green-600">
                You solved the {difficulty} puzzle in {formatTime(timer)}!
              </p>
              <button
                onClick={() => startNewGame(difficulty)}
                className="btn-primary mt-3"
              >
                Play Again
              </button>
            </div>
          </div>
        )}

        {/* Sudoku grid */}
        <div className="tool-card mb-4 flex justify-center overflow-x-auto">
          <div
            className="grid border-2 border-gray-800"
            style={{
              gridTemplateColumns: "repeat(9, minmax(36px, 1fr))",
              width: "min(100%, 400px)",
              aspectRatio: "1 / 1",
            }}
          >
            {board.map((row, r) =>
              row.map((cell, c) => {
                const isSelected = selectedCell?.[0] === r && selectedCell?.[1] === c;
                const isSameRow = selectedCell?.[0] === r;
                const isSameCol = selectedCell?.[1] === c;
                const isSameBox =
                  selectedCell &&
                  Math.floor(selectedCell[0] / 3) === Math.floor(r / 3) &&
                  Math.floor(selectedCell[1] / 3) === Math.floor(c / 3);
                const isSameNumber = selectedValue !== 0 && cell.value === selectedValue;
                const isConflict = conflicts.has(`${r}-${c}`) && !cell.given;

                let bgClass = "bg-white";
                if (isSelected) bgClass = "bg-blue-200";
                else if (isSameNumber) bgClass = "bg-blue-100";
                else if (isSameRow || isSameCol || isSameBox) bgClass = "bg-gray-100";

                const borderRight = c % 3 === 2 && c !== 8 ? "border-r-2 border-r-gray-800" : "border-r border-r-gray-300";
                const borderBottom = r % 3 === 2 && r !== 8 ? "border-b-2 border-b-gray-800" : "border-b border-b-gray-300";

                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handleCellClick(r, c)}
                    className={`
                      relative flex items-center justify-center
                      ${bgClass} ${borderRight} ${borderBottom}
                      transition-colors duration-100
                      focus:outline-none focus:z-10 focus:ring-2 focus:ring-blue-400
                      ${cell.given ? "font-bold" : ""}
                      ${isConflict ? "text-red-600" : cell.given ? "text-gray-900" : "text-blue-700"}
                    `}
                    style={{ minWidth: 36, minHeight: 36, fontSize: cell.value ? "clamp(14px, 4vw, 20px)" : undefined }}
                    aria-label={`Row ${r + 1}, Column ${c + 1}${cell.value ? `, value ${cell.value}` : ", empty"}`}
                  >
                    {cell.value !== 0 ? (
                      cell.value
                    ) : cell.notes.size > 0 ? (
                      <div
                        className="grid w-full h-full"
                        style={{ gridTemplateColumns: "repeat(3, 1fr)", gridTemplateRows: "repeat(3, 1fr)" }}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                          <span
                            key={n}
                            className="flex items-center justify-center text-gray-500"
                            style={{ fontSize: "clamp(7px, 1.8vw, 10px)", lineHeight: 1 }}
                          >
                            {cell.notes.has(n) ? n : ""}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Number pad and controls */}
        <div className="tool-card mb-8">
          <div className="grid grid-cols-5 gap-2 mb-4 max-w-sm mx-auto">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberInput(num)}
                className={`
                  py-3 rounded-lg font-bold text-lg transition-colors
                  ${notesMode
                    ? "bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-800"
                    : "bg-[var(--muted-bg)] border border-[var(--card-border)] hover:bg-blue-50 hover:border-blue-300"}
                `}
              >
                {num}
              </button>
            ))}
            <button
              onClick={handleErase}
              className="py-3 rounded-lg font-bold text-sm bg-[var(--muted-bg)] border border-[var(--card-border)] hover:bg-red-50 hover:border-red-300 text-red-600"
            >
              Erase
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setNotesMode(!notesMode)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                notesMode
                  ? "bg-amber-100 border-amber-400 text-amber-800"
                  : "bg-[var(--muted-bg)] border-[var(--card-border)] hover:bg-amber-50"
              }`}
            >
              {notesMode ? "Notes ON" : "Notes OFF"}
            </button>
            <button
              onClick={handleHint}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-[var(--muted-bg)] border border-[var(--card-border)] hover:bg-green-50 hover:border-green-300"
            >
              Hint
            </button>
            <button
              onClick={handleUndo}
              disabled={history.length === 0}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-[var(--muted-bg)] border border-[var(--card-border)] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Undo
            </button>
            <button
              onClick={() => setAutoCheck(!autoCheck)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                autoCheck
                  ? "bg-red-100 border-red-400 text-red-800"
                  : "bg-[var(--muted-bg)] border-[var(--card-border)] hover:bg-red-50"
              }`}
            >
              {autoCheck ? "Auto-Check ON" : "Auto-Check OFF"}
            </button>
          </div>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        {/* SEO Content */}
        <div className="seo-content tool-card">
          <h2>Play Sudoku Online for Free</h2>
          <p>
            Sudoku is one of the most popular logic-based number puzzles in the world. The objective is simple:
            fill a 9x9 grid so that every row, every column, and every 3x3 box contains the digits 1 through 9
            exactly once. No math is required, only logic and patience. Our free online Sudoku game generates
            brand-new puzzles every time you play, ensuring a fresh challenge with each session.
          </p>

          <h2>How to Play Sudoku</h2>
          <p>
            Click or tap on any empty cell to select it, then use the number pad below the grid or your keyboard
            (keys 1-9) to enter a digit. If you are unsure about a number, switch to Notes mode to pencil in
            small candidate numbers inside a cell. You can toggle notes on and off at any time. Use the arrow
            keys to navigate between cells quickly on desktop.
          </p>

          <h3>Difficulty Levels</h3>
          <ul>
            <li><strong>Easy</strong> - 40 or more given digits. Great for beginners learning the rules and basic strategies.</li>
            <li><strong>Medium</strong> - 30 to 35 given digits. Requires techniques like naked pairs and pointing pairs.</li>
            <li><strong>Hard</strong> - 25 to 28 given digits. Challenges experienced players with advanced elimination strategies.</li>
          </ul>

          <h3>Features</h3>
          <ul>
            <li><strong>Pencil Notes</strong> - Toggle notes mode to place small candidate numbers inside cells when you are not yet sure of the answer.</li>
            <li><strong>Hints</strong> - Stuck on a cell? The hint button reveals one correct number from the solution.</li>
            <li><strong>Auto-Check</strong> - Turn on auto-check to highlight conflicting numbers in red as you type.</li>
            <li><strong>Undo</strong> - Made a mistake? The undo button reverts your last action, and you can undo multiple steps.</li>
            <li><strong>Timer</strong> - Track how fast you can solve each puzzle and try to beat your personal best.</li>
            <li><strong>Keyboard Support</strong> - Use number keys and arrow keys for fast desktop play.</li>
          </ul>

          <h2>Sudoku Strategies and Tips</h2>
          <p>
            Beginners should start by scanning each row, column, and 3x3 box for missing numbers. Look for
            cells where only one number is possible — this is called a "naked single." As you progress to
            harder puzzles, learn techniques like hidden singles, naked pairs, pointing pairs, and box-line
            reduction. Advanced players may need X-Wing, Swordfish, or XY-Wing strategies for the toughest
            grids.
          </p>

          <h3>Benefits of Playing Sudoku</h3>
          <p>
            Sudoku exercises logical thinking, pattern recognition, and concentration. Regular play can improve
            short-term memory, attention to detail, and problem-solving skills. It is a relaxing yet mentally
            stimulating activity enjoyed by millions worldwide, suitable for all ages from children learning
            logic to seniors keeping their minds sharp. Whether you play during a commute, on a break, or as
            part of a daily routine, Sudoku offers an accessible and rewarding brain workout with no time
            pressure — just pure puzzle-solving satisfaction.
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
            name: "Sudoku - Play Free Online",
            description: META.description,
            url: `${SITE_URL}/tools/sudoku`,
            applicationCategory: "GameApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
