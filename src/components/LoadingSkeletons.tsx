import React from 'react';
import { NJEmblem } from './NJEmblem';

export const Hero3DLogoSkeleton: React.FC<{
  monogram: string;
  className?: string;
}> = ({ monogram, className = '' }) => {
  return (
    <div
      className={`relative w-full h-[340px] sm:h-[420px] lg:h-[480px] 2xl:h-[540px] flex items-center justify-center select-none ${className}`}
    >
      {/* Crisp ambient orbital rings */}
      <div className="pointer-events-none absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-dashed border-violet-400/30 animate-[spin_18s_linear_infinite]" />
      <div className="pointer-events-none absolute w-72 h-28 sm:w-96 sm:h-36 rounded-full border border-blue-400/40 -rotate-12 shadow-[0_0_24px_rgba(59,130,246,0.22)] animate-[spin_12s_linear_infinite_reverse]" />

      {/* Instant full-clarity NJ sphere emblem */}
      <div className="relative flex items-center justify-center w-48 h-48 sm:w-60 sm:h-60 rounded-full border border-violet-400/45 bg-[radial-gradient(circle_at_35%_30%,rgba(139,92,246,0.34),rgba(13,9,36,0.96)_72%)] shadow-[0_0_65px_rgba(99,102,241,0.38)] animate-[pulse_4s_ease-in-out_infinite]">
        <NJEmblem monogram={monogram} size={104} />
      </div>
    </div>
  );
};

export const Laptop3DShowcaseSkeleton: React.FC<{
  monogram: string;
  badgeText?: string;
  className?: string;
}> = ({ monogram, badgeText = 'ROAS +380%', className = '' }) => {
  return (
    <div
      className={`relative w-full h-[300px] sm:h-[360px] lg:h-[400px] 2xl:h-[440px] rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_45%,rgba(99,102,241,0.2),rgba(5,3,17,0.92)_74%)] flex flex-col items-center justify-center overflow-hidden select-none ${className}`}
    >
      {/* Crisp laptop screen */}
      <div className="relative w-56 sm:w-68 h-36 sm:h-44 rounded-t-xl border border-violet-400/35 bg-gradient-to-br from-[#140e38] via-[#0a0720] to-[#050312] flex flex-col items-center justify-center gap-2 shadow-[0_0_45px_rgba(139,92,246,0.26)]">
        <NJEmblem monogram={monogram} size={64} />
        <span className="text-[11px] font-semibold text-violet-200 tracking-wide">
          {badgeText}
        </span>
      </div>
      {/* Laptop keyboard base */}
      <div className="w-68 sm:w-84 h-3.5 rounded-b-xl border border-t-0 border-violet-400/25 bg-slate-800/80 shadow-lg" />
      {/* Neon pedestal ring */}
      <div className="mt-4 w-56 sm:w-72 h-6 rounded-full border border-blue-400/35 bg-[radial-gradient(ellipse,rgba(59,130,246,0.28),transparent_70%)]" />
    </div>
  );
};

export const CarouselStageSkeleton: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`absolute inset-0 bg-[radial-gradient(circle_at_60%_40%,rgba(124,58,237,0.16),rgba(7,4,22,0.96)_72%)] ${className}`}
  />
);

export const CarouselCardSkeleton: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`absolute inset-0 bg-[#0e0926] ${className}`}
  />
);
