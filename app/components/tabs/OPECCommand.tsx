"use client";

import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, ReferenceLine, Tooltip, ResponsiveContainer } from "recharts";

const NEXT_MINISTERIAL = new Date("2026-06-01T10:00:00Z");
const NEXT_JMMC = new Date("2026-04-03T10:00:00Z");

const quotaData = [
  { country: "Saudi Arabia", quota: 10.478, actual: 10.450, flag: "🇸🇦" },
  { country: "Russia", quota: 10.478, actual: 10.430, flag: "🇷🇺" },
  { country: "UAE", quota: 3.219, actual: 3.190, flag: "🇦🇪" },
  { country: "Iraq", quota: 4.431, actual: 4.620, flag: "🇮🇶" },
  { country: "Kuwait", quota: 2.676, actual: 2.660, flag: "🇰🇼" },
  { country: "Nigeria", quota: 1.742, actual: 1.580, flag: "🇳🇬" },
  { country: "Algeria", quota: 1.007, actual: 0.980, flag: "🇩🇿" },
  { country: "Kazakhstan", quota: 1.468, actual: 1.590, flag: "🇰🇿" },
  { country: "Angola", quota: 1.280, actual: 1.110, flag: "🇦🇴" },
  { country: "Congo", quota: 0.277, actual: 0.260, flag: "🇨🇬" },
];

const sentimentFeed = [
  { time: "12 Mar 09:42", source: "OPEC+ delegate", text: "Saudi Arabia unlikely to push for deeper cuts at June meeting", sentiment: "bearish" as const },
  { time: "12 Mar 08:15", source: "Saudi Energy Ministry", text: "Kingdom reaffirms commitment to market stability and balanced supply", sentiment: "neutral" as const },
  { time: "11 Mar 22:30", source: "Anonymous source", text: "Russia seeking quota exemption for condensate volumes starting Q3", sentiment: "bearish" as const },
  { time: "11 Mar 18:05", source: "Iraqi Oil Ministry", text: "Baghdad pledges to compensate for overproduction by June deadline", sentiment: "bullish" as const },
  { time: "11 Mar 14:22", source: "OPEC+ delegate", text: "Consensus building for phased 300kb/d output increase in H2 2026", sentiment: "bearish" as const },
  { time: "11 Mar 11:50", source: "UAE state media", text: "Abu Dhabi capacity expansion to 5mb/d on track for December 2026", sentiment: "bearish" as const },
  { time: "10 Mar 20:14", source: "Kazakhstan Energy Ministry", text: "Tengiz field ramp-up creates temporary compliance challenges", sentiment: "bearish" as const },
  { time: "10 Mar 16:33", source: "OPEC+ delegate", text: "April JMMC expected to be routine — no policy changes anticipated", sentiment: "neutral" as const },
  { time: "10 Mar 09:45", source: "Saudi Energy Ministry", text: "Voluntary cuts of 1mb/d to remain through end of Q2 2026", sentiment: "bullish" as const },
];

// Simulated price action data after OPEC meetings
const dec2025Data = [
  { day: -5, price: 72.3 }, { day: -4, price: 71.8 }, { day: -3, price: 72.1 },
  { day: -2, price: 71.5 }, { day: -1, price: 71.9 }, { day: 0, price: 71.9 },
  { day: 1, price: 74.2 }, { day: 2, price: 75.8 }, { day: 3, price: 75.1 },
  { day: 4, price: 74.6 }, { day: 5, price: 74.9 },
];
const oct2025Data = [
  { day: -5, price: 69.4 }, { day: -4, price: 70.1 }, { day: -3, price: 69.8 },
  { day: -2, price: 70.5 }, { day: -1, price: 70.2 }, { day: 0, price: 70.2 },
  { day: 1, price: 68.1 }, { day: 2, price: 67.3 }, { day: 3, price: 67.9 },
  { day: 4, price: 68.4 }, { day: 5, price: 68.0 },
];
const jun2025Data = [
  { day: -5, price: 74.8 }, { day: -4, price: 75.2 }, { day: -3, price: 74.5 },
  { day: -2, price: 75.0 }, { day: -1, price: 74.7 }, { day: 0, price: 74.7 },
  { day: 1, price: 76.3 }, { day: 2, price: 77.1 }, { day: 3, price: 77.8 },
  { day: 4, price: 77.2 }, { day: 5, price: 77.5 },
];

