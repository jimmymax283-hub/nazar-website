import React, { useEffect, useRef, useState } from 'react';

interface JellyfishOceanBackgroundProps {
  primaryBlue: string;
  primaryPurple: string;
  glowIntensity: number;
}

const JELLYFISH_VIDEO_SRC =
  './assets/aistudio/Under_the_sea_wallpaper_jellyfish__Video____Jellyfish_background_aesthetic__Under_the_sea_wallpaper_aesthetic__Motion_wallpapers_MP4__936e91fa.mp4';
const JELLYFISH_POSTER_SRC = './assets/aistudio/jellyfish_poster.jpg';

interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const parsed = parseInt(full, 16);
  if (Number.isNaN(parsed)) return [139, 92, 246];
  return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255];
}

export const JellyfishOceanBackground: React.FC<
  JellyfishOceanBackgroundProps
> = ({ primaryBlue, primaryPurple, glowIntensity }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [saveDataMode] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return false;
    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    return Boolean(conn?.saveData);
  });

  const themeRef = useRef({ primaryBlue, primaryPurple, glowIntensity });
  useEffect(() => {
    themeRef.current = { primaryBlue, primaryPurple, glowIntensity };
  }, [primaryBlue, primaryPurple, glowIntensity]);

  // Cross-platform hardware-accelerated full-screen video playback (iOS, Android, Desktop, Projector)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || saveDataMode) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    let disposed = false;

    const attemptPlay = () => {
      if (disposed || document.hidden || !video) return;
      const playResult = video.play();
      if (playResult && typeof playResult.catch === 'function') {
        playResult.catch(() => {
          // Will gracefully retry on first touch/click or tab activation
        });
      }
    };

    attemptPlay();

    const onVisibilityChange = () => {
      if (document.hidden) {
        video.pause();
      } else {
        attemptPlay();
      }
    };

    const onFirstInteraction = () => {
      if (video.paused) {
        attemptPlay();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pointerdown', onFirstInteraction, {
      passive: true,
      once: true,
    });
    window.addEventListener('touchstart', onFirstInteraction, {
      passive: true,
      once: true,
    });

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
    };
  }, [saveDataMode]);

  // Lightweight on-demand water ripple layer (zero idle CPU/GPU usage when no ripples are active)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = window.innerWidth || 1280;
    let height = window.innerHeight || 800;
    let isMobile = width < 768;
    const ripples: WaterRipple[] = [];
    let lastSpawn = 0;
    let rafId = 0;
    let disposed = false;
    let tabVisible = !document.hidden;

    const resize = () => {
      width = window.innerWidth || 1280;
      height = window.innerHeight || 800;
      isMobile = width < 768;
      // DPR=1 for soft background ripples keeps GPU fill-rate minimal on 4K/Projector & Retina screens
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const tick = () => {
      if (disposed || !tabVisible || ripples.length === 0) {
        ctx.clearRect(0, 0, width, height);
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const { primaryBlue: blueHex, glowIntensity: glow } = themeRef.current;
      const [br, bg, bb] = hexToRgbTuple(blueHex);
      const glowMult = Math.min(1.2, Math.max(0.55, glow));

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 2.6;
        const progress = rp.radius / rp.maxRadius;
        if (progress >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const a = rp.alpha * (1 - progress) * glowMult;
        ctx.strokeStyle = `rgba(216, 180, 254, ${a.toFixed(3)})`;
        ctx.lineWidth = 1.6 * (1 - progress * 0.45);
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (rp.radius > 16) {
          ctx.strokeStyle = `rgba(${br}, ${bg}, ${bb}, ${(a * 0.55).toFixed(3)})`;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.radius * 0.65, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      if (ripples.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafId = 0;
      }
    };

    const spawnRipple = (x: number, y: number, maxRadius: number, alpha: number) => {
      if (!tabVisible) return;
      if (ripples.length > 18) ripples.shift();
      ripples.push({ x, y, radius: 5, maxRadius, alpha });
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastSpawn > 65) {
        lastSpawn = now;
        spawnRipple(e.clientX, e.clientY, isMobile ? 88 : 120, 0.34);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      const now = performance.now();
      const touch = e.touches[0];
      if (touch && now - lastSpawn > 75) {
        lastSpawn = now;
        spawnRipple(touch.clientX, touch.clientY, 92, 0.34);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      spawnRipple(e.clientX, e.clientY, isMobile ? 130 : 175, 0.52);
    };

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (!tabVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (tabVisible && ripples.length > 0 && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const showPosterOnly = saveDataMode || videoFailed || !videoReady;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#03010a]"
    >
      {/* Instant Full-Screen Poster Fallback (100% edge-to-edge on all screens) */}
      <img
        src={JELLYFISH_POSTER_SRC}
        alt=""
        decoding="async"
        className={`absolute inset-0 w-full h-full object-cover object-[50%_46%] transition-opacity duration-500 select-none ${
          showPosterOnly ? 'opacity-90' : 'opacity-0'
        }`}
      />

      {/* Full Edge-to-Edge Hardware-Accelerated Jellyfish Background Video */}
      {!saveDataMode && !videoFailed && (
        <video
          ref={videoRef}
          src={JELLYFISH_VIDEO_SRC}
          poster={JELLYFISH_POSTER_SRC}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          preload="auto"
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover object-[50%_46%] transition-opacity duration-500 select-none transform-gpu ${
            videoReady ? 'opacity-95' : 'opacity-0'
          }`}
        />
      )}

      {/* Subtle Abyss Contrast Scrim keeping white typography & glass cards crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(4, 2, 13, 0.24) 0%, rgba(4, 2, 13, 0.44) 68%, rgba(3, 1, 10, 0.68) 100%)',
        }}
      />

      {/* On-Demand Water Ripple Highlight Layer */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
