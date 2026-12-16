import React from 'react';

const TONE_MAP = {
  secure: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
  nominal: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
  accept: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
  ground: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
  warning: 'bg-amber-500/15 text-amber-400 border-amber-500/35',
  'down-weight': 'bg-amber-500/15 text-amber-400 border-amber-500/35',
  'sar fallback': 'bg-[#8B5CF6]/20 text-[#C4B5FD] border-[#8B5CF6]/45',
  threat: 'bg-red-500/15 text-red-400 border-red-500/35',
  critical: 'bg-red-500/15 text-red-400 border-red-500/35',
  quarantine: 'bg-red-500/15 text-red-400 border-red-500/35',
  abstain: 'bg-red-500/20 text-red-300 border-red-500/50',
  cyan: 'bg-[#00D9FF]/15 text-[#00D9FF] border-[#00D9FF]/35',
  purple: 'bg-[#8B5CF6]/15 text-[#A78BFA] border-[#8B5CF6]/35',
  neutral: 'bg-slate-700/40 text-slate-300 border-slate-600/50',
};

export function StatusBadge({ label, tone = 'neutral', pulse = false, className = '' }) {
  const key = String(tone || label || 'neutral').toLowerCase();
  const styles = TONE_MAP[key] || TONE_MAP.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium whitespace-nowrap border ${styles} ${className}`}
    >
      {pulse && (
        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shrink-0" />
      )}
      {label}
    </span>
  );
}
