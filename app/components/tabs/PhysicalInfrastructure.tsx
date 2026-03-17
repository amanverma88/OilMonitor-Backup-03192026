"use client";

import { useState, useEffect } from "react";

const refineries = [
  { name: "Jamnagar", location: "Gujarat, India", capacity: 1240, status: "Operational" as const, utilization: 94 },
  { name: "Ulsan", location: "South Korea", capacity: 840, status: "Operational" as const, utilization: 91 },
  { name: "Ruwais", location: "Abu Dhabi, UAE", capacity: 922, status: "Operational" as const, utilization: 88 },
  { name: "Jurong Island", location: "Singapore", capacity: 592, status: "Maintenance" as const, utilization: 62 },
  { name: "Port Arthur", location: "Texas, USA", capacity: 640, status: "Operational" as const, utilization: 96 },
  { name: "Galveston Bay", location: "Texas, USA", capacity: 585, status: "Operational" as const, utilization: 93 },
  { name: "Ras Tanura", location: "Saudi Arabia", capacity: 550, status: "Operational" as const, utilization: 89 },
  { name: "Abadan", location: "Khuzestan, Iran", capacity: 400, status: "Unplanned Outage" as const, utilization: 0 },
  { name: "Fos-sur-Mer", location: "Bouches-du-Rhône, France", capacity: 210, status: "Maintenance" as const, utilization: 45 },
  { name: "Rotterdam", location: "Netherlands", capacity: 404, status: "Operational" as const, utilization: 87 },
  { name: "Baytown", location: "Texas, USA", capacity: 584, status: "Operational" as const, utilization: 95 },
  { name: "Deer Park", location: "Texas, USA", capacity: 340, status: "Operational" as const, utilization: 90 },
  { name: "Paraguana", location: "Falcón, Venezuela", capacity: 955, status: "Unplanned Outage" as const, utilization: 12 },
  { name: "SK Incheon", location: "South Korea", capacity: 275, status: "Operational" as const, utilization: 92 },
];

const pipelines = [
  { name: "Keystone", route: "Alberta → Illinois/Texas", status: "nominal" as const, flowRate: 94 },
  { name: "DAPL", route: "North Dakota → Illinois", status: "nominal" as const, flowRate: 97 },
  { name: "Colonial", route: "Houston → New York", status: "degraded" as const, flowRate: 78 },
  { name: "Druzhba", route: "Russia → Central Europe", status: "degraded" as const, flowRate: 61 },
  { name: "CPC", route: "Kazakhstan → Novorossiysk", status: "nominal" as const, flowRate: 89 },
  { name: "Trans-Mountain", route: "Alberta → BC Coast", status: "nominal" as const, flowRate: 92 },
  { name: "BTC", route: "Baku → Ceyhan", status: "nominal" as const, flowRate: 91 },
  { name: "TAP", route: "Greece → Italy", status: "disruption" as const, flowRate: 34 },
];

const seismicEvents = [
  { magnitude: 5.2, location: "Gulf of Mexico, 180km S of Port Fourchon", depth: 12, time: "2026-03-12 08:14 UTC", nearestPlatform: "Thunder Horse", distanceKm: 142 },
  { magnitude: 3.8, location: "Caspian Sea, 90km E of Baku", depth: 22, time: "2026-03-12 05:47 UTC", nearestPlatform: "ACG Complex", distanceKm: 67 },
  { magnitude: 2.1, location: "North Sea, 120km E of Aberdeen", depth: 8, time: "2026-03-11 22:31 UTC", nearestPlatform: "Forties Alpha", distanceKm: 89 },
  { magnitude: 4.4, location: "Strait of Hormuz, 60km NE of Fujairah", depth: 15, time: "2026-03-11 19:03 UTC", nearestPlatform: "Mubarek Field", distanceKm: 48 },
  { magnitude: 2.7, location: "Bass Strait, 40km S of Sale", depth: 18, time: "2026-03-11 14:55 UTC", nearestPlatform: "Longford FPSO", distanceKm: 35 },
  { magnitude: 3.1, location: "Campos Basin, 200km NE of Rio de Janeiro", depth: 25, time: "2026-03-11 11:20 UTC", nearestPlatform: "P-52 FPSO", distanceKm: 112 },
  { magnitude: 5.8, location: "Sea of Okhotsk, 300km NE of Sakhalin", depth: 45, time: "2026-03-10 23:07 UTC", nearestPlatform: "Sakhalin-1 PA-B", distanceKm: 210 },
];

const statusColor = (status: string) => {
  switch (status) {
    case "Operational": return "bg-green-900/50 text-green-400 border border-green-700/50";
    case "Maintenance": return "bg-yellow-900/40 text-yellow-400 border border-yellow-700/50";
    case "Unplanned Outage": return "bg-red-900/40 text-red-400 border border-red-700/50";
    default: return "text-[var(--foreground)]";
  }
};

const pipelineStatusDot = (status: string) => {
  switch (status) {
    case "nominal": return "bg-green-500 shadow-green-500/50";
    case "degraded": return "bg-yellow-500 shadow-yellow-500/50";
    case "disruption": return "bg-red-500 shadow-red-500/50";
    default: return "bg-[var(--muted-foreground)]";
  }
};

const seismicColor = (mag: number) => {
  if (mag >= 5.0) return "text-red-400";
  if (mag >= 3.0) return "text-yellow-400";
  return "text-[var(--muted-foreground)]";
};

