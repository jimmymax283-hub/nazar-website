import React from 'react';
import { NJEmblem } from './NJEmblem';

export const Hero3DLogoSkeleton: React.FC<{
  monogram: string;
  className?: string;
}> = ({ monogram, className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-[340px] sm:h-[420px] lg:h-[480px] 2xl:h-[540px] flex items-center justify-center select-none pointer-events-none ${className}`}
    >
      {/* Subtle outer orbital ring */}
      <div className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-violet-400/15 skeleton-shimmer bg-transparent" />
      <div className="absolute w-72 h-28 sm:w-96 sm:h-36 rounded-full border border-blue-400/20 -rotate-12" />

      {/* Center glowing sphere silhouette */}
      <div className="relative flex items-center justify-center w-48 h-48 sm:w-60 sm:h-60 rounded-full border border-violet-400/30 bg-[radial-gradient(circle,rgba(139,92,246,0.22),rgba(5,3,17,0.92)_74%)] shadow-[0_0_55px_rgba(99,102,241,0.26)] skeleton-shimmer">
        <div className="opacity-70 animate-pulse">
          <NJEmblem monogram={monogram} size={88} />
        </div>
      </div>
    </div>
  );
};

export const Laptop3DShowcaseSkeleton: React.FC<{
  monogram: string;
  className?: string;
}> = ({ monogram, className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`relative w-full h-[300px] sm:h-[360px] lg:h-[400px] 2xl:h-[440px] rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_45%,rgba(99,102,241,0.16),rgba(5,3,17,0.9)_74%)] flex flex-col items-center justify-center overflow-hidden select-none pointer-events-none ${className}`}
    >
      {/* Laptop screen silhouette */}
      <div className="relative w-52 sm:w-64 h-32 sm:h-40 rounded-t-xl border border-violet-400/25 skeleton-shimmer flex items-center justify-center shadow-[0_0_40px_rgba(139,92,246,0.18)]">
        <div className="opacity-65 animate-pulse">
          <NJEmblem monogram={monogram} size={56} />
        </div>
      </div>
      {/* Laptop keyboard base silhouette */}
      <div className="w-64 sm:w-80 h-3.5 rounded-b-xl border border-t-0 border-violet-400/20 bg-violet-950/40" />
      {/* Pedestal glow ring */}
      <div className="mt-4 w-56 sm:w-72 h-6 rounded-full border border-blue-400/25 bg-[radial-gradient(ellipse,rgba(59,130,246,0.22),transparent_70%)] animate-pulse" />
    </div>
  );
};

export const CarouselStageSkeleton: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`absolute inset-0 skeleton-shimmer bg-[radial-gradient(circle_at_60%_40%,rgba(124,58,237,0.16),rgba(7,4,22,0.96)_72%)] ${className}`}
  />
);

export const CarouselCardSkeleton: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div
    aria-hidden="true"
    className={`absolute inset-0 skeleton-shimmer bg-[#0e0926] ${className}`}
  />
);
