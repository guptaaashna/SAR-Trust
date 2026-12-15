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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#00D9FF] mb-1">
            DUAL-BAND SPACE-GROUND LINKS · SIMULATED CHANNELS
          </div>
          <h1 className="text-2xl font-display font-bold text-white">Communication Centre</h1>
          <p className="text-sm text-slate-400 mt-1">
            Independent S-Band TT&amp;C and X-Band Payload Downlink telemetry, security verification, and onboard packet buffering.
          </p>
        </div>
      </div>

      {/* Dual Channel Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* TT&C Channel */}
        <div className="sar-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/30">
                <Radio className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-display font-semibold text-white">TT&amp;C Channel (S-Band)</h2>
                <div className="text-xs font-mono text-slate-400">2.2 GHz · Command Uplink &amp; Health Telemetry</div>
              </div>
            </div>
            <StatusBadge
              label={scenario.ttcOnline ? 'LINK LOCKED' : 'LINK LOST'}
              tone={scenario.ttcOnline ? 'secure' : 'threat'}
              pulse={!scenario.ttcOnline}
            />
          </div>

          {/* Animated Transmission Beam */}
          <div className="p-3 rounded-lg bg-[#070B14] border border-slate-800 flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-slate-300">GS-01</span>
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
            <span className="text-xs font-mono text-[#00D9FF]">SAT-BUS</span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-mono text-slate-400">LATENCY</div>
              <div className="text-base font-mono font-bold text-white mt-1">
                {scenario.ttcOnline ? '41 ms' : 'N/A'}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-mono text-slate-400">SNR</div>
              <div className="text-base font-mono font-bold text-white mt-1">
                {latest.ttcSnr ?? scenario.subsystems.ttc.snrDb} dB
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-mono text-slate-400">PACKET LOSS</div>
              <div className="text-base font-mono font-bold text-white mt-1">{ttcPacketLoss}</div>
            </div>
          </div>

          {!scenario.ttcOnline && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/35 text-xs text-amber-200 flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                TT&amp;C offline: Early warnings queued onboard ({scenario.subsystems.storage.queuedPackets} pkts) while independent ground monitoring continues.
              </span>
            </div>
          )}
        </div>

        {/* Payload Downlink Channel */}
        <div className="sar-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#8B5CF6]/15 text-[#A78BFA] border border-[#8B5CF6]/30">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-display font-semibold text-white">Payload Downlink (X-Band)</h2>
                <div className="text-xs font-mono text-slate-400">8.2 GHz · SAR Raw &amp; GRD Scene Transfer</div>
              </div>
            </div>
            <StatusBadge
              label={scenario.payloadDownlinkOnline ? 'CARRIER ACTIVE' : 'CARRIER LOSS'}
              tone={scenario.payloadDownlinkOnline ? 'secure' : 'threat'}
              pulse={!scenario.payloadDownlinkOnline}
            />
          </div>

          {/* Animated Transmission Beam */}
          <div className="p-3 rounded-lg bg-[#070B14] border border-slate-800 flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-[#A78BFA]">SAR-SSR</span>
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
            <span className="text-xs font-mono text-slate-300">GS-ARCHIVE</span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-mono text-slate-400">THROUGHPUT</div>
              <div className="text-base font-mono font-bold text-white mt-1">
                {latest.downlinkMbps ?? scenario.subsystems.downlink.throughputMbps} Mbps
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-mono text-slate-400">SSR QUEUE</div>
              <div className="text-base font-mono font-bold text-white mt-1">
                {scenario.subsystems.storage.queuedPackets} pkts
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#070B14]/70 border border-slate-800">
              <div className="font-mono text-slate-400">PACKET LOSS</div>
              <div className="text-base font-mono font-bold text-white mt-1">{downlinkLoss}</div>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#070B14]/80 border border-slate-800 text-xs flex items-center justify-between">
            <span className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Link Layer Security: TLS 1.3 + SHA-256 Frame Check</span>
            </span>
            <StatusBadge
              label={scenario.security.replayPass ? 'VERIFIED' : 'REPLAY ALERT'}
              tone={scenario.security.replayPass ? 'secure' : 'threat'}
            />
          </div>
        </div>
      </div>

      {/* Communication Logs */}
      <div className="sar-panel rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-display font-semibold text-white">Live Communication &amp; Packet Logs</h2>
          <span className="text-xs font-mono text-slate-400">SHOWING LATEST {commLogs.length} FRAMES</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono">
                <th className="py-2 pr-4">PACKET ID</th>
                <th className="py-2 pr-4">CHANNEL</th>
                <th className="py-2 pr-4">DIR</th>
                <th className="py-2 pr-4">SIZE</th>
                <th className="py-2 pr-4">LATENCY</th>
                <th className="py-2 pr-4">VERIFICATION</th>
                <th className="py-2">TIMESTAMP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {commLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="py-2 pr-4 text-[#00D9FF]">{log.id}</td>
                  <td className="py-2 pr-4 text-slate-200">{log.channel}</td>
                  <td className="py-2 pr-4 text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <ArrowUpRight className="w-3 h-3" />
                      {log.direction}
                    </span>
                  </td>
                  <td className="py-2 pr-4 text-slate-300">{log.sizeKb} KB</td>
                  <td className="py-2 pr-4 text-slate-300">{log.latencyMs} ms</td>
                  <td className="py-2 pr-4">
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
