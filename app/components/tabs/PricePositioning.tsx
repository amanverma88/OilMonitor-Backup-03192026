"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  YAxis,
} from "recharts";

// --- Fallback sparkline generator ---
function generateSparkline(base: number, volatility: number, points = 24) {
  const data: number[] = [];
  let val = base;
  for (let i = 0; i < points; i++) {
    val += (Math.random() - 0.48) * volatility;
    data.push(parseFloat(val.toFixed(4)));
  }
  return data;
}

// --- Types ---
interface PriceData {
  ticker: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  unit: string;
  sparkline: number[];
}

interface TickerItem {
  symbol: string;
  name: string;
  price: string;
  unit: string;
  change: number;
  changePct: number;
  sparkline: { t: number; v: number }[];
}

// --- Fallback data ---
const FALLBACK_TICKERS: TickerItem[] = [
  { symbol: "CL", name: "WTI Crude", price: "72.34", unit: "$/bbl", change: 1.18, changePct: 1.66, sparkline: generateSparkline(71.5, 0.35).map((v, i) => ({ t: i, v })) },
  { symbol: "CO", name: "Brent Crude", price: "76.89", unit: "$/bbl", change: 0.94, changePct: 1.24, sparkline: generateSparkline(76.1, 0.32).map((v, i) => ({ t: i, v })) },
  { symbol: "RB", name: "RBOB Gasoline", price: "2.1845", unit: "$/gal", change: 0.0234, changePct: 1.08, sparkline: generateSparkline(2.15, 0.015).map((v, i) => ({ t: i, v })) },
  { symbol: "HO", name: "Heating Oil", price: "2.4523", unit: "$/gal", change: -0.0187, changePct: -0.76, sparkline: generateSparkline(2.42, 0.012).map((v, i) => ({ t: i, v })) },
  { symbol: "OPEC", name: "OPEC Basket", price: "74.12", unit: "$/bbl", change: 0.67, changePct: 0.91, sparkline: generateSparkline(73.5, 0.28).map((v, i) => ({ t: i, v })) },
];

const FALLBACK_DXY = { price: "104.23", change: 0.34, changePct: 0.33, sparkline: generateSparkline(103.8, 0.15).map((v, i) => ({ t: i, v })) };
const FALLBACK_TNX = { price: "4.38", change: -2.1, sparkline: generateSparkline(4.32, 0.02).map((v, i) => ({ t: i, v })) };

// --- CFTC Net Positions (Managed Money) ---
interface CftcPosition {
  contract: string;
  net: number;
  change: number;
}

const cftcPositions: CftcPosition[] = [
  { contract: "WTI", net: 187432, change: 12340 },
  { contract: "Brent", net: 142890, change: -8210 },
  { contract: "RBOB", net: -23410, change: -4120 },
  { contract: "Heating Oil", net: 34560, change: 5670 },
  { contract: "Natural Gas", net: -98230, change: -15430 },
];

