import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Cpu, HardDrive, Navigation, Radio, Satellite, Zap } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { StatusBadge } from '../components/StatusBadge';

const SUBSYSTEM_META = [
  { key: 'payload', label: 'SAR Payload', icon: Satellite, detail: (s) => `Temp ${s.temp}°C · ${s.powerDraw} W` },
  { key: 'power', label: 'EPS Power', icon: Zap, detail: (s) => `SOC ${s.soc}% · ${s.busVoltage} V` },
  { key: 'storage', label: 'SSR Storage', icon: HardDrive, detail: (s) => `Used ${s.usedPct}% · ${s.queuedPackets} queued` },
  { key: 'gnss', label: 'GNSS Timing', icon: Navigation, detail: (s) => `${s.lockSats} SVs · Drift ${s.driftNs} ns` },
  { key: 'ttc', label: 'TT&C S-Band', icon: Radio, detail: (s) => `SNR ${s.snrDb} dB · Margin ${s.linkMargin} dB` },
  { key: 'downlink', label: 'Payload X-Band', icon: Cpu, detail: (s) => `${s.throughputMbps} Mbps · BER ${s.ber}` },
];

export function SatelliteHealth() {
  const { scenario, telemetryHistory } = useSimulation();
  const latest = telemetryHistory[telemetryHistory.length - 1] || {};
  const iforestScore = latest.iforest ?? scenario.anomalyScores.isolationForest;
  const ocsvmScore = latest.ocsvm ?? scenario.anomalyScores.oneClassSvm;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-sans font-medium text-[#00D9FF] mb-1">
            Simulated Prognostics &amp; Health Management / ML
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-white">
            Satellite Health &amp; Anomaly Detection
          </h1>
          <p className="text-sm font-sans text-slate-400 mt-1">
            Simulated spacecraft subsystem telemetry, Isolation Forest and One-Class SVM early-warning detectors.
          </p>
        </div>
        <StatusBadge
          label={scenario.earlyWarning ? 'Simulated Early Warning: Fallback Staged' : 'Simulated PHM Nominal'}
          tone={scenario.earlyWarning ? 'warning' : 'secure'}
          pulse={scenario.earlyWarning}
        />
      </div>

      {/* Early Warning Policy Callout */}
      {scenario.earlyWarning && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs font-sans text-amber-100 leading-relaxed">
            <span className="font-semibold text-amber-300">Simulated Predictive Early Warning Active:</span>{' '}
            SAR fallback from verified archive is pre-staged. Per SAR-Trust policy, early warnings prepare fallback
            without replacing healthy primary ground observations until primary data becomes unavailable or untrustworthy.
          </div>
        </div>
      )}

      {/* 6 Subsystem Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {SUBSYSTEM_META.map(({ key, label, icon: Icon, detail }) => {
          const sub = scenario.subsystems[key];
          return (
            <div key={key} className="sar-panel rounded-xl p-4 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 rounded-lg bg-[#070B14] border border-slate-800 text-[#00D9FF] shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-display font-semibold text-white">{label}</div>
                    <div className="text-xs font-mono text-slate-400 tabular-nums">{detail(sub)}</div>
                  </div>
                </div>
                <StatusBadge label={sub.status} tone={sub.status} />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-sans text-slate-400">Health Index</span>
                  <span className="font-mono text-white font-semibold tabular-nums">{sub.health}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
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
            </div>
          );
        })}
      </div>

      {/* ML Anomaly Detector Outputs + Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-4 sar-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-display font-semibold text-white">
              Simulated ML Fault Detector Metrics
            </h2>
            <span className="text-[11px] font-sans text-slate-400">PyOD / Sklearn (Sim)</span>
          </div>

          <div className="p-4 rounded-xl bg-[#070B14]/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-sans font-medium text-slate-200">Isolation Forest Anomaly Score</span>
              <span className="font-mono font-bold text-[#00D9FF] tabular-nums">{iforestScore}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full ${iforestScore > 0.6 ? 'bg-red-500' : iforestScore > 0.4 ? 'bg-amber-400' : 'bg-[#00D9FF]'}`}
                style={{ width: `${Math.min(100, iforestScore * 100)}%` }}
              />
            </div>
            <div className="text-xs font-sans text-slate-400">
              Threshold: <span className="font-mono text-slate-300">0.60</span> · Contamination: <span className="font-mono text-slate-300">0.05</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#070B14]/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-sans font-medium text-slate-200">One-Class SVM Decision Score</span>
              <span className="font-mono font-bold text-[#8B5CF6] tabular-nums">{ocsvmScore}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full ${ocsvmScore > 0.65 ? 'bg-red-500' : ocsvmScore > 0.45 ? 'bg-amber-400' : 'bg-[#8B5CF6]'}`}
                style={{ width: `${Math.min(100, ocsvmScore * 100)}%` }}
              />
            </div>
            <div className="text-xs font-sans text-slate-400">
              Kernel: <span className="font-mono text-slate-300">RBF</span> · Nu: <span className="font-mono text-slate-300">0.04</span>
            </div>
          </div>
        </div>

        <div className="xl:col-span-8 sar-panel rounded-xl p-5">
          <h2 className="text-sm font-display font-semibold text-white mb-3">
            Simulated Degradation &amp; Anomaly Score Trends
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetryHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="t" stroke="#64748B" fontSize={10} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0B1221', borderColor: '#334155', fontSize: 11 }} />
                <Area type="monotone" dataKey="payloadHealth" name="Payload %" stroke="#00D9FF" fill="#00D9FF" fillOpacity={0.18} />
                <Area type="monotone" dataKey="powerSoc" name="Power SOC %" stroke="#10B981" fill="#10B981" fillOpacity={0.12} />
              </AreaChart>
            </ResponsiveContainer>

            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetryHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="t" stroke="#64748B" fontSize={10} />
                <YAxis domain={[0, 1]} stroke="#64748B" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0B1221', borderColor: '#334155', fontSize: 11 }} />
                <Line type="monotone" dataKey="iforest" name="Isolation Forest" stroke="#00D9FF" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ocsvm" name="One-Class SVM" stroke="#8B5CF6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
