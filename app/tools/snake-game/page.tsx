"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Snake Game - Play the Classic Snake Game Online Free",
  description:
    "Play the classic Snake game online for free. Control the snake with arrow keys, WASD, or swipe on mobile. Eat food to grow longer, avoid walls and yourself. Multiple speed modes, high score tracking, and smooth animations.",
  keywords:
    "snake game, play snake online, snake game free, classic snake, google snake game, snake game unblocked, retro snake, play snake",
};

const GRID = 20;
const CELL_SIZE = 20;
const CANVAS_SIZE = GRID * CELL_SIZE; // 400

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Point = { x: number; y: number };
type GameState = "idle" | "playing" | "paused" | "over";
type SpeedMode = "slow" | "normal" | "fast";

const BASE_SPEEDS: Record<SpeedMode, number> = { slow: 180, normal: 120, fast: 70 };

function getSpeed(mode: SpeedMode, score: number): number {
  const base = BASE_SPEEDS[mode];
  const reduction = Math.floor(score / 3) * 5;
  return Math.max(base - reduction, 40);
}

function randomFood(snake: Point[]): Point {
  const arr = new Uint32Array(2);
  let pt: Point;
  do {
    crypto.getRandomValues(arr);
    pt = { x: arr[0] % GRID, y: arr[1] % GRID };
  } while (snake.some((s) => s.x === pt.x && s.y === pt.y));
  return pt;
}

const OPPOSITE: Record<Direction, Direction> = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

