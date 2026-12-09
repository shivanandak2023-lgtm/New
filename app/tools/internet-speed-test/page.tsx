"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import "./speedometer.css";

const META = {
  title: "Internet Speed Test - Check Download Speed with Live Speedometer",
  description:
    "Free Internet Speed Test with live speedometer gauge. Measure download speed, ping, and connection info. No app needed.",
  keywords:
    "internet speed test, speed test, download speed test, bandwidth test, wifi speed test, check internet speed, speed test online",
};

interface ConnectionInfo {
  online: boolean;
  type: string;
  downlink: string;
  effectiveType: string;
  rtt: string;
}

/* Non-linear scale: more room for 0-50 where most users are */
const SCALE = [0, 5, 10, 25, 50, 100, 200];
const FRACS = [0, 0.08, 0.15, 0.3, 0.5, 0.7, 1.0];

function speedToFrac(speed: number): number {
  const s = Math.min(Math.max(speed, 0), 200);
  for (let i = 0; i < SCALE.length - 1; i++) {
    if (s <= SCALE[i + 1]) {
      const t = (s - SCALE[i]) / (SCALE[i + 1] - SCALE[i]);
      return FRACS[i] + t * (FRACS[i + 1] - FRACS[i]);
    }
  }
  return 1;
}

function fracToDeg(f: number): number {
  return -135 + f * 270;
}

/* Position labels around the arc exterior */
function labelPos(frac: number, r: number): { x: number; y: number } {
  const angleDeg = fracToDeg(frac);
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: Math.cos(angleRad) * r,
    y: Math.sin(angleRad) * r,
  };
}

