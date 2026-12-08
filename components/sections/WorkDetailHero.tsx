'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePortraitPhone } from '@/lib/use-portrait-phone';
import { ImageWithSkeleton } from '@/components/ui/ImageWithSkeleton';
import { RotateHint } from '@/components/ui/RotateHint';

interface WorkDetailHeroProps {
  heroVideoUrl?: string;
  portadaUrl?: string;
  alt: string;
}

const CONTROL_CLASSES =
  'cursor-pointer rounded-full px-[14px] py-[7px] font-sans text-[12px] font-medium tracking-[-0.01em] transition duration-300 hover:scale-105 md:px-[18px] md:py-[9px] md:text-[13px]';

/**
 * Apertura del trabajo. El cuadro tiene la proporción del video (16:9) para que se vea entero, sin recortes.
 * La portada se ve enseguida y el video aparece encima cuando ya puede reproducirse;
 * arranca en silencio y se puede pausar o activar el sonido.
 */
export function WorkDetailHero({ heroVideoUrl, portadaUrl, alt }: WorkDetailHeroProps) {
  const t = useTranslations('HomePage');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [rotateDismissed, setRotateDismissed] = useState(false);
  const isPortrait = usePortraitPhone();
  // En un teléfono en vertical primero se invita a girarlo; mientras tanto el cuadro es más alto
  const showRotate = !!heroVideoUrl && isPortrait && !rotateDismissed;

  function togglePlay() {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (video.paused) {
      video.play().catch(() => {});
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  }

  function toggleSound() {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    const next = !muted;
    video.muted = next;
    setMuted(next);
    if (!next && video.paused) {
      video.play().catch(() => {});
      setPaused(false);
    }
  }

  return (
    <section id="hero" className="relative -mt-[129px] w-full bg-black px-4 pb-4 pt-[76px] md:px-[50px] md:pb-[30px] md:pt-[100px]">
      {/* En pantallas bajas (teléfono en horizontal) el video ocupa todo el alto disponible en vez de achicarse por el header */}
      <div
        className={`relative mx-auto w-full max-w-[calc((100svh-16px)*16/9)] overflow-hidden rounded-[clamp(14px,1.6vw,28px)] bg-[#0d0d0d] transition-[aspect-ratio] duration-500 [@media(min-height:560px)]:max-w-[calc((100svh-130px)*16/9)] ${
          showRotate ? 'aspect-[4/5]' : 'aspect-video'
        }`}
      >
        {showRotate && <RotateHint onDone={() => setRotateDismissed(true)} onSkip={() => setRotateDismissed(true)} />}

        {portadaUrl && (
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
        )}

        {heroVideoUrl && (
          <video
            ref={videoRef}
            autoPlay
            muted={muted}
            loop
            playsInline
            preload="metadata"
            className={`absolute inset-0 h-full w-full bg-black object-contain transition-opacity duration-700 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
            onPlaying={() => {
              setVideoReady(true);
            }}
            // Si empezó antes de que React conectara los eventos, el avance del video lo delata
            onTimeUpdate={() => {
              if (!videoReady) {
                setVideoReady(true);
              }
            }}
          >
            <source src={heroVideoUrl} type="video/mp4" />
          </video>
        )}

        {heroVideoUrl && videoReady && !showRotate && (
          <div className="absolute right-3 top-3 z-[4] flex gap-2 md:right-[18px] md:top-[18px]">
            <button
              type="button"
              onClick={togglePlay}
              className={`${CONTROL_CLASSES} border-[1.5px] border-off-white/80 bg-black/45 text-off-white backdrop-blur-[6px]`}
            >
              {paused ? t('playVideo') : t('pauseVideo')}
            </button>
            <button type="button" onClick={toggleSound} className={`${CONTROL_CLASSES} bg-off-white text-black hover:bg-red`}>
              {muted ? t('soundOn') : t('soundOff')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
