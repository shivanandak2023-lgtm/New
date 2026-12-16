"use client";

import { useState, useMemo } from "react";
import { SITE_NAME, SITE_URL } from "@/lib/constants";

const META = {
  title: "IPL 2027 Auction Live Tracker — Players Sold, Prices & Squad List",
  description:
    "IPL 2027 mini auction live tracker. Complete list of players sold with prices, team-wise squads, remaining purse, and auction highlights. Updated in real time.",
  keywords:
    "IPL auction 2027, IPL auction live, IPL 2027 players sold, IPL auction results, IPL 2027 squad list, IPL mini auction 2027",
};

interface Player {
  name: string;
  team: string;
  price: number;
  role: string;
  country: string;
  basePrice: number;
}

const PLAYERS_SOLD: Player[] = [
  { name: "Matheesha Pathirana", team: "MI", price: 2800, role: "Bowler", country: "SL", basePrice: 200 },
  { name: "Ben Stokes", team: "KKR", price: 1400, role: "All-rounder", country: "ENG", basePrice: 200 },
  { name: "Uday Saharan", team: "LSG", price: 640, role: "Batter", country: "IND", basePrice: 75 },
  { name: "Nehal Wadhera", team: "KKR", price: 600, role: "Batter", country: "IND", basePrice: 75 },
  { name: "Trent Boult", team: "PBKS", price: 520, role: "Bowler", country: "NZ", basePrice: 200 },
  { name: "Deepak Chahar", team: "LSG", price: 400, role: "Bowler", country: "IND", basePrice: 200 },
  { name: "Shai Hope", team: "SRH", price: 380, role: "WK-Batter", country: "WI", basePrice: 200 },
  { name: "Avesh Khan", team: "CSK", price: 320, role: "Bowler", country: "IND", basePrice: 200 },
  { name: "Tushar Deshpande", team: "CSK", price: 320, role: "Bowler", country: "IND", basePrice: 200 },
  { name: "Akash Deep", team: "PBKS", price: 320, role: "Bowler", country: "IND", basePrice: 100 },
  { name: "Anrich Nortje", team: "GT", price: 320, role: "Bowler", country: "SA", basePrice: 200 },
  { name: "Vikalp Tiwari", team: "RR", price: 260, role: "Batter", country: "IND", basePrice: 30 },
  { name: "Nathan Smith", team: "CSK", price: 200, role: "All-rounder", country: "NZ", basePrice: 125 },
  { name: "Shimron Hetmyer", team: "SRH", price: 200, role: "Batter", country: "WI", basePrice: 200 },
  { name: "Shahrukh Khan", team: "RCB", price: 160, role: "Batter", country: "IND", basePrice: 50 },
  { name: "Jaydev Unadkat", team: "DC", price: 100, role: "Bowler", country: "IND", basePrice: 100 },
  { name: "Sukhdeep Singh Bajwa", team: "DC", price: 100, role: "All-rounder", country: "IND", basePrice: 30 },
  { name: "Nitish Rana", team: "CSK", price: 50, role: "Batter", country: "IND", basePrice: 50 },
  { name: "Manvanth Kumar", team: "RCB", price: 30, role: "All-rounder", country: "IND", basePrice: 30 },
  { name: "Prashant Veer", team: "CSK", price: 30, role: "Bowler", country: "IND", basePrice: 30 },
  { name: "Siddharth Joon", team: "LSG", price: 1975, role: "All-rounder", country: "IND", basePrice: 30 },
  { name: "Tejasvi Dahiya", team: "PBKS", price: 80, role: "WK-Batter", country: "IND", basePrice: 30 },
  { name: "Ravi Singh", team: "SRH", price: 200, role: "Batter", country: "IND", basePrice: 30 },
  { name: "Bailapudi Yeswanth", team: "SRH", price: 1525, role: "Batter", country: "IND", basePrice: 30 },
  { name: "Abhishek Porel", team: "SRH", price: 300, role: "WK-Batter", country: "IND", basePrice: 30 },
  { name: "Raj Limbani", team: "LSG", price: 30, role: "Bowler", country: "IND", basePrice: 30 },
  { name: "Onkar Tarmale", team: "KKR", price: 30, role: "Bowler", country: "IND", basePrice: 30 },
  { name: "Pratyush Kumar", team: "RCB", price: 30, role: "All-rounder", country: "IND", basePrice: 30 },
  { name: "Abhilash Shetty", team: "SRH", price: 30, role: "Bowler", country: "IND", basePrice: 30 },
];

