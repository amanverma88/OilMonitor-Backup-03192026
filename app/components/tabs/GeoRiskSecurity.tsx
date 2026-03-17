"use client";

import { useState, useEffect } from "react";

// --- Types ---
type ThreatLevel = "Critical" | "High" | "Medium";
type AlertSeverity = "critical" | "high" | "medium" | "info";
type CyberStatus = "Active" | "Contained" | "Resolved";

interface TheaterZone {
  region: string;
  threatLevel: ThreatLevel;
  description: string;
  lastUpdated: string;
  impactBpd: string;
}

interface SecurityAlert {
  id: number;
  timestamp: string;
  severity: AlertSeverity;
  description: string;
  isActive: boolean;
}

interface CyberIncident {
  id: number;
  attackName: string;
  target: string;
  status: CyberStatus;
  daysSinceDetection: number;
}

// --- Threat level styles ---
const threatBadge: Record<ThreatLevel, string> = {
  Critical: "bg-[#dc2626]/20 text-[#dc2626] border border-[#dc2626]/40",
  High: "bg-[var(--gold)]/20 text-[var(--gold)] border border-[var(--gold)]/40",
  Medium: "bg-[#3b82f6]/20 text-[#3b82f6] border border-[#3b82f6]/40",
};

const threatDot: Record<ThreatLevel, string> = {
  Critical: "bg-[#dc2626]",
  High: "bg-[var(--gold)]",
  Medium: "bg-[#3b82f6]",
};

// --- Severity styles ---
const severityColor: Record<AlertSeverity, string> = {
  critical: "text-[#dc2626]",
  high: "text-[var(--gold)]",
  medium: "text-[#eab308]",
  info: "text-[#3b82f6]",
};

const severityIcon: Record<AlertSeverity, string> = {
  critical: "\u26A0",
  high: "\u25C6",
  medium: "\u25CB",
  info: "\u2139",
};

// --- Cyber status ---
const cyberStatusStyle: Record<CyberStatus, string> = {
  Active: "bg-[#dc2626]/20 text-[#dc2626]",
  Contained: "bg-[var(--gold)]/20 text-[var(--gold)]",
  Resolved: "bg-[#22c55e]/20 text-[#22c55e]",
};

// --- Mock Data ---
const theaterZones: TheaterZone[] = [
  {
    region: "Red Sea / Houthi Corridor",
    threatLevel: "Critical",
    description:
      "Ansar Allah forces maintaining anti-ship missile campaign targeting commercial tankers in Bab el-Mandeb strait. US/UK coalition strikes ongoing. Insurance premiums at 1.2% hull value. Major carriers diverting via Cape of Good Hope adding 12-14 days transit.",
    lastUpdated: "12 Mar 2026 13:45 UTC",
    impactBpd: "~1.2mb/d rerouted",
  },
  {
    region: "Niger Delta",
    threatLevel: "High",
    description:
      "MEND-affiliated splinter groups resumed pipeline sabotage on Trans-Forcados system. Shell Bonny Light force majeure declared. JTF patrols increased but unable to secure full 300km corridor. Output losses estimated 150-200kb/d.",
    lastUpdated: "12 Mar 2026 11:20 UTC",
    impactBpd: "~180kb/d offline",
  },
  {
    region: "Guyana / Essequibo",
    threatLevel: "Medium",
    description:
      "Venezuela-Guyana border tension remains elevated following Venezuelan naval exercises near disputed maritime zone. ExxonMobil Stabroek block operations continue normally. US Southern Command monitoring.",
    lastUpdated: "11 Mar 2026 22:15 UTC",
    impactBpd: "No current impact",
  },
  {
    region: "Kurdistan / Northern Iraq",
    threatLevel: "High",
    description:
      "Iraq-Turkey pipeline (KBT) remains shut since March 2025 arbitration dispute. 450kb/d Kurdish crude stranded. Baghdad-Ankara-Erbil trilateral talks stalled over revenue-sharing. PKK activity in Duhok province elevated.",
    lastUpdated: "12 Mar 2026 09:30 UTC",
    impactBpd: "~450kb/d shut-in",
  },
  {
    region: "Libya Crescent",
    threatLevel: "High",
    description:
      "Eastern LNA forces threatening closure of Es Sider and Ras Lanuf terminals over central bank revenue dispute. NOC output currently at 1.15mb/d but 400kb/d at risk if closures proceed. UN envoy mediation ongoing.",
    lastUpdated: "12 Mar 2026 10:00 UTC",
    impactBpd: "~400kb/d at risk",
  },
];

