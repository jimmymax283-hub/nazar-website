import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Film,
  Link2,
  Loader2,
  Maximize2,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { RecentWorkVideo, SiteConfig } from '../types/siteConfig';
import {
  formatVideoDuration,
  getLocalVideoObjectUrl,
  uploadUgcVideoFile,
} from '../utils/videoStorage';
import skincarePoster from '../assets/images/ugc_skincare_reel_1795904466076.jpg';
import techPoster from '../assets/images/ugc_tech_unboxing_1795904466502.jpg';

const SECTION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const SECTION_VIEWPORT = { once: true, amount: 0.08 } as const;

const POSTER_MAP: Record<RecentWorkVideo['posterKey'], string> = {
  skincare: skincarePoster,
  tech: techPoster,
};

const HOOK_LINES: Record<RecentWorkVideo['posterKey'], string[]> = {
  skincare: [
    '0:00 – 0:03 · Stop scrolling if your skin feels dry',
    '0:04 – 0:12 · AI-voiced hydration demo & glow closeup',
    '0:13 – 0:24 · Clear offer & swipe-up call to action',
  ],
  tech: [
    '0:00 – 0:03 · First look unboxing in 4K studio light',
    '0:04 – 0:15 · Key sound isolation & comfort highlights',
    '0:16 – 0:28 · Direct conversion hook for Meta & TikTok',
  ],
};

function getEmbedUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1&playsinline=1`;
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch?.[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }

  return null;
}

function withFirstFrameHint(url: string): string {
  if (!url || url.startsWith('blob:') || url.startsWith('data:') || url.includes('#')) {
    return url;
  }
  return `${url}#t=0.05`;
}

function useResolvedVideoSrc(videoUrl: string) {
  const trimmed = videoUrl.trim();
  const [resolvedUrl, setResolvedUrl] = useState<string>(() =>
    trimmed.startsWith('idb://') ? '' : trimmed
  );

  useEffect(() => {
    let active = true;
    let createdObjectUrl: string | null = null;

    if (!trimmed) {
      setResolvedUrl('');
      return;
    }

    if (!trimmed.startsWith('idb://')) {
      setResolvedUrl(trimmed);
      return;
    }

    void getLocalVideoObjectUrl(trimmed).then((objUrl) => {
      if (!active) {
        if (objUrl) URL.revokeObjectURL(objUrl);
        return;
      }
      createdObjectUrl = objUrl;
      setResolvedUrl(objUrl || '');
    });

    return () => {
      active = false;
      if (createdObjectUrl) {
        URL.revokeObjectURL(createdObjectUrl);
      }
    };
  }, [trimmed]);

  return resolvedUrl;
}