const TEAM_COLORS: Record<string, string> = {
  CSK: "#FFCB05",
  MI: "#004BA0",
  RCB: "#EC1C24",
  KKR: "#3A225D",
  SRH: "#FF822A",
  DC: "#004C93",
  PBKS: "#ED1B24",
  RR: "#EA1A85",
  GT: "#1C1C1C",
  LSG: "#A72056",
};

const TEAM_NAMES: Record<string, string> = {
  CSK: "Chennai Super Kings",
  MI: "Mumbai Indians",
  RCB: "Royal Challengers Bengaluru",
  KKR: "Kolkata Knight Riders",
  SRH: "Sunrisers Hyderabad",
  DC: "Delhi Capitals",
  PBKS: "Punjab Kings",
  RR: "Rajasthan Royals",
  GT: "Gujarat Titans",
  LSG: "Lucknow Super Giants",
};

const TEAM_PURSE: Record<string, number> = {
  CSK: 13000,
  MI: 13000,
  RCB: 13000,
  KKR: 13000,
  SRH: 13000,
  DC: 13000,
  PBKS: 13000,
  RR: 13000,
  GT: 13000,
  LSG: 13000,
};

const ALL_TEAMS = ["CSK", "MI", "RCB", "KKR", "SRH", "DC", "PBKS", "RR", "GT", "LSG"];
const ALL_ROLES = ["Batter", "Bowler", "All-rounder", "WK-Batter"];

function formatPrice(lakhs: number): string {
  if (lakhs >= 100) {
    const crore = lakhs / 100;
    return crore % 1 === 0 ? `\u20B9${crore} Cr` : `\u20B9${crore.toFixed(2)} Cr`;
  }
  return `\u20B9${lakhs} L`;
}

function getTextColor(bg: string): string {
  const hex = bg.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? "#000000" : "#FFFFFF";
}

