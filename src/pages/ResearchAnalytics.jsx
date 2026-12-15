import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { RESEARCH_BENCHMARKS } from '../data/simulationConfig';
import { PlotlyChart } from '../components/PlotlyChart';
import { StatusBadge } from '../components/StatusBadge';

export function ResearchAnalytics() {
  const [matrixMode, setMatrixMode] = useState('trust');

  const handleExportCsv = () => {
    const headers = [
      'Framework',
      'Accuracy_%',
      'Precision_%',
      'Recall_%',
      'F1_Score_%',
      'MAE',
      'RMSE',
      'Attack_Detection_%',
      'Early_Warning_Lead_Min',
      'Fallback_Latency_Sec',
    ];
    const rows = RESEARCH_BENCHMARKS.frameworks.map((f) => [
      f.name,
      f.accuracy,
      f.precision,
      f.recall,
      f.f1,
      f.mae,
      f.rmse,
      f.attackDetection,
      f.leadTimeMin,
      f.fallbackLatencySec ?? 'N/A',
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'sar-trust-research-benchmarks.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const zMatrix =
    matrixMode === 'trust'
      ? RESEARCH_BENCHMARKS.confusionMatrixTrustAware
      : RESEARCH_BENCHMARKS.confusionMatrixUnsecured;

  const confusionData = [
    {
      z: zMatrix,
      x: ['Pred: Low', 'Pred: Mod', 'Pred: High'],
      y: ['True: Low', 'True: Mod', 'True: High'],
      type: 'heatmap',
      colorscale: [
        [0, '#0B1221'],
        [0.5, '#1D4ED8'],
        [1, '#00D9FF'],
      ],
      showscale: true,
    },
  ];

  const confusionLayout = {
    title: {
      text:
        matrixMode === 'trust'
          ? 'Trust-Aware SAR-Trust Confusion Matrix (Simulated)'
          : 'Unsecured SAR Fallback Confusion Matrix (Simulated)',
      font: { size: 13, color: '#E2E8F0' },
    },
    annotations: zMatrix.flatMap((row, rIdx) =>
      row.map((val, cIdx) => ({
        x: ['Pred: Low', 'Pred: Mod', 'Pred: High'][cIdx],
        y: ['True: Low', 'True: Mod', 'True: High'][rIdx],
        text: String(val),
        showarrow: false,
        font: { color: val > 100 ? '#070B14' : '#F8FAFC', size: 12, family: 'JetBrains Mono' },
      }))
    ),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#00D9FF] mb-1">
            EXPERIMENTAL EVALUATION · SIMULATED BENCHMARKS
          </div>
          <h1 className="text-2xl font-display font-bold text-white">Research Analytics</h1>
          <p className="text-sm text-slate-400 mt-1">
            Simulated comparison of Ground-Only, Unsecured SAR Fallback, and Trust-Aware SAR-Trust architectures (RF, XGBoost, QRF).
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#00D9FF]/15 hover:bg-[#00D9FF]/25 text-[#00D9FF] border border-[#00D9FF]/40 text-xs font-mono font-medium transition"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'F1-Score (SAR-Trust)', value: '94.2%', sub: '+14.3% vs Unsecured' },
          { label: 'Attack Detection Rate', value: '98.7%', sub: 'Ed25519 + Replay + Forensics' },
          { label: 'Early-Warning Lead Time', value: '42 min', sub: 'IForest + One-Class SVM' },
          { label: 'Fallback Switch Latency', value: '2.3 s', sub: 'Archive Pre-Staged' },
        ].map((m) => (
          <div key={m.label} className="sar-panel rounded-xl p-4">
            <div className="text-xs font-mono text-slate-400 uppercase">{m.label}</div>
            <div className="text-2xl font-mono font-bold text-[#00D9FF] mt-1">{m.value}</div>
            <div className="text-[11px] text-slate-400 mt-1">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 sar-panel rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-display font-semibold text-white">
              Approach Comparison (Accuracy, F1, Attack Detection)
            </h2>
            <StatusBadge label="SIMULATED" tone="cyan" />
          </div>
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={RESEARCH_BENCHMARKS.frameworks}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0B1221', borderColor: '#334155', fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#00D9FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="f1" name="F1-Score %" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="attackDetection" name="Attack Detection %" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-6 sar-panel rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-display font-semibold text-white">
              Interactive Confusion Matrix (Plotly.js)
            </h2>
            <div className="flex items-center gap-1 bg-[#070B14] p-1 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setMatrixMode('trust')}
                className={`px-2 py-1 rounded text-[11px] font-mono ${
                  matrixMode === 'trust' ? 'bg-[#00D9FF]/20 text-[#00D9FF]' : 'text-slate-400'
                }`}
              >
                SAR-Trust
              </button>
              <button
                type="button"
                onClick={() => setMatrixMode('unsecured')}
                className={`px-2 py-1 rounded text-[11px] font-mono ${
                  matrixMode === 'unsecured' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'
                }`}
              >
                Unsecured
              </button>
            </div>
          </div>
          <div className="h-[290px]">
            <PlotlyChart data={confusionData} layout={confusionLayout} />
          </div>
        </div>
      </div>

      {/* Benchmark Table */}
      <div className="sar-panel rounded-xl p-5">
        <h2 className="text-sm font-display font-semibold text-white mb-3">
          Framework &amp; Ensemble Model Metrics (Simulated Prototype Reference)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono">
                <th className="py-2 pr-4">FRAMEWORK</th>
                <th className="py-2 pr-4">ACCURACY</th>
                <th className="py-2 pr-4">PRECISION</th>
                <th className="py-2 pr-4">RECALL</th>
                <th className="py-2 pr-4">F1-SCORE</th>
                <th className="py-2 pr-4">MAE</th>
                <th className="py-2 pr-4">RMSE</th>
                <th className="py-2 pr-4">ATTACK DET.</th>
                <th className="py-2">FALLBACK LATENCY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {RESEARCH_BENCHMARKS.frameworks.map((f) => (
                <tr key={f.name} className="hover:bg-slate-800/30">
                  <td className="py-2.5 pr-4 font-sans font-semibold text-white">{f.name}</td>
                  <td className="py-2.5 pr-4 text-slate-200">{f.accuracy}%</td>
                  <td className="py-2.5 pr-4 text-slate-200">{f.precision}%</td>
                  <td className="py-2.5 pr-4 text-slate-200">{f.recall}%</td>
                  <td className="py-2.5 pr-4 text-[#00D9FF] font-bold">{f.f1}%</td>
                  <td className="py-2.5 pr-4 text-slate-300">{f.mae}</td>
                  <td className="py-2.5 pr-4 text-slate-300">{f.rmse}</td>
                  <td className="py-2.5 pr-4 text-emerald-400">{f.attackDetection}%</td>
                  <td className="py-2.5 text-slate-300">{f.fallbackLatencySec ? `${f.fallbackLatencySec}s` : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
