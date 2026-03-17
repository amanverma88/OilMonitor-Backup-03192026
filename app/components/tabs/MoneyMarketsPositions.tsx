"use client";

import React, { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

// --- COT Summary Data ---
const cotSummaryData = [
  { contract: "WTI Crude", longK: 322, shortK: 181, netK: 141, weeklyChangeK: 12, trend: "up" as const },
  { contract: "Brent Crude", longK: 278, shortK: 154, netK: 124, weeklyChangeK: 8, trend: "up" as const },
  { contract: "RBOB Gasoline", longK: 89, shortK: 42, netK: 47, weeklyChangeK: -3, trend: "down" as const },
  { contract: "Heating Oil", longK: 54, shortK: 38, netK: 16, weeklyChangeK: 2, trend: "flat" as const },
  { contract: "Natural Gas", longK: 112, shortK: 198, netK: -86, weeklyChangeK: -14, trend: "down" as const },
  { contract: "ICE Gasoil", longK: 67, shortK: 45, netK: 22, weeklyChangeK: 5, trend: "up" as const },
];

// --- Weekly Positioning History — Long / Short / Net per contract (24 weeks) ---
interface WeeklyPositionRow {
  week: string;
  long: number;
  short: number;
  net: number;
}

const wtiWeeklyHistory: WeeklyPositionRow[] = [
  { week: "Sep 29", long: 245, short: -170, net: 75 },
  { week: "Oct 06", long: 252, short: -168, net: 84 },
  { week: "Oct 13", long: 248, short: -175, net: 73 },
  { week: "Oct 20", long: 260, short: -172, net: 88 },
  { week: "Oct 27", long: 255, short: -178, net: 77 },
  { week: "Nov 03", long: 262, short: -165, net: 97 },
  { week: "Nov 10", long: 258, short: -170, net: 88 },
  { week: "Nov 17", long: 270, short: -162, net: 108 },
  { week: "Nov 24", long: 265, short: -168, net: 97 },
  { week: "Dec 01", long: 272, short: -160, net: 112 },
  { week: "Dec 08", long: 268, short: -165, net: 103 },
  { week: "Dec 16", long: 275, short: -177, net: 98 },
  { week: "Dec 23", long: 280, short: -175, net: 105 },
  { week: "Dec 30", long: 285, short: -175, net: 110 },
  { week: "Jan 06", long: 278, short: -176, net: 102 },
  { week: "Jan 13", long: 290, short: -175, net: 115 },
  { week: "Jan 20", long: 295, short: -175, net: 120 },
  { week: "Jan 27", long: 293, short: -175, net: 118 },
  { week: "Feb 03", long: 300, short: -175, net: 125 },
  { week: "Feb 10", long: 305, short: -175, net: 130 },
  { week: "Feb 17", long: 303, short: -175, net: 128 },
  { week: "Feb 24", long: 304, short: -175, net: 129 },
  { week: "Mar 03", long: 310, short: -176, net: 134 },
  { week: "Mar 10", long: 322, short: -181, net: 141 },
];

const brentWeeklyHistory: WeeklyPositionRow[] = [
  { week: "Sep 29", long: 200, short: -140, net: 60 },
  { week: "Oct 06", long: 205, short: -138, net: 67 },
  { week: "Oct 13", long: 202, short: -142, net: 60 },
  { week: "Oct 20", long: 210, short: -140, net: 70 },
  { week: "Oct 27", long: 208, short: -145, net: 63 },
  { week: "Nov 03", long: 215, short: -138, net: 77 },
  { week: "Nov 10", long: 212, short: -140, net: 72 },
  { week: "Nov 17", long: 220, short: -135, net: 85 },
  { week: "Nov 24", long: 218, short: -138, net: 80 },
  { week: "Dec 01", long: 225, short: -132, net: 93 },
  { week: "Dec 08", long: 222, short: -135, net: 87 },
  { week: "Dec 16", long: 228, short: -140, net: 88 },
  { week: "Dec 23", long: 231, short: -140, net: 91 },
  { week: "Dec 30", long: 235, short: -140, net: 95 },
  { week: "Jan 06", long: 240, short: -140, net: 100 },
  { week: "Jan 13", long: 244, short: -140, net: 104 },
  { week: "Jan 20", long: 248, short: -140, net: 108 },
  { week: "Jan 27", long: 252, short: -140, net: 112 },
  { week: "Feb 03", long: 250, short: -140, net: 110 },
  { week: "Feb 10", long: 255, short: -140, net: 115 },
  { week: "Feb 17", long: 258, short: -140, net: 118 },
  { week: "Feb 24", long: 256, short: -140, net: 116 },
  { week: "Mar 03", long: 260, short: -142, net: 118 },
  { week: "Mar 10", long: 278, short: -154, net: 124 },
];

const WEEK_OPTIONS = [4, 8, 12, 16, 20, 24] as const;

// --- Speculative vs Commercial Breakdown ---
const specCommercialData = [
  { contract: "WTI", prodLong: 410, prodShort: 520, mmLong: 322, mmShort: 181 },
  { contract: "Brent", prodLong: 355, prodShort: 460, mmLong: 278, mmShort: 154 },
  { contract: "RBOB", prodLong: 120, prodShort: 155, mmLong: 89, mmShort: 42 },
  { contract: "HO", prodLong: 95, prodShort: 110, mmLong: 54, mmShort: 38 },
  { contract: "NatGas", prodLong: 290, prodShort: 210, mmLong: 112, mmShort: 198 },
  { contract: "Gasoil", prodLong: 85, prodShort: 102, mmLong: 67, mmShort: 45 },
];

// --- Long/Short/Net Position Chart Data ---
const longShortNetData = [
  { contract: "WTI", long: 322, short: -181, net: 141 },
  { contract: "Brent", long: 278, short: -154, net: 124 },
  { contract: "RBOB", long: 89, short: -42, net: 47 },
  { contract: "HO", long: 54, short: -38, net: 16 },
  { contract: "NatGas", long: 112, short: -198, net: -86 },
  { contract: "Gasoil", long: 67, short: -45, net: 22 },
];

// --- Positioning Trend Cards ---
const positioningCards = [
  { name: "WTI Crude", net: 141, percentile: 78, weekChange: 12 },
  { name: "Brent Crude", net: 124, percentile: 72, weekChange: 8 },
  { name: "RBOB Gasoline", net: 47, percentile: 55, weekChange: -3 },
  { name: "Heating Oil", net: 16, percentile: 40, weekChange: 2 },
  { name: "Natural Gas", net: -86, percentile: 12, weekChange: -14 },
  { name: "ICE Gasoil", net: 22, percentile: 48, weekChange: 5 },
];

// --- Intelligence Blurbs ---
const intelligenceBlurbs = [
  "Managed money net longs in WTI at 78th percentile \u2014 momentum building but not yet crowded. Watch for profit-taking above $82.",
  "Natural gas specs remain heavily short at the 12th percentile. A cold snap or supply disruption could trigger a violent short squeeze. Risk/reward favors caution on new shorts.",
  "Brent-WTI managed money spread widening for a 4th consecutive week. Speculative flows favor Brent on tighter North Sea fundamentals and Asian demand pull.",
];

function getSignal(percentile: number): { text: string; color: string } {
  if (percentile >= 85) return { text: "EXTREMELY LONG", color: "text-[#22c55e]" };
  if (percentile >= 65) return { text: "LONG", color: "text-[#4ade80]" };
  if (percentile >= 35) return { text: "NEUTRAL", color: "text-[var(--muted-foreground)]" };
  if (percentile >= 15) return { text: "SHORT", color: "text-orange-400" };
  return { text: "EXTREMELY SHORT", color: "text-[#dc2626]" };
}

function getTrendArrow(trend: "up" | "down" | "flat"): string {
  if (trend === "up") return "\u2191 Rising";
  if (trend === "down") return "\u2193 Falling";
  return "\u2192 Flat";
}

function getTrendColor(trend: "up" | "down" | "flat"): string {
  if (trend === "up") return "text-[#22c55e]";
  if (trend === "down") return "text-[#dc2626]";
  return "text-[var(--muted-foreground)]";
}

const darkTooltipStyle = {
  contentStyle: {
    backgroundColor: "var(--card)",
    border: "1px solid var(--border)",
    borderRadius: "6px",
    color: "var(--foreground)",
    fontSize: "12px",
  },
  labelStyle: { color: "var(--gold)" },
  itemStyle: { color: "var(--foreground)" },
};

export default function MoneyMarketsPositions() {
  const [selectedContract, setSelectedContract] = useState<"WTI" | "Brent">("WTI");
  const [numWeeks, setNumWeeks] = useState<number>(12);

  const rawHistory = selectedContract === "WTI" ? wtiWeeklyHistory : brentWeeklyHistory;
  const chartHistory = rawHistory.slice(-numWeeks);

  return (
    <div className="font-mono min-h-screen bg-[var(--background)] text-[var(--foreground)] p-6 space-y-8">
      {/* ===== Local States — Money Manager Behaviour ===== */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          Local States &mdash; Money Manager Behaviour
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-5 space-y-2">
            <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider">Overall Positioning</div>
            <div className="text-xl font-bold text-[#22c55e]">NET LONG</div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#22c55e]">&#9650; Strengthening 4 weeks</span>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
              Managed money adding to WTI and Brent longs. Positioning not yet crowded — 78th percentile vs 5-year history.
            </p>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-5 space-y-2">
            <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider">Flow Direction</div>
            <div className="text-xl font-bold text-[var(--gold)]">RISK-ON</div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#22c55e]">+12k WTI | +8k Brent w/w</span>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
              Speculative inflows concentrated in crude over products. NatGas remains heavily shorted at 12th percentile.
            </p>
          </div>
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-5 space-y-2">
            <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider">Crowding Risk</div>
            <div className="text-xl font-bold text-[var(--foreground)]">MODERATE</div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--gold)]/10 text-[var(--gold)] font-bold">WATCH LEVEL</span>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)] leading-relaxed">
              Above 85th percentile triggers crowded-long signal. Current WTI at 78th — room to build but watch for reversal signals above $82.
            </p>
          </div>
        </div>
      </section>

      {/* ===== Intelligence Summary ===== */}
      <section className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          Intelligence Summary
        </h2>
        <div className="space-y-3">
          {intelligenceBlurbs.map((blurb, i) => (
            <div key={i} className="flex gap-3 text-sm leading-relaxed">
              <span className="text-[var(--gold)] mt-0.5 shrink-0">&bull;</span>
              <p className="text-[var(--muted-foreground)]">{blurb}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Net Positioning History — Long / Short / Net ===== */}
      <section className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Net Positioning History &mdash; Long / Short / Net
          </h2>
          <div className="flex items-center gap-3">
            {/* Contract selector */}
            <div className="flex rounded overflow-hidden border border-[var(--border)]">
              {(["WTI", "Brent"] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedContract(c)}
                  className={`px-3 py-1.5 text-[10px] font-bold tracking-wider uppercase transition-colors ${
                    selectedContract === c
                      ? "bg-[var(--gold)] text-[var(--background)]"
                      : "bg-[var(--background)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            {/* Week duration selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-[var(--muted-foreground)] tracking-wider uppercase">Last</span>
              <select
                value={numWeeks}
                onChange={(e) => setNumWeeks(Number(e.target.value))}
                className="bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] text-[10px] tracking-wider rounded px-2 py-1.5 font-bold"
              >
                {WEEK_OPTIONS.map((w) => (
                  <option key={w} value={w}>{w}W</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={380}>
          <ComposedChart data={chartHistory} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="week" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} stroke="var(--border)" />
            <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} stroke="var(--border)" unit="k" />
            <Tooltip
              contentStyle={darkTooltipStyle.contentStyle}
              labelStyle={darkTooltipStyle.labelStyle}
              itemStyle={darkTooltipStyle.itemStyle}
            />
            <Legend wrapperStyle={{ color: "var(--foreground)", fontSize: 12 }} />
            <ReferenceLine y={0} stroke="var(--muted-foreground)" strokeWidth={1} />
            <Bar dataKey="long" name="Long" fill="#22c55e" radius={[2, 2, 0, 0]} />
            <Bar dataKey="short" name="Short" fill="#dc2626" radius={[0, 0, 2, 2]} />
            <Line type="monotone" dataKey="net" name="Net Position" stroke="#d97706" strokeWidth={2.5} dot={{ fill: "#d97706", r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>
        <div className="text-[10px] text-[var(--muted-foreground)] mt-2 text-center">
          {selectedContract} Managed Money — {numWeeks}-week history | Bars: long (positive) / short (negative) | Line: net position
        </div>
      </section>

      {/* ===== COT Summary Table ===== */}
      <section className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          COT Summary &mdash; Managed Money Positions
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] text-xs uppercase tracking-wider">
                <th className="text-left py-2 pr-4">Contract</th>
                <th className="text-right py-2 px-3">Long (k)</th>
                <th className="text-right py-2 px-3">Short (k)</th>
                <th className="text-right py-2 px-3">Net (k)</th>
                <th className="text-right py-2 px-3">Wkly Chg (k)</th>
                <th className="text-right py-2 pl-3">4-Week Trend</th>
              </tr>
            </thead>
            <tbody>
              {cotSummaryData.map((row) => (
                <tr key={row.contract} className="border-b border-[var(--border)]/50 hover:bg-[#111]">
                  <td className="py-2.5 pr-4 text-[var(--foreground)] font-medium">{row.contract}</td>
                  <td className="text-right py-2.5 px-3 text-[#22c55e]">{row.longK.toLocaleString()}</td>
                  <td className="text-right py-2.5 px-3 text-[#dc2626]">{row.shortK.toLocaleString()}</td>
                  <td className={`text-right py-2.5 px-3 font-bold ${row.netK >= 0 ? "text-[#22c55e]" : "text-[#dc2626]"}`}>
                    {row.netK >= 0 ? "+" : ""}{row.netK.toLocaleString()}
                  </td>
                  <td className={`text-right py-2.5 px-3 ${row.weeklyChangeK >= 0 ? "text-[#22c55e]" : "text-[#dc2626]"}`}>
                    {row.weeklyChangeK >= 0 ? "+" : ""}{row.weeklyChangeK}
                  </td>
                  <td className={`text-right py-2.5 pl-3 ${getTrendColor(row.trend)}`}>
                    {getTrendArrow(row.trend)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===== Positioning Trend Cards ===== */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          Positioning Trend Cards
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {positioningCards.map((card) => {
            const signal = getSignal(card.percentile);
            return (
              <div
                key={card.name}
                className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[var(--foreground)] font-medium text-sm">{card.name}</span>
                  <span className={`text-xs font-bold ${signal.color}`}>{signal.text}</span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span
                    className={`text-2xl font-bold ${card.net >= 0 ? "text-[#22c55e]" : "text-[#dc2626]"}`}
                  >
                    {card.net >= 0 ? "+" : ""}{card.net}k
                  </span>
                  <span
                    className={`text-xs ${card.weekChange >= 0 ? "text-[#22c55e]" : "text-[#dc2626]"}`}
                  >
                    {card.weekChange >= 0 ? "\u2191" : "\u2193"} {card.weekChange >= 0 ? "+" : ""}{card.weekChange}k w/w
                  </span>
                </div>

                {/* Percentile bar */}
                <div>
                  <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] mb-1">
                    <span>Percentile Rank</span>
                    <span className="text-[var(--muted-foreground)]">{card.percentile}th</span>
                  </div>
                  <div className="w-full h-2 bg-[var(--border)] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${card.percentile}%`,
                        backgroundColor:
                          card.percentile >= 85
                            ? "#22c55e"
                            : card.percentile >= 65
                            ? "#4ade80"
                            : card.percentile >= 35
                            ? "var(--muted-foreground)"
                            : card.percentile >= 15
                            ? "#f97316"
                            : "#dc2626",
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="text-center text-xs text-[var(--muted-foreground)] pt-2 pb-4">
        Source: CFTC Commitments of Traders &mdash; Report Date: Mar 10, 2026
      </footer>
    </div>
  );
}
