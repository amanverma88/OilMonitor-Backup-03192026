"use client";

import { useState, useEffect, useRef } from "react";

type StormRegion = "Atlantic" | "Pacific" | "Indian Ocean" | "Mediterranean";
type OilPriceImpact = "high" | "moderate" | "low" | "negligible";

const ALL_STORM_REGIONS: StormRegion[] = ["Atlantic", "Pacific", "Indian Ocean", "Mediterranean"];

const storms = [
  {
    name: "Tropical Storm Alicia",
    designation: "AL012026",
    category: "Tropical Storm",
    categoryNum: 0,
    position: { lat: 24.3, lon: -89.7 },
    movement: "NNW at 8 kt",
    windSpeed: 55,
    pressure: 998,
    threat: "Moderate threat to Gulf of Mexico platforms. Shell and BP initiating non-essential personnel evacuation from shelf assets. Watch zone: MC/GC blocks.",
    region: "Atlantic" as StormRegion,
    oilPriceImpact: "high" as OilPriceImpact,
  },
  {
    name: "Cyclone Asani",
    designation: "BOB012026",
    category: "Category 1",
    categoryNum: 1,
    position: { lat: 15.8, lon: 86.2 },
    movement: "NW at 12 kt",
    windSpeed: 75,
    pressure: 985,
    threat: "Low direct threat to oil infrastructure. Monitor for disruptions to India east coast refinery logistics and tanker traffic in Bay of Bengal.",
    region: "Indian Ocean" as StormRegion,
    oilPriceImpact: "low" as OilPriceImpact,
  },
  {
    name: "Ex-TC Gabrielle",
    designation: "EP032026",
    category: "Post-Tropical",
    categoryNum: -1,
    position: { lat: 32.1, lon: -122.5 },
    movement: "ENE at 15 kt",
    windSpeed: 35,
    pressure: 1005,
    threat: "Minimal infrastructure risk. Residual swell may affect offshore California platforms. No operational impacts expected.",
    region: "Pacific" as StormRegion,
    oilPriceImpact: "negligible" as OilPriceImpact,
  },
  {
    name: "Subtropical Depression Four",
    designation: "AL042026",
    category: "Subtropical Depression",
    categoryNum: 0,
    position: { lat: 27.6, lon: -78.4 },
    movement: "N at 5 kt",
    windSpeed: 30,
    pressure: 1008,
    threat: "Low threat. Monitor for potential development if system moves over warm Gulf Stream waters. No current impact on shipping lanes.",
    region: "Atlantic" as StormRegion,
    oilPriceImpact: "low" as OilPriceImpact,
  },
];

const climateAnomalies = [
  { region: "NE USA", currentTemp: 2, normalTemp: 6, unit: "C", hddCdd: "HDD", hddCddValue: 482, demandImpact: "Above-normal heating demand; +120kb/d distillate draw" },
  { region: "Gulf Coast", currentTemp: 22, normalTemp: 20, unit: "C", hddCdd: "CDD", hddCddValue: 12, demandImpact: "Near-normal; minimal demand impact" },
  { region: "Northern Europe", currentTemp: 1, normalTemp: 5, unit: "C", hddCdd: "HDD", hddCddValue: 510, demandImpact: "Cold snap driving +180kb/d gas-to-oil switching" },
  { region: "China East Coast", currentTemp: 14, normalTemp: 12, unit: "C", hddCdd: "HDD", hddCddValue: 195, demandImpact: "Slightly warm; heating demand -40kb/d vs seasonal" },
  { region: "Japan", currentTemp: 7, normalTemp: 10, unit: "C", hddCdd: "HDD", hddCddValue: 380, demandImpact: "Cold anomaly; LNG demand elevated, refinery runs +2%" },
  { region: "India", currentTemp: 34, normalTemp: 31, unit: "C", hddCdd: "CDD", hddCddValue: 145, demandImpact: "Early heat wave; diesel gen-set demand +90kb/d" },
];

const portTerminals = [
  { name: "Houston Ship Channel", status: "Restricted" as const, reason: "TS Alicia precautionary protocols — inbound vessels only", weather: "Rain, 25kt gusts", waveHeight: 2.4 },
  { name: "CPC Terminal, Novorossiysk", status: "Open" as const, reason: "", weather: "Overcast, calm", waveHeight: 0.8 },
  { name: "Ras Tanura", status: "Open" as const, reason: "", weather: "Clear, light winds", waveHeight: 0.5 },
  { name: "Fujairah", status: "Open" as const, reason: "", weather: "Hazy, 10kt E wind", waveHeight: 0.9 },
  { name: "Rotterdam Europoort", status: "Open" as const, reason: "", weather: "Overcast, 15kt W wind", waveHeight: 1.2 },
  { name: "Ningbo-Zhoushan", status: "Restricted" as const, reason: "Dense fog advisory — visibility <500m", weather: "Fog, calm", waveHeight: 0.4 },
];