const seismicBg = (mag: number) => {
  if (mag >= 5.0) return "border-l-red-500";
  if (mag >= 3.0) return "border-l-yellow-500";
  return "border-l-gray-600";
};

export default function PhysicalInfrastructure() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 font-mono text-[var(--foreground)]">
      {/* Refinery Status */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Refinery Status — Global Monitor
          </h2>
          <span className="text-xs text-[var(--muted-foreground)]">{refineries.length} facilities tracked</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted-foreground)] uppercase tracking-wider">
                <th className="px-4 py-2 text-left">Facility</th>
                <th className="px-4 py-2 text-left">Location</th>
                <th className="px-4 py-2 text-right">Capacity (kb/d)</th>
                <th className="px-4 py-2 text-center">Status</th>
                <th className="px-4 py-2 text-right">Utilization</th>
              </tr>
            </thead>
            <tbody>
              {refineries.map((r, i) => (
                <tr
                  key={r.name}
                  className={`border-b border-[var(--border)]/50 hover:bg-[#111] transition-colors ${
                    r.status === "Unplanned Outage" ? "bg-red-950/10" : ""
                  }`}
                >
                  <td className="px-4 py-2 text-[var(--foreground)] font-medium">{r.name}</td>
                  <td className="px-4 py-2 text-[var(--muted-foreground)]">{r.location}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{r.capacity.toLocaleString()}</td>
                  <td className="px-4 py-2 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide ${statusColor(r.status)}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-[var(--border)] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            r.utilization > 85 ? "bg-green-500" : r.utilization > 50 ? "bg-yellow-500" : "bg-red-500"
                          }`}
                          style={{ width: `${r.utilization}%` }}
                        />
                      </div>
                      <span className="tabular-nums w-8 text-right">{r.utilization}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t border-[var(--border)] flex items-center gap-4 text-[10px] text-[var(--muted-foreground)]">
          <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-green-500" /> Operational</span>
          <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-yellow-500" /> Maintenance</span>
          <span className="flex items-center gap-1"><span className="inline-block w-2 h-2 rounded-full bg-red-500" /> Unplanned Outage</span>
          <span className="ml-auto">Total tracked capacity: {refineries.reduce((a, r) => a + r.capacity, 0).toLocaleString()} kb/d</span>
        </div>
      </div>

      {/* Pipeline Pulse */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)]">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Pipeline Pulse — Flow Monitoring
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[var(--border)]">
          {pipelines.map((p) => (
            <div key={p.name} className="bg-[var(--card)] px-4 py-3 flex items-center gap-3">
              <div className={`w-2.5 h-2.5 rounded-full shadow-lg ${pipelineStatusDot(p.status)}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--foreground)]">{p.name}</span>
                  <span className={`text-xs uppercase tracking-wider ${
                    p.status === "nominal" ? "text-green-500" : p.status === "degraded" ? "text-yellow-500" : "text-red-500"
                  }`}>
                    {p.status}
                  </span>
                </div>
                <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">{p.route}</div>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex-1 h-1 bg-[var(--border)] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        p.flowRate > 85 ? "bg-green-500" : p.flowRate > 60 ? "bg-yellow-500" : "bg-red-500"
                      }`}
                      style={{ width: `${p.flowRate}%` }}
                    />
                  </div>
                  <span className="text-[10px] tabular-nums text-[var(--muted-foreground)] w-10 text-right">{p.flowRate}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="px-4 py-2 border-t border-[var(--border)] text-[10px] text-[var(--muted-foreground)]">
          {pipelines.filter(p => p.status === "disruption").length > 0 && (
            <span className="text-red-400">
              ⚠ {pipelines.filter(p => p.status === "disruption").length} pipeline(s) reporting disruption
            </span>
          )}
          {pipelines.filter(p => p.status === "degraded").length > 0 && (
            <span className="ml-4 text-yellow-400">
              {pipelines.filter(p => p.status === "degraded").length} pipeline(s) degraded flow
            </span>
          )}
        </div>
      </div>

      {/* Seismic / Disaster Feed */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-wider uppercase text-[var(--gold)]">
            Seismic / Disaster Feed — USGS Proximity Monitor
          </h2>
          <span className="text-[10px] text-[var(--muted-foreground)]">Near offshore platforms</span>
        </div>
        <div className="divide-y divide-[var(--border)]/50">
          {seismicEvents.map((e, i) => (
            <div
              key={i}
              className={`px-4 py-3 border-l-2 ${seismicBg(e.magnitude)} hover:bg-[#111] transition-colors`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className={`text-lg font-bold tabular-nums min-w-[2.5rem] text-center ${seismicColor(e.magnitude)}`}>
                    {e.magnitude.toFixed(1)}
                  </div>
                  <div>
                    <div className="text-xs text-[var(--foreground)]">{e.location}</div>
                    <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                      Depth: {e.depth}km — Nearest: <span className="text-[var(--muted-foreground)]">{e.nearestPlatform}</span> ({e.distanceKm}km)
                    </div>
                  </div>
                </div>
                <div className="text-[10px] text-[var(--muted-foreground)] whitespace-nowrap">{e.time}</div>
              </div>
              {e.magnitude >= 5.0 && (
                <div className="mt-1.5 ml-[3.25rem] text-[10px] text-red-400 font-bold uppercase tracking-wider">
                  Significant event — platform proximity alert
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="px-4 py-2 border-t border-[var(--border)] text-[10px] text-[var(--muted-foreground)]">
          Source: USGS Earthquake Hazards Program — Events within 300km of tracked offshore installations — Last 72h
        </div>
      </div>
    </div>
  );
}
