"use client";

import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, ReferenceLine, Tooltip, ResponsiveContainer } from "recharts";

const NEXT_MINISTERIAL = new Date("2026-06-01T10:00:00Z");
const NEXT_JMMC = new Date("2026-04-03T10:00:00Z");

const quotaData = [
  { country: "Saudi Arabia", quota: 10.478, actual: 10.450, spareCapacity: 2.55, flag: "🇸🇦" },
  { country: "Russia", quota: 10.478, actual: 10.430, spareCapacity: 0.57, flag: "🇷🇺" },
  { country: "UAE", quota: 3.219, actual: 3.190, spareCapacity: 1.81, flag: "🇦🇪" },
  { country: "Iraq", quota: 4.431, actual: 4.620, spareCapacity: 0.18, flag: "🇮🇶" },
  { country: "Kuwait", quota: 2.676, actual: 2.660, spareCapacity: 0.34, flag: "🇰🇼" },
  { country: "Nigeria", quota: 1.742, actual: 1.580, spareCapacity: 0.16, flag: "🇳🇬" },
  { country: "Algeria", quota: 1.007, actual: 0.980, spareCapacity: 0.07, flag: "🇩🇿" },
  { country: "Kazakhstan", quota: 1.468, actual: 1.590, spareCapacity: 0.21, flag: "🇰🇿" },
  { country: "Angola", quota: 1.280, actual: 1.110, spareCapacity: 0.09, flag: "🇦🇴" },
  { country: "Congo", quota: 0.277, actual: 0.260, spareCapacity: 0.02, flag: "🇨🇬" },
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

// Simulated price action data after OPEC meetings (Brent)
const dec2025Data = [
  { day: -5, price: 76.1 }, { day: -4, price: 75.5 }, { day: -3, price: 75.9 },
  { day: -2, price: 75.2 }, { day: -1, price: 75.6 }, { day: 0, price: 75.6 },
  { day: 1, price: 78.0 }, { day: 2, price: 79.5 }, { day: 3, price: 78.8 },
  { day: 4, price: 78.3 }, { day: 5, price: 78.6 },
];
const dec2025Summary = "Extended voluntary cuts through Q1 2026. Saudi Arabia maintained 1mb/d voluntary reduction. Compliance enforcement for Iraq and Kazakhstan tightened.";
const oct2025Data = [
  { day: -5, price: 73.2 }, { day: -4, price: 73.8 }, { day: -3, price: 73.5 },
  { day: -2, price: 74.2 }, { day: -1, price: 73.9 }, { day: 0, price: 73.9 },
  { day: 1, price: 71.8 }, { day: 2, price: 71.0 }, { day: 3, price: 71.6 },
  { day: 4, price: 72.1 }, { day: 5, price: 71.7 },
];
const oct2025Summary = "Announced phased unwind of 2.2mb/d voluntary cuts starting Jan 2026. Market interpreted as bearish given weak demand outlook from IEA.";
const jun2025Data = [
  { day: -5, price: 78.5 }, { day: -4, price: 78.9 }, { day: -3, price: 78.2 },
  { day: -2, price: 78.7 }, { day: -1, price: 78.4 }, { day: 0, price: 78.4 },
  { day: 1, price: 80.1 }, { day: 2, price: 80.8 }, { day: 3, price: 81.5 },
  { day: 4, price: 80.9 }, { day: 5, price: 81.2 },
];
const jun2025Summary = "Surprise voluntary Saudi cut of 1mb/d effective July. UAE granted baseline increase to 3.65mb/d. Russia pledged export cuts of 500kb/d.";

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

function MiniPriceChart({ data, label, outcome, summary }: { data: { day: number; price: number }[]; label: string; outcome: string; summary: string }) {
  const decisionPrice = data.find(d => d.day === 0)?.price ?? 0;
  const endPrice = data[data.length - 1]?.price ?? 0;
  const change = endPrice - decisionPrice;
  const color = change >= 0 ? "#22c55e" : "#dc2626";

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-3 flex-1 min-w-[180px]">
      <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider mb-0.5">{label}</div>
      <div className="text-[10px] text-[var(--muted-foreground)] mb-2">{outcome}</div>
      <ResponsiveContainer width="100%" height={80}>
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
          <XAxis dataKey="day" hide />
          <YAxis domain={["dataMin - 1", "dataMax + 1"]} hide />
          <ReferenceLine x={0} stroke="#d97706" strokeDasharray="3 3" strokeWidth={1} />
          <Tooltip
            contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", fontSize: "10px", fontFamily: "Share Tech Mono, monospace" }}
            labelFormatter={(v) => `Day ${v > 0 ? "+" : ""}${v}`}
            formatter={(v: number) => [`$${v.toFixed(2)}`, "Brent"]}
          />
          <Line type="monotone" dataKey="price" stroke={color} strokeWidth={1.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <div className="text-right text-[10px] mt-1" style={{ color }}>
        {change >= 0 ? "+" : ""}{change.toFixed(2)} ({((change / decisionPrice) * 100).toFixed(1)}%)
      </div>
      <p className="text-[10px] text-[var(--muted-foreground)] mt-2 leading-relaxed border-t border-[var(--border)]/50 pt-2">
        {summary}
      </p>
    </div>
  );
}

export default function OPECCommand() {
  const ministerial = useCountdown(NEXT_MINISTERIAL);
  const jmmc = useCountdown(NEXT_JMMC);

  return (
    <div className="space-y-6 font-mono text-[var(--foreground)]">
      {/* Historical Impact — moved to top */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Historical Impact — Post-Decision Price Action (Brent)
          </h2>
        </div>
        <div className="p-4 flex flex-col md:flex-row gap-3">
          <MiniPriceChart data={dec2025Data} label="Dec 2025 Meeting" outcome="Extended cuts through Q1 2026" summary={dec2025Summary} />
          <MiniPriceChart data={oct2025Data} label="Oct 2025 Meeting" outcome="Phased unwind plan announced" summary={oct2025Summary} />
          <MiniPriceChart data={jun2025Data} label="Jun 2025 Meeting" outcome="Surprise voluntary Saudi cut" summary={jun2025Summary} />
        </div>
        <div className="px-4 py-2 border-t border-[var(--border)] text-[10px] text-[var(--muted-foreground)]">
          Dashed gold line marks decision day — X-axis: trading days relative to announcement — Price: Brent front-month close
        </div>
      </div>

      {/* Meeting Tracker */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Meeting Tracker — OPEC+ Calendar
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border)]">
          {/* Ministerial Meeting */}
          <div className="bg-[var(--card)] p-4">
            <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider mb-1">
              Next Ministerial Meeting
            </div>
            <div className="text-xs text-[var(--muted-foreground)] mb-3">June 1, 2026 — Vienna, Austria</div>
            <div className="flex items-baseline gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)] tabular-nums">{ministerial.days}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] uppercase">Days</div>
              </div>
              <div className="text-xl text-gray-600">:</div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)] tabular-nums">{String(ministerial.hours).padStart(2, "0")}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] uppercase">Hours</div>
              </div>
              <div className="text-xl text-gray-600">:</div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)] tabular-nums">{String(ministerial.minutes).padStart(2, "0")}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] uppercase">Min</div>
              </div>
            </div>
          </div>
          {/* JMMC */}
          <div className="bg-[var(--card)] p-4">
            <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider mb-1">
              Next JMMC
            </div>
            <div className="text-xs text-[var(--muted-foreground)] mb-3">April 3, 2026 — Video Conference</div>
            <div className="flex items-baseline gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)] tabular-nums">{jmmc.days}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] uppercase">Days</div>
              </div>
              <div className="text-xl text-gray-600">:</div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)] tabular-nums">{String(jmmc.hours).padStart(2, "0")}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] uppercase">Hours</div>
              </div>
              <div className="text-xl text-gray-600">:</div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--gold)] tabular-nums">{String(jmmc.minutes).padStart(2, "0")}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] uppercase">Min</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Production Quotas */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Production Quotas — Compliance Monitor
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] uppercase tracking-wider">
                <th className="px-4 py-2 text-left">Country</th>
                <th className="px-4 py-2 text-right">Quota (mb/d)</th>
                <th className="px-4 py-2 text-right">Actual (mb/d)</th>
                <th className="px-4 py-2 text-right">Spare Cap. (mb/d)</th>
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
                  <tr key={q.country} className="border-b border-[var(--border)]/50 hover:bg-[#111] transition-colors">
                    <td className="px-4 py-2">
                      <span className="mr-2">{q.flag}</span>
                      <span className="text-[var(--foreground)]">{q.country}</span>
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums text-[var(--muted-foreground)]">{q.quota.toFixed(3)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{q.actual.toFixed(3)}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-[var(--gold)]">{q.spareCapacity.toFixed(2)}</td>
                    <td className={`px-4 py-2 text-right tabular-nums font-bold ${complianceColor}`}>
                      {compliance.toFixed(1)}%
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums">
                      <span className={deviation > 0.01 ? "text-red-400" : deviation < -0.01 ? "text-green-400" : "text-[var(--muted-foreground)]"}>
                        {deviation > 0 ? "+" : ""}{(deviation * 1000).toFixed(0)} kb/d
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t border-[var(--border)] text-[10px] text-[var(--muted-foreground)] flex justify-between">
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
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Sentiment Scraper — Delegate Chatter
          </h2>
        </div>
        <div className="divide-y divide-[var(--border)]/50">
          {sentimentFeed.map((item, i) => (
            <div key={i} className="px-4 py-2.5 hover:bg-[#111] transition-colors flex items-start gap-3">
              <div className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                item.sentiment === "bullish" ? "bg-green-500" : item.sentiment === "bearish" ? "bg-red-500" : "bg-[var(--muted-foreground)]"
              }`} />
              <div className="flex-1 min-w-0">
                <div className="text-xs text-[var(--foreground)] leading-relaxed">{item.text}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] text-[var(--muted-foreground)]">{item.time}</span>
                  <span className="text-[10px] text-gray-600">|</span>
                  <span className="text-[10px] text-[var(--gold)]">{item.source}</span>
                  <span className={`text-[10px] uppercase font-bold tracking-wider ml-auto ${
                    item.sentiment === "bullish" ? "text-green-500" : item.sentiment === "bearish" ? "text-red-500" : "text-[var(--muted-foreground)]"
                  }`}>
                    {item.sentiment}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
