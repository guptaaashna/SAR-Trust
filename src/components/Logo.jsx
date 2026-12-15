import React from 'react';

export function SarTrustLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-[#0B1221] border border-[#00D9FF]/40 shadow-[0_0_16px_rgba(0,217,255,0.2)]">
        <svg
          viewBox="0 0 36 36"
          className="w-6 h-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="SAR-Trust Emblem"
        >
          <path
            d="M18 3L30 8.5V17.5C30 24.8 24.9 30.8 18 33C11.1 30.8 6 24.8 6 17.5V8.5L18 3Z"
            stroke="#00D9FF"
            strokeWidth="1.75"
            fill="rgba(0, 217, 255, 0.08)"
          />
          <ellipse
            cx="18"
            cy="18"
            rx="9.5"
            ry="4"
            transform="rotate(-28 18 18)"
            stroke="#8B5CF6"
            strokeWidth="1.5"
          />
          <circle cx="18" cy="18" r="2.6" fill="#00D9FF" />
          <circle cx="25.5" cy="13.5" r="1.5" fill="#10B981" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-display font-bold text-base tracking-wide text-white flex items-center gap-1.5">
            <span>SAR-Trust</span>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/30">
              v1.0
            </span>
          </div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
            Mission Control &amp; SOC
          </div>
        </div>
      )}
    </div>
  );
}
