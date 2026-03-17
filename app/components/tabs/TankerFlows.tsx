"use client";

import { useState, useEffect, useRef } from "react";

// ── Types ──────────────────────────────────────────────────────────────────────
interface LiveVessel {
  mmsi: string;
  name: string;
  lat: number;
  lng: number;
  sog: number; // speed over ground (knots)
  cog: number; // course over ground (degrees)
  heading: number;
  shipType: number;
  lastUpdate: number; // timestamp ms
}

interface OilField {
  name: string;
  lat: number;
  lng: number;
  productionKbd: number;
  type: "onshore" | "offshore";
}

interface Pipeline {
  name: string;
  coords: [number, number][];
  capacityKbd: number;
  status: "nominal" | "degraded" | "disruption";
}

interface Refinery {
  name: string;
  lat: number;
  lng: number;
  capacityKbd: number;
  status: "Operational" | "Maintenance" | "Unplanned Outage";
}

interface ProcessingPlant {
  name: string;
  lat: number;
  lng: number;
  type: "LNG" | "NGL" | "GTL";
  capacityKbd: number;
}

// ── Static Infrastructure Data ─────────────────────────────────────────────────
const oilFields: OilField[] = [
  { name: "Ghawar", lat: 25.4, lng: 49.6, productionKbd: 3800, type: "onshore" },
  { name: "Permian Basin", lat: 31.9, lng: -102.1, productionKbd: 5900, type: "onshore" },
  { name: "Safaniyah", lat: 28.0, lng: 49.2, productionKbd: 1500, type: "offshore" },
  { name: "Burgan", lat: 29.0, lng: 48.1, productionKbd: 1700, type: "onshore" },
  { name: "Rumaila", lat: 30.6, lng: 47.3, productionKbd: 1400, type: "onshore" },
  { name: "Vaca Muerta", lat: -38.5, lng: -69.5, productionKbd: 400, type: "onshore" },
  { name: "Tupi/Lula", lat: -25.2, lng: -42.8, productionKbd: 1000, type: "offshore" },
  { name: "Kashagan", lat: 46.4, lng: 51.9, productionKbd: 400, type: "offshore" },
  { name: "Tengiz", lat: 46.2, lng: 53.4, productionKbd: 700, type: "onshore" },
  { name: "Samotlor", lat: 61.2, lng: 76.7, productionKbd: 500, type: "onshore" },
  { name: "Zakum (Upper)", lat: 24.8, lng: 53.7, productionKbd: 750, type: "offshore" },
  { name: "Cantarell", lat: 19.9, lng: -92.0, productionKbd: 150, type: "offshore" },
  { name: "Prudhoe Bay", lat: 70.3, lng: -148.7, productionKbd: 200, type: "onshore" },
  { name: "Eagle Ford", lat: 28.7, lng: -98.4, productionKbd: 1100, type: "onshore" },
  { name: "Bakken", lat: 48.1, lng: -103.3, productionKbd: 1200, type: "onshore" },
  { name: "North Sea (Brent)", lat: 61.0, lng: 1.7, productionKbd: 300, type: "offshore" },
  { name: "Shaybah", lat: 22.5, lng: 54.0, productionKbd: 1000, type: "onshore" },
  { name: "Hassi Messaoud", lat: 31.7, lng: 6.1, productionKbd: 400, type: "onshore" },
  { name: "Daqing", lat: 46.6, lng: 125.0, productionKbd: 350, type: "onshore" },
  { name: "Stabroek (Guyana)", lat: 7.5, lng: -57.5, productionKbd: 600, type: "offshore" },
];

