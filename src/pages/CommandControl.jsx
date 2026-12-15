import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, KeyRound, Lock, Send, Terminal } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { StatusBadge } from '../components/StatusBadge';
import { computeSha256, simulateEd25519Signature } from '../services/cryptoService';
import { apiClient } from '../services/apiClient';

const AOI_PRESETS = [
  { name: 'Brahmaputra Basin Sector B4', lat: 26.14, lon: 91.74 },
  { name: 'Mekong Delta Floodplain M2', lat: 10.04, lon: 105.78 },
  { name: 'Sylhet Haor Basin S1', lat: 24.89, lon: 91.87 },
  { name: 'Kosi River Embankment K3', lat: 25.92, lon: 86.78 },
];

const LIFECYCLE_STEPS = ['GENERATED', 'SIGNED', 'UPLINKED', 'VERIFIED', 'EXECUTING', 'STORED', 'DOWNLINKED'];

export function CommandControl() {
  const { commands, issueCommand, rbacRole, scenario } = useSimulation();

  const [targetAoi, setTargetAoi] = useState(AOI_PRESETS[0].name);
  const [lat, setLat] = useState(AOI_PRESETS[0].lat);
  const [lon, setLon] = useState(AOI_PRESETS[0].lon);
  const [windowUtc, setWindowUtc] = useState('2026-12-14T16:30:00Z');
  const [priority, setPriority] = useState('HIGH');
  const [mode, setMode] = useState('IW_VV_VH');
  const [previewHash, setPreviewHash] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const packetPreview = useMemo(
    () => ({
      target_aoi: targetAoi,
      coordinates: { lat: Number(lat), lon: Number(lon) },
      acquisition_utc: windowUtc,
      priority,
      sensor_mode: mode,
      issuer_role: rbacRole,
      crypto_suite: 'Ed25519-Sim + SHA-256',
    }),
    [targetAoi, lat, lon, windowUtc, priority, mode, rbacRole]
  );

  useEffect(() => {
    let active = true;
    computeSha256(JSON.stringify(packetPreview)).then((h) => {
      if (active) setPreviewHash(h);
    });
    return () => {
      active = false;
    };
  }, [packetPreview]);

  const handlePresetChange = (name) => {
    setTargetAoi(name);
    const found = AOI_PRESETS.find((p) => p.name === name);
    if (found) {
      setLat(found.lat);
      setLon(found.lon);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const cmd = await issueCommand({ targetAoi, lat, lon, windowUtc, priority, mode });
      await apiClient.submitCommand({ ...packetPreview, command_id: cmd.id, sha256: cmd.sha256 });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#00D9FF] mb-1">
            GROUND UPLINK &amp; TASKING · SIMULATED ED25519
          </div>
          <h1 className="text-2xl font-display font-bold text-white">Command &amp; Control</h1>
          <p className="text-sm text-slate-400 mt-1">
            Generate authenticated SAR acquisition commands, compute SHA-256 digests, and track onboard execution lifecycle.
          </p>
        </div>
        <StatusBadge
          label={scenario.ttcOnline ? 'TT&C UPLINK READY' : 'TT&C OFFLINE (COMMANDS QUEUED)'}
          tone={scenario.ttcOnline ? 'secure' : 'warning'}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Command Generation Form */}
        <form onSubmit={handleSubmit} className="xl:col-span-5 sar-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
            <Terminal className="w-4 h-4 text-[#00D9FF]" />
            <span>Acquisition Command Builder</span>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">TARGET AOI PRESET</label>
            <select
              value={targetAoi}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full bg-[#070B14] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00D9FF]"
            >
              {AOI_PRESETS.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">LATITUDE (°N)</label>
              <input
                type="number"
                step="0.01"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full bg-[#070B14] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">LONGITUDE (°E)</label>
              <input
                type="number"
                step="0.01"
                value={lon}
                onChange={(e) => setLon(e.target.value)}
                className="w-full bg-[#070B14] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">ACQUISITION WINDOW (UTC)</label>
            <input
              type="text"
              value={windowUtc}
              onChange={(e) => setWindowUtc(e.target.value)}
              className="w-full bg-[#070B14] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">PRIORITY</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-[#070B14] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="EMERGENCY">EMERGENCY</option>
                <option value="HIGH">HIGH</option>
                <option value="ROUTINE">ROUTINE</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1">SAR MODE</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="w-full bg-[#070B14] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="IW_VV_VH">IW (VV+VH)</option>
                <option value="SM_HH">Stripmap (HH)</option>
                <option value="EW_VV">Extra Wide (VV)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#00D9FF] hover:bg-[#00D9FF]/90 text-[#070B14] font-semibold text-sm transition shadow-[0_0_20px_rgba(0,217,255,0.25)]"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Signing & Queuing...' : 'Sign & Uplink Command'}</span>
          </button>
        </form>

        {/* JSON Packet Preview & Crypto Inspector */}
        <div className="xl:col-span-7 sar-panel rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
              <KeyRound className="w-4 h-4 text-[#8B5CF6]" />
              <span>JSON Packet Preview &amp; Cryptographic Envelope</span>
            </div>
            <StatusBadge label="SHA-256 + Ed25519 (SIM)" tone="purple" />
          </div>

          <pre className="p-4 rounded-lg bg-[#070B14] border border-slate-800 text-xs font-mono text-[#00D9FF] overflow-x-auto">
            {JSON.stringify(packetPreview, null, 2)}
          </pre>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#070B14]/80 border border-slate-800">
              <div className="flex items-center gap-1.5 font-mono text-slate-400 mb-1">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>LIVE SHA-256 DIGEST (WEBCRYPTO)</span>
              </div>
              <div className="font-mono text-emerald-400 break-all">{previewHash || 'Computing...'}</div>
            </div>
            <div className="p-3 rounded-lg bg-[#070B14]/80 border border-slate-800">
              <div className="flex items-center gap-1.5 font-mono text-slate-400 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#8B5CF6]" />
                <span>SIMULATED ED25519 SIGNATURE</span>
              </div>
              <div className="font-mono text-[#C4B5FD] break-all">
                {previewHash ? simulateEd25519Signature(previewHash) : 'Pending...'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Command Queue & Lifecycle */}
      <div className="sar-panel rounded-xl p-5">
        <h2 className="text-sm font-display font-semibold text-white mb-4">
          Command Queue &amp; Onboard Execution Lifecycle
        </h2>
        <div className="space-y-3">
          {commands.map((cmd) => {
            const currentIdx = LIFECYCLE_STEPS.indexOf(cmd.status);
            return (
              <div
                key={cmd.id}
                className="p-4 rounded-xl bg-[#070B14]/75 border border-slate-800/90 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-[#00D9FF]">{cmd.id}</span>
                    <span className="text-sm font-medium text-white">{cmd.targetAoi}</span>
                    <span className="text-xs font-mono text-slate-400">
                      ({cmd.lat}°, {cmd.lon}°) · {cmd.mode}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      label={cmd.priority}
                      tone={cmd.priority === 'EMERGENCY' ? 'threat' : cmd.priority === 'HIGH' ? 'warning' : 'cyan'}
                    />
                    <StatusBadge label={cmd.status} tone={cmd.status === 'DOWNLINKED' ? 'secure' : 'purple'} />
                  </div>
                </div>

                {/* Lifecycle stepper */}
                <div className="grid grid-cols-7 gap-1.5">
                  {LIFECYCLE_STEPS.map((step, idx) => {
                    const done = idx <= currentIdx;
                    return (
                      <div
                        key={step}
                        className={`text-center py-1 px-1 rounded text-[10px] font-mono border ${
                          done
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-slate-900/70 border-slate-800 text-slate-500'
                        }`}
                      >
                        {step}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                  <span>SHA-256: {cmd.sha256.slice(0, 24)}...</span>
                  <span>NONCE: {cmd.nonce}</span>
                  <span>ISSUED: {cmd.createdAt.replace('T', ' ').slice(0, 19)}Z</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
