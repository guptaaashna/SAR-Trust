import React from 'react';
import { Lock, ShieldAlert, ShieldCheck, UserCheck } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { StatusBadge } from '../components/StatusBadge';

const ROLES = [
  { role: 'Mission Commander', perms: 'Command Uplink, Scenario Control, Quarantine Override' },
  { role: 'SOC Analyst', perms: 'Attack Simulation, Quarantine Enforcement, Audit Review' },
  { role: 'ML Researcher', perms: 'Forecast Inspection, Trust Weight Analysis, CSV Export' },
  { role: 'Read-Only Auditor', perms: 'Audit Log Inspection, Compliance Verification' },
];

export function CybersecurityCentre() {
  const {
    scenario,
    selectScenario,
    rbacRole,
    setRbacRole,
    auditLogs,
    sarArchive,
    setSarDecision,
  } = useSimulation();

  const quarantinedScenes = sarArchive.filter((s) => s.decision === 'QUARANTINE');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#00D9FF] mb-1">
            SECURITY OPERATIONS CENTRE · SIMULATED CRYPTO &amp; RBAC
          </div>
          <h1 className="text-2xl font-display font-bold text-white">Cybersecurity Centre</h1>
          <p className="text-sm text-slate-400 mt-1">
            Controlled adversarial attack simulator, CIA triad monitoring, TLS 1.3 / RBAC enforcement, and quarantine management.
          </p>
        </div>
        <StatusBadge
          label={scenario.security.integrityPass && scenario.security.replayPass ? 'POSTURE: SECURE' : 'THREAT DETECTED'}
          tone={scenario.security.integrityPass && scenario.security.replayPass ? 'secure' : 'threat'}
          pulse={!scenario.security.integrityPass || !scenario.security.replayPass}
        />
      </div>

      {/* Controlled Attack Simulator + CIA Triad */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 sar-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <span>Controlled Attack Simulator</span>
          </div>
          <p className="text-xs text-slate-400">
            Inject adversarial scenarios into the global simulation engine to observe cryptographic rejection, SAR fallback, or safe ABSTAIN behavior.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => selectScenario('ground_manipulation')}
              className="p-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-left transition"
            >
              <div className="text-xs font-semibold text-red-300">Inject Ground-Data Manipulation</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Triggers checksum mismatch &amp; SAR fallback</div>
            </button>
            <button
              type="button"
              onClick={() => selectScenario('sar_manipulation')}
              className="p-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-left transition"
            >
              <div className="text-xs font-semibold text-red-300">Inject SAR Image Manipulation</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Mandatory security override → Quarantine</div>
            </button>
            <button
              type="button"
              onClick={() => selectScenario('replay_attack')}
              className="p-3 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/35 text-left transition"
            >
              <div className="text-xs font-semibold text-amber-300">Inject Replay Attack</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Duplicate nonce &amp; stale timestamp block</div>
            </button>
            <button
              type="button"
              onClick={() => selectScenario('normal')}
              className="p-3 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 text-left transition"
            >
              <div className="text-xs font-semibold text-emerald-300">Clear Attack &amp; Restore Nominal</div>
              <div className="text-[11px] text-slate-400 mt-0.5">Returns to Normal Operation</div>
            </button>
          </div>
        </div>

        {/* CIA Triad + Controls */}
        <div className="xl:col-span-6 sar-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-semibold text-white">CIA Triad &amp; Security Controls</h2>
            <StatusBadge label={scenario.security.tlsActive ? 'TLS 1.3 ACTIVE' : 'TLS DEGRADED'} tone={scenario.security.tlsActive ? 'secure' : 'threat'} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {Object.entries(scenario.security.cia).map(([k, val]) => (
              <div key={k} className="p-3 rounded-xl bg-[#070B14]/80 border border-slate-800 text-center">
                <div className="text-[11px] font-mono uppercase text-slate-400">{k}</div>
                <div
                  className={`text-2xl font-mono font-bold mt-1 tabular-nums ${
                    val >= 85 ? 'text-emerald-400' : val >= 50 ? 'text-amber-400' : 'text-red-400'
                  }`}
                >
                  {val}%
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-[#070B14]/80 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">Auth (Ed25519)</span>
              <StatusBadge label={scenario.security.authPass ? 'PASS' : 'FAIL'} tone={scenario.security.authPass ? 'secure' : 'threat'} />
            </div>
            <div className="p-2.5 rounded-lg bg-[#070B14]/80 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">SHA-256</span>
              <StatusBadge label={scenario.security.integrityPass ? 'PASS' : 'FAIL'} tone={scenario.security.integrityPass ? 'secure' : 'threat'} />
            </div>
            <div className="p-2.5 rounded-lg bg-[#070B14]/80 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300">Replay Guard</span>
              <StatusBadge label={scenario.security.replayPass ? 'PASS' : 'FAIL'} tone={scenario.security.replayPass ? 'secure' : 'threat'} />
            </div>
          </div>
        </div>
      </div>

      {/* RBAC + Quarantine Management */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 sar-panel rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
            <UserCheck className="w-4 h-4 text-[#00D9FF]" />
            <span>Role-Based Access Control (RBAC)</span>
          </div>
          <div className="space-y-2">
            {ROLES.map((r) => (
              <button
                key={r.role}
                type="button"
                onClick={() => setRbacRole(r.role)}
                className={`w-full text-left p-3 rounded-lg border transition flex items-center justify-between gap-3 ${
                  rbacRole === r.role
                    ? 'bg-[#00D9FF]/12 border-[#00D9FF] text-white'
                    : 'bg-[#070B14]/70 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold">{r.role}</div>
                  <div className="text-[11px] text-slate-400">{r.perms}</div>
                </div>
                {rbacRole === r.role && <StatusBadge label="ACTIVE" tone="cyan" />}
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-6 sar-panel rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Quarantine Management ({quarantinedScenes.length})</span>
          </div>
          {quarantinedScenes.length === 0 ? (
            <div className="p-4 rounded-lg bg-[#070B14]/70 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>No scenes currently quarantined.</span>
            </div>
          ) : (
            <div className="space-y-2">
              {quarantinedScenes.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-lg bg-red-500/10 border border-red-500/35 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-mono font-bold text-red-300">{s.id}</div>
                    <div className="text-slate-300 mt-0.5">{s.tamperType}</div>
                  </div>
                  <button
                    type="button"
                    disabled={s.mandatoryOverride}
                    onClick={() => setSarDecision(s.id, 'ACCEPT')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px] disabled:opacity-40"
                  >
                    {s.mandatoryOverride ? 'LOCKED' : 'RELEASE'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="sar-panel rounded-xl p-5">
        <h2 className="text-sm font-display font-semibold text-white mb-3">Security Audit Trail</h2>
        <div className="overflow-x-auto max-h-64">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono">
                <th className="py-2 pr-4">AUDIT ID</th>
                <th className="py-2 pr-4">ACTOR</th>
                <th className="py-2 pr-4">EVENT</th>
                <th className="py-2 pr-4">OUTCOME</th>
                <th className="py-2 pr-4">DETAIL</th>
                <th className="py-2">TIMESTAMP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="py-2 pr-4 text-[#00D9FF]">{log.id}</td>
                  <td className="py-2 pr-4 text-slate-300">{log.actor}</td>
                  <td className="py-2 pr-4 text-slate-200">{log.action}</td>
                  <td className="py-2 pr-4">
                    <StatusBadge
                      label={log.outcome}
                      tone={log.outcome === 'PASS' ? 'secure' : log.outcome === 'ALERT' ? 'threat' : 'cyan'}
                    />
                  </td>
                  <td className="py-2 pr-4 font-sans text-slate-300">{log.detail}</td>
                  <td className="py-2 text-slate-500">{log.timestamp.slice(11, 19)}Z</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
