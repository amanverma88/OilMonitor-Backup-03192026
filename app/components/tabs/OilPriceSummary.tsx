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

const TICKERS_ORDER = ["CL", "CO", "RB", "HO", "DXY", "TNX"] as const;

interface EventItem {
  x: number;
  label: string;
  shortLabel: string;
  bullish: boolean;
  source: string;
  url: string;
}

const EVENTS: EventItem[] = [
  { x: 3, label: "Houthi missile strike", shortLabel: "Houthi strike", bullish: true, source: "Reuters", url: "https://www.reuters.com/world/middle-east/houthis-say-they-targeted-ship-red-sea-with-ballistic-missiles-2025-03-10/" },
  { x: 8, label: "OPEC+ output hike signal", shortLabel: "OPEC+ hike", bullish: false, source: "Reuters", url: "https://www.reuters.com/business/energy/opec-agrees-increase-output-april-delegates-say-2025-03-03/" },
  { x: 12, label: "Shell Niger Delta force majeure", shortLabel: "Shell FM", bullish: true, source: "Reuters", url: "https://www.reuters.com/business/energy/shell-declares-force-majeure-nigeria-bonny-light-crude-2025-03-07/" },
  { x: 17, label: "Fed hawkish minutes", shortLabel: "Fed hawkish", bullish: false, source: "Federal Reserve", url: "https://www.federalreserve.gov/monetarypolicy/fomcminutes20250129.htm" },
  { x: 22, label: "DOE crude stock draw -3.2mb", shortLabel: "DOE draw", bullish: true, source: "EIA Weekly Report", url: "https://www.eia.gov/petroleum/supply/weekly/pdf/wpsrall.pdf" },
  { x: 26, label: "TS Alicia GOM threat", shortLabel: "TS Alicia", bullish: true, source: "NHC Advisory", url: "https://www.nhc.noaa.gov/text/refresh/MIATCPAT1+shtml/DDHHMM.shtml" },
];

interface SignalCard {
  tab: string;
  layer: "FUNDAMENTALS" | "EVENTS";
  direction: "BULLISH" | "BEARISH" | "NEUTRAL";
  summary: string;
}

