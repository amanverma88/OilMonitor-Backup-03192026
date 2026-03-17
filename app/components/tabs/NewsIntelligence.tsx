"use client";

import { useState } from "react";

// --- Types ---
type Category = "Geopolitics" | "Macro" | "Infrastructure Disruptions" | "Supply Shocks";
type Region = "GOM" | "ME" | "N. Sea" | "Africa";

type Signal = "bullish" | "bearish" | "neutral";

interface NewsItem {
  id: number;
  time: string;
  source: string;
  headline: string;
  category: Category;
  region: Region;
  tier: 1 | 2;
  signal: Signal;
}

// --- Tier 1 sources ---
const TIER1_SOURCES = ["Reuters", "Bloomberg", "Platts", "S&P Global"];

function isTier1(source: string): boolean {
  return TIER1_SOURCES.includes(source);
}

// --- Category colors for left border ---
const categoryBorderColor: Record<Category, string> = {
  Geopolitics: "border-l-[var(--gold)]",
  Macro: "border-l-[#3b82f6]",
  "Infrastructure Disruptions": "border-l-[#dc2626]",
  "Supply Shocks": "border-l-[#a855f7]",
};

const categoryBadgeColor: Record<Category, string> = {
  Geopolitics: "bg-[var(--gold)]/15 text-[var(--gold)]",
  Macro: "bg-[#3b82f6]/15 text-[#3b82f6]",
  "Infrastructure Disruptions": "bg-[#dc2626]/15 text-[#dc2626]",
  "Supply Shocks": "bg-[#a855f7]/15 text-[#a855f7]",
};

const regionBadgeColor = "bg-[var(--border)] text-[var(--muted-foreground)]";

