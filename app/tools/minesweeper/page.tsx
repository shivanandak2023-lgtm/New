"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Minesweeper - Play Free Online | " + SITE_NAME,
  description:
    "Play classic Minesweeper online for free. Choose Beginner (9x9), Intermediate (16x16), or Expert (16x30) difficulty. Flag mines, reveal cells, and beat the clock.",
  keywords:
    "minesweeper, minesweeper online, play minesweeper, minesweeper free, minesweeper game",
};

type Difficulty = "beginner" | "intermediate" | "expert";

interface DifficultyConfig {
  rows: number;
  cols: number;
  mines: number;
  label: string;
}

const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  beginner: { rows: 9, cols: 9, mines: 10, label: "Beginner" },
  intermediate: { rows: 16, cols: 16, mines: 40, label: "Intermediate" },
  expert: { rows: 16, cols: 30, mines: 99, label: "Expert" },
};

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
}

type GameState = "playing" | "won" | "lost";

const NUMBER_COLORS: Record<number, string> = {
  1: "#0000FF",
  2: "#008000",
  3: "#FF0000",
  4: "#00008B",
  5: "#8B0000",
  6: "#008080",
  7: "#000000",
  8: "#808080",
};

function createEmptyBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  );
}

function placeMines(
  board: Cell[][],
  rows: number,
  cols: number,
  mineCount: number,
  safeRow: number,
  safeCol: number
): Cell[][] {
  const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));
  const safeCells = new Set<string>();
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      safeCells.add(`${safeRow + dr},${safeCol + dc}`);
    }
  }

  let placed = 0;
  const totalCells = rows * cols;
  const positions: number[] = [];
  for (let i = 0; i < totalCells; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    if (!safeCells.has(`${r},${c}`)) {
      positions.push(i);
    }
  }

  // Fisher-Yates shuffle using crypto
  const randomValues = new Uint32Array(positions.length);
  crypto.getRandomValues(randomValues);
  for (let i = positions.length - 1; i > 0; i--) {
    const j = randomValues[i] % (i + 1);
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }

  for (let i = 0; i < mineCount && i < positions.length; i++) {
    const pos = positions[i];
    const r = Math.floor(pos / cols);
    const c = pos % cols;
    newBoard[r][c].mine = true;
    placed++;
  }

  // Calculate adjacent counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (newBoard[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && newBoard[nr][nc].mine) {
            count++;
          }
        }
      }
      newBoard[r][c].adjacent = count;
    }
  }

  return newBoard;
}

function floodReveal(board: Cell[][], rows: number, cols: number, r: number, c: number): Cell[][] {
  const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));
  const stack: [number, number][] = [[r, c]];

  while (stack.length > 0) {
    const [cr, cc] = stack.pop()!;
    if (cr < 0 || cr >= rows || cc < 0 || cc >= cols) continue;
    if (newBoard[cr][cc].revealed || newBoard[cr][cc].flagged) continue;

    newBoard[cr][cc].revealed = true;

    if (newBoard[cr][cc].adjacent === 0 && !newBoard[cr][cc].mine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          stack.push([cr + dr, cc + dc]);
        }
      }
    }
  }

  return newBoard;
}

function checkWin(board: Cell[][], rows: number, cols: number, mineCount: number): boolean {
  let revealedCount = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c].revealed) revealedCount++;
    }
  }
  return revealedCount === rows * cols - mineCount;
}