const SIGNAL_CARDS: SignalCard[] = [
  {
    tab: "Supply-Demand",
    layer: "FUNDAMENTALS",
    direction: "BULLISH",
    summary:
      "Global balance +0.5 mb/d surplus narrowing. Stock builds moderating into Q2 as seasonal demand picks up.",
  },
  {
    tab: "OPEC+",
    layer: "FUNDAMENTALS",
    direction: "BEARISH",
    summary:
      "Compliance at 97.2% but potential 500kb/d output hike in Q2 signals bearish supply-side risk.",
  },
  {
    tab: "Macro",
    layer: "FUNDAMENTALS",
    direction: "NEUTRAL",
    summary:
      "PMI 51.2 expansion supports demand. Hawkish Fed and strong DXY cap upside. Mixed signals.",
  },
  {
    tab: "Money Markets",
    layer: "FUNDAMENTALS",
    direction: "BULLISH",
    summary:
      "WTI managed money net longs at 78th percentile \u2014 momentum building but not yet crowded.",
  },
  {
    tab: "News & Intelligence",
    layer: "EVENTS",
    direction: "BULLISH",
    summary:
      "10 bullish / 4 bearish / 4 neutral signals in feed \u2014 net bullish bias from supply disruptions.",
  },
  {
    tab: "Geo-risk",
    layer: "EVENTS",
    direction: "BULLISH",
    summary:
      "Red Sea corridor CRITICAL \u2014 Houthi strikes forcing Cape reroutes. +2-3 day transit delays, +$1-2/bbl freight premium.",
  },
  {
    tab: "Infrastructure",
    layer: "EVENTS",
    direction: "BULLISH",
    summary:
      "2 unplanned outages + 1 force majeure active. Net supply loss estimated at ~180kb/d.",
  },
  {
    tab: "Meteorological",
    layer: "EVENTS",
    direction: "BULLISH",
    summary:
      "TS Alicia HIGH IMPACT on GOM platforms. Cold snap NE USA/N. Europe boosting heating demand +300kb/d.",
  },
  {
    tab: "Tanker Flows",
    layer: "EVENTS",
    direction: "NEUTRAL",
    summary:
      "AIS tracking shows tanker reroutes around Bab el-Mandeb. No major chokepoint disruptions beyond Red Sea.",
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

function directionColor(d: "BULLISH" | "BEARISH" | "NEUTRAL"): string {
  if (d === "BULLISH") return "text-[#22c55e]";
  if (d === "BEARISH") return "text-[#dc2626]";
  return "text-gray-500";
}

function directionBg(d: "BULLISH" | "BEARISH" | "NEUTRAL"): string {
  if (d === "BULLISH") return "bg-[#22c55e]/10 border-[#22c55e]/30";
  if (d === "BEARISH") return "bg-[#dc2626]/10 border-[#dc2626]/30";
  return "bg-gray-500/10 border-gray-500/30";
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
    <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-4 flex flex-col gap-2">
      <div className="text-gray-500 text-xs uppercase tracking-wider">
        {item ? item.name : "--"}
      </div>
      <div className="text-2xl font-bold text-[#e2e8f0]">
        {item ? formatPrice(item.price, item.unit) : "--"}
      </div>
      <div className="flex items-center gap-2">
        <span className={`text-sm font-medium ${isPositive ? "text-[#22c55e]" : "text-[#dc2626]"}`}>
          {item
            ? `${isPositive ? "+" : ""}${item.changePct.toFixed(2)}%`
            : "--"}
        </span>
        <span className="text-gray-500 text-xs">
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
    <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg px-3 py-2 text-xs font-mono">
      <div className="text-gray-400 mb-1">{label}</div>
      <div className="text-[#e2e8f0] font-bold">${payload[0].value?.toFixed(2)}</div>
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

  /* Build trend chart data from WTI sparkline */
  const wti = priceMap.get("CL");
  const trendData = wti
    ? wti.sparkline.map((v, i) => {
        const offset = wti.sparkline.length - 1 - i;
        const label = offset === 0 ? "NOW" : `H-${offset}`;
        return { x: i, label, price: v };
      })
    : [];

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="font-mono bg-[#050505] min-h-screen p-4 md:p-6 space-y-8">
      {/* ============================================================ */}
      {/*  SECTION A — Live Price Dashboard                             */}
      {/* ============================================================ */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706]">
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
        </div>
      </section>

      {/* ============================================================ */}
      {/*  SECTION B — Price Trend with Event Overlay                   */}
      {/* ============================================================ */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          WTI Price Trend &mdash; Event Overlay
        </h2>

        <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-4">
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={340}>
              <ComposedChart data={trendData} margin={{ top: 30, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="wtiGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d97706" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#d97706" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#6b7280", fontSize: 10 }}
                  axisLine={{ stroke: "#1e1e1e" }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={["auto", "auto"]}
                  tick={{ fill: "#6b7280", fontSize: 10 }}
                  axisLine={{ stroke: "#1e1e1e" }}
                  tickLine={false}
                  tickFormatter={(v: number) => `$${v.toFixed(0)}`}
                  width={50}
                />
                <Tooltip content={<TrendTooltip />} />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#d97706"
                  strokeWidth={2}
                  fill="url(#wtiGold)"
                  isAnimationActive={false}
                />
                {EVENTS.map((evt, i) => (
                  <ReferenceLine
                    key={evt.x}
                    x={trendData[evt.x]?.label ?? evt.x}
                    stroke={evt.bullish ? "#22c55e" : "#dc2626"}
                    strokeDasharray="4 4"
                    strokeWidth={1}
                    label={{
                      value: `${i + 1}`,
                      position: "top",
                      fill: evt.bullish ? "#22c55e" : "#dc2626",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  />
                ))}
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500 text-sm">
              Loading chart data...
            </div>
          )}

          {/* Event Legend with Source Links */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-6 text-xs text-gray-400 mb-2">
              <span className="flex items-center gap-2">
                <span className="w-4 border-t-2 border-dashed border-[#22c55e]" />
                Bullish event
              </span>
              <span className="flex items-center gap-2">
                <span className="w-4 border-t-2 border-dashed border-[#dc2626]" />
                Bearish event
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {EVENTS.map((evt, i) => (
                <a
                  key={evt.x}
                  href={evt.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 p-2 rounded border border-[#1e1e1e] bg-[#050505] hover:bg-[#111] transition-colors group"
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
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-[11px] text-[#e2e8f0] leading-tight group-hover:text-[#d97706] transition-colors">
                      {evt.label}
                    </span>
                    <span className="text-[10px] text-gray-500 tracking-wider uppercase">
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
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Key Signals Summary
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SIGNAL_CARDS.map((card) => (
            <div
              key={card.tab}
              className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-4 flex flex-col gap-3"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-[#e2e8f0] text-sm font-bold">{card.tab}</span>
                <span
                  className={`text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded ${
                    card.layer === "FUNDAMENTALS"
                      ? "bg-[#d97706]/15 text-[#d97706]"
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
              <p className="text-gray-400 text-xs leading-relaxed">{card.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/*  SECTION D — Net Signal Gauge                                 */}
      {/* ============================================================ */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[#d97706] mb-4">
          Net Signal Assessment
        </h2>

        <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-lg p-6">
          {/* Counts */}
          <div className="flex items-center justify-center gap-6 mb-6 text-xs font-bold tracking-wider uppercase">
            <span className="text-[#dc2626]">2 Bearish</span>
            <span className="text-gray-500">1 Neutral</span>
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
            <div className="text-sm font-bold tracking-wider uppercase text-[#d97706]">
              NET SIGNAL: MODERATELY BULLISH
            </div>
            <div className="text-gray-500 text-xs mt-1">
              6 bullish / 2 bearish / 1 neutral across all sectors
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
