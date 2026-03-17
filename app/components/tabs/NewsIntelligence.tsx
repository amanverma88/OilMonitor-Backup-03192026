"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type EventCategory = "Geopolitics" | "Weather" | "Infrastructure Disruption";
type Region = "GOM" | "ME" | "N. Sea" | "Africa" | "Asia-Pacific" | "Europe";
type Signal = "bullish" | "bearish" | "neutral";
type ImpactLevel = "high" | "medium" | "low" | "none";
type SupplySegment = "upstream" | "midstream" | "downstream";

interface SupplyImpact {
  segment: SupplySegment;
  level: ImpactLevel;
  quantification: string;
  duration: string;
}

interface DemandImpact {
  level: ImpactLevel;
  quantification: string;
  duration: string;
}

interface UnifiedEvent {
  id: number;
  time: string;
  source: string;
  headline: string;
  category: EventCategory;
  region: Region;
  signal: Signal;
  lat: number;
  lng: number;
  supplyImpact: SupplyImpact;
  demandImpact: DemandImpact;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const ALL_CATEGORIES: EventCategory[] = ["Geopolitics", "Weather", "Infrastructure Disruption"];
const ALL_REGIONS: Region[] = ["GOM", "ME", "N. Sea", "Africa", "Asia-Pacific", "Europe"];

const CATEGORY_COLOR: Record<EventCategory, string> = {
  Geopolitics: "#d97706",
  Weather: "#3b82f6",
  "Infrastructure Disruption": "#dc2626",
};

const CATEGORY_BADGE: Record<EventCategory, string> = {
  Geopolitics: "bg-[#d97706]/15 text-[#d97706]",
  Weather: "bg-[#3b82f6]/15 text-[#3b82f6]",
  "Infrastructure Disruption": "bg-[#dc2626]/15 text-[#dc2626]",
};

const IMPACT_COLOR: Record<ImpactLevel, string> = {
  high: "bg-[#dc2626]",
  medium: "bg-[#f59e0b]",
  low: "bg-[#22c55e]",
  none: "bg-[var(--border)]",
};

const IMPACT_TEXT: Record<ImpactLevel, string> = {
  high: "text-[#dc2626]",
  medium: "text-[#f59e0b]",
  low: "text-[#22c55e]",
  none: "text-[var(--muted-foreground)]",
};

/* ------------------------------------------------------------------ */
/*  Event Data (~22 events)                                            */
/* ------------------------------------------------------------------ */

const EVENTS: UnifiedEvent[] = [
  // --- Geopolitics (from GeoRisk + News) ---
  {
    id: 1, time: "14:23 UTC", source: "Reuters",
    headline: "Houthi anti-ship missile strike on Maersk tanker in southern Red Sea; vessel diverts to Djibouti",
    category: "Geopolitics", region: "ME", signal: "bullish", lat: 13.0, lng: 43.5,
    supplyImpact: { segment: "midstream", level: "high", quantification: "~1.2mb/d rerouted via Cape", duration: "ongoing" },
    demandImpact: { level: "low", quantification: "minimal", duration: "n/a" },
  },
  {
    id: 2, time: "14:11 UTC", source: "Bloomberg",
    headline: "OPEC+ technical committee signals potential 500kb/d output increase for Q2 2026",
    category: "Geopolitics", region: "ME", signal: "bearish", lat: 24.7, lng: 46.7,
    supplyImpact: { segment: "upstream", level: "high", quantification: "+500kb/d potential", duration: "Q2 2026" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 3, time: "12:08 UTC", source: "Platts",
    headline: "Libya NOC warns of imminent eastern port closures if revenue-sharing deal collapses",
    category: "Geopolitics", region: "Africa", signal: "bullish", lat: 30.5, lng: 18.6,
    supplyImpact: { segment: "upstream", level: "high", quantification: "~400kb/d at risk", duration: "2-4 weeks" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 4, time: "11:54 UTC", source: "Reuters",
    headline: "Kurdistan KBT pipeline flows halted; Baghdad-Ankara talks stall over fiscal terms",
    category: "Geopolitics", region: "ME", signal: "bullish", lat: 36.2, lng: 44.0,
    supplyImpact: { segment: "midstream", level: "high", quantification: "~450kb/d shut-in", duration: "ongoing" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 5, time: "13:29 UTC", source: "TankerTrackers",
    headline: "Iranian crude exports reach 1.8mb/d — highest since 2018 sanctions era",
    category: "Geopolitics", region: "ME", signal: "bearish", lat: 27.2, lng: 56.3,
    supplyImpact: { segment: "upstream", level: "medium", quantification: "+300kb/d above baseline", duration: "ongoing" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 6, time: "11:38 UTC", source: "Energy Intel",
    headline: "Saudi Aramco April OSP for Arab Light to Asia widens by $0.40/bbl vs Oman/Dubai",
    category: "Geopolitics", region: "ME", signal: "bullish", lat: 26.4, lng: 50.1,
    supplyImpact: { segment: "upstream", level: "low", quantification: "pricing signal only", duration: "1 month" },
    demandImpact: { level: "low", quantification: "marginal", duration: "1 month" },
  },
  {
    id: 7, time: "09:15 UTC", source: "S&P Global",
    headline: "Guyana-Venezuela Essequibo tensions escalate; naval patrol zones expanded near Stabroek block",
    category: "Geopolitics", region: "GOM", signal: "bullish", lat: 7.0, lng: -58.0,
    supplyImpact: { segment: "upstream", level: "medium", quantification: "~600kb/d at risk", duration: "weeks" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },

  // --- Weather (from Meteo) ---
  {
    id: 8, time: "13:45 UTC", source: "NHC",
    headline: "Tropical Storm Alicia — HIGH IMPACT threat to GOM platforms; 55kt winds, 998mb pressure",
    category: "Weather", region: "GOM", signal: "bullish", lat: 24.3, lng: -89.7,
    supplyImpact: { segment: "upstream", level: "high", quantification: "~300kb/d shut-in risk", duration: "3-5 days" },
    demandImpact: { level: "medium", quantification: "+80kb/d refinery disruption", duration: "1 week" },
  },
  {
    id: 9, time: "12:30 UTC", source: "IMD",
    headline: "Cyclone Asani Cat 1 — Bay of Bengal; Indian refinery operations on alert",
    category: "Weather", region: "Asia-Pacific", signal: "bullish", lat: 15.8, lng: 86.2,
    supplyImpact: { segment: "downstream", level: "medium", quantification: "~200kb/d refinery at risk", duration: "3-4 days" },
    demandImpact: { level: "low", quantification: "regional disruption", duration: "1 week" },
  },
  {
    id: 10, time: "08:00 UTC", source: "NOAA",
    headline: "NE USA cold snap — HDD anomaly +4.2; heating oil demand surge expected",
    category: "Weather", region: "GOM", signal: "bullish", lat: 42.0, lng: -72.0,
    supplyImpact: { segment: "downstream", level: "low", quantification: "refinery draw", duration: "1-2 weeks" },
    demandImpact: { level: "high", quantification: "+120kb/d distillate draw", duration: "2 weeks" },
  },
  {
    id: 11, time: "07:30 UTC", source: "ECMWF",
    headline: "Northern Europe cold anomaly — gas-to-oil switching accelerating in industrial sector",
    category: "Weather", region: "Europe", signal: "bullish", lat: 55.0, lng: 10.0,
    supplyImpact: { segment: "downstream", level: "none", quantification: "n/a", duration: "n/a" },
    demandImpact: { level: "high", quantification: "+180kb/d gas-to-oil switching", duration: "3 weeks" },
  },
  {
    id: 12, time: "11:05 UTC", source: "Bloomberg",
    headline: "GOM tropical disturbance — NHC assigns 30% formation probability; platforms on standby",
    category: "Weather", region: "GOM", signal: "bullish", lat: 26.5, lng: -86.0,
    supplyImpact: { segment: "upstream", level: "low", quantification: "precautionary", duration: "monitoring" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },

  // --- Infrastructure Disruption (from News + Meteo ports + GeoRisk cyber) ---
  {
    id: 13, time: "13:58 UTC", source: "Platts",
    headline: "Shell force majeure on Bonny Light loadings — pipeline vandalism in Niger Delta",
    category: "Infrastructure Disruption", region: "Africa", signal: "bullish", lat: 4.4, lng: 7.1,
    supplyImpact: { segment: "upstream", level: "high", quantification: "~180kb/d offline", duration: "2-3 weeks" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 14, time: "13:14 UTC", source: "Reuters",
    headline: "ExxonMobil Guyana Uaru FPSO commissioning delayed to Q4 2026",
    category: "Infrastructure Disruption", region: "GOM", signal: "bullish", lat: 6.5, lng: -57.5,
    supplyImpact: { segment: "upstream", level: "medium", quantification: "~250kb/d deferred", duration: "6+ months" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 15, time: "12:57 UTC", source: "Argus Media",
    headline: "Forties pipeline flow reduced 15% — compressor fault at Kinneil terminal",
    category: "Infrastructure Disruption", region: "N. Sea", signal: "bullish", lat: 56.0, lng: -3.3,
    supplyImpact: { segment: "midstream", level: "medium", quantification: "~70kb/d reduced", duration: "1-2 weeks" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 16, time: "12:22 UTC", source: "OilPrice.com",
    headline: "Venezuela PDVSA resumes Jose terminal loadings after 12-day blackout",
    category: "Infrastructure Disruption", region: "GOM", signal: "bearish", lat: 10.2, lng: -65.0,
    supplyImpact: { segment: "midstream", level: "low", quantification: "~120kb/d restored", duration: "resolved" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 17, time: "09:58 UTC", source: "Platts",
    headline: "Equinor Johan Sverdrup Phase 2 hits plateau at 755kb/d; Dated Brent strengthens",
    category: "Infrastructure Disruption", region: "N. Sea", signal: "neutral", lat: 58.9, lng: 2.5,
    supplyImpact: { segment: "upstream", level: "low", quantification: "plateau reached", duration: "sustained" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 18, time: "10:15 UTC", source: "Vortexa",
    headline: "Floating storage off Singapore at 18-month low; Asian refinery runs at 84%",
    category: "Infrastructure Disruption", region: "Asia-Pacific", signal: "bullish", lat: 1.3, lng: 103.8,
    supplyImpact: { segment: "midstream", level: "low", quantification: "storage drawdown", duration: "ongoing" },
    demandImpact: { level: "medium", quantification: "strong throughput", duration: "ongoing" },
  },
  {
    id: 19, time: "06:20 UTC", source: "CyberAv3ngers Intel",
    headline: "VOLTZITE APT targeting US Gulf Coast pipeline SCADA systems — active campaign detected",
    category: "Infrastructure Disruption", region: "GOM", signal: "bullish", lat: 29.5, lng: -93.5,
    supplyImpact: { segment: "midstream", level: "medium", quantification: "~800kb/d pipeline at risk", duration: "active" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 20, time: "08:45 UTC", source: "MarineTraffic",
    headline: "Houston Ship Channel restricted — TS Alicia precautionary protocols; 25kt gusts",
    category: "Infrastructure Disruption", region: "GOM", signal: "bullish", lat: 29.7, lng: -95.0,
    supplyImpact: { segment: "midstream", level: "high", quantification: "~2.5mb/d throughput at risk", duration: "2-3 days" },
    demandImpact: { level: "medium", quantification: "refinery feedstock delays", duration: "3-5 days" },
  },
  {
    id: 21, time: "10:48 UTC", source: "Africa Energy",
    headline: "Nigeria NNPC awards 7 marginal field licenses — first output expected 2028",
    category: "Infrastructure Disruption", region: "Africa", signal: "neutral", lat: 5.9, lng: 5.7,
    supplyImpact: { segment: "upstream", level: "low", quantification: "future capacity", duration: "2028+" },
    demandImpact: { level: "none", quantification: "n/a", duration: "n/a" },
  },
  {
    id: 22, time: "07:00 UTC", source: "Port Authority",
    headline: "Ningbo-Zhoushan port fog advisory — vessel arrivals restricted to daylight hours",
    category: "Infrastructure Disruption", region: "Asia-Pacific", signal: "neutral", lat: 30.0, lng: 122.0,
    supplyImpact: { segment: "midstream", level: "low", quantification: "minor delays", duration: "1-2 days" },
    demandImpact: { level: "low", quantification: "feedstock delay", duration: "1-2 days" },
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function SignalBadge({ signal }: { signal: Signal }) {
  const cls =
    signal === "bullish" ? "bg-[#22c55e]/10 text-[#22c55e] border-[#22c55e]/30"
    : signal === "bearish" ? "bg-[#dc2626]/10 text-[#dc2626] border-[#dc2626]/30"
    : "bg-[var(--muted-foreground)]/10 text-[var(--muted-foreground)] border-[var(--muted-foreground)]/30";
  const icon = signal === "bullish" ? "\u25B2" : signal === "bearish" ? "\u25BC" : "\u25C6";
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold tracking-wider uppercase px-1.5 py-0.5 rounded border ${cls}`}>
      {icon} {signal === "bullish" ? "BULL" : signal === "bearish" ? "BEAR" : "NTRL"}
    </span>
  );
}

function ImpactBadge({ label, level, quant, dur }: { label: string; level: ImpactLevel; quant: string; dur: string }) {
  if (level === "none") return null;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[10px] tracking-wider uppercase px-2 py-0.5 rounded border border-current/20 ${IMPACT_TEXT[level]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${IMPACT_COLOR[level]}`} />
      {label} {level.toUpperCase()} {quant !== "n/a" && quant !== "minimal" && quant !== "negligible" ? `· ${quant}` : ""} {dur !== "n/a" ? `· ${dur}` : ""}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Impact Matrix Heatmap                                              */
/* ------------------------------------------------------------------ */

function ImpactMatrix({ events, selectedId, onSelect }: {
  events: UnifiedEvent[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  const cols = ["upstream", "midstream", "downstream", "demand", "signal"] as const;

  function cellLevel(ev: UnifiedEvent, col: typeof cols[number]): ImpactLevel {
    if (col === "signal") return ev.signal === "bullish" ? "high" : ev.signal === "bearish" ? "medium" : "low";
    if (col === "demand") return ev.demandImpact.level;
    // supply columns
    if (ev.supplyImpact.segment === col) return ev.supplyImpact.level;
    return "none";
  }

  function cellTooltip(ev: UnifiedEvent, col: typeof cols[number]): string {
    if (col === "signal") return ev.signal.toUpperCase();
    if (col === "demand") {
      if (ev.demandImpact.level === "none") return "No demand impact";
      return `${ev.demandImpact.level.toUpperCase()}: ${ev.demandImpact.quantification} (${ev.demandImpact.duration})`;
    }
    if (ev.supplyImpact.segment === col) {
      return `${ev.supplyImpact.level.toUpperCase()}: ${ev.supplyImpact.quantification} (${ev.supplyImpact.duration})`;
    }
    return "—";
  }

  const signalColor = (s: Signal) =>
    s === "bullish" ? "bg-[#22c55e]" : s === "bearish" ? "bg-[#dc2626]" : "bg-[var(--muted-foreground)]";

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-[10px]">
          <thead>
            <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] uppercase tracking-wider">
              <th className="text-left p-2 font-medium min-w-[200px] sticky left-0 bg-[var(--card)] z-10">Event</th>
              <th className="p-2 font-medium text-center w-16">UP</th>
              <th className="p-2 font-medium text-center w-16">MID</th>
              <th className="p-2 font-medium text-center w-16">DWN</th>
              <th className="p-2 font-medium text-center w-16">DEMAND</th>
              <th className="p-2 font-medium text-center w-16">SIGNAL</th>
            </tr>
          </thead>
          <tbody>
            {events.map((ev) => (
              <tr
                key={ev.id}
                onClick={() => onSelect(ev.id)}
                className={`border-b border-[var(--border)]/30 cursor-pointer transition-colors ${
                  selectedId === ev.id ? "bg-[var(--gold)]/10" : "hover:bg-[var(--accent)]/30"
                }`}
              >
                <td className="p-2 sticky left-0 bg-[var(--card)] z-10">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLOR[ev.category] }} />
                    <span className="text-[var(--foreground)] truncate max-w-[220px]">{ev.headline}</span>
                  </div>
                </td>
                {cols.map((col) => {
                  const level = cellLevel(ev, col);
                  if (col === "signal") {
                    return (
                      <td key={col} className="p-2 text-center">
                        <div className={`w-6 h-4 rounded mx-auto ${signalColor(ev.signal)} opacity-70`} />
                      </td>
                    );
                  }
                  return (
                    <td key={col} className="p-2 text-center" title={cellTooltip(ev, col)}>
                      <div className={`w-6 h-4 rounded mx-auto ${IMPACT_COLOR[level]} ${level === "none" ? "opacity-20" : "opacity-70"}`} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Legend */}
      <div className="flex items-center gap-4 px-3 py-2 border-t border-[var(--border)]/50 text-[10px] text-[var(--muted-foreground)]">
        <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-[#dc2626] opacity-70" /> HIGH</span>
        <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-[#f59e0b] opacity-70" /> MEDIUM</span>
        <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-[#22c55e] opacity-70" /> LOW</span>
        <span className="flex items-center gap-1"><span className="w-3 h-2 rounded bg-[var(--border)] opacity-40" /> N/A</span>
        <span className="ml-auto">UP=Upstream · MID=Midstream · DWN=Downstream</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export default function NewsIntelligence() {
  const [activeCategories, setActiveCategories] = useState<Set<EventCategory>>(new Set(ALL_CATEGORIES));
  const [activeRegions, setActiveRegions] = useState<Set<Region>>(new Set(ALL_REGIONS));
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);

  // Leaflet
  const [mounted, setMounted] = useState(false);
  const [L, setL] = useState<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const layerGroupsRef = useRef<Record<EventCategory, any>>({} as any);
  const markersRef = useRef<Map<number, any>>(new Map());
  const feedRef = useRef<HTMLDivElement>(null);

  // Dynamic Leaflet import
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const leaflet = await import("leaflet");
      if (!cancelled) {
        setL(leaflet.default || leaflet);
        setMounted(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mounted || !L || !mapContainerRef.current || leafletMap.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [25, 20],
      zoom: 2,
      minZoom: 2,
      maxZoom: 8,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: "topright" }).addTo(map);

    // Create layer groups per category
    for (const cat of ALL_CATEGORIES) {
      const group = L.layerGroup().addTo(map);
      layerGroupsRef.current[cat] = group;
    }

    leafletMap.current = map;

    return () => {
      map.remove();
      leafletMap.current = null;
      layerGroupsRef.current = {} as any;
      markersRef.current.clear();
    };
  }, [mounted, L]);

  // Update markers when filters change
  useEffect(() => {
    if (!L || !leafletMap.current) return;

    // Clear all layer groups
    for (const cat of ALL_CATEGORIES) {
      layerGroupsRef.current[cat]?.clearLayers();
    }
    markersRef.current.clear();

    const filtered = EVENTS.filter(
      (ev) => activeCategories.has(ev.category) && activeRegions.has(ev.region)
    );

    for (const ev of filtered) {
      const color = CATEGORY_COLOR[ev.category];
      const signalIcon = ev.signal === "bullish" ? "\u25B2" : ev.signal === "bearish" ? "\u25BC" : "\u25C6";
      const signalColor = ev.signal === "bullish" ? "#22c55e" : ev.signal === "bearish" ? "#dc2626" : "#9ca3af";

      const marker = L.circleMarker([ev.lat, ev.lng], {
        radius: 7,
        fillColor: color,
        color: color,
        weight: 2,
        opacity: 0.9,
        fillOpacity: 0.5,
      });

      marker.bindPopup(
        `<div style="font-family:monospace;font-size:11px;max-width:260px;line-height:1.4">
          <div style="font-weight:bold;color:${color};margin-bottom:4px">${ev.category.toUpperCase()}</div>
          <div style="margin-bottom:6px">${ev.headline}</div>
          <div style="display:flex;gap:8px;font-size:10px">
            <span style="color:${signalColor}">${signalIcon} ${ev.signal.toUpperCase()}</span>
            <span style="opacity:0.6">${ev.region}</span>
          </div>
          ${ev.supplyImpact.level !== "none" ? `<div style="font-size:10px;margin-top:4px;color:#f59e0b">SUPPLY: ${ev.supplyImpact.segment.toUpperCase()} ${ev.supplyImpact.level.toUpperCase()} · ${ev.supplyImpact.quantification}</div>` : ""}
          ${ev.demandImpact.level !== "none" ? `<div style="font-size:10px;margin-top:2px;color:#3b82f6">DEMAND: ${ev.demandImpact.level.toUpperCase()} · ${ev.demandImpact.quantification}</div>` : ""}
        </div>`,
        { className: "dark-tooltip" }
      );

      marker.on("click", () => {
        setSelectedEventId(ev.id);
        // Scroll feed to event
        const el = document.getElementById(`event-${ev.id}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      });

      layerGroupsRef.current[ev.category]?.addLayer(marker);
      markersRef.current.set(ev.id, marker);
    }
  }, [L, activeCategories, activeRegions]);

  // Toggle category layers on map
  const toggleCategory = useCallback((cat: EventCategory) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
        if (leafletMap.current && layerGroupsRef.current[cat]) {
          leafletMap.current.removeLayer(layerGroupsRef.current[cat]);
        }
      } else {
        next.add(cat);
        if (leafletMap.current && layerGroupsRef.current[cat]) {
          leafletMap.current.addLayer(layerGroupsRef.current[cat]);
        }
      }
      return next;
    });
  }, []);

  const toggleRegion = useCallback((reg: Region) => {
    setActiveRegions((prev) => {
      const next = new Set(prev);
      next.has(reg) ? next.delete(reg) : next.add(reg);
      return next;
    });
  }, []);

  // Click event card → fly to marker
  const handleEventClick = useCallback((ev: UnifiedEvent) => {
    setSelectedEventId(ev.id);
    if (leafletMap.current) {
      leafletMap.current.flyTo([ev.lat, ev.lng], 5, { duration: 0.8 });
      const marker = markersRef.current.get(ev.id);
      marker?.openPopup();
    }
  }, []);

  const filtered = EVENTS.filter(
    (ev) => activeCategories.has(ev.category) && activeRegions.has(ev.region)
  );

  const catCounts = ALL_CATEGORIES.map((cat) => ({
    cat,
    count: EVENTS.filter((ev) => ev.category === cat && activeRegions.has(ev.region)).length,
  }));

  return (
    <div className="font-mono bg-[var(--background)] text-[var(--foreground)] p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            News &amp; Intelligence
          </h1>
          <p className="text-[var(--muted-foreground)] text-xs mt-0.5">
            Unified event monitoring — geopolitical, weather, and infrastructure disruptions
          </p>
        </div>
        <span className="text-xs text-[var(--muted-foreground)]">{filtered.length} events active</span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {catCounts.map(({ cat, count }) => {
          const active = activeCategories.has(cat);
          return (
            <button
              key={cat}
              onClick={() => toggleCategory(cat)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs border transition-all ${
                active
                  ? `${CATEGORY_BADGE[cat]} border-current`
                  : "bg-[var(--card)] text-gray-600 border-[var(--border)] opacity-50"
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: active ? CATEGORY_COLOR[cat] : "#555" }} />
              {cat}
              <span className="text-[10px] opacity-70">({count})</span>
            </button>
          );
        })}
        <span className="text-[var(--border)] mx-1">|</span>
        {ALL_REGIONS.map((reg) => {
          const active = activeRegions.has(reg);
          return (
            <button
              key={reg}
              onClick={() => toggleRegion(reg)}
              className={`px-2 py-1.5 rounded text-[10px] border transition-colors ${
                active
                  ? "bg-[var(--gold)]/10 text-[var(--gold)] border-[var(--gold)]/40"
                  : "bg-[var(--card)] text-gray-600 border-[var(--border)] opacity-50"
              }`}
            >
              {reg}
            </button>
          );
        })}
      </div>

      {/* ============================================================ */}
      {/*  Feed (left) + Map (right) — side by side                    */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4">
        {/* Event Feed — Left Panel */}
        <div>
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-3">
            Event Feed
          </h2>
          <div ref={feedRef} className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {filtered.length === 0 && (
              <div className="text-center text-[var(--muted-foreground)] py-8 text-sm">
                No events match current filters.
              </div>
            )}
            {filtered.map((ev) => (
              <div
                key={ev.id}
                id={`event-${ev.id}`}
                onClick={() => handleEventClick(ev)}
                className={`bg-[var(--card)] border rounded-lg p-2.5 cursor-pointer transition-all ${
                  selectedEventId === ev.id
                    ? "border-[var(--gold)] ring-1 ring-[var(--gold)]/30"
                    : "border-[var(--border)] hover:border-[var(--border)]/80"
                }`}
                style={{ borderLeftWidth: 3, borderLeftColor: CATEGORY_COLOR[ev.category] }}
              >
                {/* Badges row */}
                <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold tracking-wider ${CATEGORY_BADGE[ev.category]}`}>
                    {ev.category === "Infrastructure Disruption" ? "INFRA" : ev.category.toUpperCase()}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--border)] text-[var(--muted-foreground)]">
                    {ev.region}
                  </span>
                  <SignalBadge signal={ev.signal} />
                </div>

                {/* Headline */}
                <p className="text-xs text-[var(--foreground)] leading-relaxed mb-1.5">{ev.headline}</p>

                {/* Source + time */}
                <div className="text-[9px] text-[var(--muted-foreground)] mb-1.5">
                  {ev.source} · {ev.time}
                </div>

                {/* Supply / Demand implications */}
                <div className="flex flex-wrap gap-1.5">
                  <ImpactBadge
                    label={ev.supplyImpact.segment.toUpperCase()}
                    level={ev.supplyImpact.level}
                    quant={ev.supplyImpact.quantification}
                    dur={ev.supplyImpact.duration}
                  />
                  <ImpactBadge
                    label="DEMAND"
                    level={ev.demandImpact.level}
                    quant={ev.demandImpact.quantification}
                    dur={ev.demandImpact.duration}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Map — Right Panel */}
        <div>
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-3">
            Event Map
          </h2>
          <div className="rounded-lg overflow-hidden border border-[var(--border)]">
            {!mounted ? (
              <div className="h-[420px] bg-[var(--card)] flex items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-5 h-5 border-2 border-[var(--gold)]/30 border-t-[var(--gold)] rounded-full animate-spin" />
                  <span className="text-[10px] text-[var(--muted-foreground)] tracking-widest">LOADING MAP...</span>
                </div>
              </div>
            ) : (
              <div ref={mapContainerRef} style={{ height: 420, width: "100%" }} />
            )}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/*  Impact Matrix — Below feed + map                            */}
      {/* ============================================================ */}
      <section>
        <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)] mb-3">
          Impact Matrix — Supply &amp; Demand Analysis
        </h2>
        <ImpactMatrix events={filtered} selectedId={selectedEventId} onSelect={(id) => {
          const ev = EVENTS.find(e => e.id === id);
          if (ev) handleEventClick(ev);
        }} />
      </section>
    </div>
  );
}
