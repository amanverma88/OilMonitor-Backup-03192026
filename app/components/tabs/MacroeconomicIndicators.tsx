"use client";

import {
  AreaChart,
  Area,
  ResponsiveContainer,
  YAxis,
} from "recharts";

// --- Sparkline helper ---
function generateSparkline(base: number, volatility: number, points = 10) {
  const data: { t: number; v: number }[] = [];
  let val = base;
  for (let i = 0; i < points; i++) {
    val += (Math.random() - 0.48) * volatility;
    data.push({ t: i, v: parseFloat(val.toFixed(2)) });
  }
  return data;
}

// --- FRED Indicators ---
interface FredIndicator {
  name: string;
  current: string;
  previous: string;
  change: number;
  unit: string;
  commentary: string;
  sparkline: { t: number; v: number }[];
}

const FRED_INDICATORS: FredIndicator[] = [
  {
    name: "US GDP Growth",
    current: "2.1%",
    previous: "2.3%",
    change: -0.2,
    unit: "%",
    commentary: "Slowing momentum as consumer spending moderates amid tighter credit conditions",
    sparkline: generateSparkline(2.3, 0.15, 12),
  },
  {
    name: "CPI YoY",
    current: "3.2%",
    previous: "3.4%",
    change: -0.2,
    unit: "%",
    commentary: "Disinflation trend intact — shelter costs declining but energy remains volatile",
    sparkline: generateSparkline(3.5, 0.12, 12),
  },
  {
    name: "Core PCE",
    current: "2.8%",
    previous: "2.9%",
    change: -0.1,
    unit: "%",
    commentary: "Sticky services inflation keeps Fed cautious on near-term easing path",
    sparkline: generateSparkline(2.9, 0.08, 10),
  },
  {
    name: "PMI Manufacturing",
    current: "51.2",
    previous: "50.8",
    change: 0.4,
    unit: "",
    commentary: "Expansion territory — new orders improving on restocking cycle and weaker dollar",
    sparkline: generateSparkline(50.5, 0.6, 12),
  },
  {
    name: "Unemployment Rate",
    current: "3.9%",
    previous: "3.8%",
    change: 0.1,
    unit: "%",
    commentary: "Labor market softening gradually; jobless claims trending higher in services sector",
    sparkline: generateSparkline(3.7, 0.1, 10),
  },
  {
    name: "Fed Funds Rate",
    current: "4.75%",
    previous: "4.75%",
    change: 0,
    unit: "%",
    commentary: "Rate hold as expected — dot plot signals one cut in H2 2026 contingent on inflation",
    sparkline: generateSparkline(4.75, 0.02, 8),
  },
];

// --- GECON Index ---
interface GeconRow {
  region: string;
  current: number;
  previousMonth: number;
  threeMonthChange: number;
}

const GECON_DATA: GeconRow[] = [
  { region: "North America", current: 62.4, previousMonth: 61.8, threeMonthChange: 1.2 },
  { region: "Europe", current: 54.1, previousMonth: 54.6, threeMonthChange: -0.8 },
  { region: "Asia-Pacific", current: 58.7, previousMonth: 57.9, threeMonthChange: 2.1 },
  { region: "Emerging Markets", current: 51.3, previousMonth: 50.8, threeMonthChange: 0.5 },
  { region: "Global", current: 56.6, previousMonth: 56.1, threeMonthChange: 0.9 },
];

// --- World Investment Portfolio Indices ---
interface PortfolioIndex {
  name: string;
  value: string;
  changePct: number;
  commentary: string;
}

const PORTFOLIO_INDICES: PortfolioIndex[] = [
  {
    name: "S&P 500",
    value: "5,842",
    changePct: 0.3,
    commentary: "Risk-on sentiment supports energy equities",
  },
  {
    name: "STOXX 600",
    value: "523",
    changePct: -0.1,
    commentary: "European energy sector underperforms on gas glut",
  },
  {
    name: "Shanghai Composite",
    value: "3,245",
    changePct: 0.8,
    commentary: "Stimulus hopes lift commodities demand outlook",
  },
  {
    name: "Nikkei 225",
    value: "39,820",
    changePct: 0.5,
    commentary: "Yen weakness supports imported crude costs",
  },
];

// --- Consolidated News & Analyst Commentary Feed ---
type FeedType = "news" | "analyst";
type Signal = "bullish" | "bearish" | "neutral";

interface FeedItem {
  type: FeedType;
  time: string;
  source: string;
  headline: string;
  signal: Signal;
  reportUrl?: string;
  reportLabel?: string;
}

