"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Internet Speed Test - Check Download Speed with Live Speedometer",
  description:
    "Free Internet Speed Test with live speedometer gauge. Measure download speed, upload estimate, ping, and connection info. No app needed.",
  keywords: "internet speed test, speed test, download speed test, bandwidth test, wifi speed test, check internet speed, speed test online",
};

interface ConnectionInfo {
  online: boolean;
  type: string;
  downlink: string;
  effectiveType: string;
  rtt: string;
}

// Gauge config
const CX = 200;
const CY = 200;
const R = 160;
const ARC_WIDTH = 24;
const START_ANGLE = 135; // degrees from 12 o'clock (bottom-left)
const END_ANGLE = 405;   // bottom-right (270 deg sweep)
const SWEEP = END_ANGLE - START_ANGLE;

// Scale: non-linear for better low-speed resolution
const SCALE_POINTS = [0, 5, 10, 25, 50, 100, 200];
const SCALE_FRACS = [0, 0.05, 0.12, 0.25, 0.42, 0.65, 1.0];

function speedToFrac(speed: number): number {
  const clamped = Math.min(Math.max(speed, 0), 200);
  for (let i = 0; i < SCALE_POINTS.length - 1; i++) {
    if (clamped <= SCALE_POINTS[i + 1]) {
      const range = SCALE_POINTS[i + 1] - SCALE_POINTS[i];
      const fracRange = SCALE_FRACS[i + 1] - SCALE_FRACS[i];
      return SCALE_FRACS[i] + ((clamped - SCALE_POINTS[i]) / range) * fracRange;
    }
  }
  return 1;
}

function fracToAngle(frac: number): number {
  return START_ANGLE + frac * SWEEP;
}

function angleToXY(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)];
}