const categoryColor = (cat: number) => {
  if (cat >= 4) return "bg-red-600";
  if (cat >= 3) return "bg-red-500";
  if (cat >= 2) return "bg-orange-500";
  if (cat >= 1) return "bg-yellow-500";
  if (cat === 0) return "bg-yellow-600";
  return "bg-[var(--muted-foreground)]";
};

const categoryBarWidth = (cat: number) => {
  if (cat >= 4) return "w-full";
  if (cat >= 3) return "w-4/5";
  if (cat >= 2) return "w-3/5";
  if (cat >= 1) return "w-2/5";
  if (cat === 0) return "w-1/5";
  return "w-[10%]";
};

const categoryColorHex = (cat: number): string => {
  if (cat >= 4) return "#dc2626";
  if (cat >= 3) return "#ef4444";
  if (cat >= 2) return "#f97316";
  if (cat >= 1) return "#eab308";
  if (cat === 0) return "#ca8a04";
  return "var(--muted-foreground)";
};

const oilPriceImpactBadge = (impact: OilPriceImpact) => {
  switch (impact) {
    case "high":
      return <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-900/40 text-red-400 border border-red-700/50">HIGH IMPACT</span>;
    case "moderate":
      return <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-orange-900/40 text-orange-400 border border-orange-700/50">MOD IMPACT</span>;
    case "low":
      return <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-900/40 text-yellow-400 border border-yellow-700/50">LOW IMPACT</span>;
    case "negligible":
      return <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-gray-800 text-[var(--muted-foreground)] border border-gray-700/50">NEGLIGIBLE</span>;
  }
};

const portStatusStyle = (status: string) => {
  switch (status) {
    case "Open": return "bg-green-900/50 text-green-400 border border-green-700/50";
    case "Restricted": return "bg-yellow-900/40 text-yellow-400 border border-yellow-700/50";
    case "Closed": return "bg-red-900/40 text-red-400 border border-red-700/50";
    default: return "text-[var(--muted-foreground)]";
  }
};

