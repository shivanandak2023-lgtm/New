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

export default function InternetSpeedTestPage() {
  const [connectionInfo, setConnectionInfo] = useState<ConnectionInfo | null>(null);
  const [testing, setTesting] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [finalSpeed, setFinalSpeed] = useState<number | null>(null);
  const [duration, setDuration] = useState(0);
  const [fileSize, setFileSize] = useState(0);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"idle" | "testing" | "done">("idle");
  const animRef = useRef<number>(0);
  const needleAngleRef = useRef(0);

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
    return "#ef4444";
  }, []);

  const getSpeedRating = useCallback((speed: number): string => {
    if (speed >= 100) return "Excellent";
    if (speed >= 50) return "Very Good";
    if (speed >= 25) return "Good";
    if (speed >= 10) return "Fair";
    return "Slow";
  }, []);

  // Convert speed to angle: 0 Mbps = -135deg, 200+ Mbps = 135deg (270deg arc)
  const speedToAngle = useCallback((speed: number): number => {
    const maxSpeed = 200;
    const clamped = Math.min(speed, maxSpeed);
    return -135 + (clamped / maxSpeed) * 270;
  }, []);

  async function runSpeedTest() {
    setTesting(true);
    setError("");
    setFinalSpeed(null);
    setCurrentSpeed(0);
    setPhase("testing");
    needleAngleRef.current = -135;

    // Multiple test files of different sizes for progressive testing
    const testFiles = [
      { url: "https://speed.cloudflare.com/__down?bytes=500000", size: 500000 },
      { url: "https://speed.cloudflare.com/__down?bytes=1000000", size: 1000000 },
      { url: "https://speed.cloudflare.com/__down?bytes=2000000", size: 2000000 },
      { url: "https://speed.cloudflare.com/__down?bytes=5000000", size: 5000000 },
    ];

    const speeds: number[] = [];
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
        speeds.push(speedMbps);

        // Update live speed with animation
        setCurrentSpeed(speedMbps);
      }

      const avgSpeed = Math.round(((totalBytes * 8) / (totalMs / 1000) / (1024 * 1024)) * 100) / 100;
      setFinalSpeed(avgSpeed);
      setCurrentSpeed(avgSpeed);
      setDuration(Math.round(totalMs));
      setFileSize(totalBytes);
      setPhase("done");
    } catch {
      // Fallback: use Network Information API estimate
      const nav = navigator as Navigator & { connection?: { downlink?: number } };
      const estimate = nav.connection?.downlink;
      if (estimate) {
        setFinalSpeed(estimate);
        setCurrentSpeed(estimate);
        setDuration(0);
        setFileSize(0);
        setPhase("done");
        setError("Could not run direct speed test. Showing browser's network estimate instead.");
      } else {
        setError("Speed test failed. Try using Chrome or Edge for best results.");
        setPhase("idle");
      }
    } finally {
      setTesting(false);
    }
  }

  // Animated needle
  useEffect(() => {
    const targetAngle = speedToAngle(currentSpeed);
    let frame: number;
    function animate() {
      const diff = targetAngle - needleAngleRef.current;
      if (Math.abs(diff) > 0.5) {
        needleAngleRef.current += diff * 0.08;
        animRef.current = needleAngleRef.current;
        const el = document.getElementById("speed-needle");
        if (el) el.style.transform = `rotate(${needleAngleRef.current}deg)`;
        frame = requestAnimationFrame(animate);
      } else {
        needleAngleRef.current = targetAngle;
        const el = document.getElementById("speed-needle");
        if (el) el.style.transform = `rotate(${targetAngle}deg)`;
      }
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [currentSpeed, speedToAngle]);

  const displaySpeed = phase === "done" && finalSpeed !== null ? finalSpeed : Math.round(currentSpeed * 100) / 100;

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

        {/* Speedometer */}
        <div className="tool-card mb-8">
          <div className="flex flex-col items-center">
            {/* SVG Speedometer Gauge */}
            <div className="relative" style={{ width: 320, height: 200 }}>
              <svg viewBox="0 0 320 200" width="320" height="200">
                {/* Background arc */}
                <path
                  d="M 40 180 A 120 120 0 1 1 280 180"
                  fill="none"
                  stroke="var(--card-border)"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                {/* Colored segments */}
                {/* Red: 0-10 Mbps (0-5% of arc) */}
                <path
                  d="M 40 180 A 120 120 0 0 1 48.5 136"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="20"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                {/* Orange: 10-25 Mbps (5-12.5%) */}
                <path
                  d="M 48.5 136 A 120 120 0 0 1 72 95"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="20"
                  opacity="0.8"
                />
                {/* Purple: 25-50 Mbps */}
                <path
                  d="M 72 95 A 120 120 0 0 1 130 64"
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth="20"
                  opacity="0.8"
                />
                {/* Blue: 50-100 Mbps */}
                <path
                  d="M 130 64 A 120 120 0 0 1 230 70"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="20"
                  opacity="0.8"
                />
                {/* Green: 100-200 Mbps */}
                <path
                  d="M 230 70 A 120 120 0 0 1 280 180"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="20"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                {/* Scale labels */}
                <text x="30" y="198" fontSize="11" fill="var(--muted)" textAnchor="middle">0</text>
                <text x="38" y="128" fontSize="11" fill="var(--muted)" textAnchor="middle">10</text>
                <text x="62" y="82" fontSize="11" fill="var(--muted)" textAnchor="middle">25</text>
                <text x="118" y="50" fontSize="11" fill="var(--muted)" textAnchor="middle">50</text>
                <text x="216" y="50" fontSize="11" fill="var(--muted)" textAnchor="end">100</text>
                <text x="290" y="198" fontSize="11" fill="var(--muted)" textAnchor="middle">200</text>
              </svg>

              {/* Needle */}
              <div
                style={{
                  position: "absolute",
                  bottom: 20,
                  left: "50%",
                  width: 4,
                  height: 110,
                  marginLeft: -2,
                  transformOrigin: "bottom center",
                  transform: "rotate(-135deg)",
                  transition: phase === "idle" ? "none" : undefined,
                }}
                id="speed-needle"
              >
                <div style={{
                  width: 0,
                  height: 0,
                  borderLeft: "6px solid transparent",
                  borderRight: "6px solid transparent",
                  borderBottom: `90px solid ${phase !== "idle" ? getSpeedColor(currentSpeed) : "var(--muted)"}`,
                  marginLeft: -4,
                }} />
              </div>

              {/* Center circle */}
              <div
                style={{
                  position: "absolute",
                  bottom: 10,
                  left: "50%",
                  width: 24,
                  height: 24,
                  marginLeft: -12,
                  borderRadius: "50%",
                  background: phase !== "idle" ? getSpeedColor(currentSpeed) : "var(--muted)",
                  boxShadow: `0 0 10px ${phase !== "idle" ? getSpeedColor(currentSpeed) : "transparent"}`,
                }}
              />
            </div>

            {/* Speed Display */}
            <div className="text-center mt-2">
              <p
                className="text-5xl font-black tabular-nums"
                style={{ color: phase !== "idle" ? getSpeedColor(displaySpeed) : "var(--foreground)" }}
              >
                {phase === "idle" ? "—" : displaySpeed}
              </p>
              <p className="text-lg font-medium" style={{ color: "var(--muted)" }}>Mbps</p>
              {phase === "done" && finalSpeed !== null && (
                <p className="text-sm font-semibold mt-1" style={{ color: getSpeedColor(finalSpeed) }}>
                  {getSpeedRating(finalSpeed)}
                </p>
              )}
              {phase === "testing" && (
                <p className="text-sm mt-1" style={{ color: "var(--primary)" }}>
                  <span className="inline-block animate-pulse">Testing speed...</span>
                </p>
              )}
            </div>

            {/* Test Button */}
            <button
              onClick={runSpeedTest}
              disabled={testing}
              className="btn-primary mt-6 px-10 py-3 text-lg font-bold disabled:opacity-50"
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

          {/* Results after test */}
          {phase === "done" && finalSpeed !== null && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              <div className="result-card text-center">
                <p className="text-xl font-bold" style={{ color: getSpeedColor(finalSpeed) }}>{finalSpeed} Mbps</p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Download Speed</p>
              </div>
              <div className="result-card text-center">
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {(finalSpeed / 8).toFixed(1)} MB/s
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Megabytes/sec</p>
              </div>
              <div className="result-card text-center">
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {connectionInfo?.rtt || "N/A"}
                </p>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Ping (RTT)</p>
              </div>
              <div className="result-card text-center">
                <p className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                  {duration > 0 ? `${(duration / 1000).toFixed(1)}s` : "Est."}
                </p>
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
