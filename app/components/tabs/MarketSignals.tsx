"use client";

import React from "react";

/* ------------------------------------------------------------------ */
/*  Types & Data                                                       */
/* ------------------------------------------------------------------ */

interface SignalCard {
  tab: string;
  layer: "FUNDAMENTALS" | "EVENTS";
  direction: "BULLISH" | "BEARISH" | "NEUTRAL";
  summary: string;
  decayTrend: "STRENGTHENING" | "STABLE" | "FADING";
  duration: string;
}

const SIGNAL_CARDS: SignalCard[] = [
  {
    tab: "Supply-Demand",
    layer: "FUNDAMENTALS",
    direction: "BULLISH",
    summary:
      "Global balance +0.5 mb/d surplus narrowing. Stock builds moderating into Q2 as seasonal demand picks up.",
    decayTrend: "STRENGTHENING",
    duration: "6 weeks",
  },
  {
    tab: "OPEC+",
    layer: "FUNDAMENTALS",
    direction: "BEARISH",
    summary:
      "Compliance at 97.2% but potential 500kb/d output hike in Q2 signals bearish supply-side risk.",
    decayTrend: "STABLE",
    duration: "3 weeks",
  },
  {
    tab: "Macro",
    layer: "FUNDAMENTALS",
    direction: "NEUTRAL",
    summary:
      "PMI 51.2 expansion supports demand. Hawkish Fed and strong DXY cap upside. Mixed signals.",
    decayTrend: "FADING",
    duration: "2 weeks",
  },
  {
    tab: "Money Markets",
    layer: "FUNDAMENTALS",
    direction: "BULLISH",
    summary:
      "WTI managed money net longs at 78th percentile \u2014 momentum building but not yet crowded.",
    decayTrend: "STRENGTHENING",
    duration: "4 weeks",
  },
  {
    tab: "News & Intelligence",
    layer: "EVENTS",
    direction: "BULLISH",
    summary:
      "10 bullish / 4 bearish / 4 neutral signals in feed \u2014 net bullish bias from supply disruptions.",
    decayTrend: "STABLE",
    duration: "5 days",
  },
  {
    tab: "Geo-risk",
    layer: "EVENTS",
    direction: "BULLISH",
    summary:
      "Red Sea corridor CRITICAL \u2014 Houthi strikes forcing Cape reroutes. +2-3 day transit delays, +$1-2/bbl freight premium.",
    decayTrend: "STRENGTHENING",
    duration: "11 weeks",
  },
  {
    tab: "Infrastructure",
    layer: "EVENTS",
    direction: "BULLISH",
    summary:
      "2 unplanned outages + 1 force majeure active. Net supply loss estimated at ~180kb/d.",
    decayTrend: "FADING",
    duration: "3 days",
  },
  {
    tab: "Meteorological",
    layer: "EVENTS",
    direction: "BULLISH",
    summary:
      "TS Alicia HIGH IMPACT on GOM platforms. Cold snap NE USA/N. Europe boosting heating demand +300kb/d.",
    decayTrend: "FADING",
    duration: "4 days",
  },
  {
    tab: "Tanker Flows",
    layer: "EVENTS",
    direction: "NEUTRAL",
    summary:
      "AIS tracking shows tanker reroutes around Bab el-Mandeb. No major chokepoint disruptions beyond Red Sea.",
    decayTrend: "STABLE",
    duration: "8 weeks",
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function directionColor(d: "BULLISH" | "BEARISH" | "NEUTRAL"): string {
  if (d === "BULLISH") return "text-[#22c55e]";
  if (d === "BEARISH") return "text-[#dc2626]";
  return "text-[var(--muted-foreground)]";
}

function directionBg(d: "BULLISH" | "BEARISH" | "NEUTRAL"): string {
  if (d === "BULLISH") return "bg-[#22c55e]/10 border-[#22c55e]/30";
  if (d === "BEARISH") return "bg-[#dc2626]/10 border-[#dc2626]/30";
  return "bg-[var(--muted-foreground)]/10 border-[var(--muted-foreground)]/30";
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function MarketSignals() {
  return (
    <div className="font-mono bg-[var(--background)] min-h-screen p-4 md:p-6 space-y-8">
      {/* ============================================================ */}
      {/*  Key Signals Summary                                         */}
      {/* ============================================================ */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          Key Signals Summary
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SIGNAL_CARDS.map((card) => (
            <div
              key={card.tab}
              className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4 flex flex-col gap-3"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-[var(--foreground)] text-sm font-bold">{card.tab}</span>
                <span
                  className={`text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded ${
                    card.layer === "FUNDAMENTALS"
                      ? "bg-[var(--gold)]/15 text-[var(--gold)]"
                      : "bg-blue-500/15 text-blue-400"
                  }`}
                >
                  {card.layer}
                </span>
              </div>

              {/* Direction badge */}
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase px-2 py-1 rounded border ${directionBg(card.direction)} ${directionColor(card.direction)}`}
                >
                  <span>
                    {card.direction === "BULLISH"
                      ? "\u25B2"
                      : card.direction === "BEARISH"
                        ? "\u25BC"
                        : "\u25C6"}
                  </span>
                  {card.direction}
                </span>
              </div>

              {/* Summary */}
              <p className="text-[var(--muted-foreground)] text-xs leading-relaxed">{card.summary}</p>

              {/* Decay Trend & Duration */}
              <div className="flex items-center gap-3 pt-1 border-t border-[var(--border)]/50">
                <span className={`text-[10px] font-bold tracking-wider uppercase ${
                  card.decayTrend === "STRENGTHENING" ? "text-[#22c55e]" :
                  card.decayTrend === "FADING" ? "text-[#dc2626]" :
                  "text-[var(--muted-foreground)]"
                }`}>
                  {card.decayTrend === "STRENGTHENING" ? "\u25B2" : card.decayTrend === "FADING" ? "\u25BC" : "\u25C6"}{" "}
                  {card.decayTrend}
                </span>
                <span className="text-[10px] text-[var(--muted-foreground)]">
                  Duration: <span className="text-[var(--foreground)]">{card.duration}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/*  Net Signal Gauge                                             */}
      {/* ============================================================ */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          Net Signal Assessment
        </h2>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-6">
          {/* Counts */}
          <div className="flex items-center justify-center gap-6 mb-6 text-xs font-bold tracking-wider uppercase">
            <span className="text-[#dc2626]">2 Bearish</span>
            <span className="text-[var(--muted-foreground)]">1 Neutral</span>
            <span className="text-[#22c55e]">6 Bullish</span>
          </div>

          {/* Gauge bar */}
          <div className="relative h-4 rounded-full overflow-hidden"
               style={{
                 background: "linear-gradient(to right, #dc2626, #dc2626 20%, #6b7280 45%, #6b7280 55%, #22c55e 80%, #22c55e)",
               }}
          >
            {/* Marker at ~75% (6 bullish / 8 directional) */}
            <div
              className="absolute top-0 -translate-x-1/2"
              style={{ left: "75%" }}
            >
              <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white" />
              <div className="w-0.5 h-3 bg-white mx-auto" />
            </div>
          </div>

          {/* Labels under gauge */}
          <div className="flex justify-between mt-1 text-[10px] uppercase tracking-wider">
            <span className="text-[#dc2626]">Bearish</span>
            <span className="text-[#22c55e]">Bullish</span>
          </div>

          {/* Net signal text */}
          <div className="text-center mt-6">
            <div className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
              NET SIGNAL: MODERATELY BULLISH
            </div>
            <div className="text-[var(--muted-foreground)] text-xs mt-1">
              6 bullish / 2 bearish / 1 neutral across all sectors
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