const pipelineRoutes: Pipeline[] = [
  { name: "Keystone XL", coords: [[51.0, -110.0], [48.5, -105.0], [42.0, -97.5], [36.0, -97.0], [30.0, -95.0]], capacityKbd: 830, status: "nominal" },
  { name: "Druzhba", coords: [[55.0, 73.0], [54.0, 52.0], [53.0, 40.0], [52.5, 30.0], [50.0, 18.0]], capacityKbd: 1200, status: "degraded" },
  { name: "BTC", coords: [[40.4, 50.0], [41.5, 44.0], [39.5, 41.0], [37.0, 35.5]], capacityKbd: 1200, status: "nominal" },
  { name: "CPC", coords: [[46.5, 53.0], [45.5, 47.0], [44.7, 37.8]], capacityKbd: 1340, status: "nominal" },
  { name: "TAPS (Alaska)", coords: [[70.3, -148.7], [64.8, -148.0], [63.4, -146.0], [61.2, -145.7]], capacityKbd: 500, status: "nominal" },
  { name: "East-West (Saudi)", coords: [[26.5, 50.0], [25.0, 44.0], [24.0, 39.0]], capacityKbd: 5000, status: "nominal" },
  { name: "TAP", coords: [[40.5, 20.0], [40.0, 18.5], [41.0, 16.5]], capacityKbd: 100, status: "disruption" },
  { name: "Colonial", coords: [[30.0, -95.0], [31.0, -90.0], [33.5, -84.0], [37.0, -77.0], [40.7, -74.0]], capacityKbd: 2500, status: "nominal" },
  { name: "ESPO", coords: [[56.0, 73.0], [54.0, 90.0], [50.0, 110.0], [47.5, 130.0], [43.0, 132.0]], capacityKbd: 1600, status: "nominal" },
  { name: "Trans-Mountain", coords: [[53.5, -114.0], [51.5, -117.0], [49.3, -122.8]], capacityKbd: 890, status: "nominal" },
];

const refineries: Refinery[] = [
  { name: "Jamnagar", lat: 22.29, lng: 70.07, capacityKbd: 1240, status: "Operational" },
  { name: "Ulsan", lat: 35.50, lng: 129.38, capacityKbd: 840, status: "Operational" },
  { name: "Ruwais", lat: 24.11, lng: 52.73, capacityKbd: 922, status: "Operational" },
  { name: "Port Arthur", lat: 29.90, lng: -93.93, capacityKbd: 640, status: "Operational" },
  { name: "Jurong Island", lat: 1.27, lng: 103.70, capacityKbd: 592, status: "Maintenance" },
  { name: "Ras Tanura", lat: 26.64, lng: 50.16, capacityKbd: 550, status: "Operational" },
  { name: "Rotterdam", lat: 51.95, lng: 4.13, capacityKbd: 404, status: "Operational" },
  { name: "Paraguana", lat: 11.76, lng: -70.22, capacityKbd: 955, status: "Unplanned Outage" },
  { name: "Baytown", lat: 29.74, lng: -95.01, capacityKbd: 584, status: "Operational" },
  { name: "Abadan", lat: 30.34, lng: 48.28, capacityKbd: 400, status: "Unplanned Outage" },
  { name: "Fos-sur-Mer", lat: 43.43, lng: 4.93, capacityKbd: 210, status: "Maintenance" },
  { name: "Galveston Bay", lat: 29.38, lng: -94.89, capacityKbd: 585, status: "Operational" },
];

const processingPlants: ProcessingPlant[] = [
  { name: "Ras Laffan", lat: 25.93, lng: 51.53, type: "LNG", capacityKbd: 2100 },
  { name: "Sabine Pass", lat: 29.76, lng: -93.86, type: "LNG", capacityKbd: 870 },
  { name: "Bintulu", lat: 3.17, lng: 113.04, type: "LNG", capacityKbd: 640 },
  { name: "Mont Belvieu", lat: 29.84, lng: -94.88, type: "NGL", capacityKbd: 3500 },
  { name: "Pearl GTL", lat: 25.93, lng: 51.53, type: "GTL", capacityKbd: 260 },
  { name: "Hammerfest", lat: 70.66, lng: 23.68, type: "LNG", capacityKbd: 100 },
  { name: "Gorgon", lat: -20.53, lng: 115.57, type: "LNG", capacityKbd: 460 },
  { name: "Yamal LNG", lat: 71.25, lng: 72.92, type: "LNG", capacityKbd: 490 },
  { name: "Freeport LNG", lat: 28.94, lng: -95.31, type: "LNG", capacityKbd: 560 },
  { name: "Cameron LNG", lat: 29.77, lng: -93.32, type: "LNG", capacityKbd: 400 },
];

// ── AIS Ship Type helpers ──────────────────────────────────────────────────────
// AIS ship types 80-89 = tankers
function isTanker(shipType: number): boolean {
  return shipType >= 80 && shipType <= 89;
}

