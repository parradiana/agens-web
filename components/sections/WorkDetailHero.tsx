'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ImageWithSkeleton } from '@/components/ui/ImageWithSkeleton';
import { PageLoading } from '@/components/ui/PageLoading';

interface WorkDetailHeroProps {
  heroVideoUrl?: string;
  portadaUrl?: string;
  alt: string;
}

export function WorkDetailHero({
  heroVideoUrl,
  portadaUrl,
  alt,
}: WorkDetailHeroProps) {
  const t = useTranslations('WorkDetailPage');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoading, setIsLoading] = useState(!!heroVideoUrl);
  const [isMuted, setIsMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const controlClassName = `absolute bottom-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-white/80 text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/15 md:bottom-[35px] md:h-12 md:w-12 ${
    isLoading ? 'pointer-events-none opacity-0' : 'opacity-100'
  }`;
  const controlStyle = { filter: 'drop-shadow(0 1px 4px rgba(0,0,0,0.35))' };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (video.paused) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    if (!nextMuted) {
      video.volume = 1;
      void video.play().catch(() => {});
    }
    setIsMuted(nextMuted);
  };

  return (
    <section id="hero" className="relative -mt-[129px] h-screen w-full overflow-hidden">
      {isLoading && <PageLoading />}

      {heroVideoUrl ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            poster={portadaUrl}
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
            onPlaying={() => {
              setIsLoading(false);
            }}
            onPlay={() => {
              setIsPaused(false);
            }}
            onPause={() => {
              setIsPaused(true);
            }}
          >
            <source src={heroVideoUrl} type="video/mp4" />
          </video>

          <button
            type="button"
            onClick={toggleMute}
            aria-hidden="true"
            tabIndex={-1}
            className="absolute inset-0 z-[1] h-full w-full cursor-pointer bg-transparent"
          />

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPaused ? t('playVideo') : t('pauseVideo')}
            className={`${controlClassName} right-[64px] md:right-[110px]`}
            style={controlStyle}
          >
            {isPaused ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7L8 5z" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" />
                <rect x="14" y="5" width="4" height="14" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? t('unmuteVideo') : t('muteVideo')}
            aria-pressed={!isMuted}
            className={`${controlClassName} right-4 md:right-[50px]`}
            style={controlStyle}
          >
            {isMuted ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>
        </>
      ) : portadaUrl ? (
        <ImageWithSkeleton
          src={portadaUrl}
          alt={alt}
          fill
          loading="eager"
          fetchPriority="high"
          className="object-cover"
          sizes="100vw"
          wrapperClassName="absolute inset-0"
        />
      ) : (
        <div className="absolute inset-0 bg-gray" />
      )}
    </section>
  );
}