// --- Mock News Data (March 2026, realistic) ---
const newsData: NewsItem[] = [
  {
    id: 1,
    time: "14:23 UTC",
    source: "Reuters",
    headline: "Houthi forces launch anti-ship missile at Maersk tanker in southern Red Sea; vessel diverts to Djibouti",
    category: "Geopolitics",
    region: "ME",
    tier: 1,
    signal: "bullish",
  },
  {
    id: 2,
    time: "14:11 UTC",
    source: "Bloomberg",
    headline: "OPEC+ technical committee signals potential 500kb/d output increase for Q2 2026 amid easing compliance concerns",
    category: "Supply Shocks",
    region: "ME",
    tier: 1,
    signal: "bearish",
  },
  {
    id: 3,
    time: "13:58 UTC",
    source: "Platts",
    headline: "Shell declares force majeure on Bonny Light loadings following pipeline vandalism in Niger Delta",
    category: "Infrastructure Disruptions",
    region: "Africa",
    tier: 1,
    signal: "bullish",
  },
  {
    id: 4,
    time: "13:42 UTC",
    source: "S&P Global",
    headline: "US Fed minutes reveal hawkish bias; markets now pricing 60% chance of June rate hold",
    category: "Macro",
    region: "GOM",
    tier: 1,
    signal: "bearish",
  },
  {
    id: 5,
    time: "13:29 UTC",
    source: "TankerTrackers",
    headline: "Iranian crude exports reach 1.8mb/d in February, highest since 2018 sanctions era — satellite data",
    category: "Supply Shocks",
    region: "ME",
    tier: 2,
    signal: "bearish",
  },
  {
    id: 6,
    time: "13:14 UTC",
    source: "Reuters",
    headline: "ExxonMobil Guyana Uaru FPSO commissioning delayed to Q4 2026; Stabroek output cap unchanged",
    category: "Infrastructure Disruptions",
    region: "GOM",
    tier: 1,
    signal: "bullish",
  },
  {
    id: 7,
    time: "12:57 UTC",
    source: "Argus Media",
    headline: "North Sea Forties pipeline flow reduced 15% after compressor fault at Kinneil terminal",
    category: "Infrastructure Disruptions",
    region: "N. Sea",
    tier: 2,
    signal: "bullish",
  },
  {
    id: 8,
    time: "12:41 UTC",
    source: "Bloomberg",
    headline: "China March crude imports surge to 11.4mb/d; Shandong teapot refiners ramp on improved margins",
    category: "Macro",
    region: "ME",
    tier: 1,
    signal: "bullish",
  },
  {
    id: 9,
    time: "12:22 UTC",
    source: "OilPrice.com",
    headline: "Venezuela PDVSA resumes Jose terminal loadings after 12-day blackout; Chevron JV cargoes prioritized",
    category: "Infrastructure Disruptions",
    region: "GOM",
    tier: 2,
    signal: "bearish",
  },
  {
    id: 10,
    time: "12:08 UTC",
    source: "Platts",
    headline: "Libya NOC chairman warns of imminent eastern port closures if revenue-sharing deal collapses",
    category: "Geopolitics",
    region: "Africa",
    tier: 1,
    signal: "bullish",
  },
  {
    id: 11,
    time: "11:54 UTC",
    source: "Reuters",
    headline: "Kurdistan Region KBT pipeline flows still halted; Baghdad-Ankara talks stall over fiscal terms",
    category: "Geopolitics",
    region: "ME",
    tier: 1,
    signal: "bullish",
  },
  {
    id: 12,
    time: "11:38 UTC",
    source: "Energy Intel",
    headline: "Saudi Aramco OSP differential for April Arab Light to Asia widens by $0.40/bbl vs Oman/Dubai",
    category: "Supply Shocks",
    region: "ME",
    tier: 2,
    signal: "bullish",
  },
  {
    id: 13,
    time: "11:21 UTC",
    source: "S&P Global",
    headline: "ECB Lagarde signals rate cut path unchanged; euro weakens 0.4% supporting dollar-priced crude",
    category: "Macro",
    region: "N. Sea",
    tier: 1,
    signal: "neutral",
  },
  {
    id: 14,
    time: "11:05 UTC",
    source: "Bloomberg",
    headline: "GOM tropical disturbance tracking: NHC assigns 30% formation probability; platforms on standby",
    category: "Infrastructure Disruptions",
    region: "GOM",
    tier: 1,
    signal: "bullish",
  },
  {
    id: 15,
    time: "10:48 UTC",
    source: "Africa Energy",
    headline: "Nigeria NNPC awards 7 marginal field licenses in onshore Niger Delta; first output expected 2028",
    category: "Supply Shocks",
    region: "Africa",
    tier: 2,
    signal: "neutral",
  },
  {
    id: 16,
    time: "10:32 UTC",
    source: "Reuters",
    headline: "US DOE weekly report: crude stocks draw 3.2mb vs 1.8mb expected; Cushing down 1.1mb",
    category: "Macro",
    region: "GOM",
    tier: 1,
    signal: "bullish",
  },
  {
    id: 17,
    time: "10:15 UTC",
    source: "Vortexa",
    headline: "Floating storage off Singapore drops to 18-month low; Asian refinery runs at 84% utilization",
    category: "Supply Shocks",
    region: "ME",
    tier: 2,
    signal: "bullish",
  },
  {
    id: 18,
    time: "09:58 UTC",
    source: "Platts",
    headline: "Equinor Johan Sverdrup Phase 2 hits plateau at 755kb/d; North Sea Dated Brent strengthens",
    category: "Infrastructure Disruptions",
    region: "N. Sea",
    tier: 1,
    signal: "neutral",
  },
];

// --- Categories and Regions ---
const ALL_CATEGORIES: Category[] = [
  "Geopolitics",
  "Macro",
  "Infrastructure Disruptions",
  "Supply Shocks",
];

const ALL_REGIONS: Region[] = ["GOM", "ME", "N. Sea", "Africa"];

const regionLabels: Record<Region, string> = {
  GOM: "Gulf of Mexico",
  ME: "Middle East",
  "N. Sea": "North Sea",
  Africa: "Africa",
};

