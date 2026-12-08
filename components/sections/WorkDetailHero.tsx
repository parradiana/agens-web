'use client';

import { useState } from 'react';
import { ImageWithSkeleton } from '@/components/ui/ImageWithSkeleton';
import { RotateHint } from '@/components/ui/RotateHint';
import { usePortraitPhone } from '@/lib/use-portrait-phone';

interface WorkDetailHeroProps {
  heroVideoUrl?: string;
  portadaUrl?: string;
  alt: string;
}

/**
 * Apertura del trabajo. La portada se ve enseguida y el video aparece encima cuando ya puede reproducirse:
 * la página nunca queda tapada esperando un video pesado.
 */
export function WorkDetailHero({ heroVideoUrl, portadaUrl, alt }: WorkDetailHeroProps) {
  const [videoReady, setVideoReady] = useState(false);
  const [rotateDismissed, setRotateDismissed] = useState(false);
  const isPortrait = usePortraitPhone();
  const showRotate = !!heroVideoUrl && videoReady && isPortrait && !rotateDismissed;

  return (
    <section id="hero" className="relative -mt-[129px] h-[78vh] w-full bg-black md:h-screen">
      {showRotate && <RotateHint onDone={() => setRotateDismissed(true)} onSkip={() => setRotateDismissed(true)} />}

      <div className="letter-reel-frame">
        <div className="letter-reel relative bg-[#0d0d0d]">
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
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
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
        </div>
      </div>
    </section>
  );
}
