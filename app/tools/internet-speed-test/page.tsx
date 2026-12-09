"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "Internet Speed Test - Check Download Speed with Live Speedometer",
  description:
    "Free Internet Speed Test with live speedometer gauge. Measure download speed, ping, and connection info. No app needed.",
  keywords: "internet speed test, speed test, download speed test, bandwidth test, wifi speed test, check internet speed, speed test online",
};

interface ConnectionInfo {
  online: boolean;
  type: string;
  downlink: string;
  effectiveType: string;
  rtt: string;
}

// Non-linear scale for better low-speed resolution
const SCALE = [
  { value: 0, frac: 0 },
  { value: 5, frac: 0.08 },
  { value: 10, frac: 0.15 },
  { value: 25, frac: 0.3 },
  { value: 50, frac: 0.5 },
  { value: 100, frac: 0.7 },
  { value: 200, frac: 1.0 },
];

function speedToFrac(speed: number): number {
  const s = Math.min(Math.max(speed, 0), 200);
  for (let i = 0; i < SCALE.length - 1; i++) {
    if (s <= SCALE[i + 1].value) {
      const r = SCALE[i + 1].value - SCALE[i].value;
      const f = SCALE[i + 1].frac - SCALE[i].frac;
      return SCALE[i].frac + ((s - SCALE[i].value) / r) * f;
    }
  }
  return 1;
}

// Convert fraction (0-1) to degrees: 0 = -135°, 1 = 135° (270° sweep)
function fracToDeg(frac: number): number {
  return -135 + frac * 270;
}