function useCountdown(target: Date) {
  const [remaining, setRemaining] = useState({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, target.getTime() - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      setRemaining({ days, hours, minutes });
    };
    calc();
    const interval = setInterval(calc, 60000);
    return () => clearInterval(interval);
  }, [target]);

  return remaining;
}

function MiniPriceChart({ data, label, outcome }: { data: { day: number; price: number }[]; label: string; outcome: string }) {
  const decisionPrice = data.find(d => d.day === 0)?.price ?? 0;
  const endPrice = data[data.length - 1]?.price ?? 0;
  const change = endPrice - decisionPrice;
  const color = change >= 0 ? "#22c55e" : "#dc2626";

  return (
    <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-3 flex-1 min-w-[180px]">
      <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">{label}</div>
      <div className="text-[10px] text-gray-400 mb-2">{outcome}</div>
      <ResponsiveContainer width="100%" height={80}>
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
          <XAxis dataKey="day" hide />
          <YAxis domain={["dataMin - 1", "dataMax + 1"]} hide />
          <ReferenceLine x={0} stroke="#d97706" strokeDasharray="3 3" strokeWidth={1} />
          <Tooltip
            contentStyle={{ backgroundColor: "#0a0a0a", border: "1px solid #1e1e1e", fontSize: "10px", fontFamily: "Share Tech Mono, monospace" }}
            labelFormatter={(v) => `Day ${v > 0 ? "+" : ""}${v}`}
            formatter={(v: number) => [`$${v.toFixed(2)}`, "WTI"]}
          />
          <Line type="monotone" dataKey="price" stroke={color} strokeWidth={1.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <div className="text-right text-[10px] mt-1" style={{ color }}>
        {change >= 0 ? "+" : ""}{change.toFixed(2)} ({((change / decisionPrice) * 100).toFixed(1)}%)
      </div>
    </div>
  );
}

export default function OPECCommand() {
  const ministerial = useCountdown(NEXT_MINISTERIAL);
  const jmmc = useCountdown(NEXT_JMMC);

  return (
    <div className="space-y-6 font-mono text-[#e2e8f0]">
      {/* Meeting Tracker */}
      <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1e1e1e]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706]">
            Meeting Tracker — OPEC+ Calendar
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#1e1e1e]">
          {/* Ministerial Meeting */}
          <div className="bg-[#0a0a0a] p-4">
            <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">
              Next Ministerial Meeting
            </div>
            <div className="text-xs text-gray-400 mb-3">June 1, 2026 — Vienna, Austria</div>
            <div className="flex items-baseline gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[#d97706] tabular-nums">{ministerial.days}</div>
                <div className="text-[10px] text-gray-500 uppercase">Days</div>
              </div>
              <div className="text-xl text-gray-600">:</div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#d97706] tabular-nums">{String(ministerial.hours).padStart(2, "0")}</div>
                <div className="text-[10px] text-gray-500 uppercase">Hours</div>
              </div>
              <div className="text-xl text-gray-600">:</div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#d97706] tabular-nums">{String(ministerial.minutes).padStart(2, "0")}</div>
                <div className="text-[10px] text-gray-500 uppercase">Min</div>
              </div>
            </div>
          </div>
          {/* JMMC */}
          <div className="bg-[#0a0a0a] p-4">
            <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">
              Next JMMC
            </div>
            <div className="text-xs text-gray-400 mb-3">April 3, 2026 — Video Conference</div>
            <div className="flex items-baseline gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[#d97706] tabular-nums">{jmmc.days}</div>
                <div className="text-[10px] text-gray-500 uppercase">Days</div>
              </div>
              <div className="text-xl text-gray-600">:</div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#d97706] tabular-nums">{String(jmmc.hours).padStart(2, "0")}</div>
                <div className="text-[10px] text-gray-500 uppercase">Hours</div>
              </div>
              <div className="text-xl text-gray-600">:</div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#d97706] tabular-nums">{String(jmmc.minutes).padStart(2, "0")}</div>
                <div className="text-[10px] text-gray-500 uppercase">Min</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Production Quotas */}
      <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1e1e1e]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706]">
            Production Quotas — Compliance Monitor
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#1e1e1e] text-gray-500 uppercase tracking-wider">
                <th className="px-4 py-2 text-left">Country</th>
                <th className="px-4 py-2 text-right">Quota (mb/d)</th>
                <th className="px-4 py-2 text-right">Actual (mb/d)</th>
                <th className="px-4 py-2 text-right">Compliance</th>
                <th className="px-4 py-2 text-right">Deviation</th>
              </tr>
            </thead>
            <tbody>
              {quotaData.map((q) => {
                const compliance = q.actual <= q.quota
                  ? 100
                  : Math.max(0, ((1 - (q.actual - q.quota) / q.quota) * 100));
                const deviation = q.actual - q.quota;
                const complianceColor =
                  compliance >= 95 ? "text-green-400" : compliance >= 90 ? "text-yellow-400" : "text-red-400";

                return (
                  <tr key={q.country} className="border-b border-[#1e1e1e]/50 hover:bg-[#111] transition-colors">
                    <td className="px-4 py-2">
                      <span className="mr-2">{q.flag}</span>
                      <span className="text-[#e2e8f0]">{q.country}</span>
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums text-gray-400">{q.quota.toFixed(3)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{q.actual.toFixed(3)}</td>
                    <td className={`px-4 py-2 text-right tabular-nums font-bold ${complianceColor}`}>
                      {compliance.toFixed(1)}%
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums">
                      <span className={deviation > 0.01 ? "text-red-400" : deviation < -0.01 ? "text-green-400" : "text-gray-500"}>
                        {deviation > 0 ? "+" : ""}{(deviation * 1000).toFixed(0)} kb/d
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t border-[#1e1e1e] text-[10px] text-gray-500 flex justify-between">
          <span>Source: OPEC Monthly Oil Market Report, Secondary Sources</span>
          <span>
            Over-producing:{" "}
            <span className="text-red-400">
              {quotaData.filter(q => q.actual - q.quota > 0.01).map(q => q.country).join(", ")}
            </span>
          </span>
        </div>
      </div>

      {/* Sentiment Scraper */}
      <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1e1e1e]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706]">
            Sentiment Scraper — Delegate Chatter
          </h2>
        </div>
        <div className="divide-y divide-[#1e1e1e]/50">
          {sentimentFeed.map((item, i) => (
            <div key={i} className="px-4 py-2.5 hover:bg-[#111] transition-colors flex items-start gap-3">
              <div className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                item.sentiment === "bullish" ? "bg-green-500" : item.sentiment === "bearish" ? "bg-red-500" : "bg-gray-500"
              }`} />
              <div className="flex-1 min-w-0">
                <div className="text-xs text-[#e2e8f0] leading-relaxed">{item.text}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-gray-500">{item.time}</span>
                  <span className="text-[10px] text-gray-600">|</span>
                  <span className="text-[10px] text-[#d97706]">{item.source}</span>
                  <span className={`text-[10px] uppercase font-bold tracking-wider ml-auto ${
                    item.sentiment === "bullish" ? "text-green-500" : item.sentiment === "bearish" ? "text-red-500" : "text-gray-500"
                  }`}>
                    {item.sentiment}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Historical Impact */}
      <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1e1e1e]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706]">
            Historical Impact — Post-Decision Price Action (WTI)
          </h2>
        </div>
        <div className="p-4 flex flex-col md:flex-row gap-3">
          <MiniPriceChart data={dec2025Data} label="Dec 2025 Meeting" outcome="Extended cuts through Q1 2026" />
          <MiniPriceChart data={oct2025Data} label="Oct 2025 Meeting" outcome="Phased unwind plan announced" />
          <MiniPriceChart data={jun2025Data} label="Jun 2025 Meeting" outcome="Surprise voluntary Saudi cut" />
        </div>
        <div className="px-4 py-2 border-t border-[#1e1e1e] text-[10px] text-gray-500">
          Dashed gold line marks decision day — X-axis: trading days relative to announcement — Price: WTI front-month close
        </div>
      </div>
    </div>
  );
}
