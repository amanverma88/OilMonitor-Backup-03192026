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

// --- Analyst Commentary ---
interface CommentaryItem {
  timestamp: string;
  source: string;
  text: string;
}

const ANALYST_COMMENTARY: CommentaryItem[] = [
  {
    timestamp: "2026-03-13 08:45 UTC",
    source: "Goldman Sachs Research",
    text: "Fed policy pivot remains the key catalyst for crude. A dovish tilt in June could weaken USD and push Brent toward $82/bbl by Q3, but any re-acceleration in core PCE delays the timeline significantly.",
  },
  {
    timestamp: "2026-03-13 07:30 UTC",
    source: "Morgan Stanley Commodities",
    text: "China's Caixin Manufacturing PMI at 51.4 signals continued industrial recovery. We estimate incremental crude demand of 200 kbd if expansion holds through Q2, with diesel and naphtha leading the pull.",
  },
  {
    timestamp: "2026-03-12 18:15 UTC",
    source: "ING Economics",
    text: "European industrial production remains a drag — German factory orders fell 1.2% MoM. Gasoil cracks in NWE are compressed, reflecting weak manufacturing throughput and elevated ARA inventories.",
  },
  {
    timestamp: "2026-03-12 14:00 UTC",
    source: "JP Morgan EM Strategy",
    text: "EM growth outlook is bifurcated. India and SE Asia remain bright spots for oil demand growth (+3.2% YoY), while Latin American fiscal stress and Nigerian output disruptions create offsetting headwinds.",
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

      {/* Analyst Commentary Feed — moved to top */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-4">
          Analyst Commentary Feed
        </h2>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg divide-y divide-[var(--border)]/50">
          {ANALYST_COMMENTARY.map((item, idx) => (
            <div key={idx} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[var(--gold)]">
                  {item.source}
                </span>
                <span className="text-xs text-[var(--muted-foreground)]">{item.timestamp}</span>
              </div>
              <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
                {item.text}
              </p>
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
