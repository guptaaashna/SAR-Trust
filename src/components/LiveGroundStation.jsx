import React from "react";
import {
  Activity,
  Droplets,
  ShieldCheck,
  Radio,
  Database,
  Cpu
} from "lucide-react";

import useLiveTelemetry from "../hooks/useLiveTelemetry";

export default function LiveGroundStation() {
  const { telemetry, connected } = useLiveTelemetry();

  const active =
    connected &&
    telemetry?.communication_status === "ACTIVE";

  const trust = telemetry?.trust_score;

  const cards = [
    {
      label: "Water Level",
      value: active && telemetry.water_level_m != null
        ? `${telemetry.water_level_m.toFixed(2)} m`
        : "Unavailable",
      icon: Droplets
    },
    {
      label: "Sensor Heartbeat",
      value: active
        ? telemetry.heartbeat === 1
          ? "ACTIVE"
          : "INACTIVE"
        : "Unavailable",
      icon: Activity
    },
    {
      label: "Ground Sensor Trust",
      value: connected && trust != null
        ? `${trust}/100`
        : "Unavailable",
      icon: ShieldCheck
    },
    {
      label: "Detected Status",
      value: telemetry?.detected_status ?? "OFFLINE",
      icon: Radio
    },
    {
      label: "Current Data Source",
      value: telemetry?.data_source ?? "UNAVAILABLE",
      icon: Database
    },
    {
      label: "ML Inference",
      value: telemetry?.ml_status ?? "OFFLINE",
      icon: Cpu
    }
  ];

  return (
    <section className="sar-panel rounded-xl p-5 space-y-5">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div>
          <div className="text-xs text-[#00D9FF] font-mono mb-1">
            LIVE GROUND TELEMETRY
          </div>

          <h2 className="text-lg font-display font-bold text-white">
            Ground Station Intelligence
          </h2>

          <p className="text-xs text-slate-400 mt-1">
            Wokwi ESP32 · MQTT over TLS · Python API
          </p>
        </div>

        <div className={`text-xs font-mono px-3 py-2 rounded-lg border ${
          active
            ? "text-emerald-400 border-emerald-500/40"
            : "text-amber-400 border-amber-500/40"
        }`}>
          {active
            ? "LIVE TELEMETRY"
            : connected
              ? "NO ACTIVE TELEMETRY"
              : "BACKEND OFFLINE"}
        </div>

      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">

        {cards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-[#070B14]/75 border border-slate-800 rounded-xl p-4"
          >
            <div className="flex justify-between items-center text-xs text-slate-400">
              {label}
              <Icon className="w-4 h-4 text-[#00D9FF]" />
            </div>

            <div className="mt-3 text-lg font-mono font-bold text-white break-words">
              {value}
            </div>
          </div>
        ))}

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        <div className="bg-[#070B14]/75 border border-slate-800 rounded-xl p-4">

          <h3 className="text-sm font-semibold text-white mb-3">
            Trust-Aware Decision
          </h3>

          <div className="text-sm font-mono text-[#00D9FF]">
            {telemetry?.system_action ?? "WAIT"}
          </div>

          <p className="text-xs text-slate-400 mt-2">
            {telemetry?.decision_reason ??
              "Waiting for backend information"}
          </p>

          <p className="text-xs text-slate-400 mt-2">
            {telemetry?.reason}
          </p>

        </div>

        <div className="bg-[#070B14]/75 border border-slate-800 rounded-xl p-4">

          <h3 className="text-sm font-semibold text-white mb-3">
            ML Model Readiness
          </h3>

          {["sensor", "sar", "forecast"].map(name => {
            const status =
              telemetry?.model_status?.[name] ?? "UNKNOWN";

            return (
              <div
                key={name}
                className="flex justify-between gap-3 py-2 text-xs"
              >
                <span className="capitalize text-slate-300">
                  {name} Model
                </span>

                <span className={`font-mono ${
                  status === "LOADED"
                    ? "text-emerald-400"
                    : "text-amber-400"
                }`}>
                  {status}
                </span>
              </div>
            );
          })}

          <div className="text-xs text-slate-400 mt-2">
            Prediction: {telemetry?.ml_prediction ?? "Unavailable"}
          </div>

        </div>

      </div>

      <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-500 font-mono">
        <span>
          Sensor: {telemetry?.sensor_id ?? "Unavailable"}
        </span>

        <span>
          State updated: {
            telemetry?.last_updated
              ? new Date(telemetry.last_updated).toLocaleTimeString()
              : "Unavailable"
          }
        </span>
      </div>

    </section>
  );
}