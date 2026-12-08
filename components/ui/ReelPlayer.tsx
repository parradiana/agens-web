'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { RotateHint } from '@/components/ui/RotateHint';
import { usePortraitPhone } from '@/lib/use-portrait-phone';

interface Props {
  src: string;
  poster?: string;
  title: string;
  onClose: () => void;
}

/**
 * Reproductor que abre un video por encima de toda la página, con sonido.
 * En un teléfono en vertical primero pide girarlo; al girar (o elegir verlo igual) arranca el video.
 */
export function ReelPlayer({ src, poster, title, onClose }: Props) {
  const t = useTranslations('HomePage');
  const isPortrait = usePortraitPhone();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [needsUnmute, setNeedsUnmute] = useState(false);
  const showHint = isPortrait && !hintDismissed;

  const start = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    video.muted = false;
    video.play().catch(() => {
      // Sin un toque previo el navegador sólo deja arrancar en silencio
      video.muted = true;
      setNeedsUnmute(true);
      video.play().catch(() => {});
    });
  }, []);

  useEffect(() => {
    if (showHint) {
      videoRef.current?.pause();
      return;
    }
    start();
  }, [showHint, start]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  function skipHint() {
    setHintDismissed(true);
    start();
  }

  function unmute() {
    if (videoRef.current) {
      videoRef.current.muted = false;
    }
    setNeedsUnmute(false);
  }

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[200] bg-black text-off-white">
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        controls
        playsInline
        onEnded={onClose}
        className="absolute inset-0 h-full w-full object-contain"
      />

      {needsUnmute && !showHint && (
        <button
          type="button"
          onClick={unmute}
          className="absolute left-4 top-4 z-[9] cursor-pointer rounded-full bg-off-white px-[18px] py-[9px] font-sans text-[13px] font-medium text-black"
        >
          {t('soundOn')}
        </button>
      )}

      {showHint && <RotateHint onDone={() => setHintDismissed(true)} onSkip={skipHint} />}

      <button
        type="button"
        onClick={onClose}
        aria-label={t('closeReel')}
        className="absolute right-4 top-4 z-[9] grid h-11 w-11 cursor-pointer place-items-center rounded-full border-[1.5px] border-off-white/80 bg-black/55 transition duration-300 hover:scale-105 hover:bg-off-white hover:text-black"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>,
    document.body,
  );
}