export default function MinesweeperPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
  const [board, setBoard] = useState<Cell[][]>(() => createEmptyBoard(9, 9));
  const [gameState, setGameState] = useState<GameState>("playing");
  const [firstClick, setFirstClick] = useState(true);
  const [flagCount, setFlagCount] = useState(0);
  const [timer, setTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [flagMode, setFlagMode] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const longPressRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggeredRef = useRef(false);

  const config = DIFFICULTIES[difficulty];

  // Detect mobile
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Set beginner on mobile by default
  useEffect(() => {
    if (isMobile && difficulty !== "beginner") {
      // Only auto-set on first load
    }
  }, [isMobile]);

  // Timer
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setTimer((prev) => Math.min(prev + 1, 999));
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const resetGame = useCallback(
    (diff?: Difficulty) => {
      const d = diff || difficulty;
      const cfg = DIFFICULTIES[d];
      setBoard(createEmptyBoard(cfg.rows, cfg.cols));
      setGameState("playing");
      setFirstClick(true);
      setFlagCount(0);
      setTimer(0);
      setTimerRunning(false);
      setFlagMode(false);
      if (timerRef.current) clearInterval(timerRef.current);
      if (diff) setDifficulty(d);
    },
    [difficulty]
  );

  const handleCellClick = useCallback(
    (r: number, c: number) => {
      if (gameState !== "playing") return;
      if (board[r][c].flagged) return;

      if (flagMode) {
        // In flag mode, tapping toggles flag
        handleFlag(r, c);
        return;
      }

      let currentBoard = board;

      if (firstClick) {
        currentBoard = placeMines(currentBoard, config.rows, config.cols, config.mines, r, c);
        setFirstClick(false);
        setTimerRunning(true);
      }

      if (currentBoard[r][c].mine) {
        // Game over
        const lostBoard = currentBoard.map((row) =>
          row.map((cell) => ({
            ...cell,
            revealed: cell.mine ? true : cell.revealed,
          }))
        );
        setBoard(lostBoard);
        setGameState("lost");
        setTimerRunning(false);
        return;
      }

      const newBoard = floodReveal(currentBoard, config.rows, config.cols, r, c);
      setBoard(newBoard);

      if (checkWin(newBoard, config.rows, config.cols, config.mines)) {
        setGameState("won");
        setTimerRunning(false);
      }
    },
    [board, gameState, firstClick, config, flagMode]
  );

  const handleFlag = useCallback(
    (r: number, c: number) => {
      if (gameState !== "playing") return;
      if (board[r][c].revealed) return;

      const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));
      newBoard[r][c].flagged = !newBoard[r][c].flagged;
      setBoard(newBoard);
      setFlagCount((prev) => (newBoard[r][c].flagged ? prev + 1 : prev - 1));
    },
    [board, gameState]
  );

  const handleContextMenu = useCallback(
    (e: React.MouseEvent, r: number, c: number) => {
      e.preventDefault();
      handleFlag(r, c);
    },
    [handleFlag]
  );

  const handleTouchStart = useCallback(
    (r: number, c: number) => {
      if (flagMode) return; // In flag mode, don't use long press
      longPressTriggeredRef.current = false;
      longPressRef.current = setTimeout(() => {
        longPressTriggeredRef.current = true;
        handleFlag(r, c);
      }, 500);
    },
    [handleFlag, flagMode]
  );

  const handleTouchEnd = useCallback(() => {
    if (longPressRef.current) {
      clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
  }, []);

  const handleTouchClick = useCallback(
    (r: number, c: number) => {
      if (longPressTriggeredRef.current) {
        longPressTriggeredRef.current = false;
        return;
      }
      handleCellClick(r, c);
    },
    [handleCellClick]
  );

  const smiley = gameState === "won" ? "\uD83D\uDE0E" : gameState === "lost" ? "\uD83D\uDE35" : "\uD83D\uDE0A";
  const mineCounter = config.mines - flagCount;

  const cellSize = isMobile ? 28 : 30;

  const getCellContent = (cell: Cell) => {
    if (cell.flagged && !cell.revealed) {
      if (gameState === "lost" && !cell.mine) {
        return <span style={{ color: "#FF0000", fontWeight: "bold" }}>{"\u2715"}</span>;
      }
      return <span>{"\uD83D\uDEA9"}</span>;
    }
    if (!cell.revealed) return null;
    if (cell.mine) return <span>{"\uD83D\uDCA3"}</span>;
    if (cell.adjacent === 0) return null;
    return (
      <span style={{ color: NUMBER_COLORS[cell.adjacent], fontWeight: "bold" }}>
        {cell.adjacent}
      </span>
    );
  };

  const getCellStyle = (cell: Cell): string => {
    if (!cell.revealed && !cell.flagged) {
      return "bg-gray-300 border-t-2 border-l-2 border-t-gray-100 border-l-gray-100 border-b-2 border-r-2 border-b-gray-500 border-r-gray-500 hover:bg-gray-250 cursor-pointer";
    }
    if (cell.flagged && !cell.revealed) {
      return "bg-gray-300 border-t-2 border-l-2 border-t-gray-100 border-l-gray-100 border-b-2 border-r-2 border-b-gray-500 border-r-gray-500 cursor-pointer";
    }
    if (cell.revealed && cell.mine) {
      return "bg-red-300 border border-gray-400";
    }
    return "bg-gray-200 border border-gray-400";
  };

  return (
    <>
      <div className="calc-container">
        <h1 className="calc-title">Minesweeper</h1>
        <p className="calc-subtitle">
          Classic Minesweeper game with Beginner, Intermediate, and Expert modes.
        </p>

        {/* Difficulty selection */}
        <div className="flex flex-wrap gap-2 justify-center mb-4">
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => resetGame(d)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                difficulty === d
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300"
              }`}
            >
              {DIFFICULTIES[d].label}
              <span className="ml-1 text-xs opacity-75">
                ({DIFFICULTIES[d].rows}x{DIFFICULTIES[d].cols}, {DIFFICULTIES[d].mines} mines)
              </span>
            </button>
          ))}
        </div>

        {/* Game header: mine counter, smiley, timer */}
        <div className="flex items-center justify-between max-w-xs mx-auto mb-3 bg-gray-800 rounded-lg px-4 py-2">
          <div
            className="font-mono text-red-500 text-xl font-bold bg-black px-2 py-1 rounded min-w-[48px] text-center"
            title="Remaining mines"
          >
            {String(Math.max(mineCounter, 0)).padStart(3, "0")}
          </div>
          <button
            onClick={() => resetGame()}
            className="text-2xl hover:scale-110 transition-transform select-none"
            title="New Game"
          >
            {smiley}
          </button>
          <div
            className="font-mono text-red-500 text-xl font-bold bg-black px-2 py-1 rounded min-w-[48px] text-center"
            title="Time elapsed"
          >
            {String(timer).padStart(3, "0")}
          </div>
        </div>

        {/* Flag mode toggle for mobile */}
        {isMobile && (
          <div className="flex justify-center mb-3">
            <button
              onClick={() => setFlagMode(!flagMode)}
              className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors ${
                flagMode
                  ? "bg-red-500 text-white shadow-md"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300"
              }`}
            >
              {flagMode ? "\uD83D\uDEA9 Flag Mode ON" : "\uD83D\uDC46 Reveal Mode"}
              <span className="text-xs opacity-75">(tap to switch)</span>
            </button>
          </div>
        )}

        {/* Game board */}
        <div
          className={`flex justify-center mb-6 ${
            difficulty === "expert" ? "overflow-x-auto pb-2" : ""
          }`}
        >
          <div
            className="inline-grid border-2 border-gray-500 bg-gray-400"
            style={{
              gridTemplateColumns: `repeat(${config.cols}, ${cellSize}px)`,
              gridTemplateRows: `repeat(${config.rows}, ${cellSize}px)`,
            }}
          >
            {board.map((row, r) =>
              row.map((cell, c) => (
                <div
                  key={`${r}-${c}`}
                  className={`flex items-center justify-center select-none text-xs font-bold ${getCellStyle(cell)}`}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    fontSize: isMobile ? "12px" : "14px",
                  }}
                  onClick={() => {
                    if (isMobile) {
                      handleTouchClick(r, c);
                    } else {
                      handleCellClick(r, c);
                    }
                  }}
                  onContextMenu={(e) => handleContextMenu(e, r, c)}
                  onTouchStart={() => handleTouchStart(r, c)}
                  onTouchEnd={handleTouchEnd}
                  onTouchMove={handleTouchEnd}
                >
                  {getCellContent(cell)}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Game status messages */}
        {gameState === "won" && (
          <div className="text-center mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 font-bold text-lg">
              You won! Time: {timer}s
            </p>
            <button
              onClick={() => resetGame()}
              className="mt-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Play Again
            </button>
          </div>
        )}

        {gameState === "lost" && (
          <div className="text-center mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 font-bold text-lg">
              Game Over! You hit a mine.
            </p>
            <button
              onClick={() => resetGame()}
              className="mt-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* How to play */}
        <div className="tool-card mb-6">
          <h2 className="text-lg font-semibold mb-2">How to Play</h2>
          <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
            <li><strong>Left click</strong> to reveal a cell</li>
            <li><strong>Right click</strong> (or long press on mobile) to place/remove a flag</li>
            <li>Numbers show how many mines are in adjacent cells</li>
            <li>Flag all mines and reveal every safe cell to win</li>
            <li>Your first click is always safe</li>
            {isMobile && (
              <li><strong>Flag Mode</strong>: Tap the toggle button to switch between reveal and flag mode</li>
            )}
          </ul>
        </div>

        <div className="ad-placeholder mb-8">Advertisement</div>

        <div className="seo-content tool-card">
          <h2>Play Minesweeper Online for Free</h2>
          <p>
            Minesweeper is one of the most iconic puzzle games ever created, first rising to popularity
            when it was bundled with Microsoft Windows in the early 1990s. The game challenges players
            to clear a rectangular grid of hidden mines without detonating any of them. Each cell you
            reveal either contains a number indicating how many adjacent cells hold mines, or it is
            blank, meaning no neighboring cells are mined. The objective is straightforward: uncover
            every safe cell on the board while correctly flagging the locations of all mines.
          </p>

          <h2>Difficulty Levels</h2>
          <p>
            This free online Minesweeper offers three classic difficulty settings. <strong>Beginner</strong> mode
            features a 9 by 9 grid with 10 mines, making it the perfect starting point for new players who want
            to learn the mechanics without feeling overwhelmed. <strong>Intermediate</strong> mode increases the
            challenge with a 16 by 16 grid and 40 mines, requiring more careful planning and deduction to clear
            the board successfully. <strong>Expert</strong> mode is designed for seasoned Minesweeper enthusiasts,
            presenting a large 16 by 30 grid packed with 99 mines. Expert mode demands advanced pattern
            recognition, probability assessment, and strategic flagging to complete.
          </p>

          <h2>How Minesweeper Works</h2>
          <p>
            When you click on a cell, it reveals what lies beneath. If the cell contains a mine, the game
            ends immediately and all mine locations are displayed. If the cell is safe and has no neighboring
            mines, it automatically reveals all connected empty cells in a cascade called flood fill. If the
            cell is safe but borders one or more mines, it displays a number from 1 to 8 representing how
            many of its eight neighboring cells contain mines. Each number is displayed in a distinct color:
            1 is blue, 2 is green, 3 is red, 4 is dark blue, 5 is dark red, 6 is teal, 7 is black, and
            8 is gray. By analyzing these numbers, you can deduce which cells must contain mines and flag
            them accordingly.
          </p>

          <h2>Tips and Strategies for Winning</h2>
          <p>
            Successful Minesweeper play relies on logical deduction rather than guessing. Start by clicking
            near the center of the board to maximize the chance of uncovering a large empty area. Pay close
            attention to cells showing the number 1 that border only one unrevealed cell, as that cell must
            contain a mine. Look for patterns where numbers along an edge definitively identify mine
            locations. Use flags to mark confirmed mine positions so you can track your progress and avoid
            accidental clicks. The mine counter at the top shows how many mines remain unflagged, helping
            you gauge how close you are to completing the board. The timer tracks your solving speed, so
            you can challenge yourself to improve with each game.
          </p>

          <h2>Mobile-Friendly Minesweeper</h2>
          <p>
            This version of Minesweeper is fully optimized for mobile devices. On touchscreens, you can
            long press a cell to place or remove a flag, or use the dedicated Flag Mode toggle button
            to switch between reveal mode and flag mode with a single tap. The grid cells are sized for
            comfortable touch interaction, and Expert mode supports horizontal scrolling so you can play
            even the largest board on your phone or tablet. Whether you are on desktop or mobile, you
            get the full classic Minesweeper experience with no downloads, no ads interrupting gameplay,
            and no account required.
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
            name: "Minesweeper",
            description: META.description,
            url: `${SITE_URL}/tools/minesweeper`,
            applicationCategory: "GameApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