const MACRO_FEED: FeedItem[] = [
  {
    type: "analyst",
    time: "08:45 UTC",
    source: "Goldman Sachs",
    headline: "Fed pivot key catalyst for crude — dovish June tilt could push Brent to $82/bbl by Q3",
    signal: "bullish",
    reportUrl: "#",
    reportLabel: "GS Commodities Outlook Q2 2026",
  },
  {
    type: "news",
    time: "10:32 UTC",
    source: "Reuters",
    headline: "US DOE weekly: crude stocks draw 3.2mb vs 1.8mb exp; Cushing -1.1mb",
    signal: "bullish",
  },
  {
    type: "analyst",
    time: "07:30 UTC",
    source: "Morgan Stanley",
    headline: "China Caixin PMI 51.4 — est. +200 kbd incremental crude demand if expansion holds through Q2",
    signal: "bullish",
    reportUrl: "#",
    reportLabel: "MS Asia Demand Monitor",
  },
  {
    type: "news",
    time: "12:41 UTC",
    source: "Bloomberg",
    headline: "China March crude imports surge to 11.4mb/d; Shandong teapots ramp on improved margins",
    signal: "bullish",
  },
  {
    type: "news",
    time: "13:42 UTC",
    source: "S&P Global",
    headline: "Fed minutes reveal hawkish bias; markets price 60% chance of June rate hold",
    signal: "bearish",
  },
  {
    type: "analyst",
    time: "18:15 UTC",
    source: "ING Economics",
    headline: "EU industrial drag — German factory orders -1.2% MoM. NWE gasoil cracks compressed",
    signal: "bearish",
    reportUrl: "#",
    reportLabel: "ING European Macro Weekly",
  },
  {
    type: "news",
    time: "11:21 UTC",
    source: "S&P Global",
    headline: "ECB Lagarde: rate cut path unchanged; EUR -0.4% supports dollar-priced crude",
    signal: "neutral",
  },
  {
    type: "analyst",
    time: "14:00 UTC",
    source: "JP Morgan",
    headline: "EM demand bifurcated — India/SE Asia +3.2% YoY vs LatAm fiscal stress headwinds",
    signal: "neutral",
    reportUrl: "#",
    reportLabel: "JPM EM Oil Demand Tracker",
  },
];