const securityAlerts: SecurityAlert[] = [
  {
    id: 1,
    timestamp: "14:18 UTC",
    severity: "critical",
    description:
      "OREF rocket siren activated — Eilat region. Possible Houthi ballistic missile interception. IDF Arrow system engaged.",
    isActive: true,
  },
  {
    id: 2,
    timestamp: "13:52 UTC",
    severity: "high",
    description:
      "UKMTO reports suspicious approach on chemical tanker PACIFIC VOYAGER (IMO 9812345) — Gulf of Aden, 12.8N 45.2E.",
    isActive: true,
  },
  {
    id: 3,
    timestamp: "13:14 UTC",
    severity: "critical",
    description:
      "USS Eisenhower CVN-69 strike group engages 3 Houthi anti-ship cruise missiles. All intercepted. No casualties reported.",
    isActive: false,
  },
  {
    id: 4,
    timestamp: "12:45 UTC",
    severity: "high",
    description:
      "UK FCDO advisory updated: avoid all travel to eastern Libya. Es Sider terminal area designated hostile.",
    isActive: false,
  },
  {
    id: 5,
    timestamp: "12:02 UTC",
    severity: "medium",
    description:
      "Nigerian JTF reports IED detonation on Trans-Forcados pipeline ROW near Chanomi Creek. Pipeline integrity assessment underway.",
    isActive: true,
  },
  {
    id: 6,
    timestamp: "11:30 UTC",
    severity: "info",
    description:
      "CENTCOM daily update: 4 one-way attack UAVs destroyed over Red Sea in past 24 hours. No maritime casualties.",
    isActive: false,
  },
  {
    id: 7,
    timestamp: "10:48 UTC",
    severity: "high",
    description:
      "Venezuelan Navy corvette ARV Naiguata conducting live-fire exercises 15nm from Guyana EEZ boundary. SOUTHCOM monitoring.",
    isActive: true,
  },
  {
    id: 8,
    timestamp: "09:22 UTC",
    severity: "medium",
    description:
      "Iraqi Kurdistan Security Council reports PKK drone strike attempt on KAR Group oil facility near Erbil. No damage, 2 UAVs downed.",
    isActive: false,
  },
  {
    id: 9,
    timestamp: "08:15 UTC",
    severity: "critical",
    description:
      "Maersk container vessel MAERSK HANGZHOU hit by Houthi anti-ship ballistic missile. Minor damage, crew safe. Vessel proceeding to Djibouti.",
    isActive: false,
  },
  {
    id: 10,
    timestamp: "07:40 UTC",
    severity: "info",
    description:
      "French Navy frigate FS Alsace (EUNAVFOR Aspides) escorts 3 LNG tankers through Bab el-Mandeb. Transit completed safely.",
    isActive: false,
  },
];

const cyberIncidents: CyberIncident[] = [
  {
    id: 1,
    attackName: "VOLTZITE",
    target: "US Gulf Coast pipeline SCADA systems",
    status: "Active",
    daysSinceDetection: 3,
  },
  {
    id: 2,
    attackName: "BlackEnergy v4",
    target: "Ukrainian gas distribution network",
    status: "Contained",
    daysSinceDetection: 11,
  },
  {
    id: 3,
    attackName: "ALPHV/BlackCat",
    target: "European refinery control systems (Saras SpA)",
    status: "Contained",
    daysSinceDetection: 18,
  },
  {
    id: 4,
    attackName: "LockBit 4.0",
    target: "Offshore drilling contractor IT network (Valaris)",
    status: "Resolved",
    daysSinceDetection: 26,
  },
  {
    id: 5,
    attackName: "Sandworm APT",
    target: "Baltic undersea pipeline monitoring sensors",
    status: "Active",
    daysSinceDetection: 5,
  },
  {
    id: 6,
    attackName: "TRITON/TRISIS",
    target: "Middle East petrochemical SIS controllers",
    status: "Resolved",
    daysSinceDetection: 42,
  },
];

// --- Pulsing dot component ---
function PulsingDot() {
  return (
    <span className="relative flex h-2.5 w-2.5">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#dc2626] opacity-75" />
      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#dc2626]" />
    </span>
  );
}

