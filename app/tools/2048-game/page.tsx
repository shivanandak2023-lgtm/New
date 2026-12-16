"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "2048 Game - Play the Classic Sliding Puzzle Online Free",
  description:
    "Play 2048 online for free! Swipe or use arrow keys to merge numbered tiles and reach 2048. Features score tracking, undo, mobile touch support, and smooth animations.",
  keywords:
    "2048 game, 2048 online, play 2048, 2048 puzzle, 2048 game free, 2048 tile game, number puzzle game, sliding puzzle",
};

type Grid = number[][];
type Direction = "up" | "down" | "left" | "right";

const GRID_SIZE = 4;

const TILE_COLORS: Record<number, { bg: string; text: string }> = {
  0: { bg: "#cdc1b4", text: "#cdc1b4" },
  2: { bg: "#eee4da", text: "#776e65" },
  4: { bg: "#ede0c8", text: "#776e65" },
  8: { bg: "#f2b179", text: "#f9f6f2" },
  16: { bg: "#f59563", text: "#f9f6f2" },
  32: { bg: "#f67c5f", text: "#f9f6f2" },
  64: { bg: "#f65e3b", text: "#f9f6f2" },
  128: { bg: "#edcf72", text: "#f9f6f2" },
  256: { bg: "#edcc61", text: "#f9f6f2" },
  512: { bg: "#edc850", text: "#f9f6f2" },
  1024: { bg: "#edc53f", text: "#f9f6f2" },
  2048: { bg: "#edc22e", text: "#f9f6f2" },
};

function getTileStyle(value: number) {
  if (value > 2048) return { bg: "#3c3a32", text: "#f9f6f2" };
  return TILE_COLORS[value] || { bg: "#3c3a32", text: "#f9f6f2" };
}

function createEmptyGrid(): Grid {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
}

function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

function addRandomTile(grid: Grid): Grid {
  const newGrid = cloneGrid(grid);
  const emptyCells: [number, number][] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (newGrid[r][c] === 0) emptyCells.push([r, c]);
    }
  }
  if (emptyCells.length === 0) return newGrid;
  const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  newGrid[row][col] = Math.random() < 0.9 ? 2 : 4;
  return newGrid;
}

function rotateGrid(grid: Grid, times: number): Grid {
  let result = cloneGrid(grid);
  for (let t = 0; t < times; t++) {
    const rotated = createEmptyGrid();
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        rotated[c][GRID_SIZE - 1 - r] = result[r][c];
      }
    }
    result = rotated;
  }
  return result;
}

function slideLeft(grid: Grid): { grid: Grid; score: number; moved: boolean } {
  let score = 0;
  let moved = false;
  const newGrid = createEmptyGrid();

  for (let r = 0; r < GRID_SIZE; r++) {
    const row = grid[r].filter((v) => v !== 0);
    const merged: number[] = [];
    let i = 0;
    while (i < row.length) {
      if (i + 1 < row.length && row[i] === row[i + 1]) {
        const val = row[i] * 2;
        merged.push(val);
        score += val;
        i += 2;
      } else {
        merged.push(row[i]);
        i++;
      }
    }
    for (let c = 0; c < GRID_SIZE; c++) {
      newGrid[r][c] = merged[c] || 0;
      if (newGrid[r][c] !== grid[r][c]) moved = true;
    }
  }

  return { grid: newGrid, score, moved };
}

function move(grid: Grid, direction: Direction): { grid: Grid; score: number; moved: boolean } {
  const rotations: Record<Direction, number> = { left: 0, up: 1, right: 2, down: 3 };
  const unrotations: Record<Direction, number> = { left: 0, up: 3, right: 2, down: 1 };

  const rotated = rotateGrid(grid, rotations[direction]);
  const result = slideLeft(rotated);
  const finalGrid = rotateGrid(result.grid, unrotations[direction]);

  return { grid: finalGrid, score: result.score, moved: result.moved };
}

function canMove(grid: Grid): boolean {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 0) return true;
      if (c + 1 < GRID_SIZE && grid[r][c] === grid[r][c + 1]) return true;
      if (r + 1 < GRID_SIZE && grid[r][c] === grid[r + 1][c]) return true;
    }
  }
  return false;
}

function hasWon(grid: Grid): boolean {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === 2048) return true;
    }
  }
  return false;
}

