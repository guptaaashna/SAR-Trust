import React from "react";
import useLiveTelemetry from "../hooks/useLiveTelemetry";

export default function LiveSystemStatus({ type }) {
  const { telemetry, connected } = useLiveTelemetry();

  const data = connected ? telemetry : null;

  const active =
    data?.communication_status === "ACTIVE";

  const communication = [
    ["Backend API", connected ? "CONNECTED" : "OFFLINE"],
    ["Ground Communication", data?.communication_status],
    ["Sensor ID", data?.sensor_id],
    ["Heartbeat", active ? data?.heartbeat : null],
    ["Transport Configuration", "MQTT over TLS"],
    ["Communication Status", data?.detected_status]
  ];

  const security = [
    ["Sensor Trust", data?.trust_score != null
      ? `${data.trust_score}/100` : null],
    ["Fault Detection", data?.detected_status],
    ["System Action", data?.system_action],
    ["Transport Configuration", "MQTT over TLS"],
    ["Latest Packet Decision", data?.security_status],
    ["HMAC Authentication", data?.hmac_status],
    ["Timestamp Verification", data?.timestamp_status],
    ["Replay Protection", data?.replay_status],
    ["Accepted Packets", data?.accepted_packets],
    ["Blocked Packets", data?.blocked_packets],
    ["Last Security Alert", data?.last_security_alert ?? (connected ? "NONE RECORDED" : null)],
    ["ML Detection", data?.ml_status],
    ["Data Source", data?.data_source]
  ];

  const items =
    type === "communication" ? communication : security;

  return (
    <section className="sar-panel rounded-xl p-5 space-y-4">

      <div className="flex justify-between items-center gap-3">
        <div>
          <div className="text-xs font-mono text-[#00D9FF]">
            LIVE GROUND STATION
          </div>

          <h2 className="text-lg font-display font-bold text-white mt-1">
            {type === "communication"
              ? "Ground Communication Monitor"
              : "Ground Security Monitor"}
          </h2>
        </div>

        <span className={`text-xs font-mono ${
          active ? "text-emerald-400" : "text-amber-400"
        }`}>
          {active ? "LIVE TELEMETRY"
            : connected ? "NO TELEMETRY" : "OFFLINE"}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {items.map(([label, value]) => (
          <div
            key={label}
            className="bg-[#070B14]/80 border border-slate-800 rounded-xl p-4"
          >
            <div className="text-xs text-slate-400">
              {label}
            </div>

            <div className="text-sm font-mono font-bold text-white mt-2 break-words">
              {value ?? "UNAVAILABLE"}
            </div>
          </div>
        ))}
      </div>

      <div className="text-xs text-slate-400">
        Reason: {data?.reason ?? "Waiting for backend"}
      </div>

      <div className="text-xs text-slate-500">
        Last updated: {data?.last_updated
          ? new Date(data.last_updated).toLocaleTimeString()
          : "Unavailable"}
      </div>

    </section>
  );
}