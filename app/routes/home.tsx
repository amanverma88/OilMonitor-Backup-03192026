"use client";

import { useState, useEffect, lazy, Suspense } from "react";

// Oil Price Analysis
const OilPriceSummary = lazy(() => import("../components/tabs/OilPriceSummary"));
const MarketSignals = lazy(() => import("../components/tabs/MarketSignals"));
// Market Fundamentals
const SupplyDemand = lazy(() => import("../components/tabs/SupplyDemand"));
const OPECCommand = lazy(() => import("../components/tabs/OPECCommand"));
const MacroeconomicIndicators = lazy(() => import("../components/tabs/MacroeconomicIndicators"));
const MoneyMarketsPositions = lazy(() => import("../components/tabs/MoneyMarketsPositions"));
// Events
const NewsIntelligence = lazy(() => import("../components/tabs/NewsIntelligence"));
const GeoRiskSecurity = lazy(() => import("../components/tabs/GeoRiskSecurity"));
const PhysicalInfrastructure = lazy(() => import("../components/tabs/PhysicalInfrastructure"));
const MeteorologicalImpact = lazy(() => import("../components/tabs/MeteorologicalImpact"));
const TankerFlows = lazy(() => import("../components/tabs/TankerFlows"));

import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "FundamentalsPlus — Short-term Oil Market Intelligence" },
    { name: "description", content: "Real-time short-term oil market intelligence, infrastructure monitoring, and geopolitical risk analysis." },
  ];
}

type LayerId = "summary" | "fundamentals" | "events";

interface TabDef {
  id: string;
  label: string;
  shortLabel: string;
}

const LAYERS: { id: LayerId; label: string; shortLabel: string }[] = [
  { id: "summary", label: "OIL PRICE ANALYSIS", shortLabel: "ANALYSIS" },
  { id: "fundamentals", label: "MARKET FUNDAMENTALS", shortLabel: "FUNDAMENTALS" },
  { id: "events", label: "EVENTS", shortLabel: "EVENTS" },
];

const TABS: Record<LayerId, TabDef[]> = {
  summary: [
    { id: "price-monitor", label: "PRICE MONITOR", shortLabel: "PRICES" },
    { id: "market-signals", label: "MARKET SIGNALS", shortLabel: "SIGNALS" },
  ],
  fundamentals: [
    { id: "supply-demand", label: "MONTHLY SUPPLY-DEMAND", shortLabel: "SUPPLY" },
    { id: "macro", label: "MACROECONOMIC INDICATORS", shortLabel: "MACRO" },
    { id: "money-markets", label: "MONEY MARKETS POSITIONS", shortLabel: "POSITIONS" },
  ],
  events: [
    { id: "opec", label: "OPEC+ COMMAND", shortLabel: "OPEC+" },
    { id: "news", label: "NEWS & INTELLIGENCE", shortLabel: "NEWS" },
    { id: "georisk", label: "GEO-RISK & SECURITY", shortLabel: "GEO-RISK" },
    { id: "infra", label: "PHYSICAL INFRASTRUCTURE", shortLabel: "INFRA" },
    { id: "meteo", label: "METEOROLOGICAL IMPACT", shortLabel: "METEO" },
    { id: "tanker", label: "TANKER TRADE FLOWS", shortLabel: "TANKER" },
  ],
};

const STATIC_TICKER = [
  "OPEC+ COMPLIANCE 97.2%",
  "EU HDD ANOMALY +4.2",
  "US NE CDD ANOMALY -1.8",
  "GOM ACTIVITY: NORMAL",
  "HORMUZ TRANSIT: ELEVATED RISK",
  "SUEZ FLOW: NOMINAL",
  "FIRMS HOTSPOTS: 23 ACTIVE",
];

function ScanLine() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden opacity-[0.03]">
      <div className="scan-line absolute inset-x-0 h-[2px] bg-[var(--gold)]" />
    </div>
  );
}