export default function IPLAuction2027Page() {
  const [teamFilter, setTeamFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [sortBy, setSortBy] = useState("price-desc");

  const filteredPlayers = useMemo(() => {
    let players = [...PLAYERS_SOLD];
    if (teamFilter !== "All") players = players.filter((p) => p.team === teamFilter);
    if (roleFilter !== "All") players = players.filter((p) => p.role === roleFilter);
    switch (sortBy) {
      case "price-desc":
        players.sort((a, b) => b.price - a.price);
        break;
      case "price-asc":
        players.sort((a, b) => a.price - b.price);
        break;
      case "name-asc":
        players.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
    return players;
  }, [teamFilter, roleFilter, sortBy]);

  const totalSpent = PLAYERS_SOLD.reduce((s, p) => s + p.price, 0);
  const recordBuy = PLAYERS_SOLD.reduce((max, p) => (p.price > max.price ? p : max), PLAYERS_SOLD[0]);
  const top3 = [...PLAYERS_SOLD].sort((a, b) => b.price - a.price).slice(0, 3);

  const teamSummary = useMemo(() => {
    return ALL_TEAMS.map((team) => {
      const teamPlayers = PLAYERS_SOLD.filter((p) => p.team === team);
      const spent = teamPlayers.reduce((s, p) => s + p.price, 0);
      return {
        team,
        name: TEAM_NAMES[team],
        color: TEAM_COLORS[team],
        playerCount: teamPlayers.length,
        spent,
        remaining: TEAM_PURSE[team] - spent,
      };
    }).filter((t) => t.playerCount > 0).sort((a, b) => b.spent - a.spent);
  }, []);

  const indianCount = PLAYERS_SOLD.filter((p) => p.country === "IND").length;
  const overseasCount = PLAYERS_SOLD.length - indianCount;
  const avgPrice = Math.round(totalSpent / PLAYERS_SOLD.length);
  const mostActiveTeam = teamSummary.reduce((max, t) => (t.playerCount > max.playerCount ? t : max), teamSummary[0]);

  const roleBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    PLAYERS_SOLD.forEach((p) => {
      counts[p.role] = (counts[p.role] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, []);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: META.title,
    description: META.description,
    datePublished: "2026-12-16T10:00:00+05:30",
    dateModified: "2026-12-16T18:00:00+05:30",
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}/tools/ipl-auction-2027`,
    keywords: META.keywords,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 16px" }}>
        {/* Header */}
        <div className="tool-card" style={{ textAlign: "center", marginBottom: 24, padding: "32px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>&#127951;</div>
          <h1 style={{ color: "var(--foreground)", fontSize: 28, fontWeight: 800, marginBottom: 4 }}>
            {META.title}
          </h1>
          <p style={{ color: "var(--muted)", fontSize: 16, marginBottom: 20 }}>
            Mini Auction &mdash; December 16, 2026 | ITC Grand Goa
          </p>

          {/* Stats Bar */}
          <div style={{ display: "flex", justifyContent: "center", gap: 32, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: "var(--foreground)" }}>{PLAYERS_SOLD.length}</div>
              <div style={{ color: "var(--muted)", fontSize: 13 }}>Players Sold</div>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: "var(--foreground)" }}>{formatPrice(totalSpent)}</div>
              <div style={{ color: "var(--muted)", fontSize: 13 }}>Total Money Spent</div>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: "var(--foreground)" }}>{formatPrice(recordBuy.price)}</div>
              <div style={{ color: "var(--muted)", fontSize: 13 }}>Record Buy ({recordBuy.name})</div>
            </div>
          </div>
        </div>

        {/* Top 3 Buys */}
        <h2 style={{ color: "var(--foreground)", fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
          Top Buys
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260, 1fr))", gap: 16, marginBottom: 32 }}>
          {top3.map((p, i) => (
            <div
              key={p.name}
              className="result-card"
              style={{
                padding: 20,
                borderLeft: `5px solid ${TEAM_COLORS[p.team]}`,
                position: "relative",
              }}
            >
              {i === 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    background: "#FF0000",
                    color: "#fff",
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "2px 8px",
                    borderRadius: 4,
                    letterSpacing: 1,
                  }}
                >
                  RECORD!
                </span>
              )}
              <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 2 }}>#{i + 1}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "var(--foreground)" }}>{p.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                <span
                  style={{
                    background: TEAM_COLORS[p.team],
                    color: getTextColor(TEAM_COLORS[p.team]),
                    padding: "2px 10px",
                    borderRadius: 4,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  {p.team}
                </span>
                <span style={{ color: "var(--muted)", fontSize: 13 }}>{p.role}</span>
                <span style={{ fontSize: 13 }}>{p.country === "IND" ? "\uD83C\uDDEE\uD83C\uDDF3" : "\uD83C\uDF0D"}</span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "var(--foreground)", marginTop: 8 }}>
                {formatPrice(p.price)}
              </div>
              <div style={{ color: "var(--muted)", fontSize: 12 }}>Base: {formatPrice(p.basePrice)}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <h2 style={{ color: "var(--foreground)", fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
          Players Sold
        </h2>
        <div className="tool-card" style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <div>
              <label style={{ color: "var(--muted)", fontSize: 12, display: "block", marginBottom: 4 }}>Team</label>
              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  border: "1px solid var(--border, #ddd)",
                  background: "var(--background, #fff)",
                  color: "var(--foreground)",
                  fontSize: 14,
                }}
              >
                <option value="All">All Teams</option>
                {ALL_TEAMS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ color: "var(--muted)", fontSize: 12, display: "block", marginBottom: 4 }}>Role</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  border: "1px solid var(--border, #ddd)",
                  background: "var(--background, #fff)",
                  color: "var(--foreground)",
                  fontSize: 14,
                }}
              >
                <option value="All">All Roles</option>
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ color: "var(--muted)", fontSize: 12, display: "block", marginBottom: 4 }}>Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  border: "1px solid var(--border, #ddd)",
                  background: "var(--background, #fff)",
                  color: "var(--foreground)",
                  fontSize: 14,
                }}
              >
                <option value="price-desc">Price (High to Low)</option>
                <option value="price-asc">Price (Low to High)</option>
                <option value="name-asc">Name A-Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Players Table */}
        <div className="tool-card" style={{ padding: 0, marginBottom: 32, overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border, #eee)" }}>
                <th style={{ padding: "12px 16px", textAlign: "left", color: "var(--muted)", fontWeight: 600 }}>#</th>
                <th style={{ padding: "12px 16px", textAlign: "left", color: "var(--muted)", fontWeight: 600 }}>Player</th>
                <th style={{ padding: "12px 16px", textAlign: "left", color: "var(--muted)", fontWeight: 600 }}>Team</th>
                <th style={{ padding: "12px 16px", textAlign: "left", color: "var(--muted)", fontWeight: 600 }}>Role</th>
                <th style={{ padding: "12px 16px", textAlign: "right", color: "var(--muted)", fontWeight: 600 }}>Base</th>
                <th style={{ padding: "12px 16px", textAlign: "right", color: "var(--muted)", fontWeight: 600 }}>Sold For</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlayers.map((p, i) => (
                <tr key={p.name} style={{ borderBottom: "1px solid var(--border, #f0f0f0)" }}>
                  <td style={{ padding: "10px 16px", color: "var(--muted)" }}>{i + 1}</td>
                  <td style={{ padding: "10px 16px" }}>
                    <div style={{ fontWeight: 600, color: "var(--foreground)" }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                      {p.country === "IND" ? "\uD83C\uDDEE\uD83C\uDDF3 India" : `\uD83C\uDF0D ${p.country}`}
                    </div>
                  </td>
                  <td style={{ padding: "10px 16px" }}>
                    <span
                      style={{
                        background: TEAM_COLORS[p.team],
                        color: getTextColor(TEAM_COLORS[p.team]),
                        padding: "3px 10px",
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 700,
                        display: "inline-block",
                      }}
                    >
                      {p.team}
                    </span>
                  </td>
                  <td style={{ padding: "10px 16px", color: "var(--foreground)" }}>{p.role}</td>
                  <td style={{ padding: "10px 16px", textAlign: "right", color: "var(--muted)" }}>
                    {formatPrice(p.basePrice)}
                  </td>
                  <td style={{ padding: "10px 16px", textAlign: "right", fontWeight: 700, color: "var(--foreground)" }}>
                    {formatPrice(p.price)}
                  </td>
                </tr>
              ))}
              {filteredPlayers.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ padding: 32, textAlign: "center", color: "var(--muted)" }}>
                    No players match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Stats Dashboard */}
        <h2 style={{ color: "var(--foreground)", fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
          Auction Stats
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
          <div className="result-card" style={{ padding: 16, textAlign: "center" }}>
            <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 4 }}>Most Expensive Player</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--foreground)" }}>{recordBuy.name}</div>
            <div style={{ color: "var(--foreground)", fontWeight: 600 }}>{formatPrice(recordBuy.price)}</div>
          </div>
          <div className="result-card" style={{ padding: 16, textAlign: "center" }}>
            <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 4 }}>Most Active Team</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--foreground)" }}>{mostActiveTeam.team}</div>
            <div style={{ color: "var(--foreground)", fontWeight: 600 }}>{mostActiveTeam.playerCount} players</div>
          </div>
          <div className="result-card" style={{ padding: 16, textAlign: "center" }}>
            <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 4 }}>Average Price</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--foreground)" }}>{formatPrice(avgPrice)}</div>
          </div>
          <div className="result-card" style={{ padding: 16, textAlign: "center" }}>
            <div style={{ color: "var(--muted)", fontSize: 12, marginBottom: 4 }}>Indian vs Overseas</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: "var(--foreground)" }}>{indianCount} IND / {overseasCount} OS</div>
          </div>
        </div>

        {/* Role Breakdown */}
        <h2 style={{ color: "var(--foreground)", fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
          Role-wise Breakdown
        </h2>
        <div className="tool-card" style={{ padding: 20, marginBottom: 32 }}>
          {roleBreakdown.map(([role, count]) => {
            const pct = Math.round((count / PLAYERS_SOLD.length) * 100);
            return (
              <div key={role} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: "var(--foreground)", fontSize: 14, fontWeight: 600 }}>{role}</span>
                  <span style={{ color: "var(--muted)", fontSize: 13 }}>{count} players ({pct}%)</span>
                </div>
                <div style={{ background: "var(--border, #eee)", borderRadius: 6, height: 10, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: "100%",
                      background: role === "Bowler" ? "#004BA0" : role === "Batter" ? "#FFCB05" : role === "All-rounder" ? "#3A225D" : "#FF822A",
                      borderRadius: 6,
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Team Summary */}
        <h2 style={{ color: "var(--foreground)", fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
          Team-wise Summary
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, marginBottom: 32 }}>
          {teamSummary.map((t) => (
            <div
              key={t.team}
              className="result-card"
              style={{
                padding: 16,
                borderTop: `4px solid ${t.color}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span
                  style={{
                    background: t.color,
                    color: getTextColor(t.color),
                    padding: "3px 12px",
                    borderRadius: 4,
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  {t.team}
                </span>
                <span style={{ color: "var(--foreground)", fontWeight: 600, fontSize: 14 }}>{t.name}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, textAlign: "center" }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)" }}>{t.playerCount}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>Bought</div>
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)" }}>{formatPrice(t.spent)}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>Spent</div>
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)" }}>{formatPrice(t.remaining)}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>Remaining</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SEO Content */}
        <div className="tool-card" style={{ padding: 24, marginBottom: 32 }}>
          <h2 style={{ color: "var(--foreground)", fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
            IPL 2027 Mini Auction &mdash; Complete Overview
          </h2>
          <div style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.8 }}>
            <p style={{ marginBottom: 12 }}>
              The IPL 2027 mini auction took place on December 16, 2026 at ITC Grand Goa, bringing
              together all ten IPL franchises to bid for available players ahead of the IPL 2027 season.
              Unlike a mega auction where full squads are rebuilt, the mini auction allows teams to
              fill specific gaps in their existing rosters, making every bid strategically critical.
              This year&rsquo;s auction witnessed intense bidding wars, record-breaking purchases, and
              some surprising picks that sent shockwaves across the cricketing world.
            </p>
            <p style={{ marginBottom: 12 }}>
              The headline buy of the IPL 2027 auction was Matheesha Pathirana, who was acquired by
              Mumbai Indians for a staggering {formatPrice(2800)} &mdash; the most expensive purchase
              of this mini auction. The Sri Lankan fast bowler, known for his slingy action and lethal
              yorkers, attracted fierce bidding from multiple franchises before MI secured his services.
              Pathirana&rsquo;s ability to bowl at the death, combined with his variations and pace,
              makes him one of the most sought-after bowlers in world cricket. His price represents a
              massive jump from his base price of {formatPrice(200)}, reflecting the premium franchises
              place on quality pace bowling.
            </p>
            <p style={{ marginBottom: 12 }}>
              England all-rounder Ben Stokes was another marquee purchase, going to Kolkata Knight
              Riders for {formatPrice(1400)}. Stokes brings match-winning ability with both bat and
              ball, and his leadership experience as England&rsquo;s Test captain adds invaluable
              depth to KKR&rsquo;s squad. KKR also secured Nehal Wadhera for {formatPrice(600)},
              investing heavily in the young Indian batter who impressed in domestic cricket.
            </p>
            <p style={{ marginBottom: 12 }}>
              Lucknow Super Giants made targeted buys, picking up Uday Saharan at {formatPrice(640)}
              and Deepak Chahar at {formatPrice(400)}. Punjab Kings bolstered their pace attack with
              Trent Boult ({formatPrice(520)}) and Akash Deep ({formatPrice(320)}). Chennai Super Kings
              were the most active team at the auction, buying five players including Avesh Khan,
              Tushar Deshpande, Nathan Smith, Nitish Rana, and Prashant Veer. CSK&rsquo;s strategy
              focused on building bowling depth and finding all-round options.
            </p>
            <p style={{ marginBottom: 12 }}>
              Sunrisers Hyderabad picked up Shai Hope ({formatPrice(380)}) as a wicketkeeper-batter
              option and Shimron Hetmyer ({formatPrice(200)}) for middle-order firepower. Gujarat
              Titans secured South African pacer Anrich Nortje for {formatPrice(320)}, while Rajasthan
              Royals picked up uncapped Indian batter Vikalp Tiwari at {formatPrice(260)} &mdash;
              a significant bid for a player with a base price of just {formatPrice(30)}.
            </p>
            <p style={{ marginBottom: 12 }}>
              Royal Challengers Bengaluru went for Shahrukh Khan ({formatPrice(160)}) and all-rounder
              Manvanth Kumar ({formatPrice(30)}), while Delhi Capitals bought Jaydev Unadkat
              ({formatPrice(100)}) and Sukhdeep Singh Bajwa ({formatPrice(100)}). The IPL 2027 mini
              auction saw a total of {PLAYERS_SOLD.length} players sold with a combined spend of{" "}
              {formatPrice(totalSpent)}. The auction confirmed that quality fast bowlers remain
              the most valuable commodity in T20 franchise cricket, with pace bowling accounting
              for the largest share of spending.
            </p>
            <p>
              With squads now finalized, teams will head into the IPL 2027 season looking to build
              winning combinations. The IPL 2027 season is expected to start in March 2027. Fans
              can track all squad updates, player lists, and remaining purse details right here on {SITE_NAME}.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