export default function InternetSpeedTestPage() {
  const [connectionInfo, setConnectionInfo] = useState<ConnectionInfo | null>(null);
  const [testing, setTesting] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [finalSpeed, setFinalSpeed] = useState<number | null>(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"idle" | "testing" | "done">("idle");
  const needleRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(-135);
  const rafRef = useRef(0);

  /* Detect connection */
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
    return () => {
      window.removeEventListener("online", detect);
      window.removeEventListener("offline", detect);
    };
  }, []);

  const getColor = useCallback((s: number): string => {
    if (s >= 100) return "#22c55e";
    if (s >= 50) return "#3b82f6";
    if (s >= 25) return "#a855f7";
    if (s >= 10) return "#f59e0b";
    if (s > 0) return "#ef4444";
    return "#94a3b8";
  }, []);

  const getRating = useCallback((s: number): string => {
    if (s >= 100) return "Excellent";
    if (s >= 50) return "Very Good";
    if (s >= 25) return "Good";
    if (s >= 10) return "Fair";
    return "Slow";
  }, []);

  /* Smooth needle animation */
  useEffect(() => {
    const target = fracToDeg(speedToFrac(currentSpeed));
    function tick() {
      const diff = target - angleRef.current;
      if (Math.abs(diff) > 0.3) {
        angleRef.current += diff * 0.08;
        if (needleRef.current) {
          needleRef.current.style.transform = `rotate(${angleRef.current}deg)`;
        }
        rafRef.current = requestAnimationFrame(tick);
      } else {
        angleRef.current = target;
        if (needleRef.current) {
          needleRef.current.style.transform = `rotate(${target}deg)`;
        }
      }
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [currentSpeed]);

  /* Speed test */
  async function runSpeedTest() {
    setTesting(true);
    setError("");
    setFinalSpeed(null);
    setCurrentSpeed(0);
    setPhase("testing");
    angleRef.current = -135;

    const urls = [
      "https://speed.cloudflare.com/__down?bytes=500000",
      "https://speed.cloudflare.com/__down?bytes=1000000",
      "https://speed.cloudflare.com/__down?bytes=2000000",
      "https://speed.cloudflare.com/__down?bytes=5000000",
    ];

    let totalBytes = 0;
    let totalMs = 0;

    try {
      for (const url of urls) {
        const t0 = performance.now();
        const res = await fetch(url + `&r=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error("fail");
        const blob = await res.blob();
        const ms = performance.now() - t0;
        totalBytes += blob.size;
        totalMs += ms;
        setCurrentSpeed((blob.size * 8) / (ms / 1000) / (1024 * 1024));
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
  const c = getColor(speed);
  const active = phase !== "idle";

  /* Label positions: computed at render from the gauge's CSS size */
  const gaugeR = 170; // label distance from center (outside arc)
  const labels = SCALE.map((v, i) => {
    const pos = labelPos(FRACS[i], gaugeR);
    return { value: v, x: pos.x, y: pos.y };
  });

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

      <div className="max-w-4xl mx-auto px-4 py-8">
        <a href="/" className="text-[var(--primary)] hover:underline text-sm mb-4 inline-block">&larr; All Tools</a>

        <h1 className="text-3xl font-extrabold mb-2" style={{ color: "var(--foreground)" }}>
          Internet Speed Test
        </h1>
        <p className="mb-8" style={{ color: "var(--muted)" }}>
          Test your internet download speed with a live speedometer gauge.
        </p>

        {/* === Speedometer Card === */}
        <div className="tool-card mb-8">
          <div className="speedometer">
            {/* Gauge */}
            <div className="gauge">
              <div className="gauge__arc" />

              {/* Labels */}
              <div className="gauge__labels">
                {labels.map((l) => (
                  <span
                    key={l.value}
                    className="gauge__label"
                    style={{
                      transform: `translate(${l.x}px, ${l.y}px) translate(-50%, -50%)`,
                    }}
                  >
                    {l.value}
                  </span>
                ))}
              </div>

              {/* Needle */}
              <div
                ref={needleRef}
                className="gauge__needle"
                style={{ ["--needle-color" as string]: active ? c : "#94a3b8" }}
              >
                <div className="gauge__needle-bar" style={{ background: active ? c : "#94a3b8" }} />
                <div className="gauge__needle-dot" style={{ background: active ? c : "#94a3b8" }} />
              </div>
            </div>

            {/* Speed readout — BELOW the gauge */}
            <div className="speed-readout">
              <div className="speed-readout__value" style={{ color: active ? c : "var(--foreground)" }}>
                {phase === "idle" ? "—" : speed}
              </div>
              <div className="speed-readout__unit">Mbps</div>
              {phase === "done" && finalSpeed !== null && (
                <div className="speed-readout__rating" style={{ color: getColor(finalSpeed) }}>
                  {getRating(finalSpeed)}
                </div>
              )}
              {phase === "testing" && <div className="speed-readout__testing">Testing speed...</div>}
            </div>

            {/* Button */}
            <button onClick={runSpeedTest} disabled={testing} className="btn-primary speed-btn disabled:opacity-50">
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
            <div className="speed-results">
              <div className="result-card speed-results__card">
                <div className="speed-results__value" style={{ color: getColor(finalSpeed) }}>{finalSpeed} Mbps</div>
                <div className="speed-results__label">Download Speed</div>
              </div>
              <div className="result-card speed-results__card">
                <div className="speed-results__value" style={{ color: "var(--foreground)" }}>{(finalSpeed / 8).toFixed(1)} MB/s</div>
                <div className="speed-results__label">Megabytes/sec</div>
              </div>
              <div className="result-card speed-results__card">
                <div className="speed-results__value" style={{ color: "var(--foreground)" }}>{connectionInfo?.rtt || "N/A"}</div>
                <div className="speed-results__label">Ping (RTT)</div>
              </div>
              <div className="result-card speed-results__card">
                <div className="speed-results__value" style={{ color: "var(--foreground)" }}>{duration > 0 ? `${(duration / 1000).toFixed(1)}s` : "Est."}</div>
                <div className="speed-results__label">Test Duration</div>
              </div>
            </div>
          )}
        </div>

        {/* Connection Info */}
        <div className="tool-card mb-8">
          <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>Connection Information</h2>
          {connectionInfo ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: "Status", value: connectionInfo.online ? "Online" : "Offline", dot: connectionInfo.online ? "#22c55e" : "#ef4444" },
                { label: "Connection Type", value: connectionInfo.type },
                { label: "Est. Downlink", value: connectionInfo.downlink },
                { label: "Network Type", value: connectionInfo.effectiveType.toUpperCase() },
                { label: "Latency (RTT)", value: connectionInfo.rtt },
              ].map((item) => (
                <div key={item.label} className="result-card text-center">
                  {item.dot && <div className="w-3 h-3 rounded-full mx-auto mb-2" style={{ background: item.dot }} />}
                  <p className="text-lg font-bold" style={{ color: "var(--foreground)" }}>{item.value}</p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>{item.label}</p>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--muted)" }}>Detecting...</p>
          )}
        </div>

        {/* Activity comparison */}
        {phase === "done" && finalSpeed !== null && (
          <div className="tool-card mb-8">
            <h2 className="text-lg font-bold mb-4" style={{ color: "var(--foreground)" }}>
              What Can You Do With {finalSpeed} Mbps?
            </h2>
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
                <div key={item.label} className="activity-bar">
                  <div className="activity-bar__header">
                    <span style={{ color: "var(--foreground)" }}>{item.icon} {item.label}</span>
                    <span style={{ color: ok ? "#22c55e" : "#ef4444" }}>{ok ? "✓" : "✗"} {item.speed} Mbps</span>
                  </div>
                  <div className="activity-bar__track">
                    <div
                      className="activity-bar__fill"
                      style={{
                        width: `${pct}%`,
                        background: ok ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444",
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
            <li><strong>Under 10 Mbps (Slow):</strong> Basic email and web browsing. Video may buffer.</li>
            <li><strong>10-25 Mbps (Fair):</strong> HD video on one device and light browsing.</li>
            <li><strong>25-50 Mbps (Good):</strong> Multiple devices, HD streaming, and video calls.</li>
            <li><strong>50-100 Mbps (Very Good):</strong> 4K streaming, gaming, several users.</li>
            <li><strong>100+ Mbps (Excellent):</strong> Large downloads, multiple 4K streams, heavy usage.</li>
          </ul>
          <h2>Tips to Improve Your Speed</h2>
          <ul>
            <li>Connect via Ethernet cable instead of WiFi for the most accurate test.</li>
            <li>Close other browser tabs and apps using bandwidth during the test.</li>
            <li>Move closer to your WiFi router — walls and distance reduce signal.</li>
            <li>Restart your router if speeds are consistently below your plan&apos;s rate.</li>
            <li>Test at different times — peak hours often show slower speeds.</li>
          </ul>
          <h2>Connection Information</h2>
          <p>
            The connection info uses the Network Information API (Chrome and Edge)
            to display network type, estimated bandwidth, and latency. Firefox and Safari
            may show &quot;N/A&quot; for some values.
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
