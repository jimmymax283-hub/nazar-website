import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Film,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import {
  PortfolioProject,
  RecentWorkVideo,
  ServiceItem,
  SiteConfig,
} from '../types/siteConfig';
import { getLocalVideoObjectUrl } from '../utils/videoStorage';
import { PortfolioSceneGraphic, ServiceIconGraphic } from './VisualGraphics';
import { NJEmblem } from './NJEmblem';
import skincarePoster from '../assets/images/ugc_skincare_reel_1795904466076.jpg';
import techPoster from '../assets/images/ugc_tech_unboxing_1795904466502.jpg';

const MODAL_POSTER_MAP: Record<'skincare' | 'tech', string> = {
  skincare: skincarePoster,
  tech: techPoster,
};

function normalizeModalMediaUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/videos/') || trimmed.startsWith('/assets/')) {
    return `.${trimmed}`;
  }
  return trimmed;
}

function resolveModalPoster(video: RecentWorkVideo): string | undefined {
  if (video.posterUrl && video.posterUrl.trim()) {
    return normalizeModalMediaUrl(video.posterUrl);
  }
  if (video.posterKey && MODAL_POSTER_MAP[video.posterKey]) {
    return MODAL_POSTER_MAP[video.posterKey];
  }
  return undefined;
}

function getModalEmbedUrl(url: string): string | null {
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

function useModalResolvedVideoSrc(videoUrl: string) {
  const trimmed = normalizeModalMediaUrl(videoUrl);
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
      if (createdObjectUrl) URL.revokeObjectURL(createdObjectUrl);
    };
  }, [trimmed]);

  return resolvedUrl;
}

