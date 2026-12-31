import React from "react";
import useLiveTelemetry from "../hooks/useLiveTelemetry";

export default function LiveModelStatus({ type }) {
  const { telemetry, connected } = useLiveTelemetry();

  const data = connected ? telemetry : null;
  const isSAR = type === "sar";

  const items = [
    ["Backend", connected ? "CONNECTED" : "OFFLINE"],
    ["Model Status", data?.model_status?.[type]],
    ["Ground Sensor Status", data?.detected_status],
    ["Ground Trust", data?.trust_score != null
      ? `${data.trust_score}/100` : null],
    ["Current Data Source", data?.data_source],
    ["System Action", data?.system_action],
    [
      isSAR ? "SAR Processing Output" : "Forecast Prediction",
      "NOT AVAILABLE"
    ],
    [
      isSAR ? "Satellite Availability" : "Forecast Horizon",
      isSAR ? "NOT VERIFIED" : "24 HOURS (PLANNED)"
    ]
  ];

  return (
    <section className="sar-panel rounded-xl p-5 space-y-4">

      <div className="text-xs font-mono text-[#00D9FF]">
        LIVE BACKEND STATUS
      </div>

      <h2 className="text-lg font-display font-bold text-white">
        {isSAR
          ? "SAR Fallback Intelligence"
          : "River Forecast Intelligence"}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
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

      <p className="text-xs text-slate-400">
        {data?.decision_reason ?? "Waiting for backend"}
      </p>

      <p className="text-xs text-amber-400">
        Actual model outputs are not connected.
        Existing visualizations below are simulated.
      </p>

    </section>
  );
}