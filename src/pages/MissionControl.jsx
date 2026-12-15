import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Database,
  Droplets,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { Earth3D } from '../components/Earth3D';
import { StatusBadge } from '../components/StatusBadge';

export function MissionControl() {
  const {
    scenario,
    scenarios,
    selectScenario,
    workflowStages,
    currentMode,
    activeSarScene,
    notifications,
    telemetryHistory,
  } = useSimulation();

  const latestTelemetry = telemetryHistory[telemetryHistory.length - 1] || {};
  const trustValue =
    currentMode === 'ABSTAIN' ? 0 : activeSarScene ? activeSarScene.trustScore : 94;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#00D9FF] mb-1">
            AEROSPACE MISSION CONTROL · SIMULATED TELEMETRY
          </div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-white">
            SAR-Trust Mission Control
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Trust-Aware SAR-Based Fallback Framework for Geospatial Forecasting Under Ground-Station Data Disruptions and Adversarial Data Manipulation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/forecast"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#00D9FF]/15 hover:bg-[#00D9FF]/25 text-[#00D9FF] border border-[#00D9FF]/35 text-xs font-medium transition"
          >
            <span>Open Flood Forecast</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="sar-panel rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase">Mission Status</span>
            <Activity className="w-4 h-4 text-[#00D9FF]" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-lg font-display font-bold text-white">{scenario.name}</span>
            <StatusBadge label={currentMode} tone={currentMode} pulse={currentMode !== 'GROUND'} />
          </div>
          <div className="mt-2 text-xs text-slate-400 font-mono">
            Early Warning: {scenario.earlyWarning ? 'ACTIVE (SAR Staged)' : 'STANDBY'}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="sar-panel rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase">Current Data Source</span>
            <Database className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <div className="text-sm font-semibold text-white truncate" title={scenario.dataSource}>
            {scenario.dataSource}
          </div>
          <div className="mt-2 text-xs text-slate-400 font-mono">
            Ground: {scenario.groundAvailable ? (scenario.groundTrustworthy ? 'TRUSTED' : 'COMPROMISED') : 'OFFLINE'}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="sar-panel rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase">SAR Trust Score</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-mono font-bold text-white tabular-nums">
              {trustValue.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-400">/ 100</span>
          </div>
          <div className="mt-2 w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                trustValue >= 80 ? 'bg-emerald-400' : trustValue >= 55 ? 'bg-amber-400' : 'bg-red-500'
              }`}
              style={{ width: `${trustValue}%` }}
            />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="sar-panel rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono uppercase">Forecast Flood Risk</span>
            <Droplets className="w-4 h-4 text-[#00D9FF]" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-lg font-display font-bold text-white">
              {scenario.floodRisk.level}
            </span>
            <span className="text-xs font-mono text-slate-300 tabular-nums">
              {scenario.floodRisk.index !== null
                ? `IDX ${scenario.floodRisk.index.toFixed(2)} (${scenario.floodRisk.confidence}%)`
                : 'FORECAST DISABLED'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-400 font-mono">
            IForest Anomaly: {latestTelemetry.iforest ?? scenario.anomalyScores.isolationForest}
          </div>
        </motion.div>
      </div>

      {/* Main 3D Earth + Subsystem Health & Events */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 h-[430px] sar-panel sar-panel-cyan rounded-xl p-3 flex flex-col">
          <div className="flex items-center justify-between px-1 pb-2">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
              3D Orbital Telemetry &amp; Link Geometry
            </span>
            <span className="text-[11px] font-mono text-[#00D9FF]">
              TT&amp;C: {scenario.ttcOnline ? 'LOCKED' : 'LOS'} · X-BAND: {scenario.payloadDownlinkOnline ? 'ACTIVE' : 'BUFFERED'}
            </span>
          </div>
          <div className="flex-1 min-h-0">
            <Earth3D scenario={scenario} mode={currentMode} />
          </div>
        </div>

        <div className="xl:col-span-5 flex flex-col gap-5">
          {/* Subsystem Health Summary */}
          <div className="sar-panel rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-display font-semibold text-white">
                Spacecraft Subsystem Health
              </h2>
              <Link to="/health" className="text-xs font-mono text-[#00D9FF] hover:underline">
                Details →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {Object.entries(scenario.subsystems).map(([key, sub]) => (
                <div key={key} className="p-2.5 rounded-lg bg-[#070B14]/70 border border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 uppercase">
                    <span>{key}</span>
                    <span
                      className={
                        sub.status === 'NOMINAL'
                          ? 'text-emerald-400'
                          : sub.status === 'WARNING'
                          ? 'text-amber-400'
                          : 'text-red-400'
                      }
                    >
                      {sub.health}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full ${
                        sub.status === 'NOMINAL'
                          ? 'bg-emerald-400'
                          : sub.status === 'WARNING'
                          ? 'bg-amber-400'
                          : 'bg-red-500'
                      }`}
                      style={{ width: `${sub.health}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Live Events */}
          <div className="sar-panel rounded-xl p-4 flex-1 flex flex-col min-h-[210px]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-display font-semibold text-white">
                Live Mission Event Stream
              </h2>
              <span className="text-[11px] font-mono text-slate-400">REAL-TIME SIM</span>
            </div>
            <div className="space-y-2 overflow-y-auto max-h-[190px] pr-1">
              {notifications.slice(0, 6).map((evt) => (
                <div
                  key={evt.id}
                  className="p-2.5 rounded-lg bg-[#070B14]/75 border border-slate-800/80 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-100">{evt.title}</span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {evt.timestamp.slice(11, 19)}Z
                    </span>
                  </div>
                  <p className="text-slate-400 mt-0.5 line-clamp-2">{evt.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 17-Stage Core Research Workflow Timeline */}
      <div className="sar-panel rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#00D9FF]" />
            <h2 className="text-sm font-display font-semibold text-white">
              End-to-End Trust-Aware Research Pipeline (17 Stages)
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            ACTIVE STAGE: {scenario.activeStage} / 17
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 xl:grid-cols-9 gap-2">
          {workflowStages.map((st) => {
            const reached = st.id <= scenario.activeStage;
            const isCurrent = st.id === scenario.activeStage;
            return (
              <div
                key={st.id}
                className={`p-2 rounded-lg border text-[11px] transition ${
                  isCurrent
                    ? 'bg-[#00D9FF]/15 border-[#00D9FF]/60 text-white shadow-[0_0_12px_rgba(0,217,255,0.2)]'
                    : reached
                    ? 'bg-[#111D30] border-emerald-500/30 text-slate-200'
                    : 'bg-[#070B14]/60 border-slate-800/80 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                  <span>#{String(st.id).padStart(2, '0')}</span>
                  <span className="uppercase opacity-75">{st.group}</span>
                </div>
                <div className="font-medium leading-tight">{st.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Scenario Triggers */}
      <div className="sar-panel rounded-xl p-4">
        <div className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
          Quick Scenario Injection (Global Engine)
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.values(scenarios).map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => selectScenario(sc.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                scenario.id === sc.id
                  ? 'bg-[#00D9FF]/20 border-[#00D9FF] text-[#00D9FF]'
                  : 'bg-[#070B14]/70 border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              {sc.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
