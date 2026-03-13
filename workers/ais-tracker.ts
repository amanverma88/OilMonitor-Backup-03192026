import { DurableObject } from "cloudflare:workers";

// AIS ship types 80-89 = tankers
function isTanker(shipType: number): boolean {
  return shipType >= 80 && shipType <= 89;
}

interface StoredVessel {
  mmsi: string;
  name: string;
  lat: number;
  lng: number;
  sog: number;
  cog: number;
  heading: number;
  shipType: number;
  updatedAt: number;
}

// Bounding boxes for major oil shipping corridors
const AIS_BOUNDING_BOXES: [[number, number], [number, number]][] = [
  [[-5, 30], [35, 65]],     // Persian Gulf + Red Sea + Arabian Sea
  [[25, -10], [65, 40]],    // Mediterranean + NW Europe + North Sea
  [[-10, -20], [15, 15]],   // West Africa / Gulf of Guinea
  [[20, -100], [32, -75]],  // US Gulf Coast
  [[-5, 95], [40, 145]],    // Strait of Malacca + East Asia
  [[-35, -55], [5, -25]],   // Brazil East Coast
];

const MAX_VESSELS = 500;

export class AISTrackerDO extends DurableObject<Env> {
  private ws: WebSocket | null = null;
  private knownTankerMMSIs = new Set<string>();
  private msgCount = 0;
  private wsStatus: string = "idle";

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // Initialize SQLite table
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS vessels (
        mmsi TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        sog REAL NOT NULL DEFAULT 0,
        cog REAL NOT NULL DEFAULT 0,
        heading REAL NOT NULL DEFAULT 0,
        ship_type INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL
      )
    `);
    // Schedule alarm to keep connection alive and prune stale vessels
    this.ctx.storage.setAlarm(Date.now() + 30_000);
  }

  async alarm() {
    // Prune vessels older than 30 minutes
    const cutoff = Date.now() - 30 * 60 * 1000;
    this.ctx.storage.sql.exec(`DELETE FROM vessels WHERE updated_at < ?`, cutoff);

    // Ensure WebSocket is connected
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      await this.connectToAIS();
    }

    // Re-schedule alarm
    this.ctx.storage.setAlarm(Date.now() + 30_000);
  }

  private async connectToAIS() {
    const apiKey = this.env.AISSTREAM_API_KEY;
    if (!apiKey) {
      this.wsStatus = "error";
      console.log("AIS: No API key configured");
      return;
    }

    try {
      this.wsStatus = "connecting";
      console.log("AIS: Starting connection...");

      // Close existing connection if any
      if (this.ws) {
        try { this.ws.close(); } catch {}
        this.ws = null;
      }

      // Use WebSocket constructor (supported in Workers with nodejs_compat)
      const ws = new WebSocket("wss://stream.aisstream.io/v0/stream");
      this.ws = ws;

      ws.addEventListener("open", () => {
        console.log("AIS: WebSocket open, sending subscription");
        const subscriptionMsg = {
          APIKey: apiKey,
          BoundingBoxes: AIS_BOUNDING_BOXES,
          FilterMessageTypes: ["PositionReport", "ShipStaticData"],
        };
        ws.send(JSON.stringify(subscriptionMsg));
        this.wsStatus = "connected";
      });

      ws.addEventListener("message", async (event: MessageEvent) => {
        try {
          let raw: string;
          if (typeof event.data === "string") {
            raw = event.data;
          } else if (event.data instanceof ArrayBuffer) {
            raw = new TextDecoder().decode(event.data);
          } else if (event.data instanceof Blob) {
            raw = await event.data.text();
          } else {
            raw = String(event.data);
          }
          if (!raw || raw.length < 2) return;
          const data = JSON.parse(raw);
          this.processAISMessage(data);
        } catch (e) {
          // Only log first few errors
          if (this.msgCount < 5) {
            console.error("AIS parse error:", e, "data type:", typeof event.data);
          }
        }
      });

      ws.addEventListener("error", (event: Event) => {
        console.error("AIS WebSocket error event");
        this.wsStatus = "error";
      });

      ws.addEventListener("close", (event: CloseEvent) => {
        console.log("AIS WebSocket closed, code:", event.code, "reason:", event.reason);
        this.ws = null;
        this.wsStatus = "disconnected";
      });

    } catch (e) {
      this.wsStatus = "error";
      console.error("AIS connect error:", e);
    }
  }

  private processAISMessage(data: any) {
    const meta = data.MetaData;
    if (!meta) return;

    const mmsi = String(meta.MMSI ?? "");
    if (!mmsi) return;

    const msgType = data.MessageType;
    let lat: number | undefined;
    let lng: number | undefined;
    let sog = 0;
    let cog = 0;
    let heading = 0;
    let shipType = 0;

    if (msgType === "ShipStaticData" && data.Message?.ShipStaticData) {
      const sd = data.Message.ShipStaticData;
      shipType = sd.Type ?? 0;
      if (isTanker(shipType)) {
        this.knownTankerMMSIs.add(mmsi);
      }
      lat = meta.latitude;
      lng = meta.longitude;
    } else if (msgType === "PositionReport" && data.Message?.PositionReport) {
      const pr = data.Message.PositionReport;
      lat = pr.Latitude ?? meta.latitude;
      lng = pr.Longitude ?? meta.longitude;
      sog = pr.Sog ?? 0;
      cog = pr.Cog ?? 0;
      heading = pr.TrueHeading ?? pr.Cog ?? 0;
      shipType = meta.ShipType ?? 0;
    } else {
      return;
    }

    if (lat == null || lng == null || (lat === 0 && lng === 0)) return;

    const isKnownTanker = this.knownTankerMMSIs.has(mmsi);
    const confirmedTanker = isTanker(shipType);
    const hasName = (meta.ShipName ?? "").trim().length > 0;

    if (!confirmedTanker && !isKnownTanker && !hasName) return;

    const name = (meta.ShipName ?? "UNKNOWN").trim();
    const effectiveShipType = confirmedTanker ? shipType : (isKnownTanker ? 80 : shipType);
    const effectiveHeading = heading > 360 ? cog : heading;
    const now = Date.now();

    this.ctx.storage.sql.exec(
      `INSERT OR REPLACE INTO vessels (mmsi, name, lat, lng, sog, cog, heading, ship_type, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      mmsi, name, lat, lng, sog, cog, effectiveHeading, effectiveShipType, now
    );

