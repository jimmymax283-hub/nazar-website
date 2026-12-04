import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  Image as ImageIcon,
  Link2,
  Loader2,
  Maximize2,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  PortfolioProject,
  PortfolioVisualType,
  RecentWorkVideo,
  SiteConfig,
} from '../types/siteConfig';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import {
  formatVideoDuration,
  getLocalVideoObjectUrl,
  uploadUgcVideoFile,
} from '../utils/videoStorage';
import { InlineEditableText } from './InlineEditableText';
import { Motion3DCard } from './Motion3DCard';
import { PortfolioSceneGraphic } from './VisualGraphics';

type PortfolioFilter = 'all' | 'images' | 'videos';

type UnifiedPortfolioItem =
  | { kind: 'project'; index: number; project: PortfolioProject }
  | { kind: 'video'; index: number; video: RecentWorkVideo };

function normalizeStaticUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/videos/') || trimmed.startsWith('/assets/')) {
    return `.${trimmed}`;
  }
  return trimmed;
}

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

function resolveVideoPoster(video: RecentWorkVideo): string | undefined {
  if (video.posterUrl && video.posterUrl.trim()) {
    return normalizeStaticUrl(video.posterUrl);
  }
  return undefined;
}

function useResolvedVideoSrc(videoUrl: string) {
  const trimmed = normalizeStaticUrl(videoUrl);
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
  onInquire: (title: string) => void;
  onClose: () => void;
}> = ({ video, onInquire, onClose }) => {
  const rawUrl = video.videoUrl.trim();
  const embedUrl = rawUrl ? getEmbedUrl(rawUrl) : null;
  const resolvedSrc = useResolvedVideoSrc(embedUrl ? '' : rawUrl);
  const posterSrc = resolveVideoPoster(video);
  const [isBuffering, setIsBuffering] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [resolvedSrc]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-2xl bg-[#0b081d] border border-violet-500/35 p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.92)] space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-violet-300 font-medium tabular-nums">
              {[video.format || 'Video Showcase', video.category, video.duration]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-white truncate mt-0.5">
              {video.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video preview"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative w-full aspect-video max-h-[68vh] mx-auto rounded-xl overflow-hidden bg-[#060312] border border-white/10">
          {isBuffering && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/25">
              <Loader2 className="w-7 h-7 text-violet-300 animate-spin" />
            </div>
          )}

          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : resolvedSrc && !videoFailed ? (
            <video
              src={resolvedSrc}
              poster={posterSrc}
              controls
              autoPlay
              playsInline
              preload="auto"
              onLoadedData={() => setIsBuffering(false)}
              onCanPlay={() => setIsBuffering(false)}
              onWaiting={() => setIsBuffering(true)}
              onPlaying={() => setIsBuffering(false)}
              onError={() => {
                setIsBuffering(false);
                setVideoFailed(true);
              }}
              className="w-full h-full object-contain bg-black"
            />
          ) : posterSrc ? (
            <img
              src={posterSrc}
              alt={video.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#160b3b] via-[#0b0722] to-[#070415] text-slate-300 p-6 text-center">
              <Film className="w-10 h-10 text-violet-400" />
              <p className="text-xs text-slate-300">
                No video file or link attached yet.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <div className="space-y-1">
            {(video.client || video.metric) && (
              <p className="text-xs font-semibold text-blue-300">
                {[video.client, video.metric].filter(Boolean).join(' · ')}
              </p>
            )}
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {video.caption}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onInquire(video.title);
            }}
            className="neon-cta-btn inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0"
          >
            Order Similar Video
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

const EditProjectModal: React.FC<{
  initialProject: PortfolioProject;
  isNew: boolean;
  onSave: (project: PortfolioProject) => void;
  onClose: () => void;
}> = ({ initialProject, isNew, onSave, onClose }) => {
  const [draft, setDraft] = useState<PortfolioProject>(() => ({
    ...initialProject,
    tags: [...initialProject.tags],
  }));
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState('');
  const [tagsInput, setTagsInput] = useState(initialProject.tags.join(', '));

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageError('');
    setUploadingImage(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1400, 0.88);
      setDraft((prev) => ({
        ...prev,
        imageUrl: dataUrl,
      }));
    } catch {
      setImageError('Please select a valid image file (JPG, PNG, or WebP).');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    onSave({
      ...draft,
      title: draft.title.trim() || 'Portfolio Work',
      category: draft.category.trim() || 'Digital Marketing',
      client: draft.client.trim() || 'Client Brand',
      metric: draft.metric.trim() || 'Featured Work',
      tags: cleanedTags.length > 0 ? cleanedTags : ['Portfolio'],
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? 'Add Image Portfolio Item' : 'Edit Portfolio Item'}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#0b081d] border border-violet-500/35 shadow-[0_24px_80px_rgba(0,0,0,0.92)] p-5 sm:p-7 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/10">
          <div>
            <h3 className="font-display text-xl font-bold text-white">
              {isNew ? 'Add Image / Case Study' : 'Edit Image / Case Study'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Upload an image from your device or paste any image link.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Image Upload & Preview */}
        <div className="p-4 rounded-xl bg-white/[0.03] border border-violet-500/25 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-white">
              <ImageIcon className="w-4 h-4 text-violet-300" />
              Work Image Preview
            </span>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white cursor-pointer transition-colors">
                {uploadingImage ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{draft.imageUrl ? 'Replace Image' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleImageFile(e)}
                  className="hidden"
                />
              </label>
              {draft.imageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, imageUrl: undefined }))
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-rose-500/20 text-xs text-slate-300 hover:text-rose-200 transition-colors"
                >
                  Remove Image
                </button>
              )}
            </div>
          </div>

          {imageError && <p className="text-xs text-rose-300">{imageError}</p>}

          {draft.imageUrl && (
            <div className="rounded-lg overflow-hidden bg-[#070416] border border-white/10 max-h-56 flex items-center justify-center">
              <img
                src={draft.imageUrl}
                alt={draft.title}
                referrerPolicy="no-referrer"
                className={
                  draft.imageFit === 'cover'
                    ? 'w-full h-52 object-cover'
                    : 'w-full h-auto max-h-52 object-contain mx-auto'
                }
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Or Paste Image URL
              </label>
              <input
                type="text"
                value={
                  draft.imageUrl?.startsWith('data:') ? '' : draft.imageUrl ?? ''
                }
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    imageUrl: e.target.value.trim() || undefined,
                  }))
                }
                placeholder="https://... or ./assets/..."
                className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Frame Fit
              </label>
              <select
                value={draft.imageFit ?? 'contain'}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    imageFit: e.target.value as 'cover' | 'contain',
                  }))
                }
                className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
              >
                <option value="contain">Full Image (No Crop)</option>
                <option value="cover">Fill Frame (Cover)</option>
              </select>
            </div>
          </div>

          {!draft.imageUrl && (
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Fallback 3D Visual (if no image uploaded)
              </label>
              <select
                value={draft.visualType}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    visualType: e.target.value as PortfolioVisualType,
                  }))
                }
                className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
              >
                <option value="design-board">Creative Design Board</option>
                <option value="social-phone">Social Smartphone</option>
                <option value="growth-bars">Growth Analytics</option>
                <option value="ecommerce-cart">Shopify Store</option>
                <option value="brand-cube">3D Brand Cube</option>
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Project Title
            </label>
            <input
              type="text"
              required
              value={draft.title}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Category
            </label>
            <input
              type="text"
              value={draft.category}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, category: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Client / Brand Name
            </label>
            <input
              type="text"
              value={draft.client}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, client: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Key Result / Metric
            </label>
            <input
              type="text"
              value={draft.metric}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, metric: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Work Description
          </label>
          <textarea
            rows={2}
            value={draft.summary}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, summary: e.target.value }))
            }
            className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400 resize-y"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              What We Did (Strategy)
            </label>
            <textarea
              rows={2}
              value={draft.strategy}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, strategy: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400 resize-y"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Outcome / Result
            </label>
            <textarea
              rows={2}
              value={draft.outcome}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, outcome: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400 resize-y"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white focus:outline-none focus:border-violet-400"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="neon-cta-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white"
          >
            <Check className="w-4 h-4" />
            {isNew ? 'Add to Portfolio' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

const EditVideosModal: React.FC<{
  recentWork: SiteConfig['recentWork'];
  focusVideoId: string | null;
  autoAppendSlot?: boolean;
  onSave: (nextRecentWork: SiteConfig['recentWork']) => Promise<void> | void;
  onClose: () => void;
}> = ({ recentWork, focusVideoId, autoAppendSlot = false, onSave, onClose }) => {
  const initialDraft = useMemo(() => {
    const copied = recentWork.videos.map((v) => ({ ...v }));
    if (autoAppendSlot) {
      copied.push({
        id: `ugc-reel-${Date.now()}`,
        title: `Video Project ${copied.length + 1}`,
        format: 'Video Showcase',
        category: 'Video & Ads',
        client: 'Client Brand',
        metric: 'High-Retention Video',
        caption: 'Short engaging video crafted to capture attention and convert.',
        duration: '0:15',
        videoUrl: '',
      });
    }
    return {
      ...recentWork,
      videos: copied,
    };
  }, [recentWork, autoAppendSlot]);

  const [draft, setDraft] = useState<SiteConfig['recentWork']>(initialDraft);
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

  const handlePosterSelected = async (
    slotId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 960, 0.86);
      setDraft((prev) => ({
        ...prev,
        videos: prev.videos.map((v) =>
          v.id === slotId ? { ...v, posterUrl: dataUrl } : v
        ),
      }));
    } catch {
      setErrorMessage('Invalid thumbnail image selected.');
    }
  };

  const handleAddVideoSlot = () => {
    setDraft((prev) => ({
      ...prev,
      videos: [
        ...prev.videos,
        {
          id: `ugc-reel-${Date.now()}`,
          title: `Video Project ${prev.videos.length + 1}`,
          format: 'Video Showcase',
          category: 'Video & Ads',
          client: 'Client Brand',
          metric: 'High-Retention Video',
          caption: 'Short engaging video crafted to capture attention and convert.',
          duration: '0:15',
          videoUrl: '',
        },
      ],
    }));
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
      aria-label="Manage Portfolio Videos"
      onClick={onClose}
    >
      <form
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#0b081d] border border-violet-500/35 shadow-[0_24px_80px_rgba(0,0,0,0.92)] p-5 sm:p-7 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-white/10">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              Add &amp; Edit Portfolio Videos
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
            const isFocused =
              focusVideoId === video.id ||
              (autoAppendSlot && idx === draft.videos.length - 1);
            const isUploading = uploadingSlotId === video.id;
            const posterSrc = resolveVideoPoster(video);

            return (
              <div
                key={video.id}
                className={`rounded-xl p-4 bg-white/[0.03] border space-y-3 ${
                  isFocused ? 'border-violet-400/75' : 'border-white/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-white tabular-nums">
                    Video {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-2">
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
                        Clear URL
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          videos: prev.videos.filter((v) => v.id !== video.id),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-300 transition-colors"
                      aria-label={`Delete ${video.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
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
                        {video.videoUrl
                          ? 'Replace Video File'
                          : 'Upload HD Video (MP4/MOV)'}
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
                  <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300 mb-1">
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

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-2 min-w-0">
                    {posterSrc && (
                      <img
                        src={posterSrc}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-10 h-7 rounded object-cover border border-white/15 shrink-0"
                      />
                    )}
                    <span className="text-[11px] text-slate-400 truncate">
                      {posterSrc ? 'Thumbnail attached' : 'Auto first-frame preview'}
                    </span>
                  </div>
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[11px] font-medium text-slate-200 cursor-pointer transition-colors shrink-0">
                    <ImageIcon className="w-3 h-3 text-violet-300" />
                    <span>{video.posterUrl ? 'Change Cover' : 'Cover Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePosterSelected(video.id, e)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-300 mb-1">
                    Video Title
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
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">
                      Format / Category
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
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">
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

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">
                      Client / Brand
                    </label>
                    <input
                      type="text"
                      value={video.client ?? ''}
                      placeholder="Optional client name"
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          videos: prev.videos.map((v) =>
                            v.id === video.id ? { ...v, client: val } : v
                          ),
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-300 mb-1">
                      Result / Metric
                    </label>
                    <input
                      type="text"
                      value={video.metric ?? ''}
                      placeholder="e.g. 3.8x ROAS"
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          videos: prev.videos.map((v) =>
                            v.id === video.id ? { ...v, metric: val } : v
                          ),
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-[#070415] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-300 mb-1">
                    Short Caption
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

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={handleAddVideoSlot}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-xs font-semibold text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-violet-300" />
            Add Another Video
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || Boolean(uploadingSlotId)}
              className="neon-cta-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              Save Videos
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

const PortfolioVideoCard: React.FC<{
  video: RecentWorkVideo;
  index: number;
  totalCount: number;
  isEditing: boolean;
  cardTilt3D: boolean;
  onExpand: () => void;
  onEditDetails: () => void;
  onUpdateVideo: (updater: (v: RecentWorkVideo) => RecentWorkVideo) => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onDelete: () => void;
}> = ({
  video,
  index,
  totalCount,
  isEditing,
  cardTilt3D,
  onExpand,
  onEditDetails,
  onUpdateVideo,
  onMoveLeft,
  onMoveRight,
  onDelete,
}) => {
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const [hasActivatedVideo, setHasActivatedVideo] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [imgFailed, setImgFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const rawUrl = normalizeStaticUrl(video.videoUrl);
  const embedUrl = rawUrl ? getEmbedUrl(rawUrl) : null;
  const resolvedSrc = useResolvedVideoSrc(embedUrl ? '' : rawUrl);
  const posterSrc = resolveVideoPoster(video);

  useEffect(() => {
    setImgFailed(false);
  }, [posterSrc]);

  useEffect(() => {
    setVideoFailed(false);
  }, [resolvedSrc]);

  const toggleInlinePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoElRef.current;
    if (!resolvedSrc || embedUrl || videoFailed || !el) {
      onExpand();
      return;
    }
    if (el.paused) {
      setHasActivatedVideo(true);
      el.muted = isMuted;
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          onExpand();
        });
      }
    } else {
      el.pause();
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoElRef.current) {
      videoElRef.current.muted = nextMuted;
    }
  };

  return (
    <Motion3DCard
      delay={Math.min(index * 0.04, 0.16)}
      enabled={cardTilt3D && !isEditing}
      className="group relative rounded-2xl overflow-hidden bg-[#0a071c]/92 border border-violet-400/20 hover:border-violet-400/55 shadow-[0_18px_45px_-20px_rgba(0,0,0,0.85)] transition-all duration-300 flex flex-col justify-between"
    >
      {/* Top Media Frame */}
      <div
        onClick={isEditing ? undefined : onExpand}
        className={`relative h-64 w-full bg-[#060312] overflow-hidden flex items-center justify-center ${
          isEditing ? '' : 'cursor-pointer'
        }`}
      >
        {resolvedSrc && !embedUrl && !videoFailed && (
          <video
            ref={videoElRef}
            src={resolvedSrc}
            poster={posterSrc}
            muted={isMuted}
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            onPlay={() => {
              setHasActivatedVideo(true);
              setIsPlaying(true);
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onError={() => {
              setVideoFailed(true);
              setIsPlaying(false);
              setHasActivatedVideo(false);
            }}
            className={`w-full h-full object-contain bg-black transition-opacity duration-200 ${
              hasActivatedVideo || !posterSrc || imgFailed
                ? 'opacity-100'
                : 'opacity-0 pointer-events-none'
            }`}
          />
        )}

        {posterSrc && !imgFailed && (!hasActivatedVideo || !resolvedSrc || videoFailed) ? (
          <>
            <img
              src={posterSrc}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30 blur-xl scale-110"
            />
            <img
              src={posterSrc}
              alt={video.title}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="relative z-10 w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </>
        ) : (!resolvedSrc || videoFailed) ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-[#190c42] via-[#0c0724] to-[#060312] text-slate-300">
            <Film className="w-10 h-10 text-violet-400" />
            <span className="text-xs font-medium text-slate-300">
              {embedUrl ? 'External Video Ready' : 'Video Showcase'}
            </span>
          </div>
        ) : null}

        {/* Measured Bottom Scrim */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#08051a]/90 via-black/15 to-transparent" />

        {/* Video Controls Overlay */}
        <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleInlinePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-violet-600/90 hover:bg-violet-500 text-xs font-semibold text-white border border-white/20 shadow-lg transition-colors"
              aria-label={isPlaying ? `Pause ${video.title}` : `Play ${video.title}`}
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            {resolvedSrc && !embedUrl && (
              <button
                type="button"
                onClick={toggleMute}
                className="p-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white border border-white/15 transition-colors"
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExpand();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/55 hover:bg-violet-600/90 text-[11px] font-medium text-white border border-white/15 transition-colors"
            aria-label={`Open ${video.title} in theater view`}
          >
            <Maximize2 className="w-3 h-3" />
            <span>Expand</span>
          </button>
        </div>
      </div>

      {/* Card Body (Zero-Pill Clean Metadata) */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-violet-300 font-medium tabular-nums">
            <span className="truncate">
              Video ·{' '}
              {[video.format, video.client].filter(Boolean).join(' · ')}
            </span>
            <span className="text-slate-400 shrink-0">{video.duration}</span>
          </div>

          <h3 className="font-display text-lg font-bold text-white leading-snug text-balance">
            <InlineEditableText
              value={video.title}
              editMode={isEditing}
              onChange={(val) =>
                onUpdateVideo((v) => ({ ...v, title: val }))
              }
            />
          </h3>

          {video.metric && (
            <p className="text-xs font-semibold text-blue-300">
              {video.metric}
            </p>
          )}

          <div className="text-xs sm:text-sm text-slate-300/85 leading-relaxed line-clamp-2">
            <InlineEditableText
              as="p"
              multiline
              value={video.caption}
              editMode={isEditing}
              onChange={(val) =>
                onUpdateVideo((v) => ({ ...v, caption: val }))
              }
            />
          </div>
        </div>

        {/* Inline Edit Toolbar OR Watch Cue */}
        {isEditing ? (
          <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onEditDetails}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-violet-600/90 hover:bg-violet-500 text-[11px] font-semibold text-white transition-colors"
            >
              <Upload className="w-3 h-3" />
              <span>Upload / Edit Video</span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={index === 0}
                onClick={onMoveLeft}
                className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/15 disabled:opacity-30 text-slate-200 transition-colors"
                aria-label={`Move ${video.title} earlier`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={index === totalCount - 1}
                onClick={onMoveRight}
                className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/15 disabled:opacity-30 text-slate-200 transition-colors"
                aria-label={`Move ${video.title} later`}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-rose-500/25 text-slate-300 hover:text-rose-200 transition-colors"
                aria-label={`Delete ${video.title}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onExpand}
            className="w-full pt-3 border-t border-white/[0.07] flex items-center justify-between text-xs font-semibold text-slate-200 hover:text-white transition-colors"
          >
            <span>Watch Full Video</span>
            <ArrowRight className="w-4 h-4 text-violet-300 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>
    </Motion3DCard>
  );
};

const PortfolioProjectCard: React.FC<{
  project: PortfolioProject;
  monogram: string;
  index: number;
  totalCount: number;
  isEditing: boolean;
  cardTilt3D: boolean;
  onOpenModal: () => void;
  onOpenEditModal: () => void;
  onUploadImageClick: () => void;
  onUpdateProject: (updater: (p: PortfolioProject) => PortfolioProject) => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onDelete: () => void;
}> = ({
  project,
  monogram,
  index,
  totalCount,
  isEditing,
  cardTilt3D,
  onOpenModal,
  onOpenEditModal,
  onUploadImageClick,
  onUpdateProject,
  onMoveLeft,
  onMoveRight,
  onDelete,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project.imageUrl]);

  return (
    <Motion3DCard
      delay={Math.min(index * 0.04, 0.16)}
      enabled={cardTilt3D && !isEditing}
      onClick={isEditing ? undefined : onOpenModal}
      className="group relative rounded-2xl overflow-hidden bg-[#0a071c]/92 border border-violet-400/20 hover:border-violet-400/55 shadow-[0_18px_45px_-20px_rgba(0,0,0,0.85)] transition-all duration-300 flex flex-col justify-between"
    >
      {/* Top Media Frame */}
      <div className="relative h-64 w-full bg-[#070416] overflow-hidden flex items-center justify-center">
        {project.imageUrl && !imgFailed ? (
          <>
            <img
              src={project.imageUrl}
              alt={project.title}
              loading={index < 4 ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={
                project.imageFit === 'cover'
                  ? 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]'
                  : 'w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]'
              }
            />
            {project.imageFit === 'cover' && (
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08051a]/80 via-transparent to-transparent" />
            )}
          </>
        ) : (
          <div className="w-full h-full">
            <PortfolioSceneGraphic
              visualType={project.visualType}
              monogram={monogram}
            />
          </div>
        )}
      </div>

      {/* Card Body (Zero-Pill Clean Metadata) */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div
          className="space-y-2"
          onClick={(e) => {
            if (isEditing) e.stopPropagation();
          }}
        >
          <div className="text-xs text-slate-400 truncate">
            {project.imageUrl ? 'Image' : 'Showcase'} · {project.category} ·{' '}
            {project.client}
          </div>

          <h3 className="font-display text-lg font-bold text-white leading-snug text-balance">
            <InlineEditableText
              value={project.title}
              editMode={isEditing}
              onChange={(val) =>
                onUpdateProject((p) => ({ ...p, title: val }))
              }
            />
          </h3>

          <div className="text-xs font-semibold text-blue-300">
            <InlineEditableText
              value={project.metric}
              editMode={isEditing}
              onChange={(val) =>
                onUpdateProject((p) => ({ ...p, metric: val }))
              }
            />
          </div>

          <div className="text-xs sm:text-sm text-slate-300/85 leading-relaxed line-clamp-2">
            <InlineEditableText
              as="p"
              multiline
              value={project.summary}
              editMode={isEditing}
              onChange={(val) =>
                onUpdateProject((p) => ({ ...p, summary: val }))
              }
            />
          </div>
        </div>

        {/* Inline Edit Toolbar OR Case Study Link */}
        {isEditing ? (
          <div
            className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onUploadImageClick}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-600/90 hover:bg-violet-500 text-[11px] font-semibold text-white transition-colors"
              >
                <Upload className="w-3 h-3" />
                <span>{project.imageUrl ? 'Photo' : 'Upload'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenEditModal}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/15 text-[11px] font-medium text-slate-100 transition-colors"
              >
                <Pencil className="w-3 h-3" />
                <span>Details</span>
              </button>
              {project.imageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject((p) => ({
                      ...p,
                      imageFit: p.imageFit === 'cover' ? 'contain' : 'cover',
                    }))
                  }
                  className="px-2 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/15 text-[10px] font-medium text-slate-200 transition-colors"
                >
                  {project.imageFit === 'cover' ? 'Crop' : 'Full'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={index === 0}
                onClick={onMoveLeft}
                className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/15 disabled:opacity-30 text-slate-200 transition-colors"
                aria-label={`Move ${project.title} earlier`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={index === totalCount - 1}
                onClick={onMoveRight}
                className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/15 disabled:opacity-30 text-slate-200 transition-colors"
                aria-label={`Move ${project.title} later`}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-rose-500/25 text-slate-300 hover:text-rose-200 transition-colors"
                aria-label={`Delete ${project.title}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full pt-3 border-t border-white/[0.07] flex items-center justify-between text-xs font-semibold text-slate-200 group-hover:text-white transition-colors">
            <span>View Project</span>
            <ArrowRight className="w-4 h-4 text-violet-300 group-hover:translate-x-0.5 transition-transform" />
          </div>
        )}
      </div>
    </Motion3DCard>
  );
};

interface PortfolioShowcaseSectionProps {
  config: SiteConfig;
  editMode: boolean;
  canEdit?: boolean;
  onChange: React.Dispatch<React.SetStateAction<SiteConfig>>;
  onOpenProjectModal: (projectId: string | null) => void;
  onRequestInquiry: (subject: string) => void;
  onDownloadConfigBackup?: () => void;
}

export const PortfolioShowcaseSection: React.FC<
  PortfolioShowcaseSectionProps
> = ({
  config,
  editMode,
  canEdit = false,
  onChange,
  onOpenProjectModal,
  onRequestInquiry,
  onDownloadConfigBackup,
}) => {
  const [filter, setFilter] = useState<PortfolioFilter>('all');
  const [localEditMode, setLocalEditMode] = useState(false);
  const [theaterVideo, setTheaterVideo] = useState<RecentWorkVideo | null>(null);
  const [editingProjectModal, setEditingProjectModal] = useState<{
    project: PortfolioProject;
    isNew: boolean;
  } | null>(null);
  const [videoEditorModal, setVideoEditorModal] = useState<{
    open: boolean;
    focusVideoId: string | null;
    autoAppendSlot: boolean;
  }>({ open: false, focusVideoId: null, autoAppendSlot: false });

  const quickCardPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const targetProjectIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!canEdit) {
      setLocalEditMode(false);
      setEditingProjectModal(null);
      setVideoEditorModal({
        open: false,
        focusVideoId: null,
        autoAppendSlot: false,
      });
    }
  }, [canEdit]);

  const isEditing = canEdit && (editMode || localEditMode);
  const projects = config.portfolio.projects;
  const videos = config.recentWork.videos;

  const unifiedItems = useMemo<UnifiedPortfolioItem[]>(() => {
    if (filter === 'images') {
      return projects.map((project, index) => ({
        kind: 'project',
        index,
        project,
      }));
    }
    if (filter === 'videos') {
      return videos.map((video, index) => ({
        kind: 'video',
        index,
        video,
      }));
    }
    // Interleave Videos and Image Projects cleanly so both show near top in "All"
    const combined: UnifiedPortfolioItem[] = [];
    const maxLen = Math.max(projects.length, videos.length);
    for (let i = 0; i < maxLen; i += 1) {
      if (i < projects.length) {
        combined.push({ kind: 'project', index: i, project: projects[i] });
      }
      if (i < videos.length) {
        combined.push({ kind: 'video', index: i, video: videos[i] });
      }
    }
    return combined;
  }, [filter, projects, videos]);

  const handleQuickImageReplace = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    const targetId = targetProjectIdRef.current;
    e.target.value = '';
    if (!file || !targetId) return;

    try {
      const dataUrl = await compressImageFileToDataUrl(file, 1400, 0.88);
      onChange((prev) => ({
        ...prev,
        portfolio: {
          ...prev.portfolio,
          projects: prev.portfolio.projects.map((p) =>
            p.id === targetId ? { ...p, imageUrl: dataUrl } : p
          ),
        },
      }));
    } catch {
      // Ignore invalid image files
    } finally {
      targetProjectIdRef.current = null;
    }
  };

  const openNewImageModal = () => {
    setEditingProjectModal({
      isNew: true,
      project: {
        id: `proj-${Date.now()}`,
        title: 'New Work Showcase',
        category: 'Creative & Marketing',
        visualType: 'design-board',
        imageFit: 'contain',
        metric: 'Custom Brand Work',
        client: 'Client Brand',
        summary: 'High-impact visual design and campaign work tailored for growth.',
        strategy: 'Clean visual hierarchy and persuasive messaging built for mobile.',
        outcome: 'Delivered scroll-stopping assets ready for ads and social feeds.',
        tags: ['Design', 'Portfolio'],
      },
    });
  };

  return (
    <section
      key="portfolio"
      id="portfolio"
      className="section-theme-galaxy py-16 lg:py-24"
    >
      <input
        ref={quickCardPhotoInputRef}
        type="file"
        accept="image/*"
        onChange={handleQuickImageReplace}
        className="hidden"
      />

      <div className="max-w-7xl 2xl:max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 space-y-10">
        {/* Section Header + Filter & Quick Edit Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-violet-200">
              <span className="h-px w-8 bg-violet-400/70" />
              <InlineEditableText
                value={config.portfolio.kicker}
                editMode={isEditing}
                onChange={(v) =>
                  onChange((c) => ({
                    ...c,
                    portfolio: { ...c.portfolio, kicker: v },
                  }))
                }
              />
            </div>

            <h2 className="font-display text-3xl sm:text-4xl 2xl:text-[42px] font-bold text-white text-balance">
              <InlineEditableText
                value={config.portfolio.headingPrefix}
                editMode={isEditing}
                onChange={(v) =>
                  onChange((c) => ({
                    ...c,
                    portfolio: { ...c.portfolio, headingPrefix: v },
                  }))
                }
              />{' '}
              <InlineEditableText
                value={config.portfolio.headingHighlight}
                editMode={isEditing}
                className={
                  isEditing
                    ? 'text-violet-300'
                    : 'bg-gradient-to-r from-[#c084fc] via-[#a855f7] to-[#60a5fa] bg-clip-text text-transparent'
                }
                onChange={(v) =>
                  onChange((c) => ({
                    ...c,
                    portfolio: { ...c.portfolio, headingHighlight: v },
                  }))
                }
              />
            </h2>

            <InlineEditableText
              as="p"
              value={config.portfolio.subtitle}
              editMode={isEditing}
              className="text-sm sm:text-base text-slate-300/90 leading-relaxed"
              onChange={(v) =>
                onChange((c) => ({
                  ...c,
                  portfolio: { ...c.portfolio, subtitle: v },
                }))
              }
            />
          </div>

          {/* Right Controls: Media Type Filter + Direct Add/Edit Bar */}
          <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-3">
            {/* Segmented Media Filter */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/10"
              role="tablist"
              aria-label="Filter portfolio work"
            >
              {(
                [
                  {
                    key: 'all' as PortfolioFilter,
                    label: `All (${projects.length + videos.length})`,
                  },
                  {
                    key: 'images' as PortfolioFilter,
                    label: `Images (${projects.length})`,
                  },
                  {
                    key: 'videos' as PortfolioFilter,
                    label: `Videos (${videos.length})`,
                  },
                ]
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                    filter === tab.key
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Creator Bar (Owner Only) */}
            {canEdit && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={openNewImageModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-violet-600/85 hover:bg-violet-500 text-xs font-semibold text-white border border-violet-300/30 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Image</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setVideoEditorModal({
                      open: true,
                      focusVideoId: null,
                      autoAppendSlot: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-600/80 hover:bg-blue-500 text-xs font-semibold text-white border border-blue-300/30 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Video</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLocalEditMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                    isEditing
                      ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200 hover:bg-emerald-500/30'
                      : 'bg-white/[0.06] border-white/15 text-slate-200 hover:text-white hover:bg-white/[0.12]'
                  }`}
                >
                  {isEditing ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Done</span>
                    </>
                  ) : (
                    <>
                      <Pencil className="w-3.5 h-3.5 text-violet-300" />
                      <span>Edit</span>
                    </>
                  )}
                </button>
                {onDownloadConfigBackup && (
                  <button
                    type="button"
                    onClick={onDownloadConfigBackup}
                    title="Save site-config.json for GitHub Hosting"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/15 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-300" />
                    <span>Save JSON</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Media-First Bento / Editorial Gallery Grid */}
        {unifiedItems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 2xl:gap-7">
            {unifiedItems.map((entry) =>
              entry.kind === 'video' ? (
                <PortfolioVideoCard
                  key={`vid-${entry.video.id}`}
                  video={entry.video}
                  index={entry.index}
                  totalCount={videos.length}
                  isEditing={isEditing}
                  cardTilt3D={config.theme.cardTilt3D}
                  onExpand={() => setTheaterVideo(entry.video)}
                  onEditDetails={() =>
                    setVideoEditorModal({
                      open: true,
                      focusVideoId: entry.video.id,
                      autoAppendSlot: false,
                    })
                  }
                  onUpdateVideo={(updater) =>
                    onChange((prev) => ({
                      ...prev,
                      recentWork: {
                        ...prev.recentWork,
                        videos: prev.recentWork.videos.map((v) =>
                          v.id === entry.video.id ? updater(v) : v
                        ),
                      },
                    }))
                  }
                  onMoveLeft={() => {
                    if (entry.index === 0) return;
                    onChange((prev) => {
                      const next = [...prev.recentWork.videos];
                      [next[entry.index - 1], next[entry.index]] = [
                        next[entry.index],
                        next[entry.index - 1],
                      ];
                      return {
                        ...prev,
                        recentWork: { ...prev.recentWork, videos: next },
                      };
                    });
                  }}
                  onMoveRight={() => {
                    if (entry.index >= videos.length - 1) return;
                    onChange((prev) => {
                      const next = [...prev.recentWork.videos];
                      [next[entry.index], next[entry.index + 1]] = [
                        next[entry.index + 1],
                        next[entry.index],
                      ];
                      return {
                        ...prev,
                        recentWork: { ...prev.recentWork, videos: next },
                      };
                    });
                  }}
                  onDelete={() =>
                    onChange((prev) => ({
                      ...prev,
                      recentWork: {
                        ...prev.recentWork,
                        videos: prev.recentWork.videos.filter(
                          (v) => v.id !== entry.video.id
                        ),
                      },
                    }))
                  }
                />
              ) : (
                <PortfolioProjectCard
                  key={`proj-${entry.project.id}`}
                  project={entry.project}
                  monogram={config.brand.monogram}
                  index={entry.index}
                  totalCount={projects.length}
                  isEditing={isEditing}
                  cardTilt3D={config.theme.cardTilt3D}
                  onOpenModal={() => onOpenProjectModal(entry.project.id)}
                  onOpenEditModal={() =>
                    setEditingProjectModal({
                      project: entry.project,
                      isNew: false,
                    })
                  }
                  onUploadImageClick={() => {
                    targetProjectIdRef.current = entry.project.id;
                    quickCardPhotoInputRef.current?.click();
                  }}
                  onUpdateProject={(updater) =>
                    onChange((prev) => ({
                      ...prev,
                      portfolio: {
                        ...prev.portfolio,
                        projects: prev.portfolio.projects.map((p) =>
                          p.id === entry.project.id ? updater(p) : p
                        ),
                      },
                    }))
                  }
                  onMoveLeft={() => {
                    if (entry.index === 0) return;
                    onChange((prev) => {
                      const next = [...prev.portfolio.projects];
                      [next[entry.index - 1], next[entry.index]] = [
                        next[entry.index],
                        next[entry.index - 1],
                      ];
                      return {
                        ...prev,
                        portfolio: { ...prev.portfolio, projects: next },
                      };
                    });
                  }}
                  onMoveRight={() => {
                    if (entry.index >= projects.length - 1) return;
                    onChange((prev) => {
                      const next = [...prev.portfolio.projects];
                      [next[entry.index], next[entry.index + 1]] = [
                        next[entry.index + 1],
                        next[entry.index],
                      ];
                      return {
                        ...prev,
                        portfolio: { ...prev.portfolio, projects: next },
                      };
                    });
                  }}
                  onDelete={() =>
                    onChange((prev) => ({
                      ...prev,
                      portfolio: {
                        ...prev.portfolio,
                        projects: prev.portfolio.projects.filter(
                          (p) => p.id !== entry.project.id
                        ),
                      },
                    }))
                  }
                />
              )
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-10 text-center space-y-4">
            <p className="text-sm text-slate-300">
              {canEdit
                ? 'No items in this view yet. Add an image or video to showcase your work.'
                : 'No items available in this category yet.'}
            </p>
            {canEdit && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={openNewImageModal}
                  className="neon-cta-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white"
                >
                  <Plus className="w-4 h-4" />
                  Add Image
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setVideoEditorModal({
                      open: true,
                      focusVideoId: null,
                      autoAppendSlot: true,
                    })
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/15 text-xs font-semibold text-white transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Video
                </button>
              </div>
            )}
          </div>
        )}

        {/* Section Bottom CTA */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => onOpenProjectModal(null)}
            className="neon-cta-btn inline-flex items-center gap-2.5 px-7 py-3 rounded-full text-sm font-semibold text-white whitespace-nowrap"
          >
            <span>{config.portfolio.ctaText}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Modals */}
      {theaterVideo && (
        <TheaterVideoModal
          video={theaterVideo}
          onInquire={onRequestInquiry}
          onClose={() => setTheaterVideo(null)}
        />
      )}

      {canEdit && editingProjectModal && (
        <EditProjectModal
          initialProject={editingProjectModal.project}
          isNew={editingProjectModal.isNew}
          onSave={(savedProject) => {
            if (filter === 'videos') {
              setFilter('all');
            }
            onChange((prev) => {
              const exists = prev.portfolio.projects.some(
                (p) => p.id === savedProject.id
              );
              return {
                ...prev,
                portfolio: {
                  ...prev.portfolio,
                  projects: exists
                    ? prev.portfolio.projects.map((p) =>
                        p.id === savedProject.id ? savedProject : p
                      )
                    : [savedProject, ...prev.portfolio.projects],
                },
              };
            });
          }}
          onClose={() => setEditingProjectModal(null)}
        />
      )}

      {canEdit && videoEditorModal.open && (
        <EditVideosModal
          recentWork={config.recentWork}
          focusVideoId={videoEditorModal.focusVideoId}
          autoAppendSlot={videoEditorModal.autoAppendSlot}
          onSave={(nextRecentWork) => {
            if (filter === 'images') {
              setFilter('all');
            }
            onChange((prev) => ({
              ...prev,
              recentWork: nextRecentWork,
            }));
          }}
          onClose={() =>
            setVideoEditorModal({
              open: false,
              focusVideoId: null,
              autoAppendSlot: false,
            })
          }
        />
      )}
    </section>
  );
};