function AlertBanner({ visible, message, onDismiss }: { visible: boolean; message: string; onDismiss: () => void }) {
  if (!visible) return null;
  return (
    <div className="flash-alert bg-[var(--alert-red)]/10 border-y border-[var(--alert-red)]/40 px-4 py-2 flex items-center gap-3">
      <div className="w-2 h-2 rounded-full bg-[var(--alert-red)] shrink-0 animate-pulse" />
      <span className="text-[var(--alert-red)] text-[10px] font-bold tracking-widest uppercase shrink-0">
        SUPPLY SHOCK ALERT
      </span>
      <span className="text-[var(--foreground)] text-[11px] flex-1 truncate">{message}</span>
      <button onClick={onDismiss} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] text-xs shrink-0">
        DISMISS
      </button>
    </div>
  );
}

function DataScroller({ tickerItems }: { tickerItems: string[] }) {
  const all = [...tickerItems, ...STATIC_TICKER];
  const doubled = [...all, ...all];
  return (
    <div className="h-7 bg-[var(--card)] border-t border-[var(--border)] overflow-hidden flex items-center">
      <div className="scroll-ticker flex whitespace-nowrap gap-8 text-[10px] tracking-wider">
        {doubled.map((item, i) => {
          const isNeg = item.includes("-");
          const isPos = item.includes("+");
          return (
            <span key={i} className="flex items-center gap-1.5">
              <span className="text-[var(--muted-foreground)]">///</span>
              <span className={isNeg ? "text-[var(--alert-red)]" : isPos ? "text-[var(--positive)]" : "text-[var(--foreground)]/70"}>
                {item}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Header({ uptime, theme, onToggleTheme }: { uptime: string; theme: "dark" | "light"; onToggleTheme: () => void }) {
  const [clock, setClock] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop()?.replace(/_/g, " ") ?? "";
      setClock(`${time} ${tz}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--card)] border-b border-[var(--border)]">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[var(--gold)] pulse-gold" />
          <span className="text-sm font-bold tracking-[0.2em]">
            <span className="text-[var(--foreground)]">Fundamentals</span><span className="text-[var(--gold)]">Plus</span>
          </span>
        </div>
        <span className="hidden sm:inline text-[var(--muted-foreground)] text-[10px] tracking-wider">
          SHORT-TERM OIL MARKET INTELLIGENCE
        </span>
      </div>
      <div className="flex items-center gap-4 text-[10px] text-[var(--muted-foreground)] tracking-wider">
        <span className="hidden sm:inline">UPTIME {uptime}</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
          LIVE
        </span>
        <span>{clock}</span>
        <button
          onClick={onToggleTheme}
          className="ml-1 p-1 rounded hover:bg-[var(--accent)] transition-colors"
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

function LayerSelector({ activeLayer, onLayerChange }: { activeLayer: LayerId; onLayerChange: (l: LayerId) => void }) {
  return (
    <div className="flex bg-[var(--background)] border-b border-[var(--border)]">
      {LAYERS.map((layer) => (
        <button
          key={layer.id}
          onClick={() => onLayerChange(layer.id)}
          className={`flex-1 py-2.5 text-center text-[11px] tracking-[0.2em] uppercase transition-all border-b-2 ${
            activeLayer === layer.id
              ? "text-[var(--gold)] border-[var(--gold)] bg-[var(--card)]"
              : "text-[var(--muted-foreground)] border-transparent hover:text-[var(--foreground)] hover:bg-[var(--card)]/30"
          }`}
        >
          <span className="hidden md:inline">{layer.label}</span>
          <span className="md:hidden">{layer.shortLabel}</span>
        </button>
      ))}
    </div>
  );
}

function TabBar({ tabs, activeTab, onTabChange }: { tabs: TabDef[]; activeTab: string; onTabChange: (t: string) => void }) {
  return (
    <div className="flex border-b border-[var(--border)] bg-[var(--background)] overflow-x-auto no-scrollbar">
      {tabs.map((tab, i) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`
            relative px-3 md:px-4 py-2.5 text-[11px] tracking-[0.15em] whitespace-nowrap transition-all
            ${activeTab === tab.id
              ? "text-[var(--gold)] bg-[var(--card)]"
              : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--card)]/50"
            }
          `}
        >
          <span className="text-[var(--muted-foreground)] mr-1.5 text-[9px]">{String(i + 1).padStart(2, "0")}</span>
          <span className="hidden lg:inline">{tab.label}</span>
          <span className="lg:hidden">{tab.shortLabel}</span>
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--gold)]" />
          )}
        </button>
      ))}
    </div>
  );
}

function TabLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-[var(--gold)]/30 border-t-[var(--gold)] rounded-full animate-spin" />
        <span className="text-[10px] text-[var(--muted-foreground)] tracking-widest">LOADING SECTOR DATA...</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [activeLayer, setActiveLayer] = useState<LayerId>("summary");
  const [activeTab, setActiveTab] = useState("price-monitor");
  const [showAlert, setShowAlert] = useState(true);
  const [uptime, setUptime] = useState("00:00:00");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [tickerItems, setTickerItems] = useState<string[]>([
    "WTI $--.- --.-%",
    "BRENT $--.- --.-%",
    "RBOB $--.---- --.-%",
    "HO $--.---- --.-%",
    "DXY ---.-- --.-%",
    "US10Y -.--% --bps",
  ]);

  useEffect(() => {
    const fetchTicker = async () => {
      try {
        const resp = await fetch("/api/prices");
        if (!resp.ok) return;
        const json = await resp.json() as { prices: any[]; error: string | null };
        if (json.error || !json.prices.length) return;

        const items: string[] = [];
        for (const p of json.prices) {
          const sign = p.changePct >= 0 ? "+" : "";
          if (p.ticker === "TNX") {
            const bps = p.change * 100;
            items.push(`US10Y ${p.price.toFixed(2)}% ${bps >= 0 ? "+" : ""}${bps.toFixed(0)}bps`);
          } else if (p.ticker === "DXY") {
            items.push(`DXY ${p.price.toFixed(2)} ${sign}${p.changePct.toFixed(2)}%`);
          } else if (p.unit === "$/gal") {
            items.push(`${p.ticker} $${p.price.toFixed(4)} ${sign}${p.changePct.toFixed(2)}%`);
          } else {
            items.push(`${p.name.toUpperCase().replace(" CRUDE", "")} $${p.price.toFixed(2)} ${sign}${p.changePct.toFixed(2)}%`);
          }
        }
        if (items.length) setTickerItems(items);
      } catch { /* keep defaults */ }
    };
    fetchTicker();
    const iv = setInterval(fetchTicker, 60000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - start) / 1000);
      const h = String(Math.floor(elapsed / 3600)).padStart(2, "0");
      const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, "0");
      const s = String(elapsed % 60).padStart(2, "0");
      setUptime(`${h}:${m}:${s}`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col">
      <ScanLine />
      <Header uptime={uptime} theme={theme} onToggleTheme={() => setTheme(t => t === "dark" ? "light" : "dark")} />
      <AlertBanner
        visible={showAlert}
        message="Red Sea corridor — Houthi forces conducted anti-ship missile strikes near Bab el-Mandeb. Multiple tankers rerouting via Cape of Good Hope. +2-3 day transit delays expected."
        onDismiss={() => setShowAlert(false)}
      />
      <LayerSelector activeLayer={activeLayer} onLayerChange={(layer) => { setActiveLayer(layer); setActiveTab(TABS[layer][0].id); }} />
      <TabBar tabs={TABS[activeLayer]} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="flex-1 overflow-y-auto p-3 md:p-4">
        <Suspense fallback={<TabLoader />}>
          {activeTab === "price-monitor" && <OilPriceSummary />}
          {activeTab === "market-signals" && <MarketSignals />}
          {activeTab === "supply-demand" && <SupplyDemand />}
          {activeTab === "opec" && <OPECCommand />}
          {activeTab === "macro" && <MacroeconomicIndicators />}
          {activeTab === "money-markets" && <MoneyMarketsPositions />}
          {activeTab === "news" && <NewsIntelligence />}
          {activeTab === "georisk" && <GeoRiskSecurity />}
          {activeTab === "infra" && <PhysicalInfrastructure />}
          {activeTab === "meteo" && <MeteorologicalImpact />}
          {activeTab === "tanker" && <TankerFlows />}
        </Suspense>
      </div>

      <DataScroller tickerItems={tickerItems} />
    </div>
  );
}