interface BaseModalProps {
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

const BaseModal: React.FC<BaseModalProps> = ({
  onClose,
  title,
  children,
  maxWidth = 'max-w-2xl',
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`relative w-full ${maxWidth} max-h-[88vh] overflow-y-auto rounded-2xl bg-[#0b081d] border border-violet-500/35 shadow-[0_24px_80px_rgba(0,0,0,0.9),0_0_40px_rgba(139,92,246,0.22)] p-6 sm:p-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-white/10">
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-violet-400"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const IntroModal: React.FC<{
  config: SiteConfig;
  onClose: () => void;
  onBookCall: () => void;
}> = ({ config, onClose, onBookCall }) => {
  const [playing, setPlaying] = useState(true);

  return (
    <BaseModal title={`${config.brand.name} — Quick Intro`} onClose={onClose}>
      <div className="space-y-6">
        <div className="relative aspect-video rounded-xl overflow-hidden border border-violet-500/30 bg-[#050311] flex flex-col items-center justify-center p-6 text-center">
          <div
            className="absolute inset-0 opacity-40 pointer-events-none"
            style={{
              background: `radial-gradient(circle at 30% 30%, ${config.theme.primaryBlue}55, transparent 55%), radial-gradient(circle at 75% 70%, ${config.theme.primaryPurple}66, transparent 55%)`,
            }}
          />
          <div className="relative z-10 flex flex-col items-center gap-4 max-w-md">
            <NJEmblem monogram={config.brand.monogram} size={68} />
            <p className="font-display text-2xl font-bold text-white">
              {config.hero.headlineLine1}{' '}
              <span className="neon-gradient-text">
                {config.hero.headlineLine2}
              </span>
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              {config.hero.introSummary}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {playing ? 'Pause Intro' : 'Play Intro'}
              </button>
              <span className="text-xs text-slate-400 tabular-nums">
                {playing ? '00:18 / 01:15' : 'Paused'}
              </span>
            </div>
          </div>
          {/* Animated subtle progress bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
            <div
              className={`h-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-1000 ${
                playing ? 'w-2/3' : 'w-1/3'
              }`}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {config.about.stats.map((st) => (
            <div
              key={st.id}
              className="rounded-xl p-4 bg-white/[0.03] border border-white/10 text-center"
            >
              <div className="font-display text-xl sm:text-2xl font-bold text-white tabular-nums">
                {st.value}
              </div>
              <div className="text-xs text-slate-400 mt-1">{st.label}</div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onBookCall();
            }}
            className="neon-cta-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white"
          >
            {config.hero.primaryCtaText}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

export const ServiceDetailModal: React.FC<{
  service: ServiceItem;
  onClose: () => void;
  onInquire: (serviceTitle: string) => void;
}> = ({ service, onClose, onInquire }) => {
  return (
    <BaseModal title={service.title} onClose={onClose}>
      <div className="space-y-6">
        {service.imageUrl ? (
          <div className="rounded-xl bg-white/[0.03] border border-violet-500/25 overflow-hidden">
            <div className="w-full bg-[#070416] border-b border-white/10">
              <img
                src={service.imageUrl}
                alt={service.title}
                referrerPolicy="no-referrer"
                className={
                  service.imageFit === 'cover'
                    ? 'w-full h-56 object-cover'
                    : 'w-full h-auto max-h-80 object-contain block mx-auto'
                }
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-violet-300 mb-1">
                {service.tagline}
              </p>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {service.description}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-5 rounded-xl bg-white/[0.03] border border-violet-500/25">
            <div className="shrink-0">
              <ServiceIconGraphic iconKey={service.iconKey} />
            </div>
            <div>
              <p className="text-xs font-semibold text-violet-300 mb-1">
                {service.tagline}
              </p>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {service.description}
              </p>
            </div>
          </div>
        )}

        <div>
          <h4 className="font-display text-sm font-semibold text-slate-200 mb-3">
            What You Get
          </h4>
          <ul className="space-y-2.5">
            {service.deliverables.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm text-slate-300"
              >
                <span className="mt-0.5 w-5 h-5 rounded-full bg-violet-500/20 border border-violet-400/40 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-violet-300" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            Back to Services
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onInquire(service.title);
            }}
            className="neon-cta-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white"
          >
            Book {service.title}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

const ModalVideoPlayer: React.FC<{ video: RecentWorkVideo }> = ({ video }) => {
  const rawUrl = video.videoUrl.trim();
  const embedUrl = rawUrl ? getModalEmbedUrl(rawUrl) : null;
  const resolvedSrc = useModalResolvedVideoSrc(embedUrl ? '' : rawUrl);
  const posterSrc = resolveModalPoster(video);
  const [isBuffering, setIsBuffering] = useState(false);

  return (
    <div className="relative w-full h-full">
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
      ) : resolvedSrc ? (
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
          onError={() => setIsBuffering(false)}
          className="w-full h-full object-contain bg-black"
        />
      ) : posterSrc ? (
        <img
          src={posterSrc}
          alt={video.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#190c42] via-[#0b0722] to-[#060312] text-slate-300">
          <Film className="w-10 h-10 text-violet-400" />
          <span className="text-xs">No video source attached</span>
        </div>
      )}
    </div>
  );
};

const ModalVideoCardThumb: React.FC<{ video: RecentWorkVideo }> = ({ video }) => {
  const rawUrl = normalizeModalMediaUrl(video.videoUrl);
  const embedUrl = rawUrl ? getModalEmbedUrl(rawUrl) : null;
  const resolvedSrc = useModalResolvedVideoSrc(embedUrl ? '' : rawUrl);
  const posterSrc = resolveModalPoster(video);

  return (
    <div className="relative w-full h-44 bg-[#070416] overflow-hidden">
      {posterSrc ? (
        <>
          <img
            src={posterSrc}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-30 blur-xl scale-110 pointer-events-none"
          />
          <img
            src={posterSrc}
            alt={video.title}
            referrerPolicy="no-referrer"
            className="relative z-10 w-full h-44 object-contain"
          />
        </>
      ) : resolvedSrc && !embedUrl ? (
        <video
          src={resolvedSrc}
          muted
          playsInline
          preload="metadata"
          className="w-full h-44 object-cover bg-[#070416]"
        />
      ) : (
        <div className="w-full h-44 flex items-center justify-center bg-gradient-to-br from-[#190c42] via-[#0c0724] to-[#060312]">
          <Film className="w-9 h-9 text-violet-400" />
        </div>
      )}
    </div>
  );
};

export const PortfolioModal: React.FC<{
  projects: PortfolioProject[];
  ugcVideos?: RecentWorkVideo[];
  initialProjectId: string | null;
  monogram: string;
  onClose: () => void;
  onInquire: (projectTitle: string) => void;
}> = ({
  projects,
  ugcVideos = [],
  initialProjectId,
  monogram,
  onClose,
  onInquire,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(initialProjectId);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'projects' | 'videos'>('all');

  const selected = projects.find((p) => p.id === selectedId) || null;
  const selectedVideo =
    ugcVideos.find((v) => v.id === selectedVideoId) || null;

  const showProjects = activeTab === 'all' || activeTab === 'projects';
  const showVideos = activeTab === 'all' || activeTab === 'videos';

  return (
    <BaseModal
      title={
        selected
          ? selected.title
          : selectedVideo
            ? selectedVideo.title
            : 'All Designs, Projects & AI UGC Videos'
      }
      onClose={onClose}
      maxWidth="max-w-4xl"
    >
      {selected ? (
        <div className="space-y-6">
          {selected.imageUrl ? (
            <div className="rounded-xl overflow-hidden border border-violet-500/30 bg-[#070416]">
              <img
                src={selected.imageUrl}
                alt={selected.title}
                referrerPolicy="no-referrer"
                className={
                  selected.imageFit === 'cover'
                    ? 'w-full h-60 object-cover'
                    : 'w-full h-auto max-h-96 object-contain block mx-auto'
                }
              />
            </div>
          ) : (
            <div className="h-52 rounded-xl overflow-hidden border border-violet-500/30">
              <PortfolioSceneGraphic
                visualType={selected.visualType}
                monogram={monogram}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/10">
            <div>
              <div className="text-xs text-slate-400">
                {selected.client} · {selected.category}
              </div>
              <div className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                {selected.metric}
              </div>
            </div>
            <div className="text-xs text-slate-400">
              {selected.tags.join(' · ')}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
              <h5 className="font-display text-sm font-semibold text-violet-300 mb-1.5">
                The Goal
              </h5>
              <p className="text-sm text-slate-300 leading-relaxed">
                {selected.summary}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
              <h5 className="font-display text-sm font-semibold text-blue-300 mb-1.5">
                What We Did
              </h5>
              <p className="text-sm text-slate-300 leading-relaxed">
                {selected.strategy}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
              <h5 className="font-display text-sm font-semibold text-emerald-300 mb-1.5">
                The Result
              </h5>
              <p className="text-sm text-slate-300 leading-relaxed">
                {selected.outcome}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="px-4 py-2 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              View All Work
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onInquire(selected.title);
              }}
              className="neon-cta-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white"
            >
              Get Results Like This
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : selectedVideo ? (
        <div className="space-y-5">
          <div className="relative w-full aspect-video max-h-[65vh] rounded-xl overflow-hidden bg-[#060312] border border-violet-500/30">
            <ModalVideoPlayer video={selectedVideo} />
          </div>

          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
            <div className="text-xs text-violet-300 font-medium tabular-nums">
              {[selectedVideo.format || 'Video Showcase', selectedVideo.client, selectedVideo.duration]
                .filter(Boolean)
                .join(' · ')}
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">
              {selectedVideo.caption}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setSelectedVideoId(null)}
              className="px-4 py-2 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              View All Work
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onInquire(selectedVideo.title);
              }}
              className="neon-cta-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white"
            >
              Order Similar Video
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {ugcVideos.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 p-1 rounded-xl bg-white/[0.04] border border-white/10 w-fit">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'all'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                All ({projects.length + ugcVideos.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('projects')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'projects'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Images &amp; Projects ({projects.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('videos')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === 'videos'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Videos ({ugcVideos.length})
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {showVideos &&
              ugcVideos.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setSelectedVideoId(vid.id)}
                  className="group text-left rounded-xl overflow-hidden border border-violet-500/30 bg-white/[0.03] hover:border-violet-400/70 transition-all"
                >
                  <div className="relative w-full bg-[#070416] border-b border-white/10 overflow-hidden">
                    <ModalVideoCardThumb video={vid} />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-violet-600/90 border border-white/35 flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-xs text-violet-300 mb-1 tabular-nums">
                      {[vid.format || 'Video', vid.duration].filter(Boolean).join(' · ')}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-semibold text-white group-hover:text-violet-300 transition-colors">
                        {vid.title}
                      </h4>
                      <ArrowRight className="w-4 h-4 text-violet-300 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">
                      {vid.caption}
                    </p>
                  </div>
                </button>
              ))}

            {showProjects &&
              projects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedId(proj.id)}
                  className="group text-left rounded-xl overflow-hidden border border-violet-500/25 bg-white/[0.02] hover:border-violet-400/60 transition-all"
                >
                  {proj.imageUrl ? (
                    <div className="w-full bg-[#070416] border-b border-white/10">
                      <img
                        src={proj.imageUrl}
                        alt={proj.title}
                        referrerPolicy="no-referrer"
                        className={
                          proj.imageFit === 'cover'
                            ? 'w-full h-44 object-cover'
                            : 'w-full h-auto max-h-64 object-contain block mx-auto'
                        }
                      />
                    </div>
                  ) : (
                    <div className="h-44 w-full">
                      <PortfolioSceneGraphic
                        visualType={proj.visualType}
                        monogram={monogram}
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="text-xs text-slate-400 mb-1">
                      {proj.client} · {proj.category}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-base font-semibold text-white group-hover:text-violet-300 transition-colors">
                        {proj.title}
                      </h4>
                      <ArrowRight className="w-4 h-4 text-violet-300 shrink-0" />
                    </div>
                    <p className="text-xs text-blue-300 font-medium mt-1.5">
                      {proj.metric}
                    </p>
                  </div>
                </button>
              ))}
          </div>
        </div>
      )}
    </BaseModal>
  );
};

export const AboutModal: React.FC<{
  config: SiteConfig;
  onClose: () => void;
  onContact: () => void;
}> = ({ config, onClose, onContact }) => {
  return (
    <BaseModal
      title={`${config.about.headingPrefix} ${config.about.headingHighlight}`}
      onClose={onClose}
    >
      <div className="space-y-6">
        <p className="text-base text-slate-200 leading-relaxed">
          {config.about.bio}
        </p>
        <p className="text-sm text-slate-300 leading-relaxed">
          {config.about.expandedBio}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {config.about.specialties.map((spec, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/10"
            >
              <span className="w-6 h-6 rounded-full bg-violet-500/25 border border-violet-400/50 flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5 text-violet-200" />
              </span>
              <span className="text-sm font-medium text-white">{spec}</span>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onContact();
            }}
            className="neon-cta-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white"
          >
            {config.contact.ctaText}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

export const ContactModal: React.FC<{
  config: SiteConfig;
  defaultSubject?: string;
  onClose: () => void;
}> = ({ config, defaultSubject = '', onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(
    defaultSubject || config.services.items[0]?.title || 'Meta Ads'
  );
  const [budget, setBudget] = useState('$1,500 – $3,000 / mo');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setError('Please write a short message about what you need.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const copyEmail = () => {
    navigator.clipboard?.writeText(config.contact.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <BaseModal
      title={`${config.contact.headingPrefix} ${config.contact.headingHighlight}`}
      onClose={onClose}
    >
      {submitted ? (
        <div className="py-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h4 className="font-display text-2xl font-bold text-white">
            Inquiry Prepared!
          </h4>
          <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
            Thank you, <span className="text-white font-semibold">{name}</span>.
            Send your <span className="text-violet-300">{service}</span> inquiry
            directly to {config.brand.name} via WhatsApp or Email below for a
            fast reply to <span className="text-white">{email}</span>.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {config.contact.phone && (
              <a
                href={`https://wa.me/${config.contact.phone.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
                  `Hi ${config.brand.name}, I'm ${name} (${email}).\nService: ${service}\nBudget: ${budget}\nMessage: ${message}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold text-white transition-colors shadow-lg shadow-emerald-950/50"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send via WhatsApp</span>
              </a>
            )}
            <a
              href={`mailto:${config.contact.email}?subject=${encodeURIComponent(
                `Project Inquiry: ${service} — ${name}`
              )}&body=${encodeURIComponent(
                `Name: ${name}\nEmail: ${email}\nService: ${service}\nMonthly Budget: ${budget}\n\n${message}`
              )}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-semibold text-white transition-colors"
            >
              <Mail className="w-4 h-4 text-violet-300" />
              <span>Send via Email</span>
            </a>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={onClose}
              className="neon-cta-btn px-6 py-2.5 rounded-full text-sm font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <button
              type="button"
              onClick={copyEmail}
              className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-violet-400/40 text-left transition-colors"
            >
              <Mail className="w-4 h-4 text-violet-400 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-slate-400">Email</div>
                <div className="text-white font-medium truncate">
                  {config.contact.email}
                </div>
              </div>
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              )}
            </button>
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10">
              <Phone className="w-4 h-4 text-blue-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-slate-400">Phone</div>
                <div className="text-white font-medium truncate">
                  {config.contact.phone}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10">
              <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-slate-400">Location</div>
                <div className="text-white font-medium truncate">
                  {config.contact.location}
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ahmed Khan"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ahmed@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  What Do You Need?
                </label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#130e2c] border border-white/15 text-sm text-white focus:outline-none focus:border-violet-400"
                >
                  {config.services.items.map((srv) => (
                    <option key={srv.id} value={srv.title}>
                      {srv.title}
                    </option>
                  ))}
                  <option value="Short Video Production">
                    Short Video Production
                  </option>
                  <option value="Full Business Growth Plan">
                    Full Business Growth Plan
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Monthly Budget
                </label>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#130e2c] border border-white/15 text-sm text-white focus:outline-none focus:border-violet-400"
                >
                  <option>$500 – $1,500 / mo</option>
                  <option>$1,500 – $3,000 / mo</option>
                  <option>$3,000 – $7,500 / mo</option>
                  <option>$7,500+ / mo</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                About Your Project
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your business, what you sell, and when you want to start..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400 resize-none"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-400">{error}</p>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                Free 20-minute chat included
              </span>
              <button
                type="submit"
                className="neon-cta-btn inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold text-white whitespace-nowrap"
              >
                Send Message
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </BaseModal>
  );
};