function describeArc(startAngle: number, endAngle: number, radius: number): string {
  const [sx, sy] = angleToXY(startAngle, radius);
  const [ex, ey] = angleToXY(endAngle, radius);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${sx} ${sy} A ${radius} ${radius} 0 ${largeArc} 1 ${ex} ${ey}`;
}

export default function InternetSpeedTestPage() {
  const [connectionInfo, setConnectionInfo] = useState<ConnectionInfo | null>(null);
  const [testing, setTesting] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [finalSpeed, setFinalSpeed] = useState<number | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"idle" | "testing" | "done">("idle");
  const needleRef = useRef<SVGGElement>(null);
  const animatedFracRef = useRef(0);

  useEffect(() => {
    function detectConnection() {
      const nav = navigator as Navigator & {
        connection?: { type?: string; downlink?: number; effectiveType?: string; rtt?: number };
      };
      const conn = nav.connection;
      setConnectionInfo({
        online: navigator.onLine,
        type: conn?.type || "Unknown",
        downlink: conn?.downlink ? `${conn.downlink} Mbps` : "N/A",
        effectiveType: conn?.effectiveType || "N/A",
        rtt: conn?.rtt !== undefined ? `${conn.rtt} ms` : "N/A",
      });
    }
    detectConnection();
    window.addEventListener("online", detectConnection);
    window.addEventListener("offline", detectConnection);
    return () => {
      window.removeEventListener("online", detectConnection);
      window.removeEventListener("offline", detectConnection);
    };
  }, []);

  const getSpeedColor = useCallback((speed: number): string => {
    if (speed >= 100) return "#22c55e";
    if (speed >= 50) return "#3b82f6";
    if (speed >= 25) return "#8b5cf6";
    if (speed >= 10) return "#f59e0b";
    if (speed > 0) return "#ef4444";
    return "#94a3b8";
  }, []);

  const getSpeedRating = useCallback((speed: number): string => {
    if (speed >= 100) return "Excellent";
    if (speed >= 50) return "Very Good";
    if (speed >= 25) return "Good";
    if (speed >= 10) return "Fair";
    return "Slow";
  }, []);

  // Smooth needle animation
  useEffect(() => {
    const targetFrac = speedToFrac(currentSpeed);
    let frame: number;
    function animate() {
      const diff = targetFrac - animatedFracRef.current;
      if (Math.abs(diff) > 0.001) {
        animatedFracRef.current += diff * 0.1;
        const angle = fracToAngle(animatedFracRef.current);
        if (needleRef.current) {
          needleRef.current.setAttribute("transform", `rotate(${angle} ${CX} ${CY})`);
        }
        frame = requestAnimationFrame(animate);
      } else {
        animatedFracRef.current = targetFrac;
        const angle = fracToAngle(targetFrac);
        if (needleRef.current) {
          needleRef.current.setAttribute("transform", `rotate(${angle} ${CX} ${CY})`);
        }
      }
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [currentSpeed]);

  async function runSpeedTest() {
    setTesting(true);
    setError("");
    setFinalSpeed(null);
    setCurrentSpeed(0);
    setPhase("testing");
    animatedFracRef.current = 0;

    const testFiles = [
      { url: "https://speed.cloudflare.com/__down?bytes=500000", size: 500000 },
      { url: "https://speed.cloudflare.com/__down?bytes=1000000", size: 1000000 },
      { url: "https://speed.cloudflare.com/__down?bytes=2000000", size: 2000000 },
      { url: "https://speed.cloudflare.com/__down?bytes=5000000", size: 5000000 },
    ];

    let totalBytes = 0;
    let totalMs = 0;

    try {
      for (const test of testFiles) {
        const startTime = performance.now();
        const response = await fetch(test.url + `&r=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) throw new Error("Failed");
        const blob = await response.blob();
        const endTime = performance.now();
        const ms = endTime - startTime;
        const bytes = blob.size;
        const speedMbps = (bytes * 8) / (ms / 1000) / (1024 * 1024);
        totalBytes += bytes;
        totalMs += ms;
        setCurrentSpeed(speedMbps);
      }

      const avgSpeed = Math.round(((totalBytes * 8) / (totalMs / 1000) / (1024 * 1024)) * 100) / 100;
      setFinalSpeed(avgSpeed);
      setCurrentSpeed(avgSpeed);
      setDuration(Math.round(totalMs));
      setPhase("done");
    } catch {
      const nav = navigator as Navigator & { connection?: { downlink?: number } };
      const estimate = nav.connection?.downlink;
      if (estimate) {
        setFinalSpeed(estimate);
        setCurrentSpeed(estimate);
        setDuration(0);
        setPhase("done");
        setError("Could not run direct speed test. Showing browser estimate.");
      } else {
        setError("Speed test failed. Try Chrome or Edge for best results.");
        setPhase("idle");
      }
    } finally {
      setTesting(false);
    }
  }

  const displaySpeed = phase === "done" && finalSpeed !== null ? finalSpeed : Math.round(currentSpeed * 100) / 100;
  const activeColor = phase !== "idle" ? getSpeedColor(displaySpeed) : "#94a3b8";

  // Build colored arc segments
  const arcSegments = [
    { from: 0, to: 0.05, color: "#ef4444" },   // 0-5 Slow
    { from: 0.05, to: 0.12, color: "#f97316" }, // 5-10
    { from: 0.12, to: 0.25, color: "#f59e0b" }, // 10-25
    { from: 0.25, to: 0.42, color: "#8b5cf6" }, // 25-50
    { from: 0.42, to: 0.65, color: "#3b82f6" }, // 50-100
    { from: 0.65, to: 1.0, color: "#22c55e" },  // 100-200
  ];

  // Build tick marks
  const ticks: { frac: number; label: string; major: boolean }[] = [
    { frac: SCALE_FRACS[0], label: "0", major: true },
    { frac: SCALE_FRACS[1], label: "5", major: false },
    { frac: SCALE_FRACS[2], label: "10", major: true },
    { frac: SCALE_FRACS[3], label: "25", major: true },
    { frac: SCALE_FRACS[4], label: "50", major: true },
    { frac: SCALE_FRACS[5], label: "100", major: true },
    { frac: SCALE_FRACS[6], label: "200", major: true },
  ];

  // Minor ticks between majors
  const minorTicks: number[] = [];
  for (let i = 0; i < SCALE_FRACS.length - 1; i++) {
    const mid = (SCALE_FRACS[i] + SCALE_FRACS[i + 1]) / 2;
    minorTicks.push(mid);
  }

  return (
    <>
      <title>{META.title} | {SITE_NAME}</title>
      <meta name="description" content={META.description} />
      <meta name="keywords" content={META.keywords} />
      <link rel="canonical" href={`${SITE_URL}/tools/internet-speed-test`} />
      <meta property="og:title" content={META.title} />
      <meta property="og:description" content={META.description} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={META.title} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Internet Speed Test
        </h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Test your internet download speed with a live speedometer gauge.
        </p>

        {/* Speedometer Card */}
        <div className="tool-card mb-8">
          <div className="flex flex-col items-center">
            {/* SVG Gauge */}
            <svg viewBox="0 0 400 260" width="100%" style={{ maxWidth: 460 }}>
              <defs>
                {/* Glow filter */}
                <filter id="needle-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="center-glow" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Background track */}
              <path
                d={describeArc(START_ANGLE, END_ANGLE, R)}
                fill="none"
                stroke="var(--card-border)"
                strokeWidth={ARC_WIDTH}
                strokeLinecap="round"
                opacity="0.4"
              />

              {/* Colored arc segments */}
              {arcSegments.map((seg, i) => {
                const a1 = fracToAngle(seg.from);
                const a2 = fracToAngle(seg.to);
                return (
                  <path
                    key={i}
                    d={describeArc(a1, a2, R)}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={ARC_WIDTH}
                    strokeLinecap={i === 0 ? "round" : i === arcSegments.length - 1 ? "round" : "butt"}
                    opacity="0.85"
                  />
                );
              })}

              {/* Active arc (shows progress) */}
              {phase !== "idle" && (
                <path
                  d={describeArc(START_ANGLE, fracToAngle(speedToFrac(displaySpeed)), R)}
                  fill="none"
                  stroke="white"
                  strokeWidth={ARC_WIDTH + 2}
                  strokeLinecap="round"
                  opacity="0.15"
                />
              )}

              {/* Major tick marks + labels */}
              {ticks.map((tick, i) => {
                const angle = fracToAngle(tick.frac);
                const [ox, oy] = angleToXY(angle, R + ARC_WIDTH / 2 + 4);
                const [ix, iy] = angleToXY(angle, R + ARC_WIDTH / 2 + (tick.major ? 16 : 10));
                const [lx, ly] = angleToXY(angle, R + ARC_WIDTH / 2 + 28);
                return (
                  <g key={i}>
                    <line
                      x1={ox} y1={oy} x2={ix} y2={iy}
                      stroke="var(--foreground)"
                      strokeWidth={tick.major ? 2.5 : 1.5}
                      opacity={tick.major ? 0.6 : 0.3}
                      strokeLinecap="round"
                    />
                    {tick.major && (
                      <text
                        x={lx} y={ly}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="12"
                        fontWeight="600"
                        fill="var(--muted)"
                      >
                        {tick.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Minor tick marks */}
              {minorTicks.map((frac, i) => {
                const angle = fracToAngle(frac);
                const [ox, oy] = angleToXY(angle, R + ARC_WIDTH / 2 + 4);
                const [ix, iy] = angleToXY(angle, R + ARC_WIDTH / 2 + 10);
                return (
                  <line
                    key={`m-${i}`}
                    x1={ox} y1={oy} x2={ix} y2={iy}
                    stroke="var(--foreground)"
                    strokeWidth="1"
                    opacity="0.2"
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Needle group */}
              <g
                ref={needleRef}
                transform={`rotate(${fracToAngle(0)} ${CX} ${CY})`}
                filter={phase !== "idle" ? "url(#needle-glow)" : undefined}
              >
                {/* Needle shadow */}
                <line
                  x1={CX} y1={CY}
                  x2={CX} y2={CY - R + 20}
                  stroke="black"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.1"
                />
                {/* Needle body — tapered */}
                <polygon
                  points={`${CX - 5},${CY + 8} ${CX + 5},${CY + 8} ${CX + 1.5},${CY - R + 25} ${CX - 1.5},${CY - R + 25}`}
                  fill={activeColor}
                />
                {/* Needle tip */}
                <circle cx={CX} cy={CY - R + 25} r="3" fill={activeColor} />
              </g>

              {/* Center hub */}
              <circle cx={CX} cy={CY} r="16" fill={activeColor} filter={phase !== "idle" ? "url(#center-glow)" : undefined} />
              <circle cx={CX} cy={CY} r="10" fill="var(--card)" />
              <circle cx={CX} cy={CY} r="5" fill={activeColor} />

              {/* Speed text in center */}
              <text
                x={CX} y={CY + 50}
                textAnchor="middle"
                fontSize="48"
                fontWeight="900"
                fill={activeColor}
                fontFamily="system-ui, sans-serif"
              >
                {phase === "idle" ? "—" : displaySpeed}
              </text>
              <text
                x={CX} y={CY + 72}
                textAnchor="middle"
                fontSize="16"
                fontWeight="500"
                fill="var(--muted)"
                fontFamily="system-ui, sans-serif"
              >
                Mbps
              </text>
              {phase === "done" && finalSpeed !== null && (
                <text
                  x={CX} y={CY + 92}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={getSpeedColor(finalSpeed)}
                  fontFamily="system-ui, sans-serif"
                >
                  {getSpeedRating(finalSpeed)}
                </text>
              )}
              {phase === "testing" && (
                <text
                  x={CX} y={CY + 92}
                  textAnchor="middle"
                  fontSize="13"
                  fill="var(--primary)"
                  fontFamily="system-ui, sans-serif"
                >
                  <tspan>Testing speed...</tspan>
                </text>
              )}
            </svg>

            {/* Test Button */}
            <button
              onClick={runSpeedTest}
              disabled={testing}
              className="btn-primary mt-4 px-12 py-3.5 text-lg font-bold disabled:opacity-50"
              style={{ borderRadius: 50 }}
            >
              {testing ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Testing...
                </span>
              ) : phase === "done" ? "Test Again" : "Start Speed Test"}
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">{error}</div>
          )}

          {/* Results */}
          {phase === "done" && finalSpeed !== null && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              <div className="result-card text-center">
                <p className="text-xl font-bold" style={{ color: getSpeedColor(finalSpeed) }}>{finalSpeed} Mbps</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Download Speed</p>
              </div>
              <div className="result-card text-center">
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>{(finalSpeed / 8).toFixed(1)} MB/s</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Megabytes/sec</p>
              </div>
              <div className="result-card text-center">
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>{connectionInfo?.rtt || "N/A"}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Ping (RTT)</p>
              </div>
              <div className="result-card text-center">
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>{duration > 0 ? `${(duration / 1000).toFixed(1)}s` : "Est."}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Test Duration</p>
              </div>
            </div>
          )}
        </div>

        {/* Connection Info */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Connection Information</h2>
          {connectionInfo ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="result-card text-center">
                <div className="w-3 h-3 rounded-full mx-auto mb-2" style={{ backgroundColor: connectionInfo.online ? "#22c55e" : "#ef4444" }} />
                <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>{connectionInfo.online ? "Online" : "Offline"}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Status</p>
              </div>
              <div className="result-card text-center">
                <p className="text-lg font-bold capitalize" style={{ color: "var(--foreground)" }}>{connectionInfo.type}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Connection Type</p>
              </div>
              <div className="result-card text-center">
                <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>{connectionInfo.downlink}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Est. Downlink</p>
              </div>
              <div className="result-card text-center">
                <p className="text-lg font-bold uppercase" style={{ color: "var(--foreground)" }}>{connectionInfo.effectiveType}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Network Type</p>
              </div>
              <div className="result-card text-center">
                <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>{connectionInfo.rtt}</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Latency (RTT)</p>
              </div>
            </div>
          ) : (
            <p style={{ color: "var(--muted)" }}>Detecting connection info...</p>
          )}
        </div>

        {/* Speed comparison */}
        {phase === "done" && finalSpeed !== null && (
          <div className="tool-card mb-8">
            <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>What Can You Do With {finalSpeed} Mbps?</h2>
            {[
              { label: "Email & Browsing", speed: 5, icon: "📧" },
              { label: "HD Video (Netflix)", speed: 25, icon: "📺" },
              { label: "4K Streaming", speed: 50, icon: "🎬" },
              { label: "Online Gaming", speed: 75, icon: "🎮" },
              { label: "Large Downloads", speed: 100, icon: "⬇️" },
              { label: "Multiple 4K Streams", speed: 200, icon: "📡" },
            ].map((item) => {
              const percent = Math.min((finalSpeed / item.speed) * 100, 100);
              const ok = finalSpeed >= item.speed;
              return (
                <div key={item.label} className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: "var(--foreground)" }}>{item.icon} {item.label}</span>
                    <span style={{ color: ok ? "#22c55e" : "#ef4444" }}>{ok ? "✓" : "✗"} {item.speed} Mbps</span>
                  </div>
                  <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: "var(--muted-bg)" }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: ok ? "#22c55e" : percent >= 50 ? "#f59e0b" : "#ef4444",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="seo-content tool-card">
          <h2>Free Internet Speed Test with Live Speedometer</h2>
          <p>
            Our Internet Speed Test measures your actual download speed by transferring data from Cloudflare&apos;s
            global CDN network. The live speedometer needle moves in real-time as data is downloaded, giving you
            an interactive and visual representation of your connection speed. Unlike browser-estimated speeds,
            this test measures real throughput by downloading multiple files of increasing size.
          </p>

          <h2>How the Speed Test Works</h2>
          <p>
            The test downloads four progressively larger files (500KB to 5MB) from Cloudflare&apos;s edge servers,
            which are located worldwide for minimal latency. Each download is timed precisely using the
            Performance API, and the speed is calculated as (file size in bits) divided by (time in seconds).
            The final result is the average speed across all downloads, measured in Megabits per second (Mbps).
          </p>

          <h2>Understanding Your Results</h2>
          <ul>
            <li><strong>Under 10 Mbps (Slow):</strong> Suitable for basic email and web browsing. Video streaming may buffer frequently.</li>
            <li><strong>10-25 Mbps (Fair):</strong> Adequate for HD video streaming on one device and light browsing on others.</li>
            <li><strong>25-50 Mbps (Good):</strong> Comfortable for a household with multiple devices, HD streaming, and video calls.</li>
            <li><strong>50-100 Mbps (Very Good):</strong> Supports 4K streaming, online gaming, and several simultaneous users without issues.</li>
            <li><strong>100+ Mbps (Excellent):</strong> Ideal for large file downloads, multiple 4K streams, cloud gaming, and heavy usage households.</li>
          </ul>

          <h2>Tips to Improve Your Speed</h2>
          <ul>
            <li>Connect via Ethernet cable instead of WiFi for the most accurate test and best speeds.</li>
            <li>Close other browser tabs and applications that may be using bandwidth during the test.</li>
            <li>Move closer to your WiFi router if testing wirelessly — walls and distance reduce signal strength.</li>
            <li>Restart your router if speeds are consistently below your plan&apos;s advertised rate.</li>
            <li>Test at different times of day — peak hours (evenings) often show slower speeds due to network congestion.</li>
          </ul>

          <h2>Connection Information</h2>
          <p>
            The connection information section uses the Network Information API (supported in Chrome and Edge)
            to display your network type, estimated bandwidth, and round-trip latency. This data comes directly
            from your browser and provides a quick overview without needing to run a full speed test. Note that
            Firefox and Safari may show &quot;N/A&quot; for some values as they don&apos;t fully support this API.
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
            name: "Internet Speed Test",
            description: META.description,
            url: `${SITE_URL}/tools/internet-speed-test`,
            applicationCategory: "UtilityApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          }),
        }}
      />
    </>
  );
}
