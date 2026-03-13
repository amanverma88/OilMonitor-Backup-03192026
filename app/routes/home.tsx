"use client";

import { useState, useEffect, lazy, Suspense } from "react";

// Oil Price & Summary
const OilPriceSummary = lazy(() => import("../components/tabs/OilPriceSummary"));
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
    { title: "Oil Terminal — Infrastructure & Market Intelligence" },
    { name: "description", content: "Real-time oil market intelligence, infrastructure monitoring, and geopolitical risk analysis." },
  ];
}

type LayerId = "summary" | "fundamentals" | "events";

interface TabDef {
  id: string;
  label: string;
  shortLabel: string;
}

const LAYERS: { id: LayerId; label: string; shortLabel: string }[] = [
  { id: "summary", label: "OIL PRICE & SUMMARY", shortLabel: "SUMMARY" },
  { id: "fundamentals", label: "MARKET FUNDAMENTALS", shortLabel: "FUNDAMENTALS" },
  { id: "events", label: "EVENTS", shortLabel: "EVENTS" },
];

const TABS: Record<LayerId, TabDef[]> = {
  summary: [
    { id: "price-summary", label: "OIL PRICE & SUMMARY", shortLabel: "SUMMARY" },
  ],
  fundamentals: [
    { id: "supply-demand", label: "MONTHLY SUPPLY-DEMAND", shortLabel: "SUPPLY" },
    { id: "opec", label: "OPEC+ COMMAND", shortLabel: "OPEC+" },
    { id: "macro", label: "MACROECONOMIC INDICATORS", shortLabel: "MACRO" },
    { id: "money-markets", label: "MONEY MARKETS POSITIONS", shortLabel: "POSITIONS" },
  ],
  events: [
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
      <div className="scan-line absolute inset-x-0 h-[2px] bg-[#d97706]" />
    </div>
  );
}

function AlertBanner({ visible, message, onDismiss }: { visible: boolean; message: string; onDismiss: () => void }) {
  if (!visible) return null;
  return (
    <div className="flash-alert bg-[#dc2626]/10 border-y border-[#dc2626]/40 px-4 py-2 flex items-center gap-3">
      <div className="w-2 h-2 rounded-full bg-[#dc2626] shrink-0 animate-pulse" />
      <span className="text-[#dc2626] text-[10px] font-bold tracking-widest uppercase shrink-0">
        SUPPLY SHOCK ALERT
      </span>
      <span className="text-[#e2e8f0] text-[11px] flex-1 truncate">{message}</span>
      <button onClick={onDismiss} className="text-[#64748b] hover:text-[#e2e8f0] text-xs shrink-0">
        DISMISS
      </button>
    </div>
  );
}

function DataScroller({ tickerItems }: { tickerItems: string[] }) {
  const all = [...tickerItems, ...STATIC_TICKER];
  const doubled = [...all, ...all];
  return (
    <div className="h-7 bg-[#0a0a0a] border-t border-[#1e1e1e] overflow-hidden flex items-center">
      <div className="scroll-ticker flex whitespace-nowrap gap-8 text-[10px] tracking-wider">
        {doubled.map((item, i) => {
          const isNeg = item.includes("-");
          const isPos = item.includes("+");
          return (
            <span key={i} className="flex items-center gap-1.5">
              <span className="text-[#64748b]">///</span>
              <span className={isNeg ? "text-[#dc2626]" : isPos ? "text-[#22c55e]" : "text-[#e2e8f0]/70"}>
                {item}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Header({ uptime }: { uptime: string }) {
  const [clock, setClock] = useState("");
  useEffect(() => {
    const tick = () => setClock(new Date().toISOString().slice(11, 19) + " UTC");
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-[#0a0a0a] border-b border-[#1e1e1e]">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#d97706] pulse-gold" />
          <span className="text-[#d97706] text-sm font-bold tracking-[0.2em]">
            OIL TERMINAL
          </span>
        </div>
        <span className="hidden sm:inline text-[#64748b] text-[10px] tracking-wider">
          INFRASTRUCTURE & MARKET INTELLIGENCE
        </span>
      </div>
      <div className="flex items-center gap-4 text-[10px] text-[#64748b] tracking-wider">
        <span className="hidden sm:inline">UPTIME {uptime}</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
          LIVE
        </span>
        <span>{clock}</span>
      </div>
    </div>
  );
}

function LayerSelector({ activeLayer, onLayerChange }: { activeLayer: LayerId; onLayerChange: (l: LayerId) => void }) {
  return (
    <div className="flex bg-[#050505] border-b border-[#1e1e1e]">
      {LAYERS.map((layer) => (
        <button
          key={layer.id}
          onClick={() => onLayerChange(layer.id)}
          className={`flex-1 py-2.5 text-center text-[11px] tracking-[0.2em] uppercase transition-all border-b-2 ${
            activeLayer === layer.id
              ? "text-[#d97706] border-[#d97706] bg-[#0a0a0a]"
              : "text-[#64748b] border-transparent hover:text-[#e2e8f0] hover:bg-[#0a0a0a]/30"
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
    <div className="flex border-b border-[#1e1e1e] bg-[#050505] overflow-x-auto no-scrollbar">
      {tabs.map((tab, i) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`
            relative px-3 md:px-4 py-2.5 text-[11px] tracking-[0.15em] whitespace-nowrap transition-all
            ${activeTab === tab.id
              ? "text-[#d97706] bg-[#0a0a0a]"
              : "text-[#64748b] hover:text-[#e2e8f0] hover:bg-[#0a0a0a]/50"
            }
          `}
        >
          <span className="text-[#64748b] mr-1.5 text-[9px]">{String(i + 1).padStart(2, "0")}</span>
          <span className="hidden lg:inline">{tab.label}</span>
          <span className="lg:hidden">{tab.shortLabel}</span>
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#d97706]" />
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
        <div className="w-6 h-6 border-2 border-[#d97706]/30 border-t-[#d97706] rounded-full animate-spin" />
        <span className="text-[10px] text-[#64748b] tracking-widest">LOADING SECTOR DATA...</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [activeLayer, setActiveLayer] = useState<LayerId>("summary");
  const [activeTab, setActiveTab] = useState("price-summary");
  const [showAlert, setShowAlert] = useState(true);
  const [uptime, setUptime] = useState("00:00:00");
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

  return (
    <div className="min-h-screen bg-[#050505] text-[#e2e8f0] flex flex-col">
      <ScanLine />
      <Header uptime={uptime} />
      <AlertBanner
        visible={showAlert}
        message="Red Sea corridor — Houthi forces conducted anti-ship missile strikes near Bab el-Mandeb. Multiple tankers rerouting via Cape of Good Hope. +2-3 day transit delays expected."
        onDismiss={() => setShowAlert(false)}
      />
      <LayerSelector activeLayer={activeLayer} onLayerChange={(layer) => { setActiveLayer(layer); setActiveTab(TABS[layer][0].id); }} />
      <TabBar tabs={TABS[activeLayer]} activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="flex-1 overflow-y-auto p-3 md:p-4">
        <Suspense fallback={<TabLoader />}>
          {activeTab === "price-summary" && <OilPriceSummary />}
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
