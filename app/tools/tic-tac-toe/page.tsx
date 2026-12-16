"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Tic Tac Toe - Play Free Online | Noughts and Crosses",
  description:
    "Play Tic Tac Toe online for free. Challenge an unbeatable AI with minimax algorithm or play with a friend locally. Three difficulty levels: Easy, Medium, Hard.",
  keywords:
    "tic tac toe, tic tac toe online, play tic tac toe, noughts and crosses, tic tac toe game",
};

type Cell = "X" | "O" | null;
type Board = Cell[];
type Mode = "pvp" | "pvc";
type Difficulty = "easy" | "medium" | "hard";
type WinLine = number[] | null;

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Board): { winner: Cell; line: number[] | null } {
  for (const combo of WINNING_LINES) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: combo };
    }
  }
  return { winner: null, line: null };
}

function isBoardFull(board: Board): boolean {
  return board.every((cell) => cell !== null);
}

function getEmptyCells(board: Board): number[] {
  return board.reduce<number[]>((acc, cell, i) => {
    if (cell === null) acc.push(i);
    return acc;
  }, []);
}

// Minimax algorithm for unbeatable AI
function minimax(
  board: Board,
  isMaximizing: boolean,
  aiMark: Cell,
  humanMark: Cell,
  depth: number = 0
): number {
  const { winner } = checkWinner(board);
  if (winner === aiMark) return 10 - depth;
  if (winner === humanMark) return depth - 10;
  if (isBoardFull(board)) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (const i of getEmptyCells(board)) {
      board[i] = aiMark;
      best = Math.max(best, minimax(board, false, aiMark, humanMark, depth + 1));
      board[i] = null;
    }
    return best;
  } else {
    let best = Infinity;
    for (const i of getEmptyCells(board)) {
      board[i] = humanMark;
      best = Math.min(best, minimax(board, true, aiMark, humanMark, depth + 1));
      board[i] = null;
    }
    return best;
  }
}

function getBestMove(board: Board, aiMark: Cell, humanMark: Cell): number {
  let bestScore = -Infinity;
  let bestMove = -1;
  for (const i of getEmptyCells(board)) {
    board[i] = aiMark;
    const score = minimax(board, false, aiMark, humanMark, 0);
    board[i] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = i;
    }
  }
  return bestMove;
}

function getRandomMove(board: Board): number {
  const empty = getEmptyCells(board);
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return empty[arr[0] % empty.length];
}

function getMediumMove(board: Board, aiMark: Cell, humanMark: Cell): number {
  // Check if AI can win in one move
  for (const i of getEmptyCells(board)) {
    board[i] = aiMark;
    if (checkWinner(board).winner === aiMark) {
      board[i] = null;
      return i;
    }
    board[i] = null;
  }
  // Block opponent winning move
  for (const i of getEmptyCells(board)) {
    board[i] = humanMark;
    if (checkWinner(board).winner === humanMark) {
      board[i] = null;
      return i;
    }
    board[i] = null;
  }
  // Take center if available
  if (board[4] === null) return 4;
  // Random otherwise
  return getRandomMove(board);
}

function getAIMove(
  board: Board,
  difficulty: Difficulty,
  aiMark: Cell,
  humanMark: Cell
): number {
  switch (difficulty) {
    case "easy":
      return getRandomMove(board);
    case "medium":
      return getMediumMove(board, aiMark, humanMark);
    case "hard":
      return getBestMove(board, aiMark, humanMark);
  }
}

// SVG line coordinates for winning line highlight
const LINE_COORDS: Record<string, { x1: number; y1: number; x2: number; y2: number }> = {
  "0,1,2": { x1: 10, y1: 50, x2: 290, y2: 50 },
  "3,4,5": { x1: 10, y1: 150, x2: 290, y2: 150 },
  "6,7,8": { x1: 10, y1: 250, x2: 290, y2: 250 },
  "0,3,6": { x1: 50, y1: 10, x2: 50, y2: 290 },
  "1,4,7": { x1: 150, y1: 10, x2: 150, y2: 290 },
  "2,5,8": { x1: 250, y1: 10, x2: 250, y2: 290 },
  "0,4,8": { x1: 10, y1: 10, x2: 290, y2: 290 },
  "2,4,6": { x1: 290, y1: 10, x2: 10, y2: 290 },
};

