"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  AreaChart,
  Area,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  CartesianGrid,
} from "recharts";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface PriceItem {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  unit: string;
  sparkline: number[];
}

interface PricesResponse {
  prices: PriceItem[];
  error: string | null;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const TICKERS_ORDER = ["CL", "CO", "DXY", "TNX"] as const;

interface IndicatorCard {
  id: string;
  label: string;
  value: string;
  change: string;
  changeColor: string;
}

const EXTRA_INDICATORS: IndicatorCard[] = [
  {
    id: "positions",
    label: "MM Net Long Chg (WTI)",
    value: "+12k contracts",
    change: "+9.3% w/w",
    changeColor: "text-[#22c55e]",
  },
  {
    id: "eia-inventory",
    label: "EIA Crude Inventory Chg",
    value: "-3.2 mb",
    change: "vs +0.8 mb prior",
    changeColor: "text-[#22c55e]",
  },
];

interface EventItem {
  day: number;
  label: string;
  shortLabel: string;
  bullish: boolean;
  source: string;
  url: string;
  timestamp: string;
  region: string;
  stateType: "GEOPOLITICAL" | "SUPPLY" | "DEMAND" | "MACRO" | "INVENTORY" | "WEATHER";
}

const EVENTS: EventItem[] = [
  { day: 0, label: "Houthi missile strike on tanker MV Dorado", shortLabel: "Houthi strike", bullish: true, source: "Reuters", url: "https://www.reuters.com/world/middle-east/houthis-say-they-targeted-ship-red-sea-with-ballistic-missiles-2025-03-10/", timestamp: "Mar 10 06:30 UTC", region: "Middle East", stateType: "GEOPOLITICAL" },
  { day: 0, label: "Iran sanctions waiver expiry — oil exports at risk", shortLabel: "Iran sanctions", bullish: true, source: "US Treasury", url: "#", timestamp: "Mar 10 14:00 UTC", region: "Middle East", stateType: "GEOPOLITICAL" },
  { day: 1, label: "OPEC+ signals 500kb/d output hike in April", shortLabel: "OPEC+ hike", bullish: false, source: "Reuters", url: "https://www.reuters.com/business/energy/opec-agrees-increase-output-april-delegates-say-2025-03-03/", timestamp: "Mar 11 10:15 UTC", region: "Global", stateType: "SUPPLY" },
  { day: 2, label: "Shell declares Niger Delta force majeure", shortLabel: "Shell FM", bullish: true, source: "Reuters", url: "https://www.reuters.com/business/energy/shell-declares-force-majeure-nigeria-bonny-light-crude-2025-03-07/", timestamp: "Mar 12 08:45 UTC", region: "West Africa", stateType: "SUPPLY" },
  { day: 2, label: "Libya Sharara field protests — 300kb/d at risk", shortLabel: "Libya outage", bullish: true, source: "Libya NOC", url: "#", timestamp: "Mar 12 15:20 UTC", region: "North Africa", stateType: "SUPPLY" },
  { day: 3, label: "Fed hawkish minutes — rate cut pushed to H2", shortLabel: "Fed hawkish", bullish: false, source: "Federal Reserve", url: "https://www.federalreserve.gov/monetarypolicy/fomcminutes20250129.htm", timestamp: "Mar 13 18:00 UTC", region: "US", stateType: "MACRO" },
  { day: 4, label: "EIA crude stock draw -3.2mb vs +0.8mb expected", shortLabel: "EIA draw", bullish: true, source: "EIA Weekly Report", url: "https://www.eia.gov/petroleum/supply/weekly/pdf/wpsrall.pdf", timestamp: "Mar 14 14:30 UTC", region: "US", stateType: "INVENTORY" },
  { day: 4, label: "Cushing hub stocks at 5-year low — 22.1mb", shortLabel: "Cushing low", bullish: true, source: "EIA", url: "#", timestamp: "Mar 14 14:30 UTC", region: "US", stateType: "INVENTORY" },
  { day: 6, label: "TS Alicia Cat-2 threatens GOM platforms", shortLabel: "TS Alicia", bullish: true, source: "NHC Advisory", url: "https://www.nhc.noaa.gov/text/refresh/MIATCPAT1+shtml/DDHHMM.shtml", timestamp: "Mar 16 09:00 UTC", region: "US Gulf", stateType: "WEATHER" },
];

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

function formatPrice(price: number, unit: string): string {
  if (unit === "$/bbl" || unit === "$/gal") return `$${price.toFixed(2)}`;
  if (unit === "%") return `${price.toFixed(3)}%`;
  return price.toFixed(2);
}

function stateTypeColor(st: EventItem["stateType"]): string {
  switch (st) {
    case "GEOPOLITICAL": return "bg-red-500/15 text-red-400";
    case "SUPPLY": return "bg-orange-500/15 text-orange-400";
    case "DEMAND": return "bg-blue-500/15 text-blue-400";
    case "MACRO": return "bg-purple-500/15 text-purple-400";
    case "INVENTORY": return "bg-cyan-500/15 text-cyan-400";
    case "WEATHER": return "bg-yellow-500/15 text-yellow-400";
  }
}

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
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function MiniSparkline({ data }: { data: number[] }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="sparkGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d97706" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#d97706" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke="#d97706"
          strokeWidth={1.5}
          fill="url(#sparkGold)"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function PriceCard({ item }: { item: PriceItem | null }) {
  const isPositive = item ? item.changePct >= 0 : false;
  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4 flex flex-col gap-2">
      <div className="text-[var(--muted-foreground)] text-xs uppercase tracking-wider">
        {item ? item.name : "--"}
      </div>
      <div className="text-2xl font-bold text-[var(--foreground)]">
        {item ? formatPrice(item.price, item.unit) : "--"}
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-sm font-medium ${isPositive ? "text-[#22c55e]" : "text-[#dc2626]"}`}>
          {item
            ? `${isPositive ? "+" : ""}${item.changePct.toFixed(2)}%`
            : "--"}
        </span>
        <span className="text-[var(--muted-foreground)] text-xs">
          {item ? `(${isPositive ? "+" : ""}${item.change.toFixed(2)})` : ""}
        </span>
      </div>
      <div className="mt-1">
        {item && item.sparkline.length > 0 ? (
          <MiniSparkline data={item.sparkline} />
        ) : (
          <div className="h-[40px]" />
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Custom Tooltip for trend chart                                     */
/* ------------------------------------------------------------------ */

function TrendTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg px-3 py-2 text-xs font-mono">
      <div className="text-[var(--muted-foreground)] mb-1">{label}</div>
      <div className="text-[var(--foreground)] font-bold">${payload[0].value?.toFixed(2)}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function OilPriceSummary() {
  const [prices, setPrices] = useState<PriceItem[] | null>(null);

  const fetchPrices = useCallback(async () => {
    try {
      const res = await fetch("/api/prices");
      const data: PricesResponse = await res.json();
      if (data.prices) setPrices(data.prices);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 60_000);
    return () => clearInterval(interval);
  }, [fetchPrices]);

  /* Map tickers to items */
  const priceMap = new Map<string, PriceItem>();
  if (prices) {
    for (const p of prices) priceMap.set(p.ticker, p);
  }

  /* Build trend chart data from WTI sparkline — daily, past 7 days */
  const wti = priceMap.get("CL");
  const trendData = wti
    ? wti.sparkline.slice(-7).map((v, i, arr) => {
        const dayOffset = arr.length - 1 - i;
        const label = dayOffset === 0 ? "TODAY" : `D-${dayOffset}`;
        return { x: i, label, price: v };
      })
    : [];

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="font-mono bg-[var(--background)] min-h-screen p-4 md:p-6 space-y-8">
      {/* ============================================================ */}
      {/*  SECTION A — Live Price Dashboard                             */}
      {/* ============================================================ */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Live Price Dashboard
          </h2>
          <span className="flex items-center gap-1.5 text-xs text-[#22c55e]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22c55e] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22c55e]" />
            </span>
            LIVE
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {TICKERS_ORDER.map((ticker) => (
            <PriceCard key={ticker} item={priceMap.get(ticker) ?? null} />
          ))}
          {EXTRA_INDICATORS.map((ind) => (
            <div key={ind.id} className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4 flex flex-col gap-2">
              <div className="text-[var(--muted-foreground)] text-xs uppercase tracking-wider">
                {ind.label}
              </div>
              <div className="text-2xl font-bold text-[var(--foreground)]">{ind.value}</div>
              <div className={`text-sm font-medium ${ind.changeColor}`}>{ind.change}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/*  SECTION B — Price Trend with Event Overlay                   */}
      {/* ============================================================ */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          WTI Daily Price Trend &mdash; Event Overlay (7 Days)
        </h2>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4">
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={340}>
              <ComposedChart data={trendData} margin={{ top: 30, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="wtiGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d97706" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#d97706" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="x"
                  type="number"
                  domain={[-0.5, 6.5]}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                  ticks={trendData.map((d) => d.x)}
                  tickFormatter={(v: number) => trendData.find((d) => d.x === v)?.label ?? ""}
                />
                <YAxis
                  domain={["auto", "auto"]}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                  axisLine={{ stroke: "var(--border)" }}
                  tickLine={false}
                  tickFormatter={(v: number) => `$${v.toFixed(0)}`}
                  width={50}
                />
                <Tooltip
                  content={<TrendTooltip />}
                  labelFormatter={(v: number) => trendData.find((d) => d.x === v)?.label ?? ""}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#d97706"
                  strokeWidth={2}
                  fill="url(#wtiGold)"
                  isAnimationActive={false}
                />
                {(() => {
                  // Group events by day and place reference lines side by side
                  const dayGroups = new Map<number, EventItem[]>();
                  EVENTS.forEach((evt) => {
                    const group = dayGroups.get(evt.day) ?? [];
                    group.push(evt);
                    dayGroups.set(evt.day, group);
                  });

                  let globalIdx = 0;
                  const lines: React.ReactElement[] = [];
                  dayGroups.forEach((evts, day) => {
                    const count = evts.length;
                    const spacing = 0.12; // gap between lines
                    const totalWidth = (count - 1) * spacing;
                    const startOffset = -totalWidth / 2;

                    evts.forEach((evt, subIdx) => {
                      globalIdx++;
                      const xPos = day + startOffset + subIdx * spacing;

                      lines.push(
                        <ReferenceLine
                          key={`${day}-${subIdx}`}
                          x={xPos}
                          stroke={evt.bullish ? "#22c55e" : "#dc2626"}
                          strokeDasharray="4 4"
                          strokeWidth={1.5}
                          label={{
                            value: `${globalIdx}`,
                            position: "top",
                            fill: evt.bullish ? "#22c55e" : "#dc2626",
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        />
                      );
                    });
                  });
                  return lines;
                })()}
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-[var(--muted-foreground)] text-sm">
              Loading chart data...
            </div>
          )}

          {/* Event Legend with Source Links */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-6 text-xs text-[var(--muted-foreground)] mb-2">
              <span className="flex items-center gap-2">
                <span className="w-4 border-t-2 border-dashed border-[#22c55e]" />
                Bullish event
              </span>
              <span className="flex items-center gap-2">
                <span className="w-4 border-t-2 border-dashed border-[#dc2626]" />
                Bearish event
              </span>
              <span className="text-[10px] text-[var(--muted-foreground)] italic">
                Multiple lines on same day = multiple events
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {EVENTS.map((evt, i) => (
                <a
                  key={`${evt.day}-${i}`}
                  href={evt.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 p-2.5 rounded border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--accent)] transition-colors group"
                >
                  <span
                    className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      evt.bullish
                        ? "bg-[#22c55e]/20 text-[#22c55e]"
                        : "bg-[#dc2626]/20 text-[#dc2626]"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="text-[11px] text-[var(--foreground)] leading-tight group-hover:text-[var(--gold)] transition-colors">
                      {evt.label}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[9px] text-[var(--muted-foreground)] tracking-wider">{evt.timestamp}</span>
                      <span className="text-[9px] text-[var(--muted-foreground)]">|</span>
                      <span className="text-[9px] text-[var(--gold)] tracking-wider">{evt.region}</span>
                      <span className={`text-[8px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded ${stateTypeColor(evt.stateType)}`}>
                        {evt.stateType}
                      </span>
                    </div>
                    <span className="text-[9px] text-[var(--muted-foreground)] tracking-wider uppercase">
                      {evt.source} ↗
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/*  SECTION C — Key Signals Summary                              */}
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
      {/*  SECTION D — Net Signal Gauge                                 */}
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
