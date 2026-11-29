import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Film,
  Link2,
  Loader2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  PortfolioProject,
  RecentWorkVideo,
  SiteConfig,
} from '../types/siteConfig';
import {
  formatVideoDuration,
  getLocalVideoObjectUrl,
  uploadUgcVideoFile,
} from '../utils/videoStorage';
import { PortfolioSceneGraphic } from './VisualGraphics';
import {
  CarouselCardSkeleton,
  CarouselStageSkeleton,
} from './LoadingSkeletons';
import skincarePoster from '../assets/images/ugc_skincare_reel_1795904466076.jpg';
import techPoster from '../assets/images/ugc_tech_unboxing_1795904466502.jpg';

const SECTION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const SECTION_VIEWPORT = { once: true, amount: 0.08 } as const;
const AUTO_ADVANCE_MS = 6000;

const POSTER_MAP: Record<RecentWorkVideo['posterKey'], string> = {
  skincare: skincarePoster,
  tech: techPoster,
};

type PortfolioSlide =
  | {
      kind: 'project';
      id: string;
      kicker: string;
      title: string;
      description: string;
      highlight: string;
      project: PortfolioProject;
    }
  | {
      kind: 'ugc-video';
      id: string;
      kicker: string;
      title: string;
      description: string;
      highlight: string;
      video: RecentWorkVideo;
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

const TheaterVideoModal: React.FC<{
  video: RecentWorkVideo;
  onClose: () => void;
}> = ({ video, onClose }) => {
  const rawUrl = video.videoUrl.trim();
  const embedUrl = rawUrl ? getEmbedUrl(rawUrl) : null;
  const resolvedSrc = useResolvedVideoSrc(embedUrl ? '' : rawUrl);
  const posterSrc = POSTER_MAP[video.posterKey] || skincarePoster;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  useEffect(() => {
    setIsReady(false);
    setIsBuffering(false);
    if (!embedUrl && resolvedSrc && videoRef.current && videoRef.current.readyState >= 2) {
      setIsReady(true);
    } else if (!embedUrl && !resolvedSrc && imgRef.current?.complete) {
      setIsReady(true);
    }
  }, [embedUrl, resolvedSrc, posterSrc]);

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
              AI UGC Video · {video.duration}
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

        <div className="relative w-full aspect-video max-h-[75vh] mx-auto rounded-xl overflow-hidden bg-[#060312] border border-white/10">
          <CarouselStageSkeleton
            className={`z-10 pointer-events-none transition-opacity duration-500 ${
              isReady ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {isReady && isBuffering && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/25">
              <Loader2 className="w-7 h-7 text-violet-300 animate-spin" />
            </div>
          )}

          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={video.title}
              onLoad={() => setIsReady(true)}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className={`w-full h-full border-0 transition-opacity duration-500 ${
                isReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : resolvedSrc ? (
            <video
              ref={videoRef}
              src={resolvedSrc}
              controls
              autoPlay
              playsInline
              onLoadedData={() => {
                setIsReady(true);
                setIsBuffering(false);
              }}
              onCanPlay={() => {
                setIsReady(true);
                setIsBuffering(false);
              }}
              onWaiting={() => setIsBuffering(true)}
              onPlaying={() => setIsBuffering(false)}
              onError={() => {
                setIsReady(true);
                setIsBuffering(false);
              }}
              className={`w-full h-full object-contain bg-black transition-opacity duration-500 ${
                isReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : (
            <div className="relative w-full h-full">
              <img
                ref={imgRef}
                src={posterSrc}
                alt={video.title}
                referrerPolicy="no-referrer"
                onLoad={() => setIsReady(true)}
                onError={() => setIsReady(true)}
                className={`w-full h-full object-cover transition-opacity duration-500 ${
                  isReady ? 'opacity-100' : 'opacity-0'
                }`}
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
      aria-label="Edit AI UGC Videos"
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
              Edit AI UGC Videos
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Upload HD videos (MP4, MOV, WebM) or paste a YouTube, Vimeo, or Google Drive link.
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
                    AI UGC Video 0{idx + 1}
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

const ActiveProjectStageMedia: React.FC<{
  imageUrl: string;
  title: string;
}> = ({ imageUrl, title }) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [imageUrl]);

  return (
    <div className="relative w-full h-full bg-[#070416]">
      <CarouselStageSkeleton
        className={`z-10 pointer-events-none transition-opacity duration-500 ${
          isLoaded ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {/* Ambient full backdrop so nothing looks empty */}
      <img
        src={imageUrl}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover blur-md scale-110 transition-opacity duration-500 ${
          isLoaded ? 'opacity-35' : 'opacity-0'
        }`}
      />
      {/* Crisp uncropped visual positioned cleanly */}
      <img
        ref={imgRef}
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={() => setIsLoaded(true)}
        className={`relative w-full h-full object-contain lg:object-right lg:pr-8 transition-opacity duration-500 ${
          isLoaded ? 'opacity-90' : 'opacity-0'
        }`}
      />
    </div>
  );
};

const ActiveVideoBackground: React.FC<{
  video: RecentWorkVideo;
  isPlaying: boolean;
  isMuted: boolean;
  onEndedOrError: () => void;
}> = ({ video, isPlaying, isMuted, onEndedOrError }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const rawUrl = video.videoUrl.trim();
  const embedUrl = rawUrl ? getEmbedUrl(rawUrl) : null;
  const resolvedSrc = useResolvedVideoSrc(embedUrl ? '' : rawUrl);
  const posterSrc = POSTER_MAP[video.posterKey] || skincarePoster;
  const [isMediaReady, setIsMediaReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);

  useEffect(() => {
    setIsBuffering(false);
    if (!embedUrl && resolvedSrc) {
      if (videoRef.current && videoRef.current.readyState >= 2) {
        setIsMediaReady(true);
      } else {
        setIsMediaReady(false);
      }
    } else if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setIsMediaReady(true);
    } else {
      setIsMediaReady(false);
    }
  }, [embedUrl, resolvedSrc, posterSrc]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !resolvedSrc) return;
    el.muted = isMuted;
    if (isPlaying) {
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          el.muted = true;
          void el.play().catch(() => {});
        });
      }
    } else {
      el.pause();
    }
  }, [isPlaying, isMuted, resolvedSrc]);

  if (embedUrl) {
    return (
      <div className="absolute inset-0 bg-[#070416]">
        <CarouselStageSkeleton
          className={`z-10 pointer-events-none transition-opacity duration-500 ${
            isMediaReady ? 'opacity-0' : 'opacity-100'
          }`}
        />
        <img
          ref={imgRef}
          src={posterSrc}
          alt={video.title}
          onLoad={() => setIsMediaReady(true)}
          onError={() => setIsMediaReady(true)}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            isMediaReady ? 'opacity-55' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  if (resolvedSrc) {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_62%_42%,rgba(124,58,237,0.22),rgba(6,3,18,0.98)_74%)] flex items-center justify-center">
        <CarouselStageSkeleton
          className={`z-10 pointer-events-none transition-opacity duration-500 ${
            isMediaReady ? 'opacity-0' : 'opacity-100'
          }`}
        />
        {isMediaReady && isBuffering && isPlaying && (
          <div className="pointer-events-none absolute right-6 top-6 z-20 rounded-full bg-black/55 border border-white/15 p-2">
            <Loader2 className="w-4 h-4 text-violet-300 animate-spin" />
          </div>
        )}
        <video
          ref={videoRef}
          src={withFirstFrameHint(resolvedSrc)}
          muted={isMuted}
          playsInline
          loop
          preload="metadata"
          onLoadedData={() => {
            setIsMediaReady(true);
            setIsBuffering(false);
          }}
          onCanPlay={() => {
            setIsMediaReady(true);
            setIsBuffering(false);
          }}
          onWaiting={() => setIsBuffering(true)}
          onPlaying={() => setIsBuffering(false)}
          onError={() => {
            setIsMediaReady(true);
            setIsBuffering(false);
            onEndedOrError();
          }}
          className={`w-full h-full object-contain lg:object-right lg:pr-10 transition-opacity duration-500 ${
            isMediaReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#070416]">
      <CarouselStageSkeleton
        className={`z-10 pointer-events-none transition-opacity duration-500 ${
          isMediaReady ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <img
        ref={imgRef}
        src={posterSrc}
        alt={video.title}
        onLoad={() => setIsMediaReady(true)}
        onError={() => setIsMediaReady(true)}
        className={`w-full h-full object-cover transition-opacity duration-500 ${
          isMediaReady ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

const SlideThumbnailCard: React.FC<{
  slide: PortfolioSlide;
  monogram: string;
  onSelect: () => void;
}> = ({ slide, monogram, onSelect }) => {
  const videoUrl =
    slide.kind === 'ugc-video' ? slide.video.videoUrl.trim() : '';
  const embedUrl = videoUrl ? getEmbedUrl(videoUrl) : null;
  const resolvedVideoSrc = useResolvedVideoSrc(embedUrl ? '' : videoUrl);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const usesGraphicOnly = slide.kind === 'project' && !slide.project.imageUrl;
  const [isThumbReady, setIsThumbReady] = useState(usesGraphicOnly);

  useEffect(() => {
    if (usesGraphicOnly) {
      setIsThumbReady(true);
      return;
    }
    if (slide.kind === 'ugc-video' && resolvedVideoSrc && !embedUrl) {
      if (videoRef.current && videoRef.current.readyState >= 2) {
        setIsThumbReady(true);
      } else {
        setIsThumbReady(false);
      }
    } else if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setIsThumbReady(true);
    } else {
      setIsThumbReady(false);
    }
  }, [slide.id, slide.kind, usesGraphicOnly, resolvedVideoSrc, embedUrl]);

  return (
    <motion.button
      layout
      type="button"
      onClick={onSelect}
      transition={{ duration: 0.55, ease: SECTION_EASE }}
      className="relative w-[138px] sm:w-[162px] lg:w-[174px] h-[196px] sm:h-[228px] lg:h-[248px] rounded-2xl overflow-hidden shrink-0 border border-white/20 hover:border-violet-400/80 shadow-[0_18px_45px_rgba(0,0,0,0.72)] group text-left bg-[#0b0720] focus-visible:outline-2 focus-visible:outline-violet-400"
    >
      {!usesGraphicOnly && (
        <CarouselCardSkeleton
          className={`z-10 pointer-events-none transition-opacity duration-500 ${
            isThumbReady ? 'opacity-0' : 'opacity-100'
          }`}
        />
      )}

      {slide.kind === 'project' ? (
        slide.project.imageUrl ? (
          <img
            ref={imgRef}
            src={slide.project.imageUrl}
            alt={slide.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setIsThumbReady(true)}
            onError={() => setIsThumbReady(true)}
            className={`w-full h-full object-cover transition-[transform,opacity] duration-500 group-hover:scale-105 ${
              isThumbReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="w-full h-full">
            <PortfolioSceneGraphic
              visualType={slide.project.visualType}
              monogram={monogram}
            />
          </div>
        )
      ) : resolvedVideoSrc && !embedUrl ? (
        <video
          ref={videoRef}
          src={withFirstFrameHint(resolvedVideoSrc)}
          muted
          playsInline
          preload="metadata"
          onLoadedData={() => setIsThumbReady(true)}
          onCanPlay={() => setIsThumbReady(true)}
          onError={() => setIsThumbReady(true)}
          className={`w-full h-full object-cover transition-[transform,opacity] duration-500 group-hover:scale-105 ${
            isThumbReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ) : (
        <img
          ref={imgRef}
          src={POSTER_MAP[slide.video.posterKey] || skincarePoster}
          alt={slide.title}
          loading="lazy"
          decoding="async"
          onLoad={() => setIsThumbReady(true)}
          onError={() => setIsThumbReady(true)}
          className={`w-full h-full object-cover transition-[transform,opacity] duration-500 group-hover:scale-105 ${
            isThumbReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Scrim for crisp card title */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#050311]/95 via-[#050311]/35 to-black/15" />

      {slide.kind === 'ugc-video' && (
        <span className="absolute top-2.5 right-2.5 z-20 w-7 h-7 rounded-full bg-black/60 border border-white/30 flex items-center justify-center text-white">
          <Play className="w-3 h-3 fill-current ml-0.5" />
        </span>
      )}

      <div className="absolute bottom-3 left-3 right-3 z-20 space-y-1">
        <span className="block w-4 h-[2px] bg-violet-400 rounded-full" />
        <p className="text-[10px] sm:text-[11px] font-medium text-violet-200/95 truncate">
          {slide.kind === 'ugc-video' ? 'AI UGC Video' : slide.kicker}
        </p>
        <h4 className="font-display text-xs sm:text-sm font-bold text-white uppercase leading-tight line-clamp-2">
          {slide.title}
        </h4>
      </div>
    </motion.button>
  );
};

export const PortfolioCarouselSection: React.FC<{
  config: SiteConfig;
  onOpenProjectModal: (projectId: string | null) => void;
  onRequestUgc: () => void;
  onUpdateRecentWork: (
    nextRecentWork: SiteConfig['recentWork']
  ) => Promise<void> | void;
}> = ({
  config,
  onOpenProjectModal,
  onRequestUgc,
  onUpdateRecentWork,
}) => {
  const slides = useMemo<PortfolioSlide[]>(() => {
    const projectSlides: PortfolioSlide[] = config.portfolio.projects.map(
      (project) => ({
        kind: 'project',
        id: project.id,
        kicker: project.category,
        title: project.title,
        description: project.summary,
        highlight: project.metric,
        project,
      })
    );

    const videoSlides: PortfolioSlide[] = config.recentWork.videos
      .slice(0, 2)
      .map((video) => ({
        kind: 'ugc-video',
        id: video.id,
        kicker: `AI UGC Video · ${video.duration}`,
        title: video.title,
        description: video.caption,
        highlight: 'AI UGC Video Showcase',
        video,
      }));

    // Interleave AI UGC video slides right near the front so visitors see them immediately
    const merged: PortfolioSlide[] = [];
    const maxLen = Math.max(projectSlides.length, videoSlides.length);
    for (let i = 0; i < maxLen; i++) {
      if (projectSlides[i]) merged.push(projectSlides[i]);
      if (videoSlides[i]) merged.push(videoSlides[i]);
    }
    return merged;
  }, [config.portfolio.projects, config.recentWork.videos]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [expandedVideo, setExpandedVideo] = useState<RecentWorkVideo | null>(
    null
  );
  const [videoEditorOpen, setVideoEditorOpen] = useState(false);
  const swipeStartXRef = useRef<number | null>(null);

  const safeIdx = slides.length > 0 ? activeIdx % slides.length : 0;
  const orderedSlides = useMemo(() => {
    if (slides.length === 0) return [];
    return [...slides.slice(safeIdx), ...slides.slice(0, safeIdx)];
  }, [slides, safeIdx]);

  const activeSlide = orderedSlides[0];
  const upcomingSlides = orderedSlides.slice(1, 5);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      if (slides.length === 0) return;
      const wrapped = ((nextIdx % slides.length) + slides.length) % slides.length;
      setActiveIdx(wrapped);
      setProgressPct(0);
      setIsVideoPlaying(true);
      setIsVideoMuted(true);
    },
    [slides.length]
  );

  const goNext = useCallback(() => {
    goToIndex(safeIdx + 1);
  }, [goToIndex, safeIdx]);

  const goPrev = useCallback(() => {
    goToIndex(safeIdx - 1);
  }, [goToIndex, safeIdx]);

  const pauseAutoAdvance =
    isHoverPaused ||
    Boolean(expandedVideo) ||
    videoEditorOpen ||
    (activeSlide?.kind === 'ugc-video' && isVideoPlaying && !isVideoMuted);

  useEffect(() => {
    if (slides.length <= 1 || pauseAutoAdvance) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const stepMs = 60;
    const increment = (stepMs / AUTO_ADVANCE_MS) * 100;

    const timer = window.setInterval(() => {
      setProgressPct((prev) => {
        if (prev + increment >= 100) {
          setActiveIdx((curr) => (curr + 1) % slides.length);
          setIsVideoPlaying(true);
          setIsVideoMuted(true);
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [slides.length, pauseAutoAdvance]);

  const handleTouchStart = (e: React.TouchEvent) => {
    swipeStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
    const delta = endX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  if (!activeSlide) return null;

  const formattedNumber = String(safeIdx + 1).padStart(2, '0');

  return (
    <motion.section
      id="portfolio"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SECTION_VIEWPORT}
      transition={{ duration: 0.55, ease: SECTION_EASE }}
      className="relative overflow-hidden py-16 lg:py-20"
    >
      <div className="relative z-10 max-w-7xl 2xl:max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 space-y-8">
        {/* Clean Editorial Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-300">
              <span className="h-px w-6 bg-violet-400/60" />
              <span>{config.portfolio.kicker}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white text-balance">
              {config.portfolio.headingPrefix}{' '}
              <span className="neon-gradient-text">
                {config.portfolio.headingHighlight}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300/90">
              {config.portfolio.subtitle} · Includes AI UGC Videos
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setVideoEditorOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-violet-600/20 hover:bg-violet-600/35 border border-violet-400/40 text-xs sm:text-sm font-medium text-violet-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 text-violet-300" />
              <span>Edit AI UGC Videos</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenProjectModal(null)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>{config.portfolio.ctaText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cinematic Expanding Slideshow Stage (matching reference video motion) */}
        <div
          onMouseEnter={() => setIsHoverPaused(true)}
          onMouseLeave={() => setIsHoverPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') goNext();
            if (e.key === 'ArrowLeft') goPrev();
          }}
          tabIndex={0}
          aria-roledescription="carousel"
          aria-label="Our Latest Work and AI UGC Videos"
          className="relative rounded-3xl overflow-hidden border border-violet-400/30 bg-[#070416] shadow-[0_28px_90px_rgba(0,0,0,0.82)] min-h-[540px] sm:min-h-[560px] lg:min-h-[580px] flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-violet-400"
        >
          {/* Top Slide Progress Line */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-white/10 z-30">
            <div
              className="h-full bg-gradient-to-r from-blue-400 via-violet-400 to-amber-300 transition-[width] duration-75"
              style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
            />
          </div>

          {/* Full-Bleed Expanding Background Layer */}
          <div className="absolute inset-0 overflow-hidden">
            <AnimatePresence mode="sync">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.65, ease: SECTION_EASE }}
                className="absolute inset-0"
              >
                {activeSlide.kind === 'project' ? (
                  activeSlide.project.imageUrl ? (
                    <ActiveProjectStageMedia
                      imageUrl={activeSlide.project.imageUrl}
                      title={activeSlide.title}
                    />
                  ) : (
                    <PortfolioSceneGraphic
                      visualType={activeSlide.project.visualType}
                      monogram={config.brand.monogram}
                    />
                  )
                ) : (
                  <ActiveVideoBackground
                    video={activeSlide.video}
                    isPlaying={isVideoPlaying}
                    isMuted={isVideoMuted}
                    onEndedOrError={() => {}}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Dark Readability Gradient Scrims */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050311]/95 via-[#050311]/70 to-[#050311]/20" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050311]/95 via-transparent to-[#050311]/35" />
          </div>

          {/* Foreground Content: Left Info + Right Sliding Cards */}
          <div className="relative z-20 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end p-5 sm:p-8 lg:p-10 pt-10 sm:pt-12">
            {/* Left Side: Active Slide Copy & Buttons */}
            <div className="lg:col-span-5 space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: SECTION_EASE }}
                  className="space-y-3.5"
                >
                  <div className="space-y-2">
                    <span className="block w-7 h-[2px] bg-violet-400 rounded-full" />
                    <p className="text-xs sm:text-sm font-medium text-violet-200/95">
                      {activeSlide.kicker}
                    </p>
                  </div>

                  <h3 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold uppercase tracking-tight leading-[1.04] text-white text-balance">
                    {activeSlide.title}
                  </h3>

                  <p className="text-sm sm:text-base text-slate-200/90 max-w-md leading-relaxed">
                    {activeSlide.description}
                  </p>

                  <p className="text-xs sm:text-sm font-semibold text-blue-300">
                    {activeSlide.highlight}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {activeSlide.kind === 'project' ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenProjectModal(activeSlide.project.id)
                          }
                          aria-label={`Open ${activeSlide.title}`}
                          className="w-10 h-10 rounded-full bg-violet-600 hover:bg-violet-500 border border-violet-300/40 flex items-center justify-center text-white shadow-[0_8px_24px_rgba(124,58,237,0.5)] transition-colors shrink-0"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenProjectModal(activeSlide.project.id)
                          }
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setIsVideoPlaying((p) => !p)}
                          aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
                          className="w-10 h-10 rounded-full bg-violet-600 hover:bg-violet-500 border border-violet-300/40 flex items-center justify-center text-white shadow-[0_8px_24px_rgba(124,58,237,0.5)] transition-colors shrink-0"
                        >
                          {isVideoPlaying ? (
                            <Pause className="w-4 h-4 fill-current" />
                          ) : (
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedVideo(activeSlide.video)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          <span>Watch Full Video</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsVideoMuted((m) => !m)}
                          aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
                          className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 flex items-center justify-center text-white transition-colors shrink-0"
                        >
                          {isVideoMuted ? (
                            <VolumeX className="w-4 h-4" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={onRequestUgc}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-violet-600/25 hover:bg-violet-600/45 border border-violet-400/40 text-xs font-semibold text-violet-100 transition-colors whitespace-nowrap"
                        >
                          <Film className="w-3.5 h-3.5" />
                          <span>Order Video</span>
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Side: Sliding Queue of Upcoming Cards */}
            <div className="lg:col-span-7 flex items-end justify-start lg:justify-end">
              <div className="w-full flex items-end gap-3 sm:gap-4 overflow-x-auto pb-1 lg:justify-end">
                {upcomingSlides.map((slide) => {
                  const targetIdx = slides.findIndex((s) => s.id === slide.id);
                  return (
                    <SlideThumbnailCard
                      key={slide.id}
                      slide={slide}
                      monogram={config.brand.monogram}
                      onSelect={() => goToIndex(targetIdx)}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Controls Row: < > Arrows + Progress Line + Big 01 Counter */}
          <div className="relative z-20 px-5 sm:px-8 lg:px-10 pb-5 sm:pb-7 pt-2 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="w-11 h-11 rounded-full border border-white/30 bg-black/40 hover:bg-violet-600/85 hover:border-violet-300 flex items-center justify-center text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="w-11 h-11 rounded-full border border-white/30 bg-black/40 hover:bg-violet-600/85 hover:border-violet-300 flex items-center justify-center text-white transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="hidden sm:flex flex-1 items-center gap-2 px-4">
              <div className="w-full h-px bg-white/20 relative overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-violet-400 to-blue-400 transition-all duration-300"
                  style={{
                    width: `${((safeIdx + 1) / Math.max(1, slides.length)) * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex items-baseline gap-2 shrink-0">
              <span className="text-xs text-slate-400 tabular-nums">
                {formattedNumber} / {String(slides.length).padStart(2, '0')}
              </span>
              <span className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight leading-none">
                {formattedNumber}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Video Modal */}
      {expandedVideo && (
        <TheaterVideoModal
          video={expandedVideo}
          onClose={() => setExpandedVideo(null)}
        />
      )}

      {/* AI UGC Video Upload / Edit Modal */}
      {videoEditorOpen && (
        <EditVideosModal
          recentWork={config.recentWork}
          focusVideoId={null}
          onSave={onUpdateRecentWork}
          onClose={() => setVideoEditorOpen(false)}
        />
      )}
    </motion.section>
  );
};