const UgcVideoCard: React.FC<{
  video: RecentWorkVideo;
  index: number;
  activePlayingId: string | null;
  onRegisterVideoEl: (id: string, el: HTMLVideoElement | null) => void;
  onPlayRequested: (id: string, el: HTMLVideoElement | null) => void;
  onStopRequested: (id: string) => void;
  onExpand: (video: RecentWorkVideo) => void;
  onQuickEdit: (videoId: string) => void;
}> = ({
  video,
  index,
  activePlayingId,
  onRegisterVideoEl,
  onPlayRequested,
  onStopRequested,
  onExpand,
  onQuickEdit,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [progress, setProgress] = useState(0);
  const [videoLoadFailed, setVideoLoadFailed] = useState(false);
  const [captionStep, setCaptionStep] = useState(0);

  const rawUrl = video.videoUrl.trim();
  const embedUrl = rawUrl ? getEmbedUrl(rawUrl) : null;
  const resolvedSrc = useResolvedVideoSrc(embedUrl ? '' : rawUrl);
  const hasNativeVideo = Boolean(resolvedSrc && !embedUrl && !videoLoadFailed);
  const isPlaying = activePlayingId === video.id;

  const posterSrc = POSTER_MAP[video.posterKey] || skincarePoster;
  const hookLines = HOOK_LINES[video.posterKey] || HOOK_LINES.skincare;

  useEffect(() => {
    setVideoLoadFailed(false);
    setProgress(0);
    setCurrentTime(0);
    setTotalSeconds(0);
    setIsBuffering(false);
  }, [rawUrl]);

  useEffect(() => {
    onRegisterVideoEl(video.id, videoRef.current);
    return () => onRegisterVideoEl(video.id, null);
  }, [video.id, hasNativeVideo, onRegisterVideoEl]);

  // Pause automatically only when the card scrolls completely out of viewport
  useEffect(() => {
    const el = cardRef.current;
    if (!el || !isPlaying) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          videoRef.current?.pause();
          onStopRequested(video.id);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isPlaying, video.id, onStopRequested]);

  // Built-in animated reel preview loop when no external video is set yet
  useEffect(() => {
    if (!isPlaying || hasNativeVideo || embedUrl) return;
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + 2.5;
        if (next >= 100) {
          setCaptionStep(0);
          return 0;
        }
        setCaptionStep(next < 34 ? 0 : next < 68 ? 1 : 2);
        return next;
      });
    }, 180);
    return () => window.clearInterval(interval);
  }, [isPlaying, hasNativeVideo, embedUrl]);

  // Synchronous play/pause directly inside click handler to preserve browser user gesture
  const handleTogglePlay = () => {
    if (hasNativeVideo && videoRef.current) {
      const el = videoRef.current;
      if (!el.paused) {
        el.pause();
        onStopRequested(video.id);
        return;
      }

      onPlayRequested(video.id, el);
      el.muted = isMuted;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Fallback to muted if browser autoplay policy rejects audio start
          el.muted = true;
          setIsMuted(true);
          void el.play().catch(() => {
            onStopRequested(video.id);
          });
        });
      }
      return;
    }

    if (isPlaying) {
      onStopRequested(video.id);
    } else {
      onPlayRequested(video.id, null);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    if (hasNativeVideo && videoRef.current && videoRef.current.duration > 0) {
      videoRef.current.currentTime = ratio * videoRef.current.duration;
      setProgress(ratio * 100);
    } else {
      setProgress(ratio * 100);
    }
  };

  const displayDuration =
    hasNativeVideo && totalSeconds > 0
      ? formatVideoDuration(totalSeconds)
      : video.duration;

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SECTION_VIEWPORT}
      transition={{ duration: 0.45, delay: index * 0.08, ease: SECTION_EASE }}
      className="glass-service-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4 w-full"
    >
      {/* Normal 16:9 Video Frame with Studio Backdrop & Zero Cropping */}
      <div
        onClick={!embedUrl ? handleTogglePlay : undefined}
        className={`relative w-full aspect-video rounded-xl overflow-hidden bg-[radial-gradient(circle_at_50%_50%,rgba(124,58,237,0.18),rgba(6,3,18,0.98)_75%)] border border-white/10 group ${
          !embedUrl ? 'cursor-pointer' : ''
        }`}
      >
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : hasNativeVideo ? (
          <video
            ref={videoRef}
            src={withFirstFrameHint(resolvedSrc)}
            muted={isMuted}
            playsInline
            loop
            preload="metadata"
            onLoadedMetadata={() => {
              const el = videoRef.current;
              if (el && Number.isFinite(el.duration)) {
                setTotalSeconds(el.duration);
              }
            }}
            onWaiting={() => setIsBuffering(true)}
            onCanPlay={() => setIsBuffering(false)}
            onPlaying={() => setIsBuffering(false)}
            onPause={() => {
              if (activePlayingId === video.id) {
                onStopRequested(video.id);
              }
            }}
            onTimeUpdate={() => {
              const el = videoRef.current;
              if (el && el.duration > 0) {
                setCurrentTime(el.currentTime);
                setProgress((el.currentTime / el.duration) * 100);
              }
            }}
            onError={() => {
              setIsBuffering(false);
              setVideoLoadFailed(true);
              onStopRequested(video.id);
            }}
            className="w-full h-full object-contain"
          />
        ) : (
          <img
            src={posterSrc}
            alt={video.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
              isPlaying ? 'scale-[1.08]' : 'group-hover:scale-[1.03]'
            }`}
          />
        )}

        {/* Scrim + Top/Center/Bottom Controls */}
        {!embedUrl && (
          <>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

            {/* Top Action Bar */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
              <span className="text-[11px] font-medium text-slate-100/95 tracking-wide drop-shadow tabular-nums">
                {hasNativeVideo && isPlaying
                  ? `${formatVideoDuration(currentTime)} / ${displayDuration}`
                  : `Reel 0${index + 1} · ${displayDuration}`}
              </span>

              <div className="flex items-center gap-1.5">
                {hasNativeVideo && (
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                    className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 border border-white/20 flex items-center justify-center text-white transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    videoRef.current?.pause();
                    onStopRequested(video.id);
                    onQuickEdit(video.id);
                  }}
                  aria-label={`Replace or edit ${video.title}`}
                  title="Upload or change video"
                  className="w-9 h-9 rounded-full bg-black/55 hover:bg-violet-600/85 border border-white/20 flex items-center justify-center text-white transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    videoRef.current?.pause();
                    onStopRequested(video.id);
                    onExpand(video);
                  }}
                  aria-label={`Open ${video.title} full view`}
                  title="Fullscreen HD preview"
                  className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 border border-white/20 flex items-center justify-center text-white transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Center Play / Pause / Buffering Button */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTogglePlay();
                }}
                aria-label={
                  isPlaying ? `Pause ${video.title}` : `Play ${video.title}`
                }
                className={`pointer-events-auto w-14 h-14 rounded-full border border-white/30 flex items-center justify-center text-white transition-all duration-200 shadow-[0_10px_30px_rgba(0,0,0,0.65)] ${
                  isBuffering
                    ? 'bg-black/65 opacity-100'
                    : isPlaying
                      ? 'bg-black/50 opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                      : 'bg-violet-600/85 hover:bg-violet-500 scale-100 group-hover:scale-105'
                }`}
              >
                {isBuffering ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>
            </div>

            {/* Bottom Interactive Scrub Bar & Preview Caption */}
            <div className="absolute bottom-0 left-0 right-0 p-3.5 space-y-2 z-10">
              {!hasNativeVideo && (
                <p className="pointer-events-none text-xs font-medium text-white/95 leading-snug drop-shadow">
                  {isPlaying
                    ? hookLines[captionStep]
                    : 'Tap play to preview · HD Video'}
                </p>
              )}
              <div
                onClick={handleSeek}
                role="slider"
                aria-label="Seek video timeline"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                tabIndex={0}
                className="w-full py-1.5 cursor-pointer group/bar"
              >
                <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden group-hover/bar:h-2 transition-all">
                  <div
                    className="h-full bg-gradient-to-r from-blue-400 to-violet-400 transition-[width] duration-150"
                    style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                  />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Unboxed Clean Copy Below 9:16 Frame */}
      <div className="space-y-1.5 px-1">
        <div className="flex items-center justify-between gap-2 text-xs text-violet-300/95 font-medium">
          <span>{video.format}</span>
          <span className="text-slate-400 tabular-nums">{displayDuration}</span>
        </div>
        <h3 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
          {video.title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-300/85 leading-relaxed">
          {video.caption}
        </p>
      </div>
    </motion.article>
  );
};

const TheaterVideoModal: React.FC<{
  video: RecentWorkVideo;
  onClose: () => void;
}> = ({ video, onClose }) => {
  const rawUrl = video.videoUrl.trim();
  const embedUrl = rawUrl ? getEmbedUrl(rawUrl) : null;
  const resolvedSrc = useResolvedVideoSrc(embedUrl ? '' : rawUrl);
  const posterSrc = POSTER_MAP[video.posterKey] || skincarePoster;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-[#0b081d] border border-violet-500/35 p-4 sm:p-5 shadow-[0_24px_80px_rgba(0,0,0,0.92)] space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-violet-300 font-medium">
              {video.format} · {video.duration}
            </p>
            <h3 className="font-display text-base sm:text-lg font-bold text-white truncate">
              {video.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video preview"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balanced HD Theater Viewport (supports both landscape & vertical naturally) */}
        <div className="relative w-full aspect-video max-h-[75vh] mx-auto rounded-xl overflow-hidden bg-[#060312] border border-white/10">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : resolvedSrc ? (
            <video
              src={resolvedSrc}
              controls
              autoPlay
              playsInline
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <div className="relative w-full h-full">
              <img
                src={posterSrc}
                alt={video.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-4">
                <p className="text-xs text-slate-200 leading-relaxed">
                  {video.caption}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const EditVideosModal: React.FC<{
  recentWork: SiteConfig['recentWork'];
  focusVideoId: string | null;
  onSave: (nextRecentWork: SiteConfig['recentWork']) => Promise<void> | void;
  onClose: () => void;
}> = ({ recentWork, focusVideoId, onSave, onClose }) => {
  const [draft, setDraft] = useState<SiteConfig['recentWork']>(() => ({
    ...recentWork,
    videos: recentWork.videos.slice(0, 2).map((v) => ({ ...v })),
  }));
  const [uploadingSlotId, setUploadingSlotId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const handleFileSelected = async (
    slotId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMessage('');
    setStatusMessage('');
    setUploadingSlotId(slotId);
    setUploadProgress(5);

    try {
      const tempObjUrl = URL.createObjectURL(file);
      const measuredDuration = await new Promise<string | null>((resolve) => {
        const probe = document.createElement('video');
        probe.preload = 'metadata';
        probe.src = tempObjUrl;
        probe.onloadedmetadata = () => {
          const formatted = Number.isFinite(probe.duration)
            ? formatVideoDuration(probe.duration)
            : null;
          URL.revokeObjectURL(tempObjUrl);
          resolve(formatted);
        };
        probe.onerror = () => {
          URL.revokeObjectURL(tempObjUrl);
          resolve(null);
        };
      });

      const result = await uploadUgcVideoFile(slotId, file, (pct) => {
        setUploadProgress(pct);
      });

      setDraft((prev) => ({
        ...prev,
        videos: prev.videos.map((v) =>
          v.id === slotId
            ? {
                ...v,
                videoUrl: result.url,
                duration: measuredDuration || v.duration,
              }
            : v
        ),
      }));

      setStatusMessage(
        result.storedOnServer
          ? `"${file.name}" uploaded in HD! Click "Save Videos" below to finish.`
          : `"${file.name}" saved locally in this browser. Click "Save Videos" below.`
      );
    } catch {
      setErrorMessage(
        'Could not process that video file. Please try an MP4, MOV, or WebM file, or paste a video link below.'
      );
    } finally {
      setUploadingSlotId(null);
      setUploadProgress(0);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(draft);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Recently Work Videos"
      onClick={onClose}
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#0b081d] border border-violet-500/35 shadow-[0_24px_80px_rgba(0,0,0,0.92)] p-5 sm:p-7 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/10">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              Edit Recently Work Videos
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Upload HD MP4/MOV/WebM videos or paste YouTube, Vimeo, or Google Drive links.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video editor"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {statusMessage && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0 text-emerald-300" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {draft.videos.map((video, idx) => {
            const isFocused = focusVideoId === video.id;
            const isUploading = uploadingSlotId === video.id;
            return (
              <div
                key={video.id}
                className={`rounded-xl p-4 bg-white/[0.03] border space-y-3.5 ${
                  isFocused ? 'border-violet-400/70' : 'border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-white">
                    Video 0{idx + 1}
                  </span>
                  {video.videoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          videos: prev.videos.map((v) =>
                            v.id === video.id ? { ...v, videoUrl: '' } : v
                          ),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-rose-300 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Clear Video
                    </button>
                  )}
                </div>

                {/* Upload HD File Trigger */}
                <label className="relative overflow-hidden flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-violet-600/85 hover:bg-violet-500 border border-violet-300/30 text-xs font-semibold text-white cursor-pointer transition-colors">
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="tabular-nums">
                        {uploadProgress >= 95
                          ? 'Finalizing HD Video...'
                          : `Uploading ${uploadProgress}%...`}
                      </span>
                      <span
                        className="absolute bottom-0 left-0 h-1 bg-blue-300 transition-[width] duration-150"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>
                        {video.videoUrl ? 'Replace Video File' : 'Upload HD Video (MP4/MOV)'}
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,.mp4,.mov,.webm,.m4v"
                    disabled={isUploading}
                    onChange={(e) => void handleFileSelected(video.id, e)}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-300 mb-1">
                    <Link2 className="w-3.5 h-3.5 text-blue-400" />
                    Or Paste Video URL / Path
                  </label>
                  <input
                    type="text"
                    value={video.videoUrl}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        videos: prev.videos.map((v) =>
                          v.id === video.id ? { ...v, videoUrl: val } : v
                        ),
                      }));
                    }}
                    placeholder="./videos/ugc-1.mp4 or YouTube/Drive link"
                    className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={video.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        videos: prev.videos.map((v) =>
                          v.id === video.id ? { ...v, title: val } : v
                        ),
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Label
                    </label>
                    <input
                      type="text"
                      value={video.format}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          videos: prev.videos.map((v) =>
                            v.id === video.id ? { ...v, format: val } : v
                          ),
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={video.duration}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          videos: prev.videos.map((v) =>
                            v.id === video.id ? { ...v, duration: val } : v
                          ),
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={video.caption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraft((prev) => ({
                        ...prev,
                        videos: prev.videos.map((v) =>
                          v.id === video.id ? { ...v, caption: val } : v
                        ),
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400 resize-none"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploadingSlotId !== null}
            className="neon-cta-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white disabled:opacity-60"
          >
            <Check className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Videos'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export const RecentUgcSection: React.FC<{
  config: SiteConfig;
  onRequestUgc: () => void;
  onUpdateRecentWork: (nextRecentWork: SiteConfig['recentWork']) => Promise<void> | void;
}> = ({ config, onRequestUgc, onUpdateRecentWork }) => {
  const videoElsRef = useRef<Record<string, HTMLVideoElement | null>>({});
  const [activePlayingId, setActivePlayingId] = useState<string | null>(null);
  const [expandedVideo, setExpandedVideo] = useState<RecentWorkVideo | null>(
    null
  );
  const [editorState, setEditorState] = useState<{
    open: boolean;
    focusId: string | null;
  }>({ open: false, focusId: null });

  const videos = config.recentWork.videos.slice(0, 2);

  const registerVideoEl = (id: string, el: HTMLVideoElement | null) => {
    videoElsRef.current[id] = el;
  };

  const handlePlayRequested = (id: string, _el: HTMLVideoElement | null) => {
    Object.entries(videoElsRef.current).forEach(([otherId, otherEl]) => {
      if (otherId !== id && otherEl && !otherEl.paused) {
        otherEl.pause();
      }
    });
    setActivePlayingId(id);
  };

  const handleStopRequested = (id: string) => {
    setActivePlayingId((prev) => (prev === id ? null : prev));
  };

  return (
    <motion.section
      id="recent-work"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SECTION_VIEWPORT}
      transition={{ duration: 0.5, ease: SECTION_EASE }}
      className="relative py-12 lg:py-16"
    >
      <div className="max-w-5xl 2xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-300">
              <span className="h-px w-6 bg-violet-400/60" />
              <span>{config.recentWork.kicker}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl 2xl:text-[42px] font-bold text-white text-balance">
              {config.recentWork.headingPrefix}{' '}
              <span className="neon-gradient-text">
                {config.recentWork.headingHighlight}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed">
              {config.recentWork.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setEditorState({ open: true, focusId: null })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-violet-600/20 hover:bg-violet-600/35 border border-violet-400/40 text-xs sm:text-sm font-medium text-violet-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 text-violet-300" />
              <span>Edit Videos</span>
            </button>

            <button
              type="button"
              onClick={onRequestUgc}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Film className="w-4 h-4 text-violet-300" />
              <span>Order AI UGC Video</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2-Slot Balanced HD Video Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {videos.map((video, idx) => (
            <UgcVideoCard
              key={video.id}
              video={video}
              index={idx}
              activePlayingId={activePlayingId}
              onRegisterVideoEl={registerVideoEl}
              onPlayRequested={handlePlayRequested}
              onStopRequested={handleStopRequested}
              onExpand={(v) => setExpandedVideo(v)}
              onQuickEdit={(id) => {
                setActivePlayingId(null);
                setEditorState({ open: true, focusId: id });
              }}
            />
          ))}
        </div>
      </div>

      {/* 9:16 HD Theater Preview Modal */}
      {expandedVideo && (
        <TheaterVideoModal
          video={expandedVideo}
          onClose={() => setExpandedVideo(null)}
        />
      )}

      {/* Editable Video Upload & Link Manager Modal */}
      {editorState.open && (
        <EditVideosModal
          recentWork={config.recentWork}
          focusVideoId={editorState.focusId}
          onSave={onUpdateRecentWork}
          onClose={() => setEditorState({ open: false, focusId: null })}
        />
      )}
    </motion.section>
  );
};