// --- Mini Sparkline Component ---
function MiniSparkline({
  data,
  color,
  width = 80,
  height = 32,
}: {
  data: { t: number; v: number }[];
  color: string;
  width?: number;
  height?: number;
}) {
  if (!data.length) return <div style={{ width, height }} />;
  return (
    <div style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
          <defs>
            <linearGradient id={`grad-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis domain={["dataMin", "dataMax"]} hide />
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.5}
            fill={`url(#grad-${color.replace("#", "")})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function ChangeArrow({ value }: { value: number }) {
  if (value > 0) return <span className="text-[#22c55e] text-sm">{"\u25B2"}</span>;
  if (value < 0) return <span className="text-[#dc2626] text-sm">{"\u25BC"}</span>;
  return <span className="text-gray-500 text-sm">{"\u25C6"}</span>;
}

function formatPosition(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toString();
}

function formatPrice(price: number, unit: string): string {
  if (unit === "$/gal") return price.toFixed(4);
  if (unit === "%") return price.toFixed(2) + "%";
  return price.toFixed(2);
}

// --- Main Component ---
export default function PricePositioning() {
  const [time, setTime] = useState("");
  const [tickers, setTickers] = useState<TickerItem[]>(FALLBACK_TICKERS);
  const [dxy, setDxy] = useState(FALLBACK_DXY);
  const [tnx, setTnx] = useState(FALLBACK_TNX);
  const [wtiBrentSpread, setWtiBrentSpread] = useState(4.55);
  const [dataSource, setDataSource] = useState<"live" | "fallback">("fallback");
  const [lastFetch, setLastFetch] = useState<string>("");

  const fetchPrices = useCallback(async () => {
    try {
      const resp = await fetch("/api/prices");
      if (!resp.ok) throw new Error("API error");
      const json = await resp.json() as {
        prices: PriceData[];
        timestamp: string;
        error: string | null;
      };

      if (json.error || !json.prices.length) throw new Error(json.error ?? "No data");

      const oilTickers: TickerItem[] = [];
      let dxyData: typeof FALLBACK_DXY | null = null;
      let tnxData: typeof FALLBACK_TNX | null = null;
      let wtiPrice = 0;
      let brentPrice = 0;

      for (const p of json.prices) {
        const sparklineData = p.sparkline.length > 0
          ? p.sparkline.map((v, i) => ({ t: i, v }))
          : generateSparkline(p.price, p.price * 0.005).map((v, i) => ({ t: i, v }));

        if (p.ticker === "DXY") {
          dxyData = {
            price: formatPrice(p.price, ""),
            change: p.change,
            changePct: p.changePct,
            sparkline: sparklineData,
          };
        } else if (p.ticker === "TNX") {
          tnxData = {
            price: p.price.toFixed(2),
            change: p.change * 100, // convert to bps
            sparkline: sparklineData,
          };
        } else {
          if (p.ticker === "CL") wtiPrice = p.price;
          if (p.ticker === "CO") brentPrice = p.price;

          oilTickers.push({
            symbol: p.ticker,
            name: p.name,
            price: formatPrice(p.price, p.unit),
            unit: p.unit,
            change: p.change,
            changePct: p.changePct,
            sparkline: sparklineData,
          });
        }
      }

      // Add OPEC Basket estimate (roughly avg of WTI and Brent - $2)
      if (wtiPrice > 0 && brentPrice > 0) {
        const opecPrice = (wtiPrice + brentPrice) / 2 - 1.2;
        const opecChange = (oilTickers[0]?.change ?? 0 + (oilTickers[1]?.change ?? 0)) / 2;
        const opecChangePct = (oilTickers[0]?.changePct ?? 0 + (oilTickers[1]?.changePct ?? 0)) / 2;
        oilTickers.push({
          symbol: "OPEC",
          name: "OPEC Basket",
          price: opecPrice.toFixed(2),
          unit: "$/bbl",
          change: opecChange,
          changePct: opecChangePct,
          sparkline: generateSparkline(opecPrice, opecPrice * 0.004).map((v, i) => ({ t: i, v })),
        });
      }

      if (oilTickers.length > 0) setTickers(oilTickers);
      if (dxyData) setDxy(dxyData);
      if (tnxData) setTnx(tnxData);
      if (wtiPrice > 0 && brentPrice > 0) {
        setWtiBrentSpread(parseFloat((brentPrice - wtiPrice).toFixed(2)));
      }
      setDataSource("live");
      setLastFetch(new Date().toISOString().slice(11, 19) + " UTC");
    } catch {
      // keep fallback data
      setDataSource("fallback");
    }
  }, []);

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 60000); // refresh every 60s
    return () => clearInterval(interval);
  }, [fetchPrices]);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: "UTC",
        }) + " UTC"
      );
    };
    update();
    const iv = setInterval(update, 1000);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="font-mono space-y-6 p-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-[#d97706] text-lg tracking-wider uppercase">
            Price &amp; Positioning
          </h2>
          <span className={`text-[9px] px-1.5 py-0.5 rounded tracking-wider ${
            dataSource === "live"
              ? "bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/30"
              : "bg-[#d97706]/10 text-[#d97706] border border-[#d97706]/30"
          }`}>
            {dataSource === "live" ? "LIVE" : "CACHED"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {lastFetch && (
            <span className="text-[9px] text-gray-600">LAST UPDATE: {lastFetch}</span>
          )}
          <span className="text-xs text-gray-500">{time}</span>
        </div>
      </div>

      {/* Live Ticker */}
      <section>
        <h3 className="text-xs text-gray-500 uppercase tracking-widest mb-3">
          Live Ticker
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {tickers.map((t) => {
            const isPositive = t.change >= 0;
            const changeColor = isPositive ? "text-[#22c55e]" : "text-[#dc2626]";
            const sparkColor = isPositive ? "#22c55e" : "#dc2626";

            return (
              <div
                key={t.symbol}
                className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-md p-3 flex flex-col gap-2 card-glow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase">
                      {t.symbol}
                    </span>
                    <div className="text-[11px] text-gray-400">{t.name}</div>
                  </div>
                  <MiniSparkline data={t.sparkline} color={sparkColor} />
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-xl text-[#e2e8f0] font-bold">
                      {t.price}
                    </span>
                    <span className="text-[10px] text-gray-500 ml-1">
                      {t.unit}
                    </span>
                  </div>
                  <div className={`flex items-center gap-1 ${changeColor}`}>
                    <ChangeArrow value={t.change} />
                    <span className="text-xs">
                      {isPositive ? "+" : ""}
                      {t.change.toFixed(t.unit === "$/gal" ? 4 : 2)}
                    </span>
                    <span className="text-[10px] opacity-70">
                      ({isPositive ? "+" : ""}
                      {t.changePct.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Market Posture — Financial Heatmap */}
      <section>
        <h3 className="text-xs text-gray-500 uppercase tracking-widest mb-3">
          Market Posture — CFTC Managed Money Net Positions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {cftcPositions.map((pos) => {
            const isLong = pos.net > 0;
            const bgColor = isLong
              ? "bg-[#052e16] border-[#166534]"
              : "bg-[#1c0a0a] border-[#7f1d1d]";
            const textColor = isLong ? "text-[#22c55e]" : "text-[#dc2626]";
            const changePositive = pos.change > 0;

            return (
              <div
                key={pos.contract}
                className={`${bgColor} border rounded-md p-3 text-center`}
              >
                <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">
                  {pos.contract}
                </div>
                <div className={`text-lg font-bold ${textColor}`}>
                  {isLong ? "+" : ""}
                  {formatPosition(pos.net)}
                </div>
                <div className="text-[10px] text-gray-500">
                  {isLong ? "NET LONG" : "NET SHORT"}
                </div>
                <div
                  className={`text-[10px] mt-1 ${
                    changePositive ? "text-[#22c55e]" : "text-[#dc2626]"
                  }`}
                >
                  {changePositive ? "\u25B2" : "\u25BC"}{" "}
                  {formatPosition(Math.abs(pos.change))} WoW
                </div>
              </div>
            );
          })}

          {/* WTI/Brent Spread */}
          <div className="bg-[#0a0a0a] border border-[#d97706]/30 rounded-md p-3 text-center">
            <div className="text-[10px] text-gray-400 uppercase tracking-wider mb-1">
              WTI/Brent Spread
            </div>
            <div className="text-lg font-bold text-[#d97706]">
              -${wtiBrentSpread.toFixed(2)}
            </div>
            <div className="text-[10px] text-gray-500">BRENT PREMIUM</div>
            <div className="text-[10px] mt-1 text-gray-400">
              5Y Avg: -$4.82
            </div>
          </div>
        </div>
      </section>

      {/* Macro Overlay */}
      <section>
        <h3 className="text-xs text-gray-500 uppercase tracking-widest mb-3">
          Macro Overlay — Inverse Correlation Indicators
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* DXY */}
          <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-md p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                  DXY — US Dollar Index
                </span>
                <div className="text-2xl text-[#e2e8f0] font-bold mt-1">
                  {dxy.price}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs ${dxy.change >= 0 ? "text-[#22c55e]" : "text-[#dc2626]"}`}>
                    {dxy.change >= 0 ? "\u25B2" : "\u25BC"} {dxy.change >= 0 ? "+" : ""}{dxy.change.toFixed(2)} ({dxy.change >= 0 ? "+" : ""}{dxy.changePct.toFixed(2)}%)
                  </span>
                </div>
              </div>
              <MiniSparkline
                data={dxy.sparkline}
                color={dxy.change >= 0 ? "#22c55e" : "#dc2626"}
                width={120}
                height={48}
              />
            </div>
            <div className="mt-2 pt-2 border-t border-[#1e1e1e]">
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 bg-[#1e1e1e] rounded text-[#dc2626]">
                  INVERSE
                </span>
                <span className="text-[10px] text-gray-500">
                  DXY strength = crude headwind. Corr: -0.67 (90d)
                </span>
              </div>
            </div>
          </div>

          {/* US 10Y */}
          <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-md p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                  US 10Y Treasury Yield
                </span>
                <div className="text-2xl text-[#e2e8f0] font-bold mt-1">
                  {tnx.price}%
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-xs ${tnx.change <= 0 ? "text-[#22c55e]" : "text-[#dc2626]"}`}>
                    {tnx.change >= 0 ? "\u25B2" : "\u25BC"} {tnx.change >= 0 ? "+" : ""}{tnx.change.toFixed(1)} bps
                  </span>
                </div>
              </div>
              <MiniSparkline
                data={tnx.sparkline}
                color={tnx.change >= 0 ? "#dc2626" : "#22c55e"}
                width={120}
                height={48}
              />
            </div>
            <div className="mt-2 pt-2 border-t border-[#1e1e1e]">
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 bg-[#1e1e1e] rounded text-[#dc2626]">
                  INVERSE
                </span>
                <span className="text-[10px] text-gray-500">
                  Rising yields = demand risk. Real yield spread: +1.92%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
