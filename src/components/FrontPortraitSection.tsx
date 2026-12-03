import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Camera,
  Check,
  Image as ImageIcon,
  Link as LinkIcon,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { EditorSectionKey, SiteConfig } from '../types/siteConfig';
import { InlineEditableText } from './InlineEditableText';
import { NJEmblem } from './NJEmblem';

interface FrontPortraitSectionProps {
  config: SiteConfig;
  editMode: boolean;
  canEdit?: boolean;
  onChange: (next: SiteConfig) => void;
  onOpenEditor: (tab: EditorSectionKey) => void;
  onUploadPhoto: () => void;
  onPhotoFileDrop?: (file: File) => void | Promise<void>;
  photoStatus?: string;
  onContactClick: () => void;
}

export const FrontPortraitSection: React.FC<FrontPortraitSectionProps> = ({
  config,
  editMode,
  canEdit = false,
  onChange,
  onOpenEditor,
  onUploadPhoto,
  onPhotoFileDrop,
  photoStatus,
  onContactClick,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const strength = config.portrait.scroll3DStrength;
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [imgLoadError, setImgLoadError] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const effectiveEditMode = canEdit && editMode;
  const isImageEditable = canEdit && (effectiveEditMode || quickEditOpen);

  useEffect(() => {
    if (!canEdit) {
      setQuickEditOpen(false);
      setIsDragging(false);
    }
  }, [canEdit]);

  useEffect(() => {
    setImgLoadError(false);
    if (
      config.portrait.imageDataUrl &&
      !config.portrait.imageDataUrl.startsWith('data:')
    ) {
      setUrlDraft(config.portrait.imageDataUrl);
    } else {
      setUrlDraft('');
    }
  }, [config.portrait.imageDataUrl]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    mass: 0.45,
  });

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothPointerX = useSpring(pointerX, { stiffness: 180, damping: 24 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 180, damping: 24 });

  // Scroll-driven 3D model tilt, depth scale & parallax lift
  const scrollRotY = useTransform(
    smoothScroll,
    [0, 0.5, 1],
    [-4 * strength, 9 * strength, -12 * strength]
  );
  const scrollRotX = useTransform(
    smoothScroll,
    [0, 0.5, 1],
    [2 * strength, -5 * strength, 8 * strength]
  );
  const scrollY = useTransform(
    smoothScroll,
    [0, 1],
    [0, 36 * strength]
  );
  const scrollScale = useTransform(
    smoothScroll,
    [0, 0.45, 1],
    [1, 1 + 0.03 * strength, Math.max(0.9, 1 - 0.05 * strength)]
  );
  const sheenX = useTransform(smoothScroll, [0, 1], ['-120%', '340%']);

  const combinedRotY = useTransform(
    [scrollRotY, smoothPointerX],
    ([sr, px]: number[]) => sr + px * 8
  );
  const combinedRotX = useTransform(
    [scrollRotX, smoothPointerY],
    ([sr, py]: number[]) => sr - py * 6
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const handleImageDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (!canEdit || !onPhotoFileDrop) return;
    e.preventDefault();
    setIsDragging(true);
  };

  const handleImageDragLeave = () => {
    setIsDragging(false);
  };

  const handleImageDrop = (e: React.DragEvent<HTMLDivElement>) => {
    if (!canEdit || !onPhotoFileDrop) return;
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      void onPhotoFileDrop(file);
    }
  };

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = urlDraft.trim();
    if (!cleaned) return;
    setImgLoadError(false);
    onChange({
      ...config,
      portrait: {
        ...config.portrait,
        imageDataUrl: cleaned,
      },
    });
  };

  const hasCustomImage =
    Boolean(config.portrait.imageDataUrl.trim()) && !imgLoadError;
  const imagePosition = config.portrait.imagePosition || 'top';
  const objectPositionClass =
    imagePosition === 'center'
      ? 'object-center'
      : imagePosition === 'bottom'
        ? 'object-bottom'
        : 'object-top';

  return (
    <section
      ref={sectionRef}
      id="portrait"
      className="section-theme-royal relative pt-8 pb-12 lg:pt-10 lg:pb-16 overflow-x-clip"
    >
      <div className="max-w-7xl 2xl:max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 2xl:gap-14 items-center">
          {/* Left / Front Full Image 3D Stage */}
          <div
            className="lg:col-span-7 relative"
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
          >
            {/* Ambient Neon Glow Ring Behind Full Photo (zero-blur GPU-friendly radial gradient) */}
            <div
              className="pointer-events-none absolute -inset-6 rounded-[36px] opacity-70"
              style={{
                background: `radial-gradient(circle at 30% 25%, ${config.theme.primaryBlue}42, transparent 58%), radial-gradient(circle at 75% 75%, ${config.theme.primaryPurple}4a, transparent 62%)`,
              }}
            />

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{
                transformPerspective: 1200,
                transformStyle: 'preserve-3d',
                rotateX: combinedRotX,
                rotateY: combinedRotY,
                y: scrollY,
                scale: scrollScale,
              }}
              className="relative rounded-3xl p-[2px] shadow-[0_24px_80px_rgba(59,130,246,0.22),0_18px_60px_rgba(139,92,246,0.28)]"
            >
              {/* Animated Neon Border Shell */}
              <div
                className="absolute inset-0 rounded-3xl opacity-85"
                style={{
                  background: `linear-gradient(135deg, ${config.theme.primaryBlue} 0%, #c084fc 50%, ${config.theme.primaryPurple} 100%)`,
                }}
              />

              {/* Full Image Glass Container */}
              <div
                onDragOver={handleImageDragOver}
                onDragLeave={handleImageDragLeave}
                onDrop={handleImageDrop}
                className={`group/photo relative rounded-[22px] overflow-hidden bg-[#070518] aspect-[4/3] sm:aspect-[16/10] w-full flex items-center justify-center transition-all ${
                  isDragging ? 'ring-2 ring-violet-400 ring-offset-2 ring-offset-[#070518]' : ''
                }`}
              >
                {hasCustomImage ? (
                  <img
                    src={config.portrait.imageDataUrl}
                    alt={`${config.portrait.caption} — ${config.portrait.badgeText}`}
                    decoding="async"
                    fetchPriority="high"
                    onError={() => setImgLoadError(true)}
                    className={`w-full h-full ${
                      config.portrait.imageFit === 'contain'
                        ? 'object-contain bg-[#060414]'
                        : `object-cover ${objectPositionClass}`
                    }`}
                  />
                ) : (
                  <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0b0724] via-[#130d38] to-[#08051a]">
                    {/* Bespoke Studio Founder Portrait Artwork Fallback */}
                    <svg
                      viewBox="0 0 800 500"
                      className="w-full h-full"
                      preserveAspectRatio="xMidYMid slice"
                      aria-label="Founder Studio Portrait Frame"
                    >
                      <defs>
                        <radialGradient id="studioSpot" cx="50%" cy="32%" r="58%">
                          <stop
                            offset="0%"
                            stopColor={config.theme.primaryPurple}
                            stopOpacity="0.45"
                          />
                          <stop
                            offset="55%"
                            stopColor={config.theme.primaryBlue}
                            stopOpacity="0.2"
                          />
                          <stop offset="100%" stopColor="#060414" stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id="suitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#1e1b4b" />
                          <stop offset="50%" stopColor="#0f0b29" />
                          <stop offset="100%" stopColor="#050312" />
                        </linearGradient>
                        <linearGradient id="rimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor={config.theme.primaryBlue} />
                          <stop offset="100%" stopColor={config.theme.primaryPurple} />
                        </linearGradient>
                      </defs>

                      <rect width="800" height="500" fill="#070518" />
                      <rect width="800" height="500" fill="url(#studioSpot)" />

                      {/* Subtle Architectural Grid Lines */}
                      <g stroke="#8b5cf6" strokeOpacity="0.1" strokeWidth="1">
                        <line x1="0" y1="390" x2="800" y2="390" />
                        <line x1="0" y1="435" x2="800" y2="435" />
                        <line x1="160" y1="0" x2="160" y2="500" />
                        <line x1="640" y1="0" x2="640" y2="500" />
                      </g>

                      {/* Glowing Studio Halo Behind Silhouette */}
                      <circle
                        cx="400"
                        cy="220"
                        r="142"
                        fill="none"
                        stroke="url(#rimGrad)"
                        strokeWidth="2.5"
                        strokeOpacity="0.55"
                      />
                      <circle
                        cx="400"
                        cy="220"
                        r="164"
                        fill="none"
                        stroke={config.theme.primaryBlue}
                        strokeWidth="1"
                        strokeOpacity="0.25"
                        strokeDasharray="8 10"
                      />

                      {/* Executive Silhouette */}
                      <path
                        d="M225 500 C230 398, 295 344, 400 344 C505 344, 570 398, 575 500 Z"
                        fill="url(#suitGrad)"
                        stroke="url(#rimGrad)"
                        strokeWidth="2.5"
                      />
                      {/* Lapel & Collar Accents */}
                      <path
                        d="M352 348 L400 442 L448 348"
                        fill="none"
                        stroke="#c4b5fd"
                        strokeOpacity="0.45"
                        strokeWidth="2"
                      />
                      {/* Neck & Head Silhouette */}
                      <rect
                        x="375"
                        y="272"
                        width="50"
                        height="84"
                        rx="22"
                        fill="#110d2e"
                      />
                      <ellipse
                        cx="400"
                        cy="210"
                        rx="66"
                        ry="78"
                        fill="#140f36"
                        stroke="url(#rimGrad)"
                        strokeWidth="2.5"
                      />
                    </svg>

                    {/* Studio Upload CTA Overlay inside Empty Portrait (Owner Only) */}
                    {canEdit && (
                      <div className="absolute inset-0 flex flex-col items-center justify-end pb-14 px-6 text-center pointer-events-none">
                        <button
                          type="button"
                          onClick={onUploadPhoto}
                          className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600/85 hover:bg-violet-500 border border-violet-300/40 text-xs font-semibold text-white transition-colors shadow-lg"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Your Photo</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Drag-and-Drop Overlay (Owner Only) */}
                {canEdit && isDragging && (
                  <div className="pointer-events-none absolute inset-0 z-20 bg-violet-950/80 flex flex-col items-center justify-center gap-2 text-center px-4">
                    <Upload className="w-8 h-8 text-violet-300 animate-bounce" />
                    <span className="font-display text-sm font-semibold text-white">
                      Drop image to update first section photo
                    </span>
                  </div>
                )}

                {/* Quick Edit Image Trigger (Owner Only) */}
                {canEdit && (
                  <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-2">
                    {photoStatus && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/90 border border-emerald-300/35 text-[11px] font-semibold text-white shadow-lg">
                        <Check className="w-3 h-3" />
                        {photoStatus}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setQuickEditOpen((prev) => !prev)}
                      aria-label={isImageEditable ? 'Close photo editor' : 'Edit first section image'}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all shadow-lg ${
                        isImageEditable
                          ? 'bg-violet-600 border-violet-300/60 text-white'
                          : 'bg-[#09051c]/88 hover:bg-violet-600/95 border-white/20 text-white/90 hover:text-white'
                      }`}
                    >
                      {quickEditOpen ? (
                        <>
                          <X className="w-3.5 h-3.5" />
                          <span>Close</span>
                        </>
                      ) : (
                        <>
                          <Camera className="w-3.5 h-3.5 text-violet-300" />
                          <span>Edit Image</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Subtle Bottom Readability Vignette */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050311]/90 via-[#050311]/45 to-transparent" />

                {/* Diagonal Scroll-Linked Holographic Light Sheen (pure GPU translateX) */}
                <motion.div
                  aria-hidden="true"
                  style={{ x: sheenX }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/12 to-transparent -skew-x-12 will-change-transform"
                />

                {/* Bottom Caption Bar inside Frame */}
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 pointer-events-none">
                  <div className="pointer-events-auto">
                    <div className="font-display text-lg sm:text-xl font-bold text-white leading-tight drop-shadow">
                      <InlineEditableText
                        value={config.portrait.caption}
                        editMode={isImageEditable}
                        onChange={(v) =>
                          onChange({
                            ...config,
                            portrait: { ...config.portrait, caption: v },
                          })
                        }
                      />
                    </div>
                    <div className="text-xs text-violet-200/90 font-medium">
                      <InlineEditableText
                        value={config.portrait.badgeText}
                        editMode={isImageEditable}
                        onChange={(v) =>
                          onChange({
                            ...config,
                            portrait: { ...config.portrait, badgeText: v },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#07051a]/80 border border-white/15">
                    <NJEmblem monogram={config.brand.monogram} size={22} />
                    <span className="text-[11px] font-medium text-slate-200">
                      3D View
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Quick Image Edit Controls Directly Under First Section Image */}
            {isImageEditable && (
              <div className="mt-3.5 rounded-2xl bg-[#0a061e]/92 border border-violet-400/35 p-3.5 space-y-3 shadow-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onUploadPhoto}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {hasCustomImage ? 'Upload New Image' : 'Upload Image'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...config,
                        portrait: {
                          ...config.portrait,
                          imageFit:
                            config.portrait.imageFit === 'cover'
                              ? 'contain'
                              : 'cover',
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-medium text-slate-200 transition-colors"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-blue-300" />
                    Fit:{' '}
                    {config.portrait.imageFit === 'cover'
                      ? 'Fill Frame'
                      : 'Full Uncropped'}
                  </button>

                  {config.portrait.imageFit !== 'contain' && (
                    <div className="inline-flex items-center rounded-lg bg-white/[0.05] border border-white/15 p-0.5 text-[11px]">
                      {(['top', 'center', 'bottom'] as const).map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          onClick={() =>
                            onChange({
                              ...config,
                              portrait: {
                                ...config.portrait,
                                imagePosition: pos,
                              },
                            })
                          }
                          className={`px-2 py-1 rounded-md capitalize transition-colors ${
                            imagePosition === pos
                              ? 'bg-violet-600 text-white font-semibold'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {pos}
                        </button>
                      ))}
                    </div>
                  )}

                  {hasCustomImage && (
                    <button
                      type="button"
                      onClick={() => {
                        setImgLoadError(false);
                        setUrlDraft('');
                        onChange({
                          ...config,
                          portrait: { ...config.portrait, imageDataUrl: '' },
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/30 text-xs font-medium text-rose-200 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenEditor('portrait')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-medium text-slate-200 transition-colors ml-auto"
                  >
                    <Pencil className="w-3.5 h-3.5 text-violet-300" />
                    More Settings
                  </button>
                </div>

                {/* Paste Image URL Form */}
                <form
                  onSubmit={handleApplyUrl}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-2"
                >
                  <div className="relative flex-1 min-w-[180px]">
                    <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={urlDraft}
                      onChange={(e) => setUrlDraft(e.target.value)}
                      placeholder="Or paste image URL (https://... or ./assets/...)"
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/15 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-violet-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!urlDraft.trim()}
                    className="px-3 py-1.5 rounded-lg bg-blue-600/85 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-white transition-colors"
                  >
                    Apply URL
                  </button>
                </form>

                {imgLoadError && (
                  <p className="text-[11px] text-rose-300">
                    Could not load that image URL. Please upload an image file or try a direct image link.
                  </p>
                )}

                <p className="text-[11px] text-slate-400">
                  Tip: You can also drag &amp; drop any photo onto the frame above. Changes auto-save.
                </p>
              </div>
            )}
          </div>

          {/* Right Editorial Profile Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold tracking-wide text-blue-300">
                <span className="h-px w-7 bg-blue-400/75" />
                <InlineEditableText
                  value={config.portrait.badgeText}
                  editMode={effectiveEditMode}
                  onChange={(v) =>
                    onChange({
                      ...config,
                      portrait: { ...config.portrait, badgeText: v },
                    })
                  }
                />
              </div>
              {effectiveEditMode && (
                <button
                  type="button"
                  onClick={() => onOpenEditor('portrait')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-violet-600/90 hover:bg-violet-500 text-xs font-semibold text-white border border-violet-300/30"
                >
                  <Pencil className="w-3 h-3" />
                  Edit Section
                </button>
              )}
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] 2xl:text-5xl font-bold tracking-tight leading-[1.12] text-white text-balance">
              <InlineEditableText
                value={config.portrait.headline}
                editMode={effectiveEditMode}
                className={
                  effectiveEditMode
                    ? 'text-indigo-100'
                    : 'bg-gradient-to-r from-white via-indigo-100 to-violet-300 bg-clip-text text-transparent'
                }
                onChange={(v) =>
                  onChange({
                    ...config,
                    portrait: { ...config.portrait, headline: v },
                  })
                }
              />
            </h2>

            <InlineEditableText
              as="p"
              multiline
              value={config.portrait.subtext}
              editMode={effectiveEditMode}
              className="text-sm sm:text-base text-slate-300/90 leading-relaxed"
              onChange={(v) =>
                onChange({
                  ...config,
                  portrait: { ...config.portrait, subtext: v },
                })
              }
            />

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onContactClick}
                className="neon-cta-btn inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-sm font-semibold text-white whitespace-nowrap shrink-0"
              >
                <span>{config.portrait.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#hero-brand"
                className="btn-font inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 text-xs sm:text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>See 3D {config.brand.monogram} Logo</span>
                <ArrowDown className="w-3.5 h-3.5 text-violet-300" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