export default function TicTacToePage() {
  const [mode, setMode] = useState<Mode>("pvc");
  const [difficulty, setDifficulty] = useState<Difficulty>("hard");
  const [playerMark, setPlayerMark] = useState<"X" | "O">("X");
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [isXTurn, setIsXTurn] = useState(true);
  const [winner, setWinner] = useState<Cell>(null);
  const [winLine, setWinLine] = useState<WinLine>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [scores, setScores] = useState({ p1: 0, p2: 0, draws: 0 });
  const [lastPlaced, setLastPlaced] = useState<number | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const aiTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const aiMark = playerMark === "X" ? "O" : "X";
  const isAiTurn =
    mode === "pvc" &&
    !winner &&
    !isDraw &&
    ((playerMark === "X" && !isXTurn) || (playerMark === "O" && isXTurn));

  // Cleanup AI timeout on unmount
  useEffect(() => {
    return () => {
      if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    };
  }, []);

  // AI move
  useEffect(() => {
    if (!isAiTurn || aiThinking) return;

    setAiThinking(true);
    const currentBoard = [...board];
    const currentIsXTurn = isXTurn;
    aiTimeoutRef.current = setTimeout(() => {
      const move = getAIMove(currentBoard, difficulty, aiMark, playerMark);
      if (move === -1) { setAiThinking(false); return; }
      const newBoard = [...currentBoard];
      newBoard[move] = currentIsXTurn ? "X" : "O";
      setBoard(newBoard);
      setLastPlaced(move);

      const { winner: w, line } = checkWinner(newBoard);
      if (w) {
        setWinner(w);
        setWinLine(line);
        setScores((s) => ({ ...s, p2: s.p2 + 1 }));
      } else if (isBoardFull(newBoard)) {
        setIsDraw(true);
        setScores((s) => ({ ...s, draws: s.draws + 1 }));
      }

      setIsXTurn((t) => !t);
      setAiThinking(false);
    }, 350);

    return () => {
      if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAiTurn, aiThinking]);

  const handleCellClick = useCallback(
    (index: number) => {
      if (board[index] || winner || isDraw || (mode === "pvc" && isAiTurn)) return;

      const newBoard = [...board];
      const mark = isXTurn ? "X" : "O";
      newBoard[index] = mark;
      setBoard(newBoard);
      setLastPlaced(index);

      const { winner: w, line } = checkWinner(newBoard);
      if (w) {
        setWinner(w);
        setWinLine(line);
        if (mode === "pvc") {
          setScores((s) => ({ ...s, p1: s.p1 + 1 }));
        } else {
          if (isXTurn) {
            setScores((s) => ({ ...s, p1: s.p1 + 1 }));
          } else {
            setScores((s) => ({ ...s, p2: s.p2 + 1 }));
          }
        }
      } else if (isBoardFull(newBoard)) {
        setIsDraw(true);
        setScores((s) => ({ ...s, draws: s.draws + 1 }));
      }

      setIsXTurn(!isXTurn);
    },
    [board, winner, isDraw, isXTurn, mode, isAiTurn]
  );

  const resetGame = useCallback(() => {
    setBoard(Array(9).fill(null));
    setIsXTurn(true);
    setWinner(null);
    setWinLine(null);
    setIsDraw(false);
    setLastPlaced(null);
    setAiThinking(false);
    if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
  }, []);

  const newGame = useCallback(() => {
    resetGame();
    setScores({ p1: 0, p2: 0, draws: 0 });
  }, [resetGame]);

  const switchMode = useCallback(
    (newMode: Mode) => {
      setMode(newMode);
      resetGame();
      setScores({ p1: 0, p2: 0, draws: 0 });
    },
    [resetGame]
  );

  const switchMark = useCallback(
    (mark: "X" | "O") => {
      setPlayerMark(mark);
      resetGame();
    },
    [resetGame]
  );

  const currentTurnMark = isXTurn ? "X" : "O";
  let statusText = "";
  if (winner) {
    if (mode === "pvc") {
      statusText = winner === playerMark ? "You Win!" : "Computer Wins!";
    } else {
      statusText = `${winner} Wins!`;
    }
  } else if (isDraw) {
    statusText = "It's a Draw!";
  } else if (aiThinking) {
    statusText = "Computer is thinking...";
  } else {
    if (mode === "pvc") {
      statusText = isAiTurn ? "Computer's Turn" : "Your Turn";
    } else {
      statusText = `${currentTurnMark}'s Turn`;
    }
  }

  const lineKey = winLine ? winLine.join(",") : null;
  const lineCoords = lineKey ? LINE_COORDS[lineKey] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Tic Tac Toe - Play Free Online",
    description: META.description,
    url: `${SITE_URL}/tools/tic-tac-toe`,
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <style jsx>{`
        @keyframes pop-in {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          60% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes draw-line {
          from {
            stroke-dashoffset: 400;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
        .cell-animate {
          animation: pop-in 0.3s ease-out forwards;
        }
        .win-line {
          stroke-dasharray: 400;
          stroke-dashoffset: 400;
          animation: draw-line 0.5s ease-out forwards;
        }
      `}</style>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-3xl font-bold text-center mb-1">Tic Tac Toe</h1>
        <p className="text-center text-gray-500 text-sm mb-5">
          {mode === "pvc"
            ? "Play against the computer"
            : "Play with a friend locally"}
        </p>

        {/* Mode Selector */}
        <div className="flex justify-center gap-2 mb-4">
          <button
            onClick={() => switchMode("pvc")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              mode === "pvc"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            vs Computer
          </button>
          <button
            onClick={() => switchMode("pvp")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              mode === "pvp"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            vs Player
          </button>
        </div>

        {/* Difficulty + Mark selectors (PvC only) */}
        {mode === "pvc" && (
          <div className="flex flex-wrap justify-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Difficulty:</span>
              {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  onClick={() => {
                    setDifficulty(d);
                    resetGame();
                  }}
                  className={`px-3 py-1 rounded text-xs font-medium capitalize transition-colors ${
                    difficulty === d
                      ? d === "easy"
                        ? "bg-green-500 text-white"
                        : d === "medium"
                        ? "bg-yellow-500 text-white"
                        : "bg-red-500 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Play as:</span>
              <button
                onClick={() => switchMark("X")}
                className={`px-3 py-1 rounded text-xs font-bold transition-colors ${
                  playerMark === "X"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                X
              </button>
              <button
                onClick={() => switchMark("O")}
                className={`px-3 py-1 rounded text-xs font-bold transition-colors ${
                  playerMark === "O"
                    ? "bg-rose-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                O
              </button>
            </div>
          </div>
        )}

        {/* Score Board */}
        <div className="flex justify-center gap-4 mb-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-center min-w-[90px]">
            <div className="text-xs text-blue-600 font-medium">
              {mode === "pvc" ? "You" : "Player X"}
            </div>
            <div className="text-2xl font-bold text-blue-700">{scores.p1}</div>
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 text-center min-w-[90px]">
            <div className="text-xs text-gray-500 font-medium">Draws</div>
            <div className="text-2xl font-bold text-gray-600">{scores.draws}</div>
          </div>
          <div className="bg-rose-50 border border-rose-200 rounded-lg px-4 py-2 text-center min-w-[90px]">
            <div className="text-xs text-rose-600 font-medium">
              {mode === "pvc" ? "Computer" : "Player O"}
            </div>
            <div className="text-2xl font-bold text-rose-700">{scores.p2}</div>
          </div>
        </div>

        {/* Status */}
        <div
          className={`text-center text-lg font-semibold mb-3 h-7 ${
            winner
              ? winner === playerMark || mode === "pvp"
                ? "text-green-600"
                : "text-rose-600"
              : isDraw
              ? "text-amber-600"
              : "text-gray-700"
          }`}
        >
          {statusText}
        </div>

        {/* Game Board */}
        <div className="flex justify-center mb-5">
          <div className="relative">
            <div
              className="grid grid-cols-3 gap-2 bg-gray-200 p-2 rounded-xl"
              style={{ width: "min(350px, calc(100vw - 32px))" }}
            >
              {board.map((cell, i) => {
                const isWinCell = winLine?.includes(i);
                return (
                  <button
                    key={i}
                    onClick={() => handleCellClick(i)}
                    disabled={!!cell || !!winner || isDraw || aiThinking}
                    className={`
                      aspect-square rounded-lg flex items-center justify-center
                      text-5xl font-bold transition-all duration-150
                      ${
                        !cell && !winner && !isDraw && !aiThinking
                          ? "bg-white hover:bg-gray-50 cursor-pointer hover:shadow-md active:scale-95"
                          : "bg-white cursor-default"
                      }
                      ${isWinCell ? "bg-green-50 ring-2 ring-green-400" : ""}
                    `}
                    style={{ minHeight: "100px" }}
                    aria-label={`Cell ${i + 1}${cell ? `, ${cell}` : ", empty"}`}
                  >
                    {cell && (
                      <span
                        className={`${lastPlaced === i ? "cell-animate" : ""} ${
                          cell === "X" ? "text-blue-600" : "text-rose-500"
                        }`}
                      >
                        {cell}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Winning Line SVG Overlay */}
            {lineCoords && (
              <svg
                className="absolute inset-0 pointer-events-none"
                viewBox="0 0 300 300"
                style={{
                  width: "calc(100% - 16px)",
                  height: "calc(100% - 16px)",
                  top: "8px",
                  left: "8px",
                }}
              >
                <line
                  x1={lineCoords.x1}
                  y1={lineCoords.y1}
                  x2={lineCoords.x2}
                  y2={lineCoords.y2}
                  stroke="#22c55e"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="win-line"
                />
              </svg>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-3 mb-8">
          <button
            onClick={resetGame}
            className="px-5 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors text-sm"
          >
            Reset
          </button>
          <button
            onClick={newGame}
            className="px-5 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors text-sm"
          >
            New Game
          </button>
        </div>

        {/* SEO Content */}
        <div className="max-w-xl mx-auto text-gray-600 text-sm leading-relaxed space-y-4 mt-8 border-t pt-6">
          <h2 className="text-xl font-semibold text-gray-800">
            Play Tic Tac Toe Online for Free
          </h2>
          <p>
            Tic Tac Toe, also known as Noughts and Crosses or Xs and Os, is one of
            the oldest and most popular two-player strategy games in the world. The
            game is played on a 3x3 grid where two players take turns marking
            spaces with either an X or an O. The objective is to be the first to get
            three of your marks in a horizontal, vertical, or diagonal row. Despite
            its simple rules, Tic Tac Toe offers a surprisingly deep strategic
            experience, especially when playing against an intelligent opponent.
          </p>
          <h3 className="text-lg font-semibold text-gray-800">
            Unbeatable AI with Minimax Algorithm
          </h3>
          <p>
            Our Tic Tac Toe game features an advanced computer opponent powered by
            the minimax algorithm. When set to Hard difficulty, the AI analyzes
            every possible future game state to find the optimal move, making it
            truly unbeatable. You can either draw or lose against it, but you can
            never win. This is a perfect way to practice your strategy and
            understand the mathematics behind game theory. The minimax algorithm
            works by recursively evaluating all possible moves, assigning scores to
            terminal states (wins, losses, draws), and choosing the move that
            maximizes the AI&apos;s minimum guaranteed score.
          </p>
          <h3 className="text-lg font-semibold text-gray-800">
            Multiple Game Modes and Difficulty Levels
          </h3>
          <p>
            Choose between Player vs Computer mode to test your skills against our
            AI, or Player vs Player mode to challenge a friend on the same device.
            In computer mode, pick from three difficulty levels. Easy mode uses
            random moves, making it ideal for beginners and young children learning
            the game. Medium difficulty employs basic strategy by blocking your
            winning moves and taking the center when available. Hard mode activates
            the full minimax algorithm for a perfect, unbeatable opponent. You can
            also choose whether to play as X (going first) or O (going second),
            adding an extra layer of strategic variety to each game.
          </p>
          <h3 className="text-lg font-semibold text-gray-800">
            Score Tracking and Instant Replay
          </h3>
          <p>
            Keep track of your performance with our built-in score tracker that
            records wins for both players and draws across multiple rounds. The
            winning combination is highlighted on the board with an animated line,
            so you can clearly see the winning pattern. Each mark placement features
            a smooth pop-in animation for a satisfying visual experience. Use the
            Reset button to start a new round while keeping your scores, or the New
            Game button to reset everything and start fresh. The game works
            perfectly on both desktop and mobile devices with large, easy-to-tap
            cells that respond to touch input.
          </p>
        </div>
      </div>
    </>
  );
}