function shipTypeLabel(shipType: number): string {
  switch (shipType) {
    case 80: return "Tanker";
    case 81: return "Tanker (Hazcat A)";
    case 82: return "Tanker (Hazcat B)";
    case 83: return "Tanker (Hazcat C)";
    case 84: return "Tanker (Hazcat D)";
    case 85: return "Tanker";
    case 86: return "Tanker";
    case 87: return "Tanker";
    case 88: return "Tanker";
    case 89: return "Tanker (No info)";
    default: return `Type ${shipType}`;
  }
}

// ── Style helpers ──────────────────────────────────────────────────────────────
const pipelineColor: Record<Pipeline["status"], string> = {
  nominal: "#d97706",
  degraded: "#eab308",
  disruption: "#dc2626",
};

const refineryColor: Record<Refinery["status"], string> = {
  Operational: "#22c55e",
  Maintenance: "#eab308",
  "Unplanned Outage": "#dc2626",
};

// Vessel speed color
function speedColor(sog: number): string {
  if (sog < 0.5) return "var(--muted-foreground)"; // anchored/stopped
  if (sog < 5) return "#d97706";   // slow
  if (sog < 12) return "#22c55e";  // cruising
  return "#3b82f6";                 // fast
}

function speedLabel(sog: number): string {
  if (sog < 0.5) return "STOPPED";
  if (sog < 5) return "SLOW";
  if (sog < 12) return "CRUISING";
  return "FAST";
}