// --- Main Component ---
export default function GeoRiskSecurity() {
  const [time, setTime] = useState("");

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

  const activeAlertCount = securityAlerts.filter((a) => a.isActive).length;
  const activeCyberCount = cyberIncidents.filter(
    (c) => c.status === "Active"
  ).length;

  return (
    <div className="font-mono space-y-6 p-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-[var(--gold)] text-lg tracking-wider uppercase">
            Geo-Risk &amp; Security
          </h2>
          <div className="flex items-center gap-2">
            <PulsingDot />
            <span className="text-[10px] text-[#dc2626]">
              {activeAlertCount} ACTIVE
            </span>
          </div>
        </div>
        <span className="text-xs text-[var(--muted-foreground)]">{time}</span>
      </div>

      {/* Theater Monitoring */}
      <section>
        <h3 className="text-xs text-[var(--muted-foreground)] uppercase tracking-widest mb-3">
          Theater Monitoring — Active Conflict Zones
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {theaterZones.map((zone) => (
            <div
              key={zone.region}
              className="bg-[var(--card)] border border-[var(--border)] rounded-md p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${threatDot[zone.threatLevel]}`}
                  />
                  <span className="text-sm text-[var(--foreground)] font-bold">
                    {zone.region}
                  </span>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded ${threatBadge[zone.threatLevel]}`}
                >
                  {zone.threatLevel.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed mb-3">
                {zone.description}
              </p>
              <div className="flex items-center justify-between border-t border-[var(--border)] pt-2">
                <span className="text-[10px] text-[var(--muted-foreground)]">
                  {zone.lastUpdated}
                </span>
                <span className="text-[10px] text-[var(--gold)]">
                  {zone.impactBpd}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Security Alerts */}
      <section>
        <h3 className="text-xs text-[var(--muted-foreground)] uppercase tracking-widest mb-3">
          Security Alerts Feed
        </h3>
        <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
          {securityAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-[var(--card)] border rounded-md p-3 flex items-start gap-3 ${
                alert.isActive
                  ? "border-[#dc2626]/30"
                  : "border-[var(--border)]"
              }`}
            >
              {/* Severity / active indicator */}
              <div className="flex flex-col items-center gap-1 pt-0.5 min-w-[20px]">
                {alert.isActive ? (
                  <PulsingDot />
                ) : (
                  <span
                    className={`text-sm ${severityColor[alert.severity]}`}
                  >
                    {severityIcon[alert.severity]}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] text-[var(--muted-foreground)]">
                    {alert.timestamp}
                  </span>
                  <span
                    className={`text-[10px] uppercase font-bold ${severityColor[alert.severity]}`}
                  >
                    {alert.severity}
                  </span>
                  {alert.isActive && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-[#dc2626]/15 text-[#dc2626] rounded">
                      LIVE
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--foreground)] leading-relaxed">
                  {alert.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Cyber Perimeter */}
      <section>
        <div className="flex items-center gap-3 mb-3">
          <h3 className="text-xs text-[var(--muted-foreground)] uppercase tracking-widest">
            Cyber Perimeter — Energy Sector Threat Board
          </h3>
          {activeCyberCount > 0 && (
            <span className="text-[10px] px-2 py-0.5 bg-[#dc2626]/15 text-[#dc2626] rounded">
              {activeCyberCount} ACTIVE THREAT{activeCyberCount > 1 ? "S" : ""}
            </span>
          )}
        </div>
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-md overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="text-left text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider p-3">
                  Threat Actor / Malware
                </th>
                <th className="text-left text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider p-3">
                  Target
                </th>
                <th className="text-center text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider p-3">
                  Status
                </th>
                <th className="text-right text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider p-3">
                  Days
                </th>
              </tr>
            </thead>
            <tbody>
              {cyberIncidents.map((incident) => (
                <tr
                  key={incident.id}
                  className="border-b border-[var(--border)] last:border-b-0 hover:bg-[#0f0f0f] transition-colors"
                >
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {incident.status === "Active" && <PulsingDot />}
                      <span
                        className={`font-bold ${
                          incident.status === "Active"
                            ? "text-[#dc2626]"
                            : "text-[var(--foreground)]"
                        }`}
                      >
                        {incident.attackName}
                      </span>
                    </div>
                  </td>
                  <td className="p-3 text-[var(--muted-foreground)]">{incident.target}</td>
                  <td className="p-3 text-center">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded ${cyberStatusStyle[incident.status]}`}
                    >
                      {incident.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-3 text-right text-[var(--muted-foreground)]">
                    {incident.daysSinceDetection}d
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