// --- Main Component ---
export default function NewsIntelligence() {
  const [activeCategories, setActiveCategories] = useState<Set<Category>>(
    new Set(ALL_CATEGORIES)
  );
  const [activeRegions, setActiveRegions] = useState<Set<Region>>(
    new Set(ALL_REGIONS)
  );

  function toggleCategory(cat: Category) {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  }

  function toggleRegion(reg: Region) {
    setActiveRegions((prev) => {
      const next = new Set(prev);
      if (next.has(reg)) {
        next.delete(reg);
      } else {
        next.add(reg);
      }
      return next;
    });
  }

  const filtered = newsData.filter(
    (n) => activeCategories.has(n.category) && activeRegions.has(n.region)
  );

  return (
    <div className="font-mono space-y-4 p-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-[var(--gold)] text-lg tracking-wider uppercase">
          News &amp; Intelligence
        </h2>
        <span className="text-xs text-[var(--muted-foreground)]">
          {filtered.length} items
        </span>
      </div>

      {/* Category Filters */}
      <div className="space-y-2">
        <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-widest">
          Categories
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_CATEGORIES.map((cat) => {
            const active = activeCategories.has(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`px-3 py-1.5 rounded text-xs border transition-colors ${
                  active
                    ? `${categoryBadgeColor[cat]} border-current`
                    : "bg-[var(--card)] text-gray-600 border-[var(--border)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Region Filters */}
      <div className="space-y-2">
        <div className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-widest">
          Regional Filter
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_REGIONS.map((reg) => {
            const active = activeRegions.has(reg);
            return (
              <button
                key={reg}
                onClick={() => toggleRegion(reg)}
                className={`px-3 py-1.5 rounded text-xs border transition-colors ${
                  active
                    ? "bg-[var(--gold)]/10 text-[var(--gold)] border-[var(--gold)]/40"
                    : "bg-[var(--card)] text-gray-600 border-[var(--border)]"
                }`}
              >
                {reg}
                <span className="ml-1 text-[10px] opacity-60">
                  {regionLabels[reg]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* News Feed */}
      <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 scrollbar-thin">
        {filtered.length === 0 && (
          <div className="text-center text-gray-600 py-8 text-sm">
            No items match current filters.
          </div>
        )}
        {filtered.map((item) => (
          <div
            key={item.id}
            className={`bg-[var(--card)] border border-[var(--border)] ${categoryBorderColor[item.category]} border-l-2 rounded-md p-3 hover:bg-[#0f0f0f] transition-colors`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                {/* Meta row */}
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="text-[10px] text-[var(--muted-foreground)]">
                    {item.time}
                  </span>
                  <span className="text-[10px] text-gray-600">|</span>
                  <span className="flex items-center gap-1">
                    {isTier1(item.source) && (
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--gold)]" />
                    )}
                    <span
                      className={`text-[11px] font-bold ${
                        isTier1(item.source)
                          ? "text-[var(--gold)]"
                          : "text-[var(--muted-foreground)]"
                      }`}
                    >
                      {item.source}
                    </span>
                  </span>
                </div>

                {/* Headline */}
                <p className="text-sm text-[var(--foreground)] leading-relaxed">
                  {item.headline}
                </p>

                {/* Tags */}
                <div className="flex items-center gap-2 mt-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded ${categoryBadgeColor[item.category]}`}
                  >
                    {item.category}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded ${regionBadgeColor}`}
                  >
                    {item.region}
                  </span>
                  {isTier1(item.source) && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--gold)]/10 text-[var(--gold)]">
                      TIER 1
                    </span>
                  )}
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                    item.signal === "bullish"
                      ? "bg-green-900/40 text-green-400 border border-green-700/50"
                      : item.signal === "bearish"
                      ? "bg-red-900/40 text-red-400 border border-red-700/50"
                      : "bg-gray-800 text-[var(--muted-foreground)] border border-gray-700/50"
                  }`}>
                    {item.signal === "bullish" ? "BULL" : item.signal === "bearish" ? "BEAR" : "NTRL"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
