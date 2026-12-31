import LiveModelStatus from '../components/LiveModelStatus';
import React, { useEffect, useRef, useState } from 'react';
import { AlertOctagon, CheckCircle2, Layers, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { StatusBadge } from '../components/StatusBadge';
import { TRUST_WEIGHTS } from '../services/forecastService';

function SarCompareCanvas({ scene, compareMode, sliderPct }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const drawLayer = (variant, clipX, clipW) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(clipX, 0, clipW, h);
      ctx.clip();

      ctx.fillStyle = '#0A1322';
      ctx.fillRect(0, 0, w, h);

      let seed = 1337;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 4) {
          const n = rand();
          const v = Math.floor(18 + n * 42);
          ctx.fillStyle = `rgb(${v}, ${v + 8}, ${v + 18})`;
          ctx.fillRect(x, y, 4, 4);
        }
      }

      ctx.beginPath();
      ctx.moveTo(0, h * 0.48);
      ctx.bezierCurveTo(w * 0.3, h * 0.32, w * 0.65, h * 0.68, w, h * 0.44);
      ctx.lineTo(w, h * 0.62);
      ctx.bezierCurveTo(w * 0.65, h * 0.84, w * 0.3, h * 0.50, 0, h * 0.64);
      ctx.closePath();

      if (variant === 'ORIGINAL') {
        ctx.fillStyle = 'rgba(5, 10, 20, 0.88)';
        ctx.fill();
      } else if (variant === 'PROCESSED') {
        ctx.fillStyle = 'rgba(0, 217, 255, 0.38)';
        ctx.fill();
        ctx.strokeStyle = '#00D9FF';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (variant === 'MANIPULATED') {
        ctx.fillStyle = 'rgba(5, 10, 20, 0.88)';
        ctx.fill();
        ctx.fillStyle = 'rgba(239, 68, 68, 0.42)';
        ctx.fillRect(w * 0.38, h * 0.18, w * 0.32, h * 0.48);
        ctx.strokeStyle = '#EF4444';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 2;
        ctx.strokeRect(w * 0.38, h * 0.18, w * 0.32, h * 0.48);
        ctx.setLineDash([]);
      }

      ctx.restore();
    };

    const splitX = Math.round((sliderPct / 100) * w);
    drawLayer('ORIGINAL', 0, splitX);
    drawLayer(compareMode, splitX, w - splitX);

    ctx.fillStyle = '#00D9FF';
    ctx.fillRect(splitX - 1, 0, 2, h);
  }, [scene, compareMode, sliderPct]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-[#070B14]">
      <canvas ref={canvasRef} width={720} height={300} className="w-full h-[260px] object-cover block" />
      <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-[#070B14]/85 border border-slate-700 text-[11px] font-sans text-slate-200">
        Left: Original SAR (VV/VH)
      </div>
      <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded bg-[#070B14]/85 border border-[#00D9FF]/40 text-[11px] font-sans text-[#00D9FF]">
        Right: {compareMode === 'PROCESSED' ? 'Processed' : 'Manipulated'}
      </div>
    </div>
  );
}

export function SarIntelligence() {
  const { sarArchive, activeSarScene, setActiveSarId, setSarDecision } = useSimulation();
  const [compareMode, setCompareMode] = useState('PROCESSED');
  const [sliderPct, setSliderPct] = useState(50);

  return (
    <div className="space-y-6">
      <LiveModelStatus type="sar" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-sans font-medium text-[#00D9FF] mb-1">
            Archived Sentinel-1 SAR Verification Â· Simulated Forensics
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-white">
            SAR Intelligence &amp; Trust Scoring
          </h1>
          <p className="text-sm font-sans text-slate-400 mt-1">
            Inspect archived SAR scenes, compare backscatter layers, and enforce weighted trust and mandatory security overrides.
          </p>
        </div>
        <StatusBadge label={`Active Scene: ${activeSarScene.decision}`} tone={activeSarScene.decision} />
      </div>

      {/* Archived SAR Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sarArchive.map((scene) => {
          const selected = scene.id === activeSarScene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => setActiveSarId(scene.id)}
              className={`text-left p-4 rounded-xl border transition flex flex-col justify-between gap-2.5 ${
                selected
                  ? 'bg-[#111D30] border-[#00D9FF] shadow-[0_0_18px_rgba(0,217,255,0.16)]'
                  : 'bg-[#0B1221]/90 border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-mono font-semibold text-[#00D9FF] break-all leading-snug">
                  {scene.id}
                </span>
                <StatusBadge label={scene.decision} tone={scene.decision} />
              </div>
              <div className="text-xs font-sans text-slate-200 font-medium">{scene.aoi}</div>
              <div className="flex items-center justify-between text-xs font-sans text-slate-400 pt-1 border-t border-slate-800/70">
                <span>
                  Age: <span className="font-mono text-slate-200 tabular-nums">{scene.acquisitionAgeHours}h</span>
                </span>
                <span>
                  Trust: <span className="font-mono text-slate-200 tabular-nums">{scene.trustScore.toFixed(1)}/100</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Comparison Slider + Trust Scoring */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 sar-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
              <Layers className="w-4 h-4 text-[#00D9FF]" />
              <span>SAR Backscatter Comparison Slider</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#070B14] p-1 rounded-lg border border-slate-800">
              {[
                { key: 'PROCESSED', label: 'Processed' },
                { key: 'MANIPULATED', label: 'Manipulated' },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setCompareMode(m.key)}
                  className={`px-2.5 py-1 rounded text-xs font-sans font-medium transition ${
                    compareMode === m.key
                      ? 'bg-[#00D9FF]/20 text-[#00D9FF]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <SarCompareCanvas scene={activeSarScene} compareMode={compareMode} sliderPct={sliderPct} />

          <div className="flex items-center gap-3">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="range"
              min="5"
              max="95"
              value={sliderPct}
              onChange={(e) => setSliderPct(Number(e.target.value))}
              className="w-full accent-[#00D9FF]"
            />
            <span className="text-xs font-mono text-slate-300 w-12 text-right tabular-nums">{sliderPct}%</span>
          </div>

          {/* Metadata Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-3 border-t border-slate-800">
            <div>
              <div className="font-sans text-slate-400 mb-0.5">Mission</div>
              <div className="font-sans text-slate-100 font-medium">{activeSarScene.mission}</div>
            </div>
            <div>
              <div className="font-sans text-slate-400 mb-0.5">Polarization</div>
              <div className="font-mono text-slate-100">{activeSarScene.polarization}</div>
            </div>
            <div>
              <div className="font-sans text-slate-400 mb-0.5">Water Extent</div>
              <div className="font-mono text-slate-100 tabular-nums">{activeSarScene.waterExtentKm2} kmÂ²</div>
            </div>
            <div>
              <div className="font-sans text-slate-400 mb-0.5">Mean Sigma0</div>
              <div className="font-mono text-slate-100 tabular-nums">{activeSarScene.backscatterDb} dB</div>
            </div>
          </div>
        </div>

        {/* Weighted Trust Breakdown & Decisions */}
        <div className="xl:col-span-5 sar-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-white">
              Weighted Trust Evaluation
            </h2>
            <span className="text-2xl font-mono font-bold text-white tabular-nums">
              {activeSarScene.trustScore.toFixed(1)}
            </span>
          </div>

          {activeSarScene.mandatoryOverride && (
            <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-xs font-sans text-red-200 flex items-start gap-2 leading-relaxed">
              <AlertOctagon className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-red-300">Mandatory Security Override:</strong> Cryptographic or replay check failed. Numerical trust score is overridden to Quarantine.
              </span>
            </div>
          )}

          {/* Security Checks */}
          <div className="grid grid-cols-2 gap-2 text-xs font-sans">
            {[
              ['Ed25519 Signature', activeSarScene.securityChecks.signatureValid],
              ['SHA-256 Integrity', activeSarScene.securityChecks.hashValid],
              ['Replay Nonce', activeSarScene.securityChecks.replayValid],
              ['Metadata Forensics', activeSarScene.securityChecks.metadataConsistent],
            ].map(([label, ok]) => (
              <div
                key={label}
                className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${
                  ok
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-red-500/10 border-red-500/35 text-red-300'
                }`}
              >
                <span>{label}</span>
                {ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <ShieldAlert className="w-3.5 h-3.5 shrink-0" />}
              </div>
            ))}
          </div>

          {/* 5 Weighted Components */}
          <div className="space-y-2.5">
            {Object.entries(TRUST_WEIGHTS).map(([k, weight]) => {
              const val = activeSarScene.metrics[k];
              return (
                <div key={k} className="text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="font-sans capitalize text-slate-300">
                      {k} (<span className="font-mono">{Math.round(weight * 100)}%</span>)
                    </span>
                    <span className="font-mono text-white tabular-nums">{val}/100</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full ${val >= 80 ? 'bg-[#00D9FF]' : val >= 55 ? 'bg-amber-400' : 'bg-red-500'}`}
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Operator Decision Controls */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="text-xs font-sans text-slate-400">
              Policy Action {activeSarScene.mandatoryOverride ? '(Locked by mandatory override)' : ''}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'ACCEPT', label: 'Accept' },
                { key: 'DOWN-WEIGHT', label: 'Down-weight' },
                { key: 'QUARANTINE', label: 'Quarantine' },
              ].map((dec) => (
                <button
                  key={dec.key}
                  type="button"
                  disabled={activeSarScene.mandatoryOverride}
                  onClick={() => setSarDecision(activeSarScene.id, dec.key)}
                  className={`py-2 rounded-lg text-xs font-sans font-semibold border transition disabled:opacity-40 ${
                    activeSarScene.decision === dec.key
                      ? 'bg-[#00D9FF]/20 border-[#00D9FF] text-[#00D9FF]'
                      : 'bg-[#070B14] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {dec.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