export default function InternetSpeedTestPage() {
  const [connectionInfo, setConnectionInfo] = useState<ConnectionInfo | null>(null);
  const [testing, setTesting] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [finalSpeed, setFinalSpeed] = useState<number | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"idle" | "testing" | "done">("idle");
  const needleAngle = useRef(-135);
  const rafId = useRef(0);
  const [renderAngle, setRenderAngle] = useState(-135);

  useEffect(() => {
    function detect() {
      const nav = navigator as Navigator & {
        connection?: { type?: string; downlink?: number; effectiveType?: string; rtt?: number };
      };
      const c = nav.connection;
      setConnectionInfo({
        online: navigator.onLine,
        type: c?.type || "Unknown",
        downlink: c?.downlink ? `${c.downlink} Mbps` : "N/A",
        effectiveType: c?.effectiveType || "N/A",
        rtt: c?.rtt !== undefined ? `${c.rtt} ms` : "N/A",
      });
    }
    detect();
    window.addEventListener("online", detect);
    window.addEventListener("offline", detect);
    return () => { window.removeEventListener("online", detect); window.removeEventListener("offline", detect); };
  }, []);

  const color = useCallback((s: number): string => {
    if (s >= 100) return "#22c55e";
    if (s >= 50) return "#3b82f6";
    if (s >= 25) return "#a855f7";
    if (s >= 10) return "#f59e0b";
    if (s > 0) return "#ef4444";
    return "#cbd5e1";
  }, []);

  const rating = useCallback((s: number): string => {
    if (s >= 100) return "Excellent";
    if (s >= 50) return "Very Good";
    if (s >= 25) return "Good";
    if (s >= 10) return "Fair";
    return "Slow";
  }, []);

  // Smooth needle animation
  useEffect(() => {
    const target = fracToDeg(speedToFrac(currentSpeed));
    function tick() {
      const diff = target - needleAngle.current;
      if (Math.abs(diff) > 0.3) {
        needleAngle.current += diff * 0.08;
        setRenderAngle(needleAngle.current);
        rafId.current = requestAnimationFrame(tick);
      } else {
        needleAngle.current = target;
        setRenderAngle(target);
      }
    }
    rafId.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId.current);
  }, [currentSpeed]);

  async function runSpeedTest() {
    setTesting(true);
    setError("");
    setFinalSpeed(null);
    setCurrentSpeed(0);
    setPhase("testing");
    needleAngle.current = -135;
    setRenderAngle(-135);

    const tests = [
      "https://speed.cloudflare.com/__down?bytes=500000",
      "https://speed.cloudflare.com/__down?bytes=1000000",
      "https://speed.cloudflare.com/__down?bytes=2000000",
      "https://speed.cloudflare.com/__down?bytes=5000000",
    ];

    let totalBytes = 0, totalMs = 0;

    try {
      for (const url of tests) {
        const t0 = performance.now();
        const res = await fetch(url + `&r=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error("fail");
        const blob = await res.blob();
        const ms = performance.now() - t0;
        const mbps = (blob.size * 8) / (ms / 1000) / (1024 * 1024);
        totalBytes += blob.size;
        totalMs += ms;
        setCurrentSpeed(mbps);
      }
      const avg = Math.round(((totalBytes * 8) / (totalMs / 1000) / (1024 * 1024)) * 100) / 100;
      setFinalSpeed(avg);
      setCurrentSpeed(avg);
      setDuration(Math.round(totalMs));
      setPhase("done");
    } catch {
      const nav = navigator as Navigator & { connection?: { downlink?: number } };
      if (nav.connection?.downlink) {
        setFinalSpeed(nav.connection.downlink);
        setCurrentSpeed(nav.connection.downlink);
        setPhase("done");
        setError("Direct test failed. Showing browser estimate.");
      } else {
        setError("Speed test failed. Try Chrome or Edge.");
        setPhase("idle");
      }
    } finally {
      setTesting(false);
    }
  }

  const speed = phase === "done" && finalSpeed !== null ? finalSpeed : Math.round(currentSpeed * 100) / 100;
  const c = color(speed);
  const isActive = phase !== "idle";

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

      <style dangerouslySetInnerHTML={{ __html: `
        .gauge-wrap {
          position: relative;
          width: 340px;
          height: 200px;
          margin: 0 auto;
        }
        @media (min-width: 640px) {
          .gauge-wrap { width: 400px; height: 230px; }
        }
        .gauge-bg {
          position: absolute;
          inset: 0;
          border-radius: 200px 200px 0 0;
          overflow: hidden;
        }
        .gauge-bg::before {
          content: "";
          position: absolute;
          top: 0; left: 0;
          width: 100%; height: 200%;
          border-radius: 50%;
          background: conic-gradient(
            from 225deg,
            #ef4444 0deg,
            #f97316 27deg,
            #f59e0b 54deg,
            #a855f7 81deg,
            #3b82f6 135deg,
            #22c55e 200deg,
            #22c55e 270deg,
            transparent 270deg
          );
          -webkit-mask: radial-gradient(circle at center, transparent 58%, black 59%, black 78%, transparent 79%);
          mask: radial-gradient(circle at center, transparent 58%, black 59%, black 78%, transparent 79%);
        }
        .gauge-inner {
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 65%;
          height: 65%;
          background: var(--card);
          border-radius: 200px 200px 0 0;
        }
        .needle-pivot {
          position: absolute;
          bottom: 0;
          left: 50%;
          width: 0;
          height: 0;
        }
        .needle {
          position: absolute;
          bottom: 0;
          left: 50%;
          width: 4px;
          margin-left: -2px;
          height: 46%;
          transform-origin: bottom center;
          will-change: transform;
        }
        .needle::before {
          content: "";
          display: block;
          width: 4px;
          height: 100%;
          background: linear-gradient(to top, var(--needle-color, #ef4444), var(--needle-color, #ef4444) 85%, transparent);
          border-radius: 2px 2px 0 0;
        }
        .needle::after {
          content: "";
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: var(--needle-color, #ef4444);
          box-shadow: 0 0 12px var(--needle-color, #ef4444), 0 0 24px color-mix(in srgb, var(--needle-color, #ef4444) 40%, transparent);
        }
        .gauge-labels {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .gauge-label {
          position: absolute;
          font-size: 12px;
          font-weight: 600;
          color: var(--muted);
        }
        @media (min-width: 640px) {
          .gauge-label { font-size: 13px; }
        }
        .speed-display {
          position: absolute;
          bottom: 8px;
          left: 50%;
          transform: translateX(-50%);
          text-align: center;
          pointer-events: none;
        }
        .speed-num {
          font-size: 52px;
          font-weight: 900;
          line-height: 1;
          font-variant-numeric: tabular-nums;
          letter-spacing: -2px;
        }
        @media (min-width: 640px) {
          .speed-num { font-size: 60px; }
        }
        .speed-unit {
          font-size: 15px;
          font-weight: 500;
          margin-top: 2px;
        }
        .tick {
          position: absolute;
          bottom: 0;
          left: 50%;
          width: 2px;
          margin-left: -1px;
          transform-origin: bottom center;
          background: var(--foreground);
          opacity: 0.2;
          border-radius: 1px;
        }
        .tick.major {
          width: 3px;
          margin-left: -1.5px;
          opacity: 0.4;
        }
      `}} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>Internet Speed Test</h1>
        <p style={{ color: "var(--muted)" }} className="mb-8">
          Test your internet download speed with a live speedometer gauge.
        </p>

        {/* Speedometer */}
        <div className="tool-card mb-8">
          <div className="flex flex-col items-center py-6">
            <div className="gauge-wrap">
              {/* Colored arc */}
              <div className="gauge-bg" />

              {/* Tick marks */}
              {SCALE.map((s, i) => {
                const deg = fracToDeg(s.frac);
                const gaugeH = 200; // matches gauge-wrap height
                const tickH = i % 2 === 0 ? 14 : 8;
                const isM = true;
                return (
                  <div
                    key={s.value}
                    className={`tick ${isM ? "major" : ""}`}
                    style={{
                      height: tickH,
                      bottom: 0,
                      left: "50%",
                      transform: `rotate(${deg}deg) translateY(-${gaugeH * 0.80}px)`,
                    }}
                  />
                );
              })}

              {/* Scale labels */}
              {[
                { v: "0", left: "6%", bottom: "2%" },
                { v: "5", left: "11%", bottom: "22%" },
                { v: "10", left: "17%", bottom: "42%" },
                { v: "25", left: "30%", bottom: "72%" },
                { v: "50", left: "48%", bottom: "90%" },
                { v: "100", left: "68%", bottom: "78%" },
                { v: "200", left: "88%", bottom: "2%" },
              ].map((l) => (
                <span key={l.v} className="gauge-label" style={{ left: l.left, bottom: l.bottom }}>{l.v}</span>
              ))}

              {/* Needle */}
              <div
                className="needle"
                style={{
                  transform: `rotate(${renderAngle}deg)`,
                  ["--needle-color" as string]: isActive ? c : "#cbd5e1",
                }}
              />

              {/* Speed display */}
              <div className="speed-display">
                <div className="speed-num" style={{ color: isActive ? c : "var(--foreground)" }}>
                  {phase === "idle" ? "—" : speed}
                </div>
                <div className="speed-unit" style={{ color: "var(--muted)" }}>Mbps</div>
              </div>
            </div>

            {/* Rating */}
            <div className="text-center mt-3" style={{ minHeight: 24 }}>
              {phase === "done" && finalSpeed !== null && (
                <span className="text-sm font-bold" style={{ color: color(finalSpeed) }}>
                  {rating(finalSpeed)}
                </span>
              )}
              {phase === "testing" && (
                <span className="text-sm animate-pulse" style={{ color: "var(--primary)" }}>Testing speed...</span>
              )}
            </div>

            {/* Button */}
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

          {/* Result cards */}
          {phase === "done" && finalSpeed !== null && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              <div className="result-card text-center">
                <p className="text-xl font-bold" style={{ color: color(finalSpeed) }}>{finalSpeed} Mbps</p>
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
            <p style={{ color: "var(--muted)" }}>Detecting...</p>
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
              const pct = Math.min((finalSpeed / item.speed) * 100, 100);
              const ok = finalSpeed >= item.speed;
              return (
                <div key={item.label} className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: "var(--foreground)" }}>{item.icon} {item.label}</span>
                    <span style={{ color: ok ? "#22c55e" : "#ef4444" }}>{ok ? "✓" : "✗"} {item.speed} Mbps</span>
                  </div>
                  <div className="w-full h-3 rounded-full overflow-hidden" style={{ background: "var(--muted-bg)" }}>
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: ok ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444" }} />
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
            <li><strong>Under 10 Mbps (Slow):</strong> Suitable for basic email and web browsing. Video streaming may buffer.</li>
            <li><strong>10-25 Mbps (Fair):</strong> Adequate for HD video streaming on one device.</li>
            <li><strong>25-50 Mbps (Good):</strong> Comfortable for a household with multiple devices, HD streaming, and video calls.</li>
            <li><strong>50-100 Mbps (Very Good):</strong> Supports 4K streaming, online gaming, and several simultaneous users.</li>
            <li><strong>100+ Mbps (Excellent):</strong> Ideal for large file downloads, multiple 4K streams, and heavy usage.</li>
          </ul>
          <h2>Tips to Improve Your Speed</h2>
          <ul>
            <li>Connect via Ethernet cable instead of WiFi for the most accurate test and best speeds.</li>
            <li>Close other browser tabs and applications that may be using bandwidth during the test.</li>
            <li>Move closer to your WiFi router if testing wirelessly.</li>
            <li>Restart your router if speeds are consistently below your plan&apos;s advertised rate.</li>
            <li>Test at different times of day — peak hours often show slower speeds.</li>
          </ul>
          <h2>Connection Information</h2>
          <p>
            The connection info section uses the Network Information API (supported in Chrome and Edge)
            to display your network type, estimated bandwidth, and round-trip latency. Firefox and Safari
            may show &quot;N/A&quot; for some values as they don&apos;t fully support this API.
          </p>
        </div>
      </div>

      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "WebApplication",
        name: "Internet Speed Test", description: META.description,
        url: `${SITE_URL}/tools/internet-speed-test`,
        applicationCategory: "UtilityApplication", operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      })}} />
    </>
  );
}
