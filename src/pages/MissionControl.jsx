import LiveGroundStation from '../components/LiveGroundStation';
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
          <div className="text-xs font-sans font-medium text-[#00D9FF] mb-1">
            Aerospace Mission Control · Simulated Telemetry
          </div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold tracking-tight text-white">
            SAR-Trust Mission Control
          </h1>
          <p className="text-sm font-sans text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Trust-Aware SAR-Based Fallback Framework for Geospatial Forecasting Under Ground-Station Disruptions and False Readings.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/forecast"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#00D9FF]/15 hover:bg-[#00D9FF]/25 text-[#00D9FF] border border-[#00D9FF]/35 text-xs font-sans font-medium transition"
          >
            <span>Open Flood Forecast</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <LiveGroundStation />

      <div className="text-xs font-mono text-slate-400">SIMULATED MISSION SCENARIO &amp; METRICS</div>
      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="sar-panel rounded-xl p-4 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-xs font-sans text-slate-400">
            <span>Mission Status</span>
            <Activity className="w-4 h-4 text-[#00D9FF]" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-base font-display font-bold text-white leading-snug">
              {scenario.name}
            </span>
            <StatusBadge label={currentMode} tone={currentMode} pulse={currentMode !== 'GROUND'} />
          </div>
          <div className="text-xs font-sans text-slate-400">
            Early Warning:{' '}
            <span className="font-mono text-slate-200">
              {scenario.earlyWarning ? 'ACTIVE (SAR Staged)' : 'STANDBY'}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="sar-panel rounded-xl p-4 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-xs font-sans text-slate-400">
            <span>Current Data Source</span>
            <Database className="w-4 h-4 text-[#8B5CF6]" />
          </div>
          <div className="text-sm font-sans font-semibold text-white leading-snug">
            {scenario.dataSource}
          </div>
          <div className="text-xs font-sans text-slate-400">
            Ground Feed:{' '}
            <span className="font-mono text-slate-200">
              {scenario.groundAvailable
                ? scenario.groundTrustworthy
                  ? 'TRUSTED'
                  : 'COMPROMISED'
                : 'OFFLINE'}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="sar-panel rounded-xl p-4 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-xs font-sans text-slate-400">
            <span>Simulated SAR Fallback Trust</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-mono font-bold text-white tabular-nums">
              {trustValue.toFixed(1)}
            </span>
            <span className="text-xs font-mono text-slate-400">/ 100</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                trustValue >= 80 ? 'bg-emerald-400' : trustValue >= 55 ? 'bg-amber-400' : 'bg-red-500'
              }`}
              style={{ width: `${trustValue}%` }}
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="sar-panel rounded-xl p-4 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between text-xs font-sans text-slate-400">
            <span>Forecast Flood Risk</span>
            <Droplets className="w-4 h-4 text-[#00D9FF]" />
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-lg font-display font-bold text-white">
              {scenario.floodRisk.level}
            </span>
            <span className="text-xs font-mono text-slate-300 tabular-nums">
              {scenario.floodRisk.index !== null
                ? `IDX ${scenario.floodRisk.index.toFixed(2)} (${scenario.floodRisk.confidence}%)`
                : 'DISABLED'}
            </span>
          </div>
          <div className="text-xs font-sans text-slate-400">
            IForest Anomaly:{' '}
            <span className="font-mono text-slate-200 tabular-nums">
              {latestTelemetry.iforest ?? scenario.anomalyScores.isolationForest}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Main 3D Earth + Subsystem Health & Events */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 h-[430px] sar-panel sar-panel-cyan rounded-xl p-3.5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5">
            <span className="text-sm font-display font-semibold text-white">
              Simulated 3D Orbital Telemetry &amp; Link Geometry
            </span>
            <span className="text-xs font-sans text-slate-300">
              TT&amp;C: <span className="font-mono text-[#00D9FF]">{scenario.ttcOnline ? 'LOCKED' : 'LOS'}</span>
              {' · '}
              X-Band: <span className="font-mono text-[#00D9FF]">{scenario.payloadDownlinkOnline ? 'ACTIVE' : 'BUFFERED'}</span>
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
              <Link to="/health" className="text-xs font-sans font-medium text-[#00D9FF] hover:underline">
                Details →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {Object.entries(scenario.subsystems).map(([key, sub]) => (
                <div key={key} className="p-2.5 rounded-lg bg-[#070B14]/70 border border-slate-800/80">
                  <div className="flex items-center justify-between text-xs font-sans text-slate-300">
                    <span className="capitalize">{key}</span>
                    <span
                      className={`font-mono font-medium tabular-nums ${
                        sub.status === 'NOMINAL'
                          ? 'text-emerald-400'
                          : sub.status === 'WARNING'
                          ? 'text-amber-400'
                          : 'text-red-400'
                      }`}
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
              <span className="text-xs font-sans text-slate-400">              Simulated mission events</span>
            </div>
            <div className="space-y-2 overflow-y-auto max-h-[195px] pr-1">
              {notifications.slice(0, 6).map((evt) => (
                <div
                  key={evt.id}
                  className="p-2.5 rounded-lg bg-[#070B14]/75 border border-slate-800/80 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans font-medium text-slate-100">{evt.title}</span>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0 tabular-nums">
                      {evt.timestamp.slice(11, 19)}Z
                    </span>
                  </div>
                  <p className="font-sans text-slate-400 mt-1 leading-relaxed">{evt.message}</p>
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
          <span className="text-xs font-sans text-slate-400">
            Active Stage: <span className="font-mono text-[#00D9FF]">{scenario.activeStage} / 17</span>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {workflowStages.map((st) => {
            const reached = st.id <= scenario.activeStage;
            const isCurrent = st.id === scenario.activeStage;
            return (
              <div
                key={st.id}
                className={`p-2.5 rounded-lg border text-xs transition flex flex-col justify-between gap-1 ${
                  isCurrent
                    ? 'bg-[#00D9FF]/15 border-[#00D9FF]/60 text-white shadow-[0_0_12px_rgba(0,217,255,0.2)]'
                    : reached
                    ? 'bg-[#111D30] border-emerald-500/30 text-slate-200'
                    : 'bg-[#070B14]/60 border-slate-800/80 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono">#{String(st.id).padStart(2, '0')}</span>
                  <span className="font-sans text-[10px] opacity-80">{st.group}</span>
                </div>
                <div className="font-sans font-medium leading-snug">{st.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Scenario Triggers */}
      <div className="sar-panel rounded-xl p-4">
        <div className="text-sm font-display font-semibold text-white mb-3">
          Quick Simulated Scenario Selection
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.values(scenarios).map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => selectScenario(sc.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium border transition ${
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

