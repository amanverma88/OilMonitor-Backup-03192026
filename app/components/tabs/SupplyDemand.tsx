"use client";

import React from "react";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from "recharts";

// ---------------------------------------------------------------------------
// 1. Global Supply-Demand Balance (monthly, Jan 2025 - Mar 2026)
// ---------------------------------------------------------------------------
const monthlyBalance = [
  { month: "Jan 2025", supply: 102.3, demand: 101.8, balance: 0.5,  stockChange: 15.5 },
  { month: "Feb 2025", supply: 102.1, demand: 101.5, balance: 0.6,  stockChange: 16.8 },
  { month: "Mar 2025", supply: 102.4, demand: 101.9, balance: 0.5,  stockChange: 15.5 },
  { month: "Apr 2025", supply: 102.6, demand: 102.2, balance: 0.4,  stockChange: 12.0 },
  { month: "May 2025", supply: 102.8, demand: 102.7, balance: 0.1,  stockChange: 3.1  },
  { month: "Jun 2025", supply: 102.9, demand: 103.1, balance: -0.2, stockChange: -6.0 },
  { month: "Jul 2025", supply: 103.0, demand: 103.5, balance: -0.5, stockChange: -15.5},
  { month: "Aug 2025", supply: 103.1, demand: 103.7, balance: -0.6, stockChange: -18.6},
  { month: "Sep 2025", supply: 103.2, demand: 103.3, balance: -0.1, stockChange: -3.0 },
  { month: "Oct 2025", supply: 103.4, demand: 103.0, balance: 0.4,  stockChange: 12.4 },
  { month: "Nov 2025", supply: 103.3, demand: 102.8, balance: 0.5,  stockChange: 15.0 },
  { month: "Dec 2025", supply: 103.5, demand: 103.1, balance: 0.4,  stockChange: 12.4 },
  { month: "Jan 2026", supply: 103.6, demand: 102.9, balance: 0.7,  stockChange: 21.7 },
  { month: "Feb 2026", supply: 103.4, demand: 102.7, balance: 0.7,  stockChange: 19.6 },
  { month: "Mar 2026", supply: 103.7, demand: 103.2, balance: 0.5,  stockChange: 15.5 },
];

// ---------------------------------------------------------------------------
// 2. Inventory Levels by Region
// ---------------------------------------------------------------------------
const inventoryRegions = [
  { region: "OECD Americas",      level: 1482, daysCover: 58.3, vsAvg: -32  },
  { region: "OECD Europe",        level: 1095, daysCover: 61.7, vsAvg: -18  },
  { region: "OECD Asia-Pacific",  level: 498,  daysCover: 45.2, vsAvg: 12   },
  { region: "Non-OECD",           level: 2340, daysCover: 52.8, vsAvg: 47   },
];

// ---------------------------------------------------------------------------
// 3. Supply Breakdown (quarterly stacked bar)
// ---------------------------------------------------------------------------
const supplyBreakdown = [
  { quarter: "Q1 2025", opec: 34.2, nonOpec: 52.8, nglCondensate: 15.3 },
  { quarter: "Q2 2025", opec: 34.5, nonOpec: 53.0, nglCondensate: 15.4 },
  { quarter: "Q3 2025", opec: 34.8, nonOpec: 53.2, nglCondensate: 15.5 },
  { quarter: "Q4 2025", opec: 35.0, nonOpec: 53.4, nglCondensate: 15.5 },
  { quarter: "Q1 2026", opec: 35.1, nonOpec: 53.5, nglCondensate: 15.6 },
];

// ---------------------------------------------------------------------------
// 4. Demand by Region (quarterly stacked area)
// ---------------------------------------------------------------------------
const demandByRegion = [
  { quarter: "Q1 2025", oecd: 46.2, nonOecd: 55.6 },
  { quarter: "Q2 2025", oecd: 46.5, nonOecd: 56.2 },
  { quarter: "Q3 2025", oecd: 47.0, nonOecd: 56.5 },
  { quarter: "Q4 2025", oecd: 46.8, nonOecd: 56.3 },
  { quarter: "Q1 2026", oecd: 46.6, nonOecd: 56.3 },
];