    this.msgCount++;
    if (this.msgCount <= 5 || this.msgCount % 100 === 0) {
      console.log(`AIS msg #${this.msgCount}: ${name} (${mmsi}) @ ${lat.toFixed(2)},${lng.toFixed(2)}`);
    }

    // Prune if over limit (keep most recent)
    const count = this.ctx.storage.sql.exec(`SELECT COUNT(*) as cnt FROM vessels`).one();
    if (count && (count.cnt as number) > MAX_VESSELS) {
      this.ctx.storage.sql.exec(
        `DELETE FROM vessels WHERE mmsi NOT IN (SELECT mmsi FROM vessels ORDER BY updated_at DESC LIMIT ?)`,
        MAX_VESSELS
      );
    }
  }

  // HTTP handler — returns vessel data as JSON
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/vessels") {
      // Start connection if not already running
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        // Don't await — start in background
        this.connectToAIS();
      }

      const rows = this.ctx.storage.sql.exec(
        `SELECT mmsi, name, lat, lng, sog, cog, heading, ship_type as shipType, updated_at as updatedAt
         FROM vessels ORDER BY updated_at DESC LIMIT ?`,
        MAX_VESSELS
      ).toArray();

      return Response.json({
        status: this.wsStatus,
        vesselCount: rows.length,
        msgCount: this.msgCount,
        vessels: rows,
      }, {
        headers: { "Cache-Control": "no-cache" },
      });
    }

    return new Response("Not found", { status: 404 });
  }
}