export default function SnakeGamePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const directionRef = useRef<Direction>("RIGHT");
  const nextDirectionRef = useRef<Direction>("RIGHT");
  const snakeRef = useRef<Point[]>([
    { x: 5, y: 10 },
    { x: 4, y: 10 },
    { x: 3, y: 10 },
  ]);
  const foodRef = useRef<Point>({ x: 15, y: 10 });
  const scoreRef = useRef(0);

  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameState, setGameState] = useState<GameState>("idle");
  const [speedMode, setSpeedMode] = useState<SpeedMode>("normal");

  const gameStateRef = useRef<GameState>("idle");
  const speedModeRef = useRef<SpeedMode>("normal");

  // Keep refs in sync
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);
  useEffect(() => {
    speedModeRef.current = speedMode;
  }, [speedMode]);

  // Load high score from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("snake-high-score");
      if (stored) setHighScore(parseInt(stored, 10));
    } catch {}
  }, []);

  const saveHighScore = useCallback((s: number) => {
    setHighScore((prev) => {
      if (s > prev) {
        try {
          localStorage.setItem("snake-high-score", String(s));
        } catch {}
        return s;
      }
      return prev;
    });
  }, []);

  // Touch handling for swipe gestures
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const MIN_SWIPE = 30;

    if (absDx < MIN_SWIPE && absDy < MIN_SWIPE) return;

    let newDir: Direction;
    if (absDx > absDy) {
      newDir = dx > 0 ? "RIGHT" : "LEFT";
    } else {
      newDir = dy > 0 ? "DOWN" : "UP";
    }

    if (newDir !== OPPOSITE[directionRef.current]) {
      nextDirectionRef.current = newDir;
    }
    touchStartRef.current = null;
  }, []);

  // Drawing
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cellW = w / GRID;
    const cellH = h / GRID;

    // Background
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellW, 0);
      ctx.lineTo(i * cellW, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellH);
      ctx.lineTo(w, i * cellH);
      ctx.stroke();
    }

    // Snake
    const snake = snakeRef.current;
    snake.forEach((seg, idx) => {
      const ratio = 1 - idx / snake.length;
      const green = Math.floor(120 + ratio * 135);
      const r = Math.floor(ratio * 30);
      ctx.fillStyle = `rgb(${r}, ${green}, ${Math.floor(ratio * 50)})`;
      const pad = idx === 0 ? 0.5 : 1;
      const radius = idx === 0 ? 4 : 3;

      const x = seg.x * cellW + pad;
      const y = seg.y * cellH + pad;
      const sw = cellW - pad * 2;
      const sh = cellH - pad * 2;

      ctx.beginPath();
      ctx.roundRect(x, y, sw, sh, radius);
      ctx.fill();

      // Eyes on head
      if (idx === 0) {
        ctx.fillStyle = "#ffffff";
        const dir = directionRef.current;
        let ex1: number, ey1: number, ex2: number, ey2: number;
        const cx = seg.x * cellW + cellW / 2;
        const cy = seg.y * cellH + cellH / 2;
        const off = cellW * 0.2;
        const fwd = cellW * 0.15;
        if (dir === "RIGHT") {
          ex1 = cx + fwd; ey1 = cy - off; ex2 = cx + fwd; ey2 = cy + off;
        } else if (dir === "LEFT") {
          ex1 = cx - fwd; ey1 = cy - off; ex2 = cx - fwd; ey2 = cy + off;
        } else if (dir === "UP") {
          ex1 = cx - off; ey1 = cy - fwd; ex2 = cx + off; ey2 = cy - fwd;
        } else {
          ex1 = cx - off; ey1 = cy + fwd; ex2 = cx + off; ey2 = cy + fwd;
        }
        ctx.beginPath();
        ctx.arc(ex1, ey1, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex2, ey2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Food (red circle with shine)
    const food = foodRef.current;
    const fx = food.x * cellW + cellW / 2;
    const fy = food.y * cellH + cellH / 2;
    const fr = cellW * 0.4;

    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(fx - fr * 0.3, fy - fr * 0.3, fr * 0.1, fx, fy, fr);
    grad.addColorStop(0, "#ff6b6b");
    grad.addColorStop(1, "#c0392b");
    ctx.fillStyle = grad;
    ctx.fill();

    // Small stem on top of food
    ctx.strokeStyle = "#27ae60";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fx, fy - fr);
    ctx.lineTo(fx + 2, fy - fr - 4);
    ctx.stroke();

    // Border
    ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
  }, []);

  // Game tick
  const tick = useCallback(() => {
    if (gameStateRef.current !== "playing") return;

    directionRef.current = nextDirectionRef.current;
    const snake = [...snakeRef.current];
    const head = { ...snake[0] };

    switch (directionRef.current) {
      case "UP": head.y -= 1; break;
      case "DOWN": head.y += 1; break;
      case "LEFT": head.x -= 1; break;
      case "RIGHT": head.x += 1; break;
    }

    // Wall collision
    if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
      setGameState("over");
      saveHighScore(scoreRef.current);
      draw();
      return;
    }

    // Self collision
    if (snake.some((s) => s.x === head.x && s.y === head.y)) {
      setGameState("over");
      saveHighScore(scoreRef.current);
      draw();
      return;
    }

    snake.unshift(head);

    // Eat food
    if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
      const newScore = scoreRef.current + 1;
      scoreRef.current = newScore;
      setScore(newScore);
      foodRef.current = randomFood(snake);

      // Restart loop with new speed
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      const speed = getSpeed(speedModeRef.current, newScore);
      gameLoopRef.current = setInterval(tick, speed);
    } else {
      snake.pop();
    }

    snakeRef.current = snake;
    draw();
  }, [draw, saveHighScore]);

  // Start / restart
  const startGame = useCallback(() => {
    snakeRef.current = [
      { x: 5, y: 10 },
      { x: 4, y: 10 },
      { x: 3, y: 10 },
    ];
    directionRef.current = "RIGHT";
    nextDirectionRef.current = "RIGHT";
    scoreRef.current = 0;
    setScore(0);
    foodRef.current = randomFood(snakeRef.current);

    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    setGameState("playing");
    const speed = getSpeed(speedModeRef.current, 0);
    gameLoopRef.current = setInterval(tick, speed);
    draw();
  }, [tick, draw]);

  // Pause / resume
  const togglePause = useCallback(() => {
    if (gameStateRef.current === "playing") {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      setGameState("paused");
    } else if (gameStateRef.current === "paused") {
      setGameState("playing");
      const speed = getSpeed(speedModeRef.current, scoreRef.current);
      gameLoopRef.current = setInterval(tick, speed);
    }
  }, [tick]);

  // Keyboard controls
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const key = e.key;
      let newDir: Direction | null = null;

      if (key === "ArrowUp" || key === "w" || key === "W") newDir = "UP";
      else if (key === "ArrowDown" || key === "s" || key === "S") newDir = "DOWN";
      else if (key === "ArrowLeft" || key === "a" || key === "A") newDir = "LEFT";
      else if (key === "ArrowRight" || key === "d" || key === "D") newDir = "RIGHT";
      else if (key === " ") {
        e.preventDefault();
        if (gameStateRef.current === "idle" || gameStateRef.current === "over") {
          startGame();
        } else {
          togglePause();
        }
        return;
      }

      if (newDir) {
        e.preventDefault();
        if (newDir !== OPPOSITE[directionRef.current]) {
          nextDirectionRef.current = newDir;
        }
        // Auto-start on first arrow press when idle
        if (gameStateRef.current === "idle") {
          directionRef.current = newDir;
          nextDirectionRef.current = newDir;
          startGame();
        }
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [startGame, togglePause]);

  // Initial draw
  useEffect(() => {
    draw();
  }, [draw]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, []);

  // Prevent scroll on mobile while playing
  useEffect(() => {
    function preventScroll(e: TouchEvent) {
      if (gameStateRef.current === "playing") {
        e.preventDefault();
      }
    }
    document.addEventListener("touchmove", preventScroll, { passive: false });
    return () => document.removeEventListener("touchmove", preventScroll);
  }, []);

  // D-pad button handler
  const handleDPad = useCallback(
    (dir: Direction) => {
      if (gameStateRef.current === "idle" || gameStateRef.current === "over") {
        directionRef.current = dir;
        nextDirectionRef.current = dir;
        startGame();
        return;
      }
      if (gameStateRef.current === "paused") {
        togglePause();
      }
      if (dir !== OPPOSITE[directionRef.current]) {
        nextDirectionRef.current = dir;
      }
    },
    [startGame, togglePause]
  );

  // Restart speed when speed mode changes (while playing)
  useEffect(() => {
    if (gameState === "playing" && gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      const speed = getSpeed(speedMode, scoreRef.current);
      gameLoopRef.current = setInterval(tick, speed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speedMode]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Snake Game - CalcTools",
    url: `${SITE_URL}/tools/snake-game`,
    applicationCategory: "GameApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: META.description,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Snake Game
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Eat food, grow longer, don&apos;t hit walls or yourself!
          </p>
        </div>

        {/* Score bar */}
        <div className="flex items-center justify-between max-w-[400px] mx-auto mb-3 px-1 text-sm font-semibold">
          <span className="text-green-600 dark:text-green-400">
            Score: {score}
          </span>
          <span className="text-amber-600 dark:text-amber-400">
            Best: {highScore}
          </span>
        </div>

        {/* Canvas */}
        <div className="flex justify-center mb-4">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 w-full max-w-[400px] aspect-square touch-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          />
        </div>

        {/* Overlay messages */}
        {gameState === "idle" && (
          <div className="text-center mb-4">
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Press <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-xs font-mono">Space</kbd> or tap <strong>Start</strong> to begin
            </p>
          </div>
        )}
        {gameState === "paused" && (
          <div className="text-center mb-4">
            <p className="text-yellow-600 dark:text-yellow-400 font-semibold">
              Paused
            </p>
          </div>
        )}
        {gameState === "over" && (
          <div className="text-center mb-4">
            <p className="text-red-600 dark:text-red-400 font-bold text-lg">
              Game Over! Score: {score}
            </p>
            {score > 0 && score >= highScore && (
              <p className="text-amber-500 font-semibold text-sm mt-1">
                New High Score!
              </p>
            )}
          </div>
        )}

        {/* Controls row */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6 max-w-[400px] mx-auto">
          {/* Speed mode */}
          <select
            value={speedMode}
            onChange={(e) => setSpeedMode(e.target.value as SpeedMode)}
            className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="slow">Slow</option>
            <option value="normal">Normal</option>
            <option value="fast">Fast</option>
          </select>

          {/* Start / Pause */}
          {gameState === "idle" || gameState === "over" ? (
            <button
              onClick={startGame}
              className="px-5 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold text-sm transition-colors shadow"
            >
              {gameState === "over" ? "Restart" : "Start"}
            </button>
          ) : (
            <button
              onClick={togglePause}
              className="px-5 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold text-sm transition-colors shadow"
            >
              {gameState === "paused" ? "Resume" : "Pause"}
            </button>
          )}

          {/* Restart */}
          {(gameState === "playing" || gameState === "paused") && (
            <button
              onClick={startGame}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg font-semibold text-sm transition-colors"
            >
              Restart
            </button>
          )}
        </div>

        {/* Mobile D-pad */}
        <div className="flex justify-center mb-8 md:hidden">
          <div className="grid grid-cols-3 gap-2 w-[180px]">
            <div />
            <button
              onTouchStart={(e) => { e.preventDefault(); handleDPad("UP"); }}
              onClick={() => handleDPad("UP")}
              className="w-14 h-14 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 active:bg-green-500 active:text-white rounded-xl flex items-center justify-center text-2xl font-bold transition-colors select-none"
              aria-label="Up"
            >
              &uarr;
            </button>
            <div />
            <button
              onTouchStart={(e) => { e.preventDefault(); handleDPad("LEFT"); }}
              onClick={() => handleDPad("LEFT")}
              className="w-14 h-14 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 active:bg-green-500 active:text-white rounded-xl flex items-center justify-center text-2xl font-bold transition-colors select-none"
              aria-label="Left"
            >
              &larr;
            </button>
            <button
              onTouchStart={(e) => { e.preventDefault(); handleDPad("DOWN"); }}
              onClick={() => handleDPad("DOWN")}
              className="w-14 h-14 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 active:bg-green-500 active:text-white rounded-xl flex items-center justify-center text-2xl font-bold transition-colors select-none"
              aria-label="Down"
            >
              &darr;
            </button>
            <button
              onTouchStart={(e) => { e.preventDefault(); handleDPad("RIGHT"); }}
              onClick={() => handleDPad("RIGHT")}
              className="w-14 h-14 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 active:bg-green-500 active:text-white rounded-xl flex items-center justify-center text-2xl font-bold transition-colors select-none"
              aria-label="Right"
            >
              &rarr;
            </button>
            <div />
          </div>
        </div>

        {/* Controls help */}
        <div className="max-w-[400px] mx-auto mb-10 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-sm text-gray-600 dark:text-gray-400">
          <p className="font-semibold mb-2 text-gray-700 dark:text-gray-300">Controls</p>
          <ul className="space-y-1 list-disc list-inside">
            <li><strong>Arrow keys</strong> or <strong>WASD</strong> to move</li>
            <li><strong>Spacebar</strong> to start, pause, or resume</li>
            <li><strong>Swipe</strong> or use the D-pad on mobile</li>
          </ul>
        </div>

        {/* SEO Content */}
        <section className="max-w-3xl mx-auto prose dark:prose-invert prose-sm">
          <h2>Play the Classic Snake Game Online for Free</h2>
          <p>
            Welcome to the free online Snake game on {SITE_NAME}! This browser-based version
            of the classic Snake game lets you relive the iconic mobile game experience right
            in your web browser. No downloads, no installs, no sign-ups needed. Just open the
            page and start playing instantly on desktop or mobile.
          </p>

          <h3>How to Play Snake</h3>
          <p>
            The rules of Snake are simple: you control a snake that moves around a grid. Your
            goal is to eat the red food that appears on the board. Each time the snake eats food,
            it grows one segment longer and your score increases by one point. The game ends if
            the snake runs into a wall or collides with its own body. The longer you survive and
            the more food you eat, the higher your score climbs.
          </p>
          <p>
            Use the <strong>arrow keys</strong> or <strong>WASD keys</strong> on your keyboard
            to change direction. On mobile devices, you can <strong>swipe</strong> in any
            direction or use the on-screen D-pad buttons below the game board. Press the
            <strong> spacebar</strong> to start, pause, or resume the game at any time.
          </p>

          <h3>Game Features</h3>
          <p>
            This Snake game includes several features that make it enjoyable for both casual
            players and high-score chasers. The game features a 20x20 grid with subtle grid
            lines for visual clarity. The snake is rendered with a smooth green gradient that
            fades from bright green at the head to darker tones at the tail. The food appears
            as a shiny red circle with a small stem on top.
          </p>
          <p>
            Choose from three speed modes: <strong>Slow</strong>, <strong>Normal</strong>,
            and <strong>Fast</strong>. As your score increases, the snake gradually speeds up
            to keep things challenging. Your high score is saved automatically in your browser,
            so you can always try to beat your personal best. The game is fully responsive and
            works beautifully on phones, tablets, and desktop screens.
          </p>

          <h3>Tips for a High Score</h3>
          <p>
            To achieve the highest possible score, keep the snake moving along the edges of
            the grid early on when it is short. As the snake grows longer, plan your path
            carefully to avoid trapping yourself. Try to keep open space available so you
            always have an escape route. Start on <strong>Slow</strong> mode while learning,
            then work your way up to <strong>Fast</strong> for the ultimate challenge.
          </p>

          <h3>History of the Snake Game</h3>
          <p>
            Snake originated as an arcade game in the late 1970s called Blockade. It gained
            massive popularity when Nokia pre-installed a version on its mobile phones
            starting with the Nokia 6110 in 1997. Since then, Snake has become one of the
            most recognizable and widely played games in history. Google also featured a
            playable Snake game as a Google Doodle and in Google Maps, which introduced the
            classic game to yet another generation of players. This free online version
            captures the essence of the original while adding modern features like speed
            modes, high score tracking, and mobile-friendly controls.
          </p>
        </section>
      </div>
    </>
  );
}