export default function MeteorologicalImpact() {
  const [now, setNow] = useState(new Date());
  const [activeRegions, setActiveRegions] = useState<Set<StormRegion>>(
    new Set(ALL_STORM_REGIONS)
  );
  const [L, setL] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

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

  useEffect(() => {
    if (!L || !mounted) return;
    const container = document.getElementById("storm-map");
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [20, -30],
      zoom: 2,
      zoomControl: true,
      attributionControl: false,
    });
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    storms.forEach((storm) => {
      const color = categoryColorHex(storm.categoryNum);
      const radius = storm.categoryNum >= 3 ? 12 : storm.categoryNum >= 1 ? 10 : 8;
      L.circleMarker([storm.position.lat, storm.position.lon], {
        radius,
        color,
        fillColor: color,
        fillOpacity: 0.6,
        weight: 2,
      })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:monospace;font-size:12px;"><strong>${storm.name}</strong><br/>${storm.category}</div>`
        );
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [L, mounted]);

  function toggleRegion(reg: StormRegion) {
    setActiveRegions((prev) => {
      const next = new Set(prev);
      if (next.has(reg)) {
        if (next.size > 1) next.delete(reg);
      } else {
        next.add(reg);
      }
      return next;
    });
  }

  const filteredStorms = storms.filter((s) => activeRegions.has(s.region));

  return (
    <div className="space-y-6 font-mono text-[var(--foreground)]">
      {/* Storm Tracking */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Storm Tracking — Active Weather Systems
          </h2>
          <span className="text-[10px] text-[var(--muted-foreground)]">{storms.length} systems tracked</span>
        </div>

        {/* Storm Map */}
        <div className="border-b border-[var(--border)]">
          <div id="storm-map" style={{ height: 280, width: "100%" }} />
        </div>

        {/* Region Filter Toggles */}
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <div className="flex flex-wrap gap-2">
            {ALL_STORM_REGIONS.map((reg) => {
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
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {filteredStorms.map((storm) => (
            <div key={storm.designation} className="p-4 hover:bg-[#111] transition-colors">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[var(--foreground)]">{storm.name}</span>
                    <span className="text-[10px] text-[var(--muted-foreground)] bg-[var(--border)] px-1.5 py-0.5 rounded">{storm.designation}</span>
                  </div>
                  <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                    {storm.position.lat.toFixed(1)}°N, {storm.position.lon > 0 ? storm.position.lon.toFixed(1) + "°E" : Math.abs(storm.position.lon).toFixed(1) + "°W"}
                    {" — Moving "}{storm.movement}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="flex items-center gap-2 justify-end">
                    <span className="text-xs font-bold">{storm.category}</span>
                    {oilPriceImpactBadge(storm.oilPriceImpact)}
                  </div>
                  <div className="text-[10px] text-[var(--muted-foreground)]">
                    {storm.windSpeed} kt / {storm.pressure} mb
                  </div>
                </div>
              </div>
              {/* Severity bar */}
              <div className="mb-2">
                <div className="w-full h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${categoryColor(storm.categoryNum)} ${categoryBarWidth(storm.categoryNum)}`} />
                </div>
              </div>
              <div className="text-[10px] text-[var(--muted-foreground)] leading-relaxed">
                <span className="text-[var(--muted-foreground)] uppercase font-bold tracking-wider">Threat Assessment: </span>
                {storm.threat}
              </div>
            </div>
          ))}
        </div>
        <div className="px-4 py-2 border-t border-[var(--border)] text-[10px] text-[var(--muted-foreground)]">
          Source: NHC / JTWC — Positions valid as of 12 Mar 2026 06:00 UTC
        </div>
      </div>

      {/* Climate Anomalies */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Climate Anomalies — Demand Center Temperature Monitor
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] uppercase tracking-wider">
                <th className="px-4 py-2 text-left">Region</th>
                <th className="px-4 py-2 text-right">Current</th>
                <th className="px-4 py-2 text-right">Normal</th>
                <th className="px-4 py-2 text-right">Anomaly</th>
                <th className="px-4 py-2 text-right">HDD/CDD</th>
                <th className="px-4 py-2 text-left">Demand Impact</th>
              </tr>
            </thead>
            <tbody>
              {climateAnomalies.map((a) => {
                const anomaly = a.currentTemp - a.normalTemp;
                const isCold = anomaly < 0;
                const anomalyColor = isCold ? "text-blue-400" : anomaly > 0 ? "text-red-400" : "text-[var(--muted-foreground)]";
                const anomalyBg = isCold ? "bg-blue-950/20" : anomaly > 2 ? "bg-red-950/20" : "";

                return (
                  <tr key={a.region} className={`border-b border-[var(--border)]/50 hover:bg-[#111] transition-colors ${anomalyBg}`}>
                    <td className="px-4 py-2 font-medium text-[var(--foreground)]">{a.region}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{a.currentTemp}°{a.unit}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-[var(--muted-foreground)]">{a.normalTemp}°{a.unit}</td>
                    <td className={`px-4 py-2 text-right tabular-nums font-bold ${anomalyColor}`}>
                      {anomaly > 0 ? "+" : ""}{anomaly}°{a.unit}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        a.hddCdd === "HDD" ? "bg-blue-900/40 text-blue-400 border border-blue-800/50" : "bg-red-900/40 text-red-400 border border-red-800/50"
                      }`}>
                        {a.hddCdd} {a.hddCddValue}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-[var(--muted-foreground)] text-[10px] max-w-[300px]">{a.demandImpact}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t border-[var(--border)] text-[10px] text-[var(--muted-foreground)]">
          HDD = Heating Degree Days (cold) | CDD = Cooling Degree Days (warm) — Weekly cumulative vs 10yr baseline
        </div>
      </div>

      {/* Port Closures */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Port & Terminal Status — Export Infrastructure
          </h2>
          <span className="text-[10px] text-[var(--muted-foreground)]">
            {portTerminals.filter(p => p.status !== "Open").length > 0
              ? <span className="text-yellow-400">{portTerminals.filter(p => p.status !== "Open").length} terminal(s) restricted/closed</span>
              : <span className="text-green-400">All terminals operational</span>
            }
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border)]">
          {portTerminals.map((port) => (
            <div key={port.name} className="bg-[var(--card)] p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[var(--foreground)]">{port.name}</span>
                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${portStatusStyle(port.status)}`}>
                  {port.status}
                </span>
              </div>
              {port.reason && (
                <div className="text-[10px] text-yellow-400/80 mb-1.5">{port.reason}</div>
              )}
              <div className="flex items-center gap-4 text-[10px] text-[var(--muted-foreground)]">
                <span>{port.weather}</span>
                <span>Wave: {port.waveHeight}m</span>
              </div>
            </div>
          ))}
        </div>
        <div className="px-4 py-2 border-t border-[var(--border)] text-[10px] text-[var(--muted-foreground)]">
          Source: Port authorities, NOAA, WMO — Updated every 30 min
        </div>
      </div>
    </div>
  );
}
