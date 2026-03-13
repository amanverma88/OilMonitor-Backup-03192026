"use client";

import React from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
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

// --- Net Positioning History (12 weeks) ---
const netPositionHistory = [
  { week: "Dec 16", wti: 98, brent: 88 },
  { week: "Dec 23", wti: 105, brent: 91 },
  { week: "Dec 30", wti: 110, brent: 95 },
  { week: "Jan 06", wti: 102, brent: 100 },
  { week: "Jan 13", wti: 115, brent: 104 },
  { week: "Jan 20", wti: 120, brent: 108 },
  { week: "Jan 27", wti: 118, brent: 112 },
  { week: "Feb 03", wti: 125, brent: 110 },
  { week: "Feb 10", wti: 130, brent: 115 },
  { week: "Feb 17", wti: 128, brent: 118 },
  { week: "Feb 24", wti: 129, brent: 116 },
  { week: "Mar 03", wti: 141, brent: 124 },
];

// --- Speculative vs Commercial Breakdown ---
const specCommercialData = [
  { contract: "WTI", prodLong: 410, prodShort: 520, mmLong: 322, mmShort: 181 },
  { contract: "Brent", prodLong: 355, prodShort: 460, mmLong: 278, mmShort: 154 },
  { contract: "RBOB", prodLong: 120, prodShort: 155, mmLong: 89, mmShort: 42 },
  { contract: "HO", prodLong: 95, prodShort: 110, mmLong: 54, mmShort: 38 },
  { contract: "NatGas", prodLong: 290, prodShort: 210, mmLong: 112, mmShort: 198 },
  { contract: "Gasoil", prodLong: 85, prodShort: 102, mmLong: 67, mmShort: 45 },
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
  if (percentile >= 35) return { text: "NEUTRAL", color: "text-gray-400" };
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
  return "text-gray-400";
}

const darkTooltipStyle = {
  contentStyle: {
    backgroundColor: "#0a0a0a",
    border: "1px solid #1e1e1e",
    borderRadius: "6px",
    color: "#e2e8f0",
    fontSize: "12px",
  },
  labelStyle: { color: "#d97706" },
  itemStyle: { color: "#e2e8f0" },
};

export default function MoneyMarketsPositions() {
  return (
    <div className="font-mono min-h-screen bg-[#050505] text-[#e2e8f0] p-6 space-y-8">
      {/* ===== 1. COT Summary Table ===== */}
      <section className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          COT Summary &mdash; Managed Money Positions
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#1e1e1e] text-gray-500 text-xs uppercase tracking-wider">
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
                <tr key={row.contract} className="border-b border-[#1e1e1e]/50 hover:bg-[#111]">
                  <td className="py-2.5 pr-4 text-[#e2e8f0] font-medium">{row.contract}</td>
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

      {/* ===== 2. Net Positioning History Chart ===== */}
      <section className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Net Positioning History &mdash; 12 Weeks
        </h2>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={netPositionHistory} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="wtiGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="brentGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
            <XAxis dataKey="week" tick={{ fill: "#6b7280", fontSize: 11 }} stroke="#1e1e1e" />
            <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} stroke="#1e1e1e" unit="k" />
            <Tooltip
              contentStyle={darkTooltipStyle.contentStyle}
              labelStyle={darkTooltipStyle.labelStyle}
              itemStyle={darkTooltipStyle.itemStyle}
            />
            <Legend wrapperStyle={{ color: "#e2e8f0", fontSize: 12 }} />
            <Area
              type="monotone"
              dataKey="wti"
              name="WTI Net MM"
              stroke="#22c55e"
              fill="url(#wtiGradient)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="brent"
              name="Brent Net MM"
              stroke="#3b82f6"
              fill="url(#brentGradient)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </section>

      {/* ===== 3. Speculative vs Commercial Breakdown ===== */}
      <section className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Speculative vs Commercial Breakdown
        </h2>
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={specCommercialData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
            <XAxis dataKey="contract" tick={{ fill: "#6b7280", fontSize: 11 }} stroke="#1e1e1e" />
            <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} stroke="#1e1e1e" unit="k" />
            <Tooltip
              contentStyle={darkTooltipStyle.contentStyle}
              labelStyle={darkTooltipStyle.labelStyle}
              itemStyle={darkTooltipStyle.itemStyle}
            />
            <Legend wrapperStyle={{ color: "#e2e8f0", fontSize: 12 }} />
            <Bar dataKey="prodLong" name="Producer Long" fill="#6366f1" radius={[2, 2, 0, 0]} />
            <Bar dataKey="prodShort" name="Producer Short" fill="#a78bfa" radius={[2, 2, 0, 0]} />
            <Bar dataKey="mmLong" name="Managed Money Long" fill="#22c55e" radius={[2, 2, 0, 0]} />
            <Bar dataKey="mmShort" name="Managed Money Short" fill="#dc2626" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      {/* ===== 4. Positioning Trend Cards ===== */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Positioning Trend Cards
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {positioningCards.map((card) => {
            const signal = getSignal(card.percentile);
            return (
              <div
                key={card.name}
                className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[#e2e8f0] font-medium text-sm">{card.name}</span>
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
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>Percentile Rank</span>
                    <span className="text-gray-400">{card.percentile}th</span>
                  </div>
                  <div className="w-full h-2 bg-[#1e1e1e] rounded-full overflow-hidden">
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
                            ? "#6b7280"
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

      {/* ===== 5. Intelligence Summary ===== */}
      <section className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Intelligence Summary
        </h2>
        <div className="space-y-3">
          {intelligenceBlurbs.map((blurb, i) => (
            <div key={i} className="flex gap-3 text-sm leading-relaxed">
              <span className="text-[#d97706] mt-0.5 shrink-0">&bull;</span>
              <p className="text-gray-400">{blurb}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="text-center text-xs text-gray-500 pt-2 pb-4">
        Source: CFTC Commitments of Traders &mdash; Report Date: Mar 10, 2026
      </footer>
    </div>
  );
}
