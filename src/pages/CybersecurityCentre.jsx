import LiveSystemStatus from '../components/LiveSystemStatus';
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
    sarValidationTestActive,
    runSarManipulationTest,
    clearSarManipulationTest,
  } = useSimulation();

  const quarantinedScenes = sarArchive.filter((s) => s.decision === 'QUARANTINE');
  const primarySarProbe = sarArchive[0];

  return (
    <div className="space-y-6">
      <LiveSystemStatus type="security" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-sans font-medium text-[#00D9FF] mb-1">
            Security Operations Centre Â· Simulated Crypto &amp; RBAC
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-white">Cybersecurity Centre</h1>
          <p className="text-sm font-sans text-slate-400 mt-1">
            Controlled adversarial attack simulator, CIA triad monitoring, TLS 1.3 / RBAC enforcement, and quarantine management.
          </p>
        </div>
        <StatusBadge
          label={scenario.security.integrityPass && scenario.security.replayPass ? 'Posture: Secure' : 'Threat Detected'}
          tone={scenario.security.integrityPass && scenario.security.replayPass ? 'secure' : 'threat'}
          pulse={!scenario.security.integrityPass || !scenario.security.replayPass}
        />
      </div>

      {/* Controlled Attack Simulator + CIA Triad */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 sar-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span>Controlled Attack Simulator</span>
            </div>
            <p className="text-xs font-sans text-slate-400 leading-relaxed">
              Inject adversarial scenarios into the global simulation engine to observe cryptographic rejection, SAR fallback, or safe Abstain behavior.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => selectScenario('ground_manipulation')}
              className="p-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/35 text-left transition"
            >
              <div className="text-xs font-sans font-semibold text-red-300">Inject Ground-Data Manipulation</div>
              <div className="text-xs font-sans text-slate-400 mt-0.5">Triggers checksum mismatch &amp; SAR fallback</div>
            </button>
            <button
              type="button"
              onClick={sarValidationTestActive ? clearSarManipulationTest : runSarManipulationTest}
              className={`p-3 rounded-lg border text-left transition ${
                sarValidationTestActive
                  ? 'bg-red-500/20 border-red-500 text-red-200'
                  : 'bg-red-500/10 hover:bg-red-500/20 border-red-500/35'
              }`}
            >
              <div className="text-xs font-sans font-semibold text-red-300">
                {sarValidationTestActive ? 'Clear SAR Manipulation Test' : 'Test SAR Image Manipulation'}
              </div>
              <div className="text-xs font-sans text-slate-400 mt-0.5">
                Research validation: SHA-256 &amp; trust override
              </div>
            </button>
            <button
              type="button"
              onClick={() => selectScenario('replay_attack')}
              className="p-3 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/35 text-left transition"
            >
              <div className="text-xs font-sans font-semibold text-amber-300">Inject Replay Attack</div>
              <div className="text-xs font-sans text-slate-400 mt-0.5">Duplicate nonce &amp; stale timestamp block</div>
            </button>
            <button
              type="button"
              onClick={() => {
                clearSarManipulationTest();
                selectScenario('normal');
              }}
              className="p-3 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 text-left transition"
            >
              <div className="text-xs font-sans font-semibold text-emerald-300">Clear Attack &amp; Restore Nominal</div>
              <div className="text-xs font-sans text-slate-400 mt-0.5">Returns to Normal Operation</div>
            </button>
          </div>
        </div>

        {/* CIA Triad + Controls */}
        <div className="xl:col-span-6 sar-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-display font-semibold text-white">CIA Triad &amp; Security Controls</h2>
            <StatusBadge label={scenario.security.tlsActive ? 'TLS 1.3 Active' : 'TLS Degraded'} tone={scenario.security.tlsActive ? 'secure' : 'threat'} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            {Object.entries(scenario.security.cia).map(([k, val]) => (
              <div key={k} className="p-3 rounded-xl bg-[#070B14]/80 border border-slate-800 text-center">
                <div className="text-xs font-sans capitalize text-slate-400">{k}</div>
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-sans">
            <div className="p-2.5 rounded-lg bg-[#070B14]/80 border border-slate-800 flex items-center justify-between gap-2">
              <span className="text-slate-300">Auth (Ed25519)</span>
              <StatusBadge label={scenario.security.authPass ? 'PASS' : 'FAIL'} tone={scenario.security.authPass ? 'secure' : 'threat'} />
            </div>
            <div className="p-2.5 rounded-lg bg-[#070B14]/80 border border-slate-800 flex items-center justify-between gap-2">
              <span className="text-slate-300">SHA-256</span>
              <StatusBadge label={scenario.security.integrityPass ? 'PASS' : 'FAIL'} tone={scenario.security.integrityPass ? 'secure' : 'threat'} />
            </div>
            <div className="p-2.5 rounded-lg bg-[#070B14]/80 border border-slate-800 flex items-center justify-between gap-2">
              <span className="text-slate-300">Replay Guard</span>
              <StatusBadge label={scenario.security.replayPass ? 'PASS' : 'FAIL'} tone={scenario.security.replayPass ? 'secure' : 'threat'} />
            </div>
          </div>

          {/* SAR Cybersecurity Verification & Trust Validation Probe */}
          <div className="p-3 rounded-lg bg-[#070B14]/80 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-sans text-slate-300">
              SAR Fallback Probe (<span className="font-mono text-[#00D9FF]">{primarySarProbe.id}</span>):{' '}
              <span className="font-mono text-white tabular-nums">{primarySarProbe.trustScore.toFixed(1)}/100</span>
            </div>
            <StatusBadge label={primarySarProbe.decision} tone={primarySarProbe.decision} />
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
                  <div className="text-xs font-sans font-semibold">{r.role}</div>
                  <div className="text-xs font-sans text-slate-400 mt-0.5">{r.perms}</div>
                </div>
                {rbacRole === r.role && <StatusBadge label="Active" tone="cyan" />}
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-6 sar-panel rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-display font-semibold text-white">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Quarantine Management (<span className="font-mono">{quarantinedScenes.length}</span>)</span>
          </div>
          {quarantinedScenes.length === 0 ? (
            <div className="p-4 rounded-lg bg-[#070B14]/70 border border-slate-800 text-xs font-sans text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>No scenes currently quarantined.</span>
            </div>
          ) : (
            <div className="space-y-2">
              {quarantinedScenes.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-lg bg-red-500/10 border border-red-500/35 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-mono font-semibold text-red-300 break-all">{s.id}</div>
                    <div className="font-sans text-slate-300 mt-0.5">{s.tamperType}</div>
                  </div>
                  <button
                    type="button"
                    disabled={s.mandatoryOverride}
                    onClick={() => setSarDecision(s.id, 'ACCEPT')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-sans font-medium text-xs shrink-0 disabled:opacity-40"
                  >
                    {s.mandatoryOverride ? 'Locked' : 'Release'}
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
              <tr className="border-b border-slate-800 text-slate-400 font-sans font-medium">
                <th className="py-2.5 pr-4">Audit ID</th>
                <th className="py-2.5 pr-4">Actor</th>
                <th className="py-2.5 pr-4">Event</th>
                <th className="py-2.5 pr-4">Outcome</th>
                <th className="py-2.5 pr-4">Detail</th>
                <th className="py-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="py-2.5 pr-4 font-mono text-[#00D9FF]">{log.id}</td>
                  <td className="py-2.5 pr-4 font-mono text-slate-300">{log.actor}</td>
                  <td className="py-2.5 pr-4 font-mono text-slate-200">{log.action}</td>
                  <td className="py-2.5 pr-4">
                    <StatusBadge
                      label={log.outcome}
                      tone={log.outcome === 'PASS' ? 'secure' : log.outcome === 'ALERT' ? 'threat' : 'cyan'}
                    />
                  </td>
                  <td className="py-2.5 pr-4 font-sans text-slate-300">{log.detail}</td>
                  <td className="py-2.5 font-mono text-slate-500 tabular-nums">{log.timestamp.slice(11, 19)}Z</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

