import LiveSystemStatus from '../components/LiveSystemStatus';
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Radio, ShieldCheck, WifiOff } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { StatusBadge } from '../components/StatusBadge';

export function CommunicationCentre() {
  const { scenario, commLogs, telemetryHistory } = useSimulation();
  const latest = telemetryHistory[telemetryHistory.length - 1] || {};

  const ttcPacketLoss = scenario.ttcOnline ? '0.02%' : '100% (LOS)';
  const downlinkLoss = scenario.payloadDownlinkOnline ? '0.05%' : '100% (Buffered)';

  return (
    <div className="space-y-6">
      <LiveSystemStatus type="communication" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-sans font-medium text-[#00D9FF] mb-1">
            Dual-Band Space-Ground Links Â· Simulated Channels
          </div>
          <h1 className="text-2xl font-display font-bold tracking-tight text-white">Communication Centre</h1>
          <p className="text-sm font-sans text-slate-400 mt-1">
            Independent S-Band TT&amp;C and X-Band Payload Downlink telemetry, security verification, and onboard packet buffering.
          </p>
        </div>
      </div>

      {/* Dual Channel Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* TT&C Channel */}
        <div className="sar-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/30 shrink-0">
                <Radio className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-display font-semibold text-white">TT&amp;C Channel (S-Band)</h2>
                <div className="text-xs font-sans text-slate-400">
                  <span className="font-mono">2.2 GHz</span> Â· Command Uplink &amp; Health Telemetry
                </div>
              </div>
            </div>
            <StatusBadge
              label={scenario.ttcOnline ? 'Link Locked' : 'Link Lost'}
              tone={scenario.ttcOnline ? 'secure' : 'threat'}
              pulse={!scenario.ttcOnline}
            />
          </div>

          {/* Animated Transmission Beam */}
          <div className="p-3 rounded-lg bg-[#070B14] border border-slate-800 flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-slate-300 shrink-0">GS-01</span>
            <div className="flex-1 h-2 rounded-full bg-slate-800 relative overflow-hidden">
              {scenario.ttcOnline ? (
                <motion.div
                  className="absolute top-0 bottom-0 w-16 rounded-full bg-gradient-to-r from-transparent via-[#00D9FF] to-transparent"
                  animate={{ x: ['-4rem', '24rem'] }}
                  transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}
                />
              ) : (
                <div className="w-full h-full bg-red-500/25" />
              )}
            </div>
            <span className="text-xs font-mono text-[#00D9FF] shrink-0">SAT-BUS</span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-sans text-slate-400">Latency</div>
              <div className="text-base font-mono font-bold text-white mt-1 tabular-nums">
                {scenario.ttcOnline ? '41 ms' : 'N/A'}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-sans text-slate-400">SNR</div>
              <div className="text-base font-mono font-bold text-white mt-1 tabular-nums">
                {latest.ttcSnr ?? scenario.subsystems.ttc.snrDb} dB
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-sans text-slate-400">Packet Loss</div>
              <div className="text-base font-mono font-bold text-white mt-1 tabular-nums">{ttcPacketLoss}</div>
            </div>
          </div>

          {!scenario.ttcOnline ? (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/35 text-xs font-sans text-amber-200 flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                TT&amp;C offline: Early warnings queued onboard (<span className="font-mono">{scenario.subsystems.storage.queuedPackets}</span> pkts) while independent ground monitoring continues.
              </span>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-[#070B14]/80 border border-slate-800 text-xs font-sans flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Uplink Auth: Ed25519 + Nonce Replay Guard</span>
              </span>
              <StatusBadge label="Nominal" tone="secure" />
            </div>
          )}
        </div>

        {/* Payload Downlink Channel */}
        <div className="sar-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA] border border-[#8B5CF6]/30 shrink-0">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-display font-semibold text-white">Payload Downlink (X-Band)</h2>
                <div className="text-xs font-sans text-slate-400">
                  <span className="font-mono">8.2 GHz</span> Â· SAR Raw &amp; GRD Scene Transfer
                </div>
              </div>
            </div>
            <StatusBadge
              label={scenario.payloadDownlinkOnline ? 'Carrier Active' : 'Carrier Loss'}
              tone={scenario.payloadDownlinkOnline ? 'secure' : 'threat'}
              pulse={!scenario.payloadDownlinkOnline}
            />
          </div>

          {/* Animated Transmission Beam */}
          <div className="p-3 rounded-lg bg-[#070B14] border border-slate-800 flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-[#A78BFA] shrink-0">SAR-SSR</span>
            <div className="flex-1 h-2 rounded-full bg-slate-800 relative overflow-hidden">
              {scenario.payloadDownlinkOnline ? (
                <motion.div
                  className="absolute top-0 bottom-0 w-20 rounded-full bg-gradient-to-r from-transparent via-[#8B5CF6] to-transparent"
                  animate={{ x: ['-5rem', '24rem'] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                />
              ) : (
                <div className="w-full h-full bg-red-500/25" />
              )}
            </div>
            <span className="text-xs font-mono text-slate-300 shrink-0">GS-ARCHIVE</span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-sans text-slate-400">Throughput</div>
              <div className="text-base font-mono font-bold text-white mt-1 tabular-nums">
                {latest.downlinkMbps ?? scenario.subsystems.downlink.throughputMbps} Mbps
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-sans text-slate-400">SSR Queue</div>
              <div className="text-base font-mono font-bold text-white mt-1 tabular-nums">
                {scenario.subsystems.storage.queuedPackets} pkts
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-sans text-slate-400">Packet Loss</div>
              <div className="text-base font-mono font-bold text-white mt-1 tabular-nums">{downlinkLoss}</div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#070B14]/80 border border-slate-800 text-xs font-sans flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Link Layer Security: TLS 1.3 + SHA-256 Frame Check</span>
            </span>
            <StatusBadge
              label={scenario.security.replayPass ? 'Verified' : 'Replay Alert'}
              tone={scenario.security.replayPass ? 'secure' : 'threat'}
            />
          </div>
        </div>
      </div>

      {/* Communication Logs */}
      <div className="sar-panel rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-display font-semibold text-white">Simulated Communication &amp; Packet Logs</h2>
          <span className="text-xs font-sans text-slate-400">
            Showing latest <span className="font-mono text-slate-200">{commLogs.length}</span> frames
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-sans font-medium">
                <th className="py-2.5 pr-4">Packet ID</th>
                <th className="py-2.5 pr-4">Channel</th>
                <th className="py-2.5 pr-4">Direction</th>
                <th className="py-2.5 pr-4">Size</th>
                <th className="py-2.5 pr-4">Latency</th>
                <th className="py-2.5 pr-4">Verification</th>
                <th className="py-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {commLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="py-2.5 pr-4 font-mono text-[#00D9FF]">{log.id}</td>
                  <td className="py-2.5 pr-4 font-sans text-slate-200">{log.channel}</td>
                  <td className="py-2.5 pr-4 font-sans text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <ArrowUpRight className="w-3 h-3" />
                      {log.direction}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-slate-300 tabular-nums">{log.sizeKb} KB</td>
                  <td className="py-2.5 pr-4 font-mono text-slate-300 tabular-nums">{log.latencyMs} ms</td>
                  <td className="py-2.5 pr-4">
                    <StatusBadge
                      label={log.status}
                      tone={
                        log.status === 'VERIFIED'
                          ? 'secure'
                          : log.status === 'QUEUED_ONBOARD'
                          ? 'warning'
                          : 'threat'
                      }
                    />
                  </td>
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