function initGrid(): Grid {
  let grid = createEmptyGrid();
  grid = addRandomTile(grid);
  grid = addRandomTile(grid);
  return grid;
}

export default function Game2048Page() {
  const [grid, setGrid] = useState<Grid>(() => createEmptyGrid());
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [keepPlaying, setKeepPlaying] = useState(false);
  const [prevState, setPrevState] = useState<{ grid: Grid; score: number } | null>(null);
  const [newTiles, setNewTiles] = useState<Set<string>>(new Set());
  const [mergedTiles, setMergedTiles] = useState<Set<string>>(new Set());
  const [initialized, setInitialized] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const gameContainerRef = useRef<HTMLDivElement>(null);

  // Initialize
  useEffect(() => {
    const saved = localStorage.getItem("2048-best-score");
    if (saved) setBestScore(parseInt(saved, 10));
    const g = initGrid();
    setGrid(g);
    // Find the two newly placed tiles
    const tiles = new Set<string>();
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (g[r][c] !== 0) tiles.add(`${r}-${c}`);
      }
    }
    setNewTiles(tiles);
    setInitialized(true);
  }, []);

  // Save best score
  useEffect(() => {
    if (bestScore > 0) {
      localStorage.setItem("2048-best-score", String(bestScore));
    }
  }, [bestScore]);

  const handleMove = useCallback(
    (direction: Direction) => {
      if (gameOver || (won && !keepPlaying)) return;

      const result = move(grid, direction);
      if (!result.moved) return;

      setPrevState({ grid: cloneGrid(grid), score });

      const afterTile = addRandomTile(result.grid);

      // Find new tile position
      const nt = new Set<string>();
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (result.grid[r][c] === 0 && afterTile[r][c] !== 0) {
            nt.add(`${r}-${c}`);
          }
        }
      }
      setNewTiles(nt);

      // Find merged tile positions
      const mt = new Set<string>();
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (afterTile[r][c] > grid[r][c] && afterTile[r][c] !== 0 && grid[r][c] !== 0) {
            mt.add(`${r}-${c}`);
          } else if (
            afterTile[r][c] !== 0 &&
            !nt.has(`${r}-${c}`) &&
            afterTile[r][c] !== grid[r][c]
          ) {
            // Check if this is a merged result
            const val = afterTile[r][c];
            if (val > 2 || (val === 2 && grid[r][c] === 0)) {
              // Could be merged
            }
          }
        }
      }
      setMergedTiles(mt);

      const newScore = score + result.score;
      setGrid(afterTile);
      setScore(newScore);

      if (newScore > bestScore) {
        setBestScore(newScore);
      }

      if (!keepPlaying && hasWon(afterTile)) {
        setWon(true);
        return;
      }

      if (!canMove(afterTile)) {
        setGameOver(true);
      }
    },
    [grid, score, bestScore, gameOver, won, keepPlaying]
  );

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const keyMap: Record<string, Direction> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
      };
      const dir = keyMap[e.key];
      if (dir) {
        e.preventDefault();
        handleMove(dir);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleMove]);

  // Touch
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!touchStartRef.current) return;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      const threshold = 30;

      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

      if (Math.abs(dx) > Math.abs(dy)) {
        handleMove(dx > 0 ? "right" : "left");
      } else {
        handleMove(dy > 0 ? "down" : "up");
      }
      touchStartRef.current = null;
    },
    [handleMove]
  );

  const handleNewGame = useCallback(() => {
    const g = initGrid();
    setGrid(g);
    setScore(0);
    setGameOver(false);
    setWon(false);
    setKeepPlaying(false);
    setPrevState(null);
    const tiles = new Set<string>();
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (g[r][c] !== 0) tiles.add(`${r}-${c}`);
      }
    }
    setNewTiles(tiles);
    setMergedTiles(new Set());
  }, []);

  const handleUndo = useCallback(() => {
    if (!prevState) return;
    setGrid(prevState.grid);
    setScore(prevState.score);
    setGameOver(false);
    setWon(false);
    setPrevState(null);
    setNewTiles(new Set());
    setMergedTiles(new Set());
  }, [prevState]);

  const handleKeepPlaying = useCallback(() => {
    setKeepPlaying(true);
    setWon(false);
  }, []);

  // Clear animations after they play
  useEffect(() => {
    if (newTiles.size > 0 || mergedTiles.size > 0) {
      const timer = setTimeout(() => {
        setNewTiles(new Set());
        setMergedTiles(new Set());
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [newTiles, mergedTiles]);

  const getFontSize = (value: number): string => {
    if (value < 100) return "2rem";
    if (value < 1000) return "1.6rem";
    if (value < 10000) return "1.2rem";
    return "1rem";
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "2048 Game - CalcTools",
    url: `${SITE_URL}/tools/2048-game`,
    description: META.description,
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  if (!initialized) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .game-2048-container {
          max-width: 500px;
          margin: 0 auto;
          padding: 16px;
          font-family: 'Arial', sans-serif;
          user-select: none;
          -webkit-user-select: none;
          touch-action: none;
        }
        .game-2048-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 12px;
          flex-wrap: wrap;
          gap: 8px;
        }
        .game-2048-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: #776e65;
          margin: 0;
        }
        .game-2048-scores {
          display: flex;
          gap: 8px;
        }
        .game-2048-score-box {
          background: #bbada0;
          border-radius: 6px;
          padding: 6px 16px;
          text-align: center;
          min-width: 70px;
        }
        .game-2048-score-label {
          color: #eee4da;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .game-2048-score-value {
          color: #fff;
          font-size: 1.3rem;
          font-weight: 700;
        }
        .game-2048-controls {
          display: flex;
          gap: 8px;
          margin-bottom: 12px;
        }
        .game-2048-btn {
          background: #8f7a66;
          color: #f9f6f2;
          border: none;
          border-radius: 6px;
          padding: 10px 20px;
          font-size: 0.9rem;
          font-weight: 700;
          cursor: pointer;
          transition: background 0.15s;
        }
        .game-2048-btn:hover {
          background: #9f8b77;
        }
        .game-2048-btn:disabled {
          opacity: 0.4;
          cursor: default;
        }
        .game-2048-board {
          background: #bbada0;
          border-radius: 8px;
          padding: 8px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          aspect-ratio: 1;
          max-width: 400px;
          width: 100%;
          margin: 0 auto;
          position: relative;
        }
        .game-2048-cell {
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          aspect-ratio: 1;
          transition: none;
        }
        .game-2048-cell-new {
          animation: game2048PopIn 0.2s ease;
        }
        .game-2048-cell-merged {
          animation: game2048Bounce 0.2s ease;
        }
        @keyframes game2048PopIn {
          0% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes game2048Bounce {
          0% { transform: scale(1); }
          40% { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        .game-2048-overlay {
          position: absolute;
          inset: 0;
          background: rgba(238, 228, 218, 0.73);
          border-radius: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          z-index: 10;
        }
        .game-2048-overlay-title {
          font-size: 2rem;
          font-weight: 800;
          color: #776e65;
          margin-bottom: 16px;
        }
        .game-2048-overlay-won {
          background: rgba(237, 194, 46, 0.5);
        }
        .game-2048-overlay-won .game-2048-overlay-title {
          color: #f9f6f2;
        }
        .game-2048-instructions {
          margin-top: 12px;
          text-align: center;
          color: #776e65;
          font-size: 0.85rem;
          line-height: 1.5;
        }
        @media (max-width: 480px) {
          .game-2048-container {
            padding: 8px;
          }
          .game-2048-title {
            font-size: 2rem;
          }
          .game-2048-board {
            gap: 6px;
            padding: 6px;
          }
          .game-2048-score-box {
            padding: 4px 10px;
            min-width: 60px;
          }
          .game-2048-score-value {
            font-size: 1.1rem;
          }
          .game-2048-btn {
            padding: 8px 14px;
            font-size: 0.8rem;
          }
        }
      `}</style>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="game-2048-container">
        <div className="game-2048-header">
          <h1 className="game-2048-title">2048</h1>
          <div className="game-2048-scores">
            <div className="game-2048-score-box">
              <div className="game-2048-score-label">Score</div>
              <div className="game-2048-score-value">{score}</div>
            </div>
            <div className="game-2048-score-box">
              <div className="game-2048-score-label">Best</div>
              <div className="game-2048-score-value">{bestScore}</div>
            </div>
          </div>
        </div>

        <div className="game-2048-controls">
          <button className="game-2048-btn" onClick={handleNewGame}>
            New Game
          </button>
          <button className="game-2048-btn" onClick={handleUndo} disabled={!prevState}>
            Undo
          </button>
        </div>

        <div
          ref={gameContainerRef}
          className="game-2048-board"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {grid.map((row, r) =>
            row.map((value, c) => {
              const key = `${r}-${c}`;
              const style = getTileStyle(value);
              const isNew = newTiles.has(key);
              const isMerged = mergedTiles.has(key);
              let className = "game-2048-cell";
              if (isNew && value !== 0) className += " game-2048-cell-new";
              if (isMerged && value !== 0) className += " game-2048-cell-merged";

              return (
                <div
                  key={key}
                  className={className}
                  style={{
                    backgroundColor: style.bg,
                    color: style.text,
                    fontSize: value ? getFontSize(value) : "2rem",
                  }}
                >
                  {value !== 0 ? value : ""}
                </div>
              );
            })
          )}

          {gameOver && (
            <div className="game-2048-overlay">
              <div className="game-2048-overlay-title">Game Over!</div>
              <button className="game-2048-btn" onClick={handleNewGame}>
                Try Again
              </button>
            </div>
          )}

          {won && !keepPlaying && (
            <div className="game-2048-overlay game-2048-overlay-won">
              <div className="game-2048-overlay-title">You Win!</div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button className="game-2048-btn" onClick={handleKeepPlaying}>
                  Keep Playing
                </button>
                <button className="game-2048-btn" onClick={handleNewGame}>
                  New Game
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="game-2048-instructions">
          <strong>How to play:</strong> Use arrow keys or swipe to move tiles. When two tiles
          with the same number touch, they merge into one!
        </div>
      </div>

      {/* SEO Content */}
      <div
        style={{
          maxWidth: "800px",
          margin: "40px auto",
          padding: "0 16px",
          color: "#555",
          lineHeight: "1.8",
        }}
      >
        <h2 style={{ color: "#333", fontSize: "1.5rem", marginBottom: "12px" }}>
          Play 2048 Online Free - The Classic Number Puzzle Game
        </h2>
        <p>
          Welcome to <strong>{SITE_NAME}</strong>&apos;s free online 2048 game! This addictive
          sliding puzzle game challenges you to combine numbered tiles on a 4x4 grid until you
          create a tile with the number 2048. Originally created by Gabriele Cirulli in 2014,
          2048 has become one of the most popular browser-based puzzle games in the world, played
          by millions of people across all devices.
        </p>
        <h3 style={{ color: "#444", fontSize: "1.2rem", marginTop: "20px" }}>
          How to Play 2048
        </h3>
        <p>
          Playing 2048 is simple to learn but takes strategy to master. Use your <strong>arrow
          keys</strong> on desktop or <strong>swipe gestures</strong> on mobile to slide all
          tiles in one direction - up, down, left, or right. When two tiles with the same
          number collide, they merge into a single tile with their combined value. For example,
          two 2-tiles merge into a 4, two 4-tiles become an 8, and so on. After each move, a
          new tile (either a 2 or 4) appears on a random empty cell. The goal is to keep merging
          tiles until you create the coveted 2048 tile.
        </p>
        <h3 style={{ color: "#444", fontSize: "1.2rem", marginTop: "20px" }}>
          2048 Strategy Tips
        </h3>
        <p>
          To win at 2048, keep your highest-value tile in a corner. Build a chain of decreasing
          values along one edge of the board. Avoid moving your tiles in the direction that pulls
          your biggest tile away from its corner. Focus on keeping the board organized rather than
          making random moves. Try to maintain at least one row or column in sorted order to
          create efficient merging chains. With practice and patience, reaching 2048 and beyond
          becomes achievable.
        </p>
        <h3 style={{ color: "#444", fontSize: "1.2rem", marginTop: "20px" }}>
          Features of Our 2048 Game
        </h3>
        <p>
          Our free 2048 game includes everything you need for the best playing experience.
          The <strong>score counter</strong> tracks your points as you merge tiles, while the{" "}
          <strong>best score</strong> is saved to your browser so you can always try to beat
          your personal record. Made a mistake? Use the <strong>undo button</strong> to go
          back one step. The game detects when no more moves are available and shows a game
          over screen, and when you reach the 2048 tile you can choose to <strong>keep
          playing</strong> to reach even higher numbers like 4096, 8192, or beyond. The game
          works perfectly on mobile phones, tablets, and desktop computers with responsive
          design and smooth CSS animations for tile movement and merging. No downloads or
          sign-ups required - just open the page and start playing 2048 instantly.
        </p>
      </div>
    </>
  );
}