// ── Layer toggle button ────────────────────────────────────────────────────────
function LayerToggle({
  label, color, active, count, onClick,
}: {
  label: string; color: string; active: boolean; count: number; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-[10px] tracking-wider transition-all ${
        active
          ? "bg-[#1a1a1a] border border-[#333] text-[var(--foreground)]"
          : "bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)]"
      }`}
    >
      <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: active ? color : "#333" }} />
      <span>{label}</span>
      <span className="text-[var(--muted-foreground)]">({count})</span>
    </button>
  );
}

// ── WebSocket connection status ────────────────────────────────────────────────
type WsStatus = "connecting" | "connected" | "reconnecting" | "error" | "idle";

const wsStatusDisplay: Record<WsStatus, { color: string; label: string }> = {
  idle: { color: "var(--muted-foreground)", label: "IDLE" },
  connecting: { color: "var(--gold)", label: "CONNECTING" },
  connected: { color: "#22c55e", label: "AIS LIVE" },
  reconnecting: { color: "var(--gold)", label: "RECONNECTING" },
  error: { color: "#dc2626", label: "AIS ERROR" },
};

// ── Main Component ─────────────────────────────────────────────────────────────
export default function TankerFlows() {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<any>(null);
  const layerGroupsRef = useRef<Record<string, any>>({});
  const vesselMarkersRef = useRef<Map<string, any>>(new Map());
  const vesselLayerRef = useRef<any>(null);
  const [mounted, setMounted] = useState(false);
  const [L, setL] = useState<any>(null);

  const [layers, setLayers] = useState({
    liveVessels: true,
    oilFields: true,
    pipelines: true,
    refineries: true,
    processingPlants: true,
  });

  const [vessels, setVessels] = useState<Map<string, LiveVessel>>(new Map());
  const [wsStatus, setWsStatus] = useState<WsStatus>("idle");
  const [msgCount, setMsgCount] = useState(0);
  const [selectedVessel, setSelectedVessel] = useState<LiveVessel | null>(null);
  const [time, setTime] = useState("");

  // Clock
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit", minute: "2-digit", second: "2-digit",
          hour12: false, timeZone: "UTC",
        }) + " UTC"
      );
    };
    update();
    const iv = setInterval(update, 1000);
    return () => clearInterval(iv);
  }, []);

  // Dynamic import of Leaflet (SSR-safe)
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
    if (!mounted || !L || !mapRef.current || leafletMap.current) return;

    const map = L.map(mapRef.current, {
      center: [20, 40],
      zoom: 3,
      minZoom: 2,
      maxZoom: 10,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: "topright" }).addTo(map);

    // Create the vessel layer group
    const vesselGroup = L.layerGroup().addTo(map);
    vesselLayerRef.current = vesselGroup;

    leafletMap.current = map;

    return () => {
      map.remove();
      leafletMap.current = null;
      vesselLayerRef.current = null;
    };
  }, [mounted, L]);

  // ── Poll server-side AIS tracker DO via REST ─────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const poll = async () => {
      if (cancelled) return;
      try {
        setWsStatus((prev) => prev === "idle" ? "connecting" : prev);
        const resp = await fetch("/api/ais-vessels");
        if (!resp.ok) {
          setWsStatus("error");
          return;
        }
        const json = await resp.json() as {
          status: string;
          vesselCount: number;
          msgCount: number;
          vessels: Array<{
            mmsi: string; name: string; lat: number; lng: number;
            sog: number; cog: number; heading: number; shipType: number; updatedAt: number;
          }>;
        };

        if (!cancelled) {
          // Map server status to our WsStatus type
          const serverStatus = json.status;
          if (serverStatus === "connected") setWsStatus("connected");
          else if (serverStatus === "connecting") setWsStatus("connecting");
          else if (serverStatus === "error") setWsStatus("error");
          else if (json.vesselCount > 0) setWsStatus("connected");
          else setWsStatus("connecting");

          setMsgCount(json.msgCount);

          const newVessels = new Map<string, LiveVessel>();
          for (const v of json.vessels) {
            newVessels.set(v.mmsi, {
              mmsi: v.mmsi,
              name: v.name,
              lat: v.lat,
              lng: v.lng,
              sog: v.sog,
              cog: v.cog,
              heading: v.heading,
              shipType: v.shipType,
              lastUpdate: v.updatedAt,
            });
          }
          setVessels(newVessels);
        }
      } catch {
        if (!cancelled) setWsStatus("error");
      }

      if (!cancelled) {
        timer = setTimeout(poll, 8000); // Poll every 8 seconds
      }
    };

    poll();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  // ── Update vessel markers on map ─────────────────────────────────────────────
  useEffect(() => {
    if (!leafletMap.current || !L || !vesselLayerRef.current) return;
    if (!layers.liveVessels) {
      // Remove all vessel markers when layer is off
      vesselLayerRef.current.clearLayers();
      vesselMarkersRef.current.clear();
      return;
    }

    const vesselGroup = vesselLayerRef.current;

    vessels.forEach((vessel, mmsi) => {
      const existing = vesselMarkersRef.current.get(mmsi);
      if (existing) {
        // Update position
        existing.setLatLng([vessel.lat, vessel.lng]);
        // Update tooltip
        existing.setTooltipContent(makeVesselTooltip(vessel));
      } else {
        // Create new marker — triangle pointing in direction of heading
        const color = speedColor(vessel.sog);
        const rotation = vessel.heading ?? vessel.cog ?? 0;
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:10px solid ${color};transform:rotate(${rotation}deg);filter:drop-shadow(0 0 2px ${color});"></div>`,
          iconSize: [8, 10],
          iconAnchor: [4, 5],
        });
        const marker = L.marker([vessel.lat, vessel.lng], { icon });
        marker.bindTooltip(makeVesselTooltip(vessel), {
          className: "dark-tooltip",
          direction: "top",
        });
        marker.on("click", () => setSelectedVessel(vessel));
        vesselGroup.addLayer(marker);
        vesselMarkersRef.current.set(mmsi, marker);
      }
    });

    // Remove markers for vessels no longer in state
    vesselMarkersRef.current.forEach((marker, mmsi) => {
      if (!vessels.has(mmsi)) {
        vesselGroup.removeLayer(marker);
        vesselMarkersRef.current.delete(mmsi);
      }
    });
  }, [vessels, layers.liveVessels, mounted, L]);

  function makeVesselTooltip(v: LiveVessel): string {
    return `<div style="font-family:monospace;font-size:10px;">` +
      `<strong>${v.name}</strong><br/>` +
      `MMSI: ${v.mmsi}<br/>` +
      `${shipTypeLabel(v.shipType)}<br/>` +
      `SOG: ${v.sog.toFixed(1)} kn — COG: ${v.cog.toFixed(0)}°<br/>` +
      `${v.lat.toFixed(4)}°, ${v.lng.toFixed(4)}°</div>`;
  }

  // ── Render static infrastructure layers ──────────────────────────────────────
  useEffect(() => {
    if (!leafletMap.current || !L) return;
    const map = leafletMap.current;

    // Clear static layer groups (not vessel layer)
    Object.entries(layerGroupsRef.current).forEach(([key, lg]: [string, any]) => {
      map.removeLayer(lg);
    });
    layerGroupsRef.current = {};

    // --- Oil Fields ---
    if (layers.oilFields) {
      const group = L.layerGroup();
      oilFields.forEach((field) => {
        const marker = L.circleMarker([field.lat, field.lng], {
          radius: Math.max(4, Math.min(10, field.productionKbd / 600)),
          fillColor: "#d97706",
          fillOpacity: 0.5,
          color: "var(--gold)",
          weight: 1,
        });
        marker.bindTooltip(
          `<div style="font-family:monospace;font-size:10px;"><strong>${field.name}</strong><br/>${field.productionKbd.toLocaleString()} kb/d<br/>${field.type.toUpperCase()}</div>`,
          { className: "dark-tooltip" }
        );
        group.addLayer(marker);
      });
      group.addTo(map);
      layerGroupsRef.current.oilFields = group;
    }

    // --- Pipelines ---
    if (layers.pipelines) {
      const group = L.layerGroup();
      pipelineRoutes.forEach((pipe) => {
        const line = L.polyline(pipe.coords, {
          color: pipelineColor[pipe.status],
          weight: 2,
          opacity: 0.7,
          dashArray: pipe.status === "disruption" ? "4 4" : undefined,
        });
        line.bindTooltip(
          `<div style="font-family:monospace;font-size:10px;"><strong>${pipe.name}</strong><br/>${pipe.capacityKbd.toLocaleString()} kb/d capacity<br/>Status: ${pipe.status.toUpperCase()}</div>`,
          { className: "dark-tooltip", sticky: true }
        );
        group.addLayer(line);
      });
      group.addTo(map);
      layerGroupsRef.current.pipelines = group;
    }

    // --- Refineries ---
    if (layers.refineries) {
      const group = L.layerGroup();
      refineries.forEach((ref) => {
        const size = 6;
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:${size * 2}px;height:${size * 2}px;background:${refineryColor[ref.status]};opacity:0.7;border:1px solid ${refineryColor[ref.status]};transform:rotate(45deg);"></div>`,
          iconSize: [size * 2, size * 2],
          iconAnchor: [size, size],
        });
        const marker = L.marker([ref.lat, ref.lng], { icon });
        marker.bindTooltip(
          `<div style="font-family:monospace;font-size:10px;"><strong>${ref.name}</strong><br/>${ref.capacityKbd.toLocaleString()} kb/d<br/>Status: ${ref.status.toUpperCase()}</div>`,
          { className: "dark-tooltip" }
        );
        group.addLayer(marker);
      });
      group.addTo(map);
      layerGroupsRef.current.refineries = group;
    }

    // --- Processing Plants ---
    if (layers.processingPlants) {
      const group = L.layerGroup();
      processingPlants.forEach((plant) => {
        const marker = L.circleMarker([plant.lat, plant.lng], {
          radius: 5,
          fillColor: "#06b6d4",
          fillOpacity: 0.7,
          color: "#06b6d4",
          weight: 1.5,
        });
        marker.bindTooltip(
          `<div style="font-family:monospace;font-size:10px;"><strong>${plant.name}</strong><br/>${plant.type} — ${plant.capacityKbd.toLocaleString()} kb/d</div>`,
          { className: "dark-tooltip" }
        );
        group.addLayer(marker);
      });
      group.addTo(map);
      layerGroupsRef.current.processingPlants = group;
    }
  }, [layers.oilFields, layers.pipelines, layers.refineries, layers.processingPlants, mounted, L]);

  const toggle = (key: keyof typeof layers) =>
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  const vesselArray = Array.from(vessels.values()).sort((a, b) => b.lastUpdate - a.lastUpdate);
  const movingCount = vesselArray.filter((v) => v.sog >= 0.5).length;

  const statusInfo = wsStatusDisplay[wsStatus];

  return (
    <div className="space-y-3 font-mono">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-[var(--gold)] text-lg tracking-wider uppercase">
            Tanker Trade Flows
          </h2>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: statusInfo.color }} />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ backgroundColor: statusInfo.color }} />
            </span>
            <span className="text-[10px]" style={{ color: statusInfo.color }}>{statusInfo.label}</span>
          </div>
        </div>
        <span className="text-xs text-[var(--muted-foreground)]">{time}</span>
      </div>

      {/* Stats bar */}
      <div className="flex flex-wrap gap-4 text-[10px] tracking-wider text-[var(--muted-foreground)]">
        <span>LIVE TANKERS: <span className="text-[var(--foreground)]">{vessels.size}</span></span>
        <span>UNDERWAY: <span className="text-[#22c55e]">{movingCount}</span></span>
        <span>AIS MSGS: <span className="text-[var(--foreground)]">{msgCount.toLocaleString()}</span></span>
        <span>OIL FIELDS: <span className="text-[var(--foreground)]">{oilFields.length}</span></span>
        <span>REFINERIES: <span className="text-[var(--foreground)]">{refineries.length}</span></span>
        <span>PIPELINES: <span className="text-[var(--foreground)]">{pipelineRoutes.length}</span></span>
        <span>PROCESSING: <span className="text-[var(--foreground)]">{processingPlants.length}</span></span>
      </div>

      {/* Layer Controls */}
      <div className="flex flex-wrap gap-2">
        <LayerToggle label="LIVE TANKERS" color="#22c55e" active={layers.liveVessels} count={vessels.size} onClick={() => toggle("liveVessels")} />
        <LayerToggle label="OIL FIELDS" color="#d97706" active={layers.oilFields} count={oilFields.length} onClick={() => toggle("oilFields")} />
        <LayerToggle label="PIPELINES" color="#eab308" active={layers.pipelines} count={pipelineRoutes.length} onClick={() => toggle("pipelines")} />
        <LayerToggle label="REFINERIES" color="#22c55e" active={layers.refineries} count={refineries.length} onClick={() => toggle("refineries")} />
        <LayerToggle label="PROCESSING PLANTS" color="#06b6d4" active={layers.processingPlants} count={processingPlants.length} onClick={() => toggle("processingPlants")} />
      </div>

      {/* Map + Side Panel */}
      <div className="flex gap-3 flex-col lg:flex-row">
        {/* Map */}
        <div className="flex-1 bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden relative" style={{ minHeight: "500px" }}>
          <div ref={mapRef} className="w-full h-full absolute inset-0" />
          {!mounted && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-6 h-6 border-2 border-[var(--gold)]/30 border-t-[var(--gold)] rounded-full animate-spin" />
                <span className="text-[10px] text-[var(--muted-foreground)] tracking-widest">INITIALIZING GIS ENGINE...</span>
              </div>
            </div>
          )}
          {/* Map legend */}
          <div className="absolute bottom-2 left-2 z-[1000] bg-[var(--card)]/90 border border-[var(--border)] rounded px-3 py-2 text-[9px] space-y-1">
            <div className="text-[var(--muted-foreground)] font-bold tracking-wider mb-1">LEGEND</div>
            <div className="flex items-center gap-2"><span className="w-0 h-0" style={{ borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderBottom: "8px solid #22c55e" }} />Tanker (cruising)</div>
            <div className="flex items-center gap-2"><span className="w-0 h-0" style={{ borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderBottom: "8px solid var(--muted-foreground)" }} />Tanker (stopped)</div>
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[var(--gold)]" />Oil Field</div>
            <div className="flex items-center gap-2"><span className="w-2 h-2 bg-[#22c55e]" style={{ transform: "rotate(45deg)" }} />Refinery</div>
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#06b6d4]" />Processing</div>
            <div className="flex items-center gap-2"><span className="w-4 h-[2px] bg-[var(--gold)]" />Pipeline</div>
          </div>
        </div>

        {/* Side panel — Live Vessels */}
        <div className="lg:w-[380px] bg-[var(--card)] border border-[var(--border)] rounded-lg overflow-hidden flex flex-col">
          <div className="px-3 py-2.5 border-b border-[var(--border)] flex items-center justify-between">
            <span className="text-[10px] text-[var(--gold)] font-bold tracking-widest uppercase">Live Tanker Feed</span>
            <span className="text-[10px] text-[var(--muted-foreground)]">{vessels.size} tracked</span>
          </div>
          {vessels.size === 0 ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="text-center">
                {wsStatus === "connected" ? (
                  <>
                    <div className="w-5 h-5 border-2 border-[var(--gold)]/30 border-t-[var(--gold)] rounded-full animate-spin mx-auto mb-2" />
                    <div className="text-[10px] text-[var(--muted-foreground)] tracking-widest">AWAITING AIS TANKER DATA...</div>
                    <div className="text-[9px] text-[var(--muted-foreground)]/60 mt-1">Filtering ship types 80-89</div>
                  </>
                ) : wsStatus === "error" ? (
                  <div className="text-[10px] text-[#dc2626] tracking-widest">AIS CONNECTION ERROR</div>
                ) : (
                  <>
                    <div className="w-5 h-5 border-2 border-[var(--muted-foreground)]/30 border-t-[var(--muted-foreground)] rounded-full animate-spin mx-auto mb-2" />
                    <div className="text-[10px] text-[var(--muted-foreground)] tracking-widest">{wsStatus === "reconnecting" ? "RECONNECTING..." : "CONNECTING TO AIS..."}</div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto max-h-[460px] divide-y divide-[var(--border)]/50">
              {vesselArray.slice(0, 50).map((vessel) => (
                <button
                  key={vessel.mmsi}
                  onClick={() => {
                    setSelectedVessel(vessel);
                    if (leafletMap.current) {
                      leafletMap.current.setView([vessel.lat, vessel.lng], 6, { animate: true });
                    }
                  }}
                  className={`w-full text-left px-3 py-2 hover:bg-[#111] transition-colors ${
                    selectedVessel?.mmsi === vessel.mmsi ? "bg-[#111] border-l-2 border-l-[var(--gold)]" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[11px] font-bold text-[var(--foreground)] truncate mr-2">{vessel.name}</span>
                    <span className="text-[9px] font-bold tracking-wider shrink-0" style={{ color: speedColor(vessel.sog) }}>
                      {speedLabel(vessel.sog)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[9px] text-[var(--muted-foreground)]">
                    <span>MMSI {vessel.mmsi}</span>
                    <span>{vessel.sog.toFixed(1)} kn / {vessel.cog.toFixed(0)}°</span>
                  </div>
                  <div className="text-[9px] text-[var(--muted-foreground)] mt-0.5">
                    {vessel.lat.toFixed(3)}°, {vessel.lng.toFixed(3)}°
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Selected Vessel Detail */}
      {selectedVessel && (
        <div className="bg-[var(--card)] border border-[var(--gold)]/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-[var(--foreground)]">{selectedVessel.name}</span>
              <span className="text-[10px] px-2 py-0.5 rounded font-bold tracking-wider bg-[var(--border)]" style={{ color: speedColor(selectedVessel.sog) }}>
                {speedLabel(selectedVessel.sog)}
              </span>
            </div>
            <button onClick={() => setSelectedVessel(null)} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] text-xs">
              CLOSE
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-[11px]">
            <div>
              <div className="text-[9px] text-[var(--muted-foreground)] tracking-wider mb-0.5">MMSI</div>
              <div className="text-[var(--foreground)]">{selectedVessel.mmsi}</div>
            </div>
            <div>
              <div className="text-[9px] text-[var(--muted-foreground)] tracking-wider mb-0.5">TYPE</div>
              <div className="text-[var(--foreground)]">{shipTypeLabel(selectedVessel.shipType)}</div>
            </div>
            <div>
              <div className="text-[9px] text-[var(--muted-foreground)] tracking-wider mb-0.5">SPEED</div>
              <div className="text-[var(--foreground)]">{selectedVessel.sog.toFixed(1)} knots</div>
            </div>
            <div>
              <div className="text-[9px] text-[var(--muted-foreground)] tracking-wider mb-0.5">COURSE</div>
              <div className="text-[var(--foreground)]">{selectedVessel.cog.toFixed(1)}°</div>
            </div>
            <div>
              <div className="text-[9px] text-[var(--muted-foreground)] tracking-wider mb-0.5">POSITION</div>
              <div className="text-[var(--foreground)]">{selectedVessel.lat.toFixed(4)}°, {selectedVessel.lng.toFixed(4)}°</div>
            </div>
          </div>
        </div>
      )}

      {/* Data source attribution */}
      <div className="text-[9px] text-[var(--muted-foreground)]/50 tracking-wider">
        VESSEL DATA: AISStream.io — REAL-TIME AIS FEED — TANKER TYPES 80-89 — INFRASTRUCTURE: STATIC REFERENCE
      </div>
    </div>
  );
}
