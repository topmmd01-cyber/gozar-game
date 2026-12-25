import React from 'react';

export const LogoGozar: React.FC<{ eerie?: boolean; compact?: boolean }> = ({
  eerie = false,
  compact = false,
}) => {
  return (
    <div className={`flex flex-col items-center select-none ${compact ? 'gap-1' : 'gap-2.5'}`}>
      {/* Stylized underpass arch + sun/reflection SVG mark */}
      <svg
        viewBox="0 0 120 56"
        className={`${compact ? 'w-20 h-9' : 'w-28 h-12'} overflow-visible`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gozar-sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={eerie ? '#94a3b8' : '#fcd34d'} />
            <stop offset="100%" stopColor={eerie ? '#334155' : '#f59e0b'} />
          </linearGradient>
        </defs>
        {/* Underpass tunnel arch */}
        <path
          d="M 10 50 L 22 18 Q 60 4 98 18 L 110 50"
          fill="none"
          stroke={eerie ? '#94a3b8' : '#fbbf24'}
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.85"
        />
        {/* Road horizon */}
        <line
          x1="4"
          y1="50"
          x2="116"
          y2="50"
          stroke={eerie ? '#64748b' : '#f59e0b'}
          strokeWidth="1.5"
          opacity="0.5"
        />
        {/* Sun / Mirror circle */}
        <circle
          cx="60"
          cy="30"
          r="11"
          fill="url(#gozar-sun)"
          opacity={eerie ? '0.65' : '0.9'}
        />
        {/* Crack line in eerie mode */}
        {eerie && (
          <path
            d="M 55 18 L 62 29 L 57 38 L 65 46"
            stroke="#0f172a"
            strokeWidth="1.8"
            fill="none"
          />
        )}
      </svg>

      <h1
        className={`${
          compact ? 'text-3xl' : 'text-5xl sm:text-6xl'
        } font-black tracking-tight text-transparent bg-clip-text ${
          eerie
            ? 'bg-gradient-to-b from-slate-100 to-slate-400'
            : 'bg-gradient-to-b from-amber-100 via-amber-200 to-amber-500'
        } drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]`}
      >
        گذر
      </h1>

      <div className="flex items-center gap-3 text-xs sm:text-sm text-amber-100/80 tracking-widest">
        <span className="h-px w-8 bg-amber-300/35" />
        <span>یک داستان تعاملی</span>
        <span className="h-px w-8 bg-amber-300/35" />
      </div>

      {!compact && (
        <span className="font-mono-code text-[11px] uppercase tracking-[0.35em] text-amber-200/45 mt-0.5">
          GOZAR
        </span>
      )}
    </div>
  );
};