// --- Mini Sparkline Component ---
function MiniSparkline({
  data,
  color,
}: {
  data: { t: number; v: number }[];
  color: string;
}) {
  return (
    <div className="h-10 w-full mt-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <YAxis domain={["dataMin", "dataMax"]} hide />
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            fill={color}
            fillOpacity={0.1}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// --- Change Arrow ---
function ChangeArrow({ value }: { value: number }) {
  if (value > 0) {
    return <span className="text-[#22c55e]">&#9650; +{Math.abs(value).toFixed(1)}</span>;
  }
  if (value < 0) {
    return <span className="text-[#dc2626]">&#9660; -{Math.abs(value).toFixed(1)}</span>;
  }
  return <span className="text-[var(--muted-foreground)]">&#9654; 0.0</span>;
}

// --- Trend Arrow for GECON ---
function TrendArrow({ value }: { value: number }) {
  if (value > 0) {
    return <span className="text-[#22c55e]">&#9650;</span>;
  }
  if (value < 0) {
    return <span className="text-[#dc2626]">&#9660;</span>;
  }
  return <span className="text-[var(--muted-foreground)]">&#9654;</span>;
}

function SignalBadge({ signal }: { signal: Signal }) {
  const cls =
    signal === "bullish"
      ? "bg-[#22c55e]/10 text-[#22c55e] border-[#22c55e]/30"
      : signal === "bearish"
        ? "bg-[#dc2626]/10 text-[#dc2626] border-[#dc2626]/30"
        : "bg-[var(--muted-foreground)]/10 text-[var(--muted-foreground)] border-[var(--muted-foreground)]/30";
  const icon = signal === "bullish" ? "\u25B2" : signal === "bearish" ? "\u25BC" : "\u25C6";
  const label = signal === "bullish" ? "BULL" : signal === "bearish" ? "BEAR" : "NTRL";
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded border ${cls}`}>
      {icon} {label}
    </span>
  );
}

function TypeBadge({ type }: { type: FeedType }) {
  return type === "analyst" ? (
    <span className="text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-[var(--gold)]/15 text-[var(--gold)]">
      ANALYST
    </span>
  ) : (
    <span className="text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded bg-[#3b82f6]/15 text-[#3b82f6]">
      NEWS
    </span>
  );
}

export default function MacroeconomicIndicators() {
  return (
    <div className="font-mono min-h-screen bg-[var(--background)] text-[var(--foreground)] p-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
          Macroeconomic Indicators
        </h1>
        <p className="text-[var(--muted-foreground)] text-xs mt-1">
          Real-time economic data impacting global crude oil markets
        </p>
      </div>

      {/* News & Analyst Commentary Feed */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          News &amp; Analyst Commentary Feed
        </h2>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg divide-y divide-[var(--border)]/50">
          {MACRO_FEED.map((item, idx) => (
            <div key={idx} className="px-4 py-3 flex items-start gap-3 hover:bg-[var(--accent)]/30 transition-colors">
              {/* Signal */}
              <div className="pt-0.5 shrink-0">
                <SignalBadge signal={item.signal} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <TypeBadge type={item.type} />
                  <span className="text-[11px] font-bold text-[var(--foreground)]">{item.source}</span>
                  <span className="text-[10px] text-[var(--muted-foreground)]">{item.time}</span>
                </div>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{item.headline}</p>
                {item.reportUrl && (
                  <a
                    href={item.reportUrl}
                    className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold tracking-wider text-[var(--gold)] hover:underline"
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                    {item.reportLabel}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FRED Key Indicators Grid */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          FRED Key Indicators
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {FRED_INDICATORS.map((indicator) => {
            const sparkColor =
              indicator.change > 0
                ? "#22c55e"
                : indicator.change < 0
                  ? "#dc2626"
                  : "var(--muted-foreground)";
            return (
              <div
                key={indicator.name}
                className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[var(--muted-foreground)] text-xs uppercase tracking-wide">
                    {indicator.name}
                  </span>
                  <ChangeArrow value={indicator.change} />
                </div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-[var(--foreground)]">
                    {indicator.current}
                  </span>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    prev {indicator.previous}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mt-2 leading-relaxed">
                  {indicator.commentary}
                </p>
                <MiniSparkline data={indicator.sparkline} color={sparkColor} />
              </div>
            );
          })}
        </div>
      </section>

      {/* GECON Index Table */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          GECON Index — Global Economic Conditions
        </h2>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] text-xs uppercase tracking-wide">
                <th className="text-left p-3 font-medium">Region</th>
                <th className="text-right p-3 font-medium">Current Index</th>
                <th className="text-right p-3 font-medium">Previous Month</th>
                <th className="text-right p-3 font-medium">3-Month Change</th>
                <th className="text-right p-3 font-medium">Trend</th>
              </tr>
            </thead>
            <tbody>
              {GECON_DATA.map((row) => (
                <tr
                  key={row.region}
                  className="border-b border-[var(--border)]/50 hover:bg-[#111111] transition-colors"
                >
                  <td className="p-3 text-[var(--foreground)]">{row.region}</td>
                  <td className="p-3 text-right font-bold text-[var(--foreground)]">
                    {row.current.toFixed(1)}
                  </td>
                  <td className="p-3 text-right text-[var(--muted-foreground)]">
                    {row.previousMonth.toFixed(1)}
                  </td>
                  <td
                    className={`p-3 text-right ${
                      row.threeMonthChange > 0
                        ? "text-[#22c55e]"
                        : row.threeMonthChange < 0
                          ? "text-[#dc2626]"
                          : "text-[var(--muted-foreground)]"
                    }`}
                  >
                    {row.threeMonthChange > 0 ? "+" : ""}
                    {row.threeMonthChange.toFixed(1)}
                  </td>
                  <td className="p-3 text-right text-lg">
                    <TrendArrow value={row.threeMonthChange} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* World Investment Portfolio Indices */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          World Investment Portfolio Indices
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {PORTFOLIO_INDICES.map((index) => (
            <div
              key={index.name}
              className="bg-[var(--card)] border border-[var(--border)] rounded-lg p-4"
            >
              <span className="text-[var(--muted-foreground)] text-xs uppercase tracking-wide">
                {index.name}
              </span>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="text-xl font-bold text-[var(--foreground)]">
                  {index.value}
                </span>
                <span
                  className={`text-sm font-medium ${
                    index.changePct >= 0 ? "text-[#22c55e]" : "text-[#dc2626]"
                  }`}
                >
                  {index.changePct >= 0 ? "+" : ""}
                  {index.changePct.toFixed(1)}%
                </span>
              </div>
              <p className="text-xs text-[var(--muted-foreground)] mt-2 leading-relaxed">
                {index.commentary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center text-xs text-[var(--muted-foreground)] pt-4 border-t border-[var(--border)]">
        Sources: Federal Reserve (FRED), World Bank (GECON), Bloomberg — March 2026
      </footer>
    </div>
  );
}