// ---------------------------------------------------------------------------
// 5. Forecast Table (next 3 quarters)
// ---------------------------------------------------------------------------
const forecastData = [
  { quarter: "Q2 2026", supply: 103.9, demand: 103.6, balance: 0.3  },
  { quarter: "Q3 2026", supply: 104.2, demand: 104.1, balance: 0.1  },
  { quarter: "Q4 2026", supply: 104.0, demand: 103.7, balance: 0.3  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function balanceColor(v: number) {
  return v >= 0 ? "text-[#22c55e]" : "text-[#dc2626]";
}

const darkTooltipStyle = {
  contentStyle: {
    backgroundColor: "#0a0a0a",
    border: "1px solid #1e1e1e",
    borderRadius: 6,
    color: "#e2e8f0",
    fontSize: 12,
  },
  itemStyle: { color: "#e2e8f0" },
  labelStyle: { color: "#d97706", fontWeight: 700 },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function SupplyDemand() {
  return (
    <div className="font-mono min-h-screen bg-[#050505] text-[#e2e8f0] p-6 space-y-8">
      {/* Page title */}
      <h1 className="text-sm font-bold tracking-wider uppercase text-[#d97706]">
        Monthly Supply-Demand
      </h1>

      {/* ----------------------------------------------------------------- */}
      {/* 1. Global Supply-Demand Balance Table                              */}
      {/* ----------------------------------------------------------------- */}
      <section className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Global Supply-Demand Balance
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#1e1e1e] text-gray-500">
                <th className="text-left py-2 pr-4">Month</th>
                <th className="text-right py-2 px-4">World Supply (mb/d)</th>
                <th className="text-right py-2 px-4">World Demand (mb/d)</th>
                <th className="text-right py-2 px-4">Balance (mb/d)</th>
                <th className="text-right py-2 pl-4">Implied Stock Change (mb)</th>
              </tr>
            </thead>
            <tbody>
              {monthlyBalance.map((row) => (
                <tr
                  key={row.month}
                  className="border-b border-[#1e1e1e]/50 hover:bg-[#111]"
                >
                  <td className="py-2 pr-4 text-gray-400">{row.month}</td>
                  <td className="text-right py-2 px-4">{row.supply.toFixed(1)}</td>
                  <td className="text-right py-2 px-4">{row.demand.toFixed(1)}</td>
                  <td className={`text-right py-2 px-4 ${balanceColor(row.balance)}`}>
                    {row.balance > 0 ? "+" : ""}
                    {row.balance.toFixed(1)}
                  </td>
                  <td className={`text-right py-2 pl-4 ${balanceColor(row.stockChange)}`}>
                    {row.stockChange > 0 ? "+" : ""}
                    {row.stockChange.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* 2. Inventory Levels by Region                                      */}
      {/* ----------------------------------------------------------------- */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Inventory Levels by Region
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {inventoryRegions.map((r) => (
            <div
              key={r.region}
              className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-5 space-y-3"
            >
              <h3 className="text-xs font-bold tracking-wider uppercase text-gray-500">
                {r.region}
              </h3>
              <p className="text-2xl font-bold text-[#e2e8f0]">
                {r.level.toLocaleString()}{" "}
                <span className="text-xs text-gray-500">mb</span>
              </p>
              <p className="text-xs text-gray-400">
                Days of forward cover:{" "}
                <span className="text-[#e2e8f0]">{r.daysCover}</span>
              </p>
              <p className="text-xs text-gray-400">
                vs 5-yr avg:{" "}
                <span className={balanceColor(r.vsAvg)}>
                  {r.vsAvg > 0 ? "+" : ""}
                  {r.vsAvg} mb
                </span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* 3. Supply Breakdown Chart (stacked bar)                            */}
      {/* ----------------------------------------------------------------- */}
      <section className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Supply Breakdown by Quarter
        </h2>
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={supplyBreakdown}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
            <XAxis
              dataKey="quarter"
              tick={{ fill: "#6b7280", fontSize: 11 }}
              axisLine={{ stroke: "#1e1e1e" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 11 }}
              axisLine={{ stroke: "#1e1e1e" }}
              tickLine={false}
              domain={[0, 110]}
              label={{
                value: "mb/d",
                angle: -90,
                position: "insideLeft",
                fill: "#6b7280",
                fontSize: 11,
              }}
            />
            <Tooltip
              contentStyle={darkTooltipStyle.contentStyle}
              itemStyle={darkTooltipStyle.itemStyle}
              labelStyle={darkTooltipStyle.labelStyle}
            />
            <Legend
              wrapperStyle={{ fontSize: 11, color: "#e2e8f0" }}
            />
            <Bar dataKey="opec" name="OPEC" stackId="a" fill="#d97706" />
            <Bar dataKey="nonOpec" name="Non-OPEC" stackId="a" fill="#2563eb" />
            <Bar
              dataKey="nglCondensate"
              name="NGL / Condensate"
              stackId="a"
              fill="#16a34a"
            />
          </BarChart>
        </ResponsiveContainer>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* 4. Demand by Region Area Chart                                     */}
      {/* ----------------------------------------------------------------- */}
      <section className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Demand by Region (Quarterly)
        </h2>
        <ResponsiveContainer width="100%" height={340}>
          <AreaChart data={demandByRegion}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
            <XAxis
              dataKey="quarter"
              tick={{ fill: "#6b7280", fontSize: 11 }}
              axisLine={{ stroke: "#1e1e1e" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 11 }}
              axisLine={{ stroke: "#1e1e1e" }}
              tickLine={false}
              domain={[0, 110]}
              label={{
                value: "mb/d",
                angle: -90,
                position: "insideLeft",
                fill: "#6b7280",
                fontSize: 11,
              }}
            />
            <Tooltip
              contentStyle={darkTooltipStyle.contentStyle}
              itemStyle={darkTooltipStyle.itemStyle}
              labelStyle={darkTooltipStyle.labelStyle}
            />
            <Legend
              wrapperStyle={{ fontSize: 11, color: "#e2e8f0" }}
            />
            <Area
              type="monotone"
              dataKey="nonOecd"
              name="Non-OECD"
              stackId="1"
              stroke="#d97706"
              fill="#d97706"
              fillOpacity={0.3}
            />
            <Area
              type="monotone"
              dataKey="oecd"
              name="OECD"
              stackId="1"
              stroke="#2563eb"
              fill="#2563eb"
              fillOpacity={0.3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* 5. Forecast Table                                                  */}
      {/* ----------------------------------------------------------------- */}
      <section className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-5">
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          EIA STEO Forecast
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#1e1e1e] text-gray-500">
                <th className="text-left py-2 pr-4">Quarter</th>
                <th className="text-right py-2 px-4">World Supply (mb/d)</th>
                <th className="text-right py-2 px-4">World Demand (mb/d)</th>
                <th className="text-right py-2 pl-4">Balance (mb/d)</th>
              </tr>
            </thead>
            <tbody>
              {forecastData.map((row) => (
                <tr
                  key={row.quarter}
                  className="border-b border-[#1e1e1e]/50 hover:bg-[#111]"
                >
                  <td className="py-2 pr-4 text-gray-400">{row.quarter}</td>
                  <td className="text-right py-2 px-4">{row.supply.toFixed(1)}</td>
                  <td className="text-right py-2 px-4">{row.demand.toFixed(1)}</td>
                  <td className={`text-right py-2 pl-4 ${balanceColor(row.balance)}`}>
                    {row.balance > 0 ? "+" : ""}
                    {row.balance.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* Footer                                                             */}
      {/* ----------------------------------------------------------------- */}
      <footer className="text-center text-xs text-gray-500 pt-4 pb-8">
        Source: EIA Short-Term Energy Outlook (STEO) — March 2026
      </footer>
    </div>
  );
}
